(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const cfg = window.FUSHIMI_ANALYTICS_CONFIG || {};
  const loginBox = $('loginBox');
  const dashboard = $('ratingDashboard');
  const status = $('loginStatus');
  const loginButton = $('adminLogin');
  const logoutButton = $('adminLogout');
  let client = null;
  let isBusy = false;

  // Settings tabs are independent of Supabase so the management tools still open
  // even when the rating service is not configured.
  document.querySelectorAll('[data-tab]').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelectorAll('[data-tab]').forEach((item) => {
        item.setAttribute('aria-selected', String(item === button));
      });
      document.querySelectorAll('[data-panel]').forEach((panel) => {
        panel.hidden = panel.dataset.panel !== button.dataset.tab;
      });
      const frame = document.querySelector(`[data-panel="${button.dataset.tab}"] iframe`);
      if (frame && !frame.dataset.loaded) {
        frame.src = frame.dataset.src;
        frame.dataset.loaded = '1';
      }
    });
  });

  function showStatus(message, isError = false) {
    if (!status) return;
    status.textContent = message;
    status.style.color = isError ? '#b00020' : '';
  }

  function setBusy(busy) {
    isBusy = busy;
    if (loginButton) {
      loginButton.disabled = busy;
      loginButton.textContent = busy ? '処理中…' : 'ログイン';
      loginButton.style.opacity = busy ? '.65' : '';
      loginButton.style.cursor = busy ? 'wait' : 'pointer';
    }
  }

  function getClient() {
    const url = String(cfg.supabaseUrl || '').trim();
    const key = String(cfg.supabaseAnonKey || '').trim();

    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
      return { error: 'SupabaseのJavaScriptライブラリを読み込めません。通信環境やブラウザーの拡張機能を確認して、ページを再読み込みしてください。' };
    }
    if (!url || !key) {
      return { error: 'Supabaseの接続情報が読み込まれていません。js/analytics-config.js が正しい場所にあり、Project URLとPublishable keyが入っているか確認してください。' };
    }
    if (!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(url)) {
      return { error: 'SupabaseのProject URLの形式が正しくありません。SupabaseのProject URLを確認してください。' };
    }
    try {
      return { client: window.supabase.createClient(url.replace(/\/$/, ''), key) };
    } catch (error) {
      console.error('[Fushimi settings] Supabase client initialization failed:', error);
      return { error: 'Supabaseの初期化に失敗しました。接続情報を確認してください。' };
    }
  }

  function showLogin(message = '') {
    if (loginBox) loginBox.hidden = false;
    if (dashboard) dashboard.hidden = true;
    if (message) showStatus(message, true);
  }

  function renderRatings(rows) {
    const ratings = rows || [];
    const average = ratings.length
      ? ratings.reduce((sum, row) => sum + Number(row.rating || 0), 0) / ratings.length
      : 0;

    $('ratingTotal').textContent = String(ratings.length);
    $('ratingAverage').textContent = ratings.length ? `${average.toFixed(2)} / 5` : '—';
    const now = Date.now();
    $('rating14').textContent = String(ratings.filter((row) => now - new Date(row.created_at).getTime() <= 14 * 86400000).length);
    $('rating12').textContent = String(ratings.filter((row) => now - new Date(row.created_at).getTime() <= 365 * 86400000).length);

    const distribution = $('ratingDistribution');
    distribution.replaceChildren();
    for (let star = 5; star >= 1; star -= 1) {
      const count = ratings.filter((row) => Number(row.rating) === star).length;
      const line = document.createElement('div');
      line.className = 'rating-row';
      const label = document.createElement('strong');
      label.textContent = `${star} ★`;
      const bar = document.createElement('div');
      bar.className = 'bar';
      const fill = document.createElement('span');
      fill.style.width = `${ratings.length ? (count / ratings.length) * 100 : 0}%`;
      bar.appendChild(fill);
      const value = document.createElement('span');
      value.textContent = String(count);
      line.append(label, bar, value);
      distribution.appendChild(line);
    }

    const tbody = $('ratingRows');
    tbody.replaceChildren();
    ratings.forEach((row) => {
      const tr = document.createElement('tr');
      [new Date(row.created_at).toLocaleString(), `${row.rating} ★`, row.language].forEach((value) => {
        const td = document.createElement('td');
        td.textContent = String(value ?? '');
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    $('overviewRating').textContent = ratings.length ? `${average.toFixed(2)} ★` : '0';
  }

  async function loadDashboard() {
    if (!client) return;
    try {
      const { data: userData, error: userError } = await client.auth.getUser();
      if (userError) throw userError;
      if (!userData?.user) {
        showLogin();
        return;
      }

      const { data, error } = await client
        .from('route_feedback')
        .select('rating,language,created_at')
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) {
        console.error('[Fushimi settings] Rating query failed:', error);
        showLogin('ログインはできましたが、評価を読み込めません。feedback_adminsへのUUID登録とRLS・Data APIの権限を確認してください。');
        return;
      }

      if (loginBox) loginBox.hidden = true;
      if (dashboard) dashboard.hidden = false;
      showStatus('');
      renderRatings(data);
    } catch (error) {
      console.error('[Fushimi settings] Session check failed:', error);
      showLogin('ログイン状態を確認できませんでした。ページを再読み込みしてください。');
    }
  }

  async function handleLogin(event) {
    event?.preventDefault();
    if (isBusy) return;

    const initialized = getClient();
    if (!initialized.client) {
      showStatus(initialized.error || 'Supabaseに接続できません。', true);
      return;
    }
    client = initialized.client;

    const email = String($('adminEmail')?.value || '').trim();
    const password = String($('adminPassword')?.value || '');
    if (!email || !password) {
      showStatus('メールアドレスとパスワードを入力してください。', true);
      return;
    }

    setBusy(true);
    showStatus('ログイン中…');
    try {
      const { error } = await client.auth.signInWithPassword({ email, password });
      if (error) {
        console.error('[Fushimi settings] Login failed:', error);
        const message = /invalid login credentials/i.test(error.message || '')
          ? 'ログインできません。メールアドレスとパスワードを確認してください。'
          : `ログインに失敗しました：${error.message || 'Supabaseの認証エラー'}`;
        showStatus(message, true);
        return;
      }
      showStatus('ログイン成功。評価を読み込んでいます…');
      await loadDashboard();
    } catch (error) {
      console.error('[Fushimi settings] Login request failed:', error);
      showStatus('通信エラーでログインできませんでした。ページを再読み込みして、もう一度お試しください。', true);
    } finally {
      setBusy(false);
    }
  }

  if (loginButton) loginButton.addEventListener('click', handleLogin);
  $('adminPassword')?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') handleLogin(event);
  });
  $('adminEmail')?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') $('adminPassword')?.focus();
  });

  logoutButton?.addEventListener('click', async () => {
    if (!client) return;
    await client.auth.signOut();
    showLogin('ログアウトしました。');
  });

  const initialized = getClient();
  if (initialized.client) {
    client = initialized.client;
    client.auth.onAuthStateChange((_event, session) => {
      if (session?.user) loadDashboard();
      else showLogin();
    });
    loadDashboard();
  } else {
    showStatus(initialized.error || 'Supabaseの初期化に失敗しました。', true);
  }
})();
