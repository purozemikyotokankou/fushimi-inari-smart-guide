/* Fushimi Inari Smart Guide — GoatCounter site-wide page-view counter (v238) */
(() => {
  'use strict';

  const output = document.querySelectorAll('[data-visitor-count]');
  const show = (message) => output.forEach((element) => {
    element.textContent = message;
  });

  const config = window.FUSHIMI_ANALYTICS_CONFIG || {};
  const siteCode = String(config.goatCounterCode || '').trim();
  if (!siteCode) {
    show('設定を確認してください');
    return;
  }

  const endpoint = `https://${siteCode}.goatcounter.com`;
  // A fixed virtual path lets all tracked pages contribute to one site-wide total.
  // This intentionally groups page views instead of retaining per-page breakdowns.
  const aggregatePath = '/fushimi-site-total';
  const maxAttempts = 4;
  let attempt = 0;
  let finished = false;

  show('集計データを取得中…');

  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://gc.zgo.at/count.js';
  script.dataset.goatcounter = `${endpoint}/count`;
  script.dataset.goatcounterSettings = JSON.stringify({ path: aggregatePath });

  const finishWithError = (message) => {
    if (finished) return;
    finished = true;
    show(message);
  };

  const fetchCount = async () => {
    if (finished) return;
    attempt += 1;

    try {
      const currentPath = window.goatcounter?.get_data?.()?.p || aggregatePath;
      const countUrl = `${endpoint}/counter/${encodeURIComponent(currentPath)}.json`;
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 8000);
      let response;
      try {
        response = await fetch(countUrl, {
          method: 'GET',
          credentials: 'omit',
          cache: 'no-store',
          signal: controller.signal
        });
      } finally {
        window.clearTimeout(timeoutId);
      }

      // GoatCounter persists page views in the background. Retry briefly if
      // this is the first visit and the virtual path has not been created yet.
      if (response.status === 404 && attempt < maxAttempts) {
        show('初回集計を反映中…');
        window.setTimeout(fetchCount, 5000);
        return;
      }
      if (response.status === 403) {
        finishWithError('カウンター表示許可を確認');
        return;
      }
      if (!response.ok) {
        finishWithError(`集計を取得できません（HTTP ${response.status}）`);
        return;
      }

      const data = await response.json();
      const count = data.count ?? data.count_unique;
      if (count === undefined || count === null || String(count).trim() === '') {
        finishWithError('集計データがありません');
        return;
      }
      finished = true;
      show(typeof count === 'number' ? count.toLocaleString() : String(count));
    } catch (error) {
      if (attempt < maxAttempts) {
        show('集計データを再取得中…');
        window.setTimeout(fetchCount, 4000);
        return;
      }
      const message = error?.name === 'AbortError'
        ? '集計サーバーの応答がありません'
        : '通信できません（通信制限を確認）';
      finishWithError(message);
    }
  };

  script.onload = () => {
    // Let GoatCounter finish setting up its page-view request first.
    window.setTimeout(fetchCount, 1200);
  };
  script.onerror = () => finishWithError('カウンターの読み込みに失敗');
  document.head.appendChild(script);
})();
