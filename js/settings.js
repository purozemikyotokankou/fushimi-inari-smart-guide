(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const loginButton = $('adminLogin');
  const loginBox = $('loginBox');
  const dashboard = $('ratingDashboard');
  const status = $('loginStatus');
  const logoutButton = $('adminLogout');
  let client = null;
  let busy = false;
  let dashboardLoading = false;

  function showStatus(message, error = false) {
    if (!status) return;
    status.textContent = message;
    status.style.color = error ? '#b00020' : '#555';
  }

  function setBusy(value) {
    busy = value;
    if (loginButton) {
      // Keep the control visibly available; only disable while a request is in flight.
      loginButton.disabled = value;
      loginButton.textContent = value ? 'ログイン中…' : 'ログイン';
      loginButton.style.opacity = value ? '.65' : '1';
      loginButton.style.cursor = value ? 'wait' : 'pointer';
    }
  }

  function readConfig() {
    // Read at click time so a freshly updated analytics-config.js is used.
    const cfg = window.FUSHIMI_ANALYTICS_CONFIG || {};
    return {
      url: String(cfg.supabaseUrl || '').trim().replace(/\/$/, ''),
      key: String(cfg.supabaseAnonKey || '').trim()
    };
  }

  function ensureSupabaseLibrary() {
    if (window.supabase && typeof window.supabase.createClient === 'function') return Promise.resolve(true);
    showStatus('Supabaseの接続ライブラリを読み込んでいます…');
    return new Promise((resolve) => {
      const existing = document.querySelector('script[data-supabase-fallback]');
      if (existing) {
        existing.addEventListener('load', () => resolve(!!window.supabase?.createClient), { once: true });
        existing.addEventListener('error', () => resolve(false), { once: true });
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
      script.async = true;
      script.dataset.supabaseFallback = '1';
      script.onload = () => resolve(!!window.supabase?.createClient);
      script.onerror = () => resolve(false);
      document.head.appendChild(script);
      window.setTimeout(() => resolve(!!window.supabase?.createClient), 12000);
    });
  }

  async function getClient() {
    const { url, key } = readConfig();
    if (!url || !key) {
      return { error: 'Supabaseの接続情報が空欄です。js/analytics-config.js の supabaseUrl と supabaseAnonKey を確認してください。' };
    }
    if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url)) {
      return { error: 'Project URLの形式が正しくありません。https://xxxx.supabase.co の形にしてください。' };
    }
    const libraryReady = await ensureSupabaseLibrary();
    if (!libraryReady) {
      return { error: 'SupabaseのJavaScriptライブラリを読み込めません。通信・広告ブロック拡張機能を確認して再読み込みしてください。' };
    }
    try {
      if (!client) client = window.supabase.createClient(url, key, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
      });
      return { client };
    } catch (error) {
      console.error('[Fushimi settings] createClient failed:', error);
      return { error: `Supabase初期化エラー：${error?.message || '原因不明'}` };
    }
  }

  function showLogin(message = '') {
    if (loginBox) loginBox.hidden = false;
    if (dashboard) dashboard.hidden = true;
    if (message) showStatus(message, true);
  }

  function renderRatings(rows) {
    const ratings = Array.isArray(rows) ? rows : [];
    const average = ratings.length ? ratings.reduce((sum, row) => sum + Number(row.rating || 0), 0) / ratings.length : 0;
    $('ratingTotal').textContent = String(ratings.length);
    $('ratingAverage').textContent = ratings.length ? `${average.toFixed(2)} / 5` : '—';
    const now = Date.now();
    $('rating14').textContent = String(ratings.filter(row => now - new Date(row.created_at).getTime() <= 14 * 86400000).length);
    $('rating12').textContent = String(ratings.filter(row => now - new Date(row.created_at).getTime() <= 365 * 86400000).length);

    const distribution = $('ratingDistribution');
    distribution.replaceChildren();
    for (let star = 5; star >= 1; star--) {
      const count = ratings.filter(row => Number(row.rating) === star).length;
      const line = document.createElement('div'); line.className = 'rating-row';
      const label = document.createElement('strong'); label.textContent = `${star} ★`;
      const bar = document.createElement('div'); bar.className = 'bar';
      const fill = document.createElement('span'); fill.style.width = `${ratings.length ? count / ratings.length * 100 : 0}%`;
      bar.appendChild(fill);
      const value = document.createElement('span'); value.textContent = String(count);
      line.append(label, bar, value); distribution.appendChild(line);
    }
    const tbody = $('ratingRows'); tbody.replaceChildren();
    ratings.forEach(row => {
      const tr = document.createElement('tr');
      [new Date(row.created_at).toLocaleString(), `${row.rating} ★`, row.language].forEach(value => {
        const td = document.createElement('td'); td.textContent = String(value ?? ''); tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    $('overviewRating').textContent = ratings.length ? `${average.toFixed(2)} ★` : '0';
  }

  async function loadDashboard() {
    if (!client || dashboardLoading) return;
    dashboardLoading = true;
    try {
      showStatus('評価データを読み込んでいます…');
      const { data: userResult, error: userError } = await client.auth.getUser();
      if (userError) throw userError;
      if (!userResult?.user) { showLogin(); return; }
      const { data, error } = await client.from('route_feedback')
        .select('rating,language,created_at').order('created_at', { ascending: false }).limit(100);
      if (error) {
        console.error('[Fushimi settings] ratings query error:', error);
        showLogin(`ログインはできましたが評価を読めません：${error.message}（管理者UUID・RLS・Data APIを確認）`);
        return;
      }
      if (loginBox) loginBox.hidden = true;
      if (dashboard) dashboard.hidden = false;
      showStatus('評価データを読み込みました。');
      renderRatings(data);
    } catch (error) {
      console.error('[Fushimi settings] dashboard error:', error);
      showLogin(`確認エラー：${error?.message || 'ログイン状態を確認できません'}`);
    } finally {
      dashboardLoading = false;
    }
  }

  async function handleLogin(event) {
    event?.preventDefault?.();
    if (busy) return;
    // Immediate visible acknowledgement confirms the click handler is active.
    showStatus('ログインボタンを受け取りました。接続を確認しています…');
    const email = String($('adminEmail')?.value || '').trim();
    const password = String($('adminPassword')?.value || '');
    if (!email || !password) { showStatus('メールアドレスとパスワードを入力してください。', true); return; }

    setBusy(true);
    try {
      const initialized = await getClient();
      if (!initialized.client) { showStatus(initialized.error || 'Supabaseに接続できません。', true); return; }
      client = initialized.client;
      showStatus('Supabaseにログインしています…');
      const attempt = client.auth.signInWithPassword({ email, password });
      const timeout = new Promise((_, reject) => window.setTimeout(() => reject(new Error('接続がタイムアウトしました。ページを再読み込みし、通信状態を確認してください。')), 20000));
      const { error } = await Promise.race([attempt, timeout]);
      if (error) {
        console.error('[Fushimi settings] login error:', error);
        const message = /invalid login credentials/i.test(error.message || '')
          ? 'ログインできません。メールアドレスとパスワードを確認してください。'
          : `ログインエラー：${error.message || '認証に失敗しました'}`;
        showStatus(message, true);
        return;
      }
      showStatus('ログイン成功。評価を読み込んでいます…');
      await loadDashboard();
    } catch (error) {
      console.error('[Fushimi settings] login exception:', error);
      showStatus(`通信エラー：${error?.message || 'Supabaseへ接続できません'}`, true);
    } finally {
      setBusy(false);
    }
  }

  // Expose a direct handler used by the HTML button as a fallback if event setup is delayed.
  window.fushimiAdminLogin = handleLogin;
  loginButton?.addEventListener('click', handleLogin);
  $('adminPassword')?.addEventListener('keydown', event => { if (event.key === 'Enter') handleLogin(event); });
  $('adminEmail')?.addEventListener('keydown', event => { if (event.key === 'Enter') $('adminPassword')?.focus(); });

  logoutButton?.addEventListener('click', async () => {
    try { if (client) await client.auth.signOut(); showLogin('ログアウトしました。'); }
    catch (error) { showStatus(`ログアウトエラー：${error?.message || '処理に失敗しました'}`, true); }
  });

  // Tab handling remains usable even if Supabase cannot be reached.
  document.querySelectorAll('[data-tab]').forEach(button => {
    button.addEventListener('click', () => {
      document.querySelectorAll('[data-tab]').forEach(item => item.setAttribute('aria-selected', String(item === button)));
      document.querySelectorAll('[data-panel]').forEach(panel => { panel.hidden = panel.dataset.panel !== button.dataset.tab; });
      const frame = document.querySelector(`[data-panel="${button.dataset.tab}"] iframe`);
      if (frame && !frame.dataset.loaded) { frame.src = frame.dataset.src; frame.dataset.loaded = '1'; }
    });
  });

  // Initialize opportunistically; login still performs a fresh check on click.
  showStatus('メールアドレスとパスワードを入力してログインしてください。');
  getClient().then(result => {
    if (result.client) {
      client = result.client;
      client.auth.onAuthStateChange((_event, session) => {
        if (session?.user) loadDashboard();
        else showLogin();
      });
      loadDashboard();
    } else {
      // Do not disable the button; the same diagnostic will be repeated on click.
      console.warn('[Fushimi settings] Supabase not ready:', result.error);
      showStatus(result.error, true);
    }
  }).catch(error => {
    console.error('[Fushimi settings] initialization failed:', error);
    showStatus(`初期化エラー：${error?.message || '不明なエラー'}`, true);
  });
})();
