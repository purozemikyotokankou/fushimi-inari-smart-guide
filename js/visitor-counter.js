(() => {
  'use strict';
  const cfg = window.FUSHIMI_ANALYTICS_CONFIG || {};
  const code = String(cfg.goatCounterCode || '').trim();
  const output = document.querySelectorAll('[data-visitor-count]');
  if (!code) { output.forEach(el => el.textContent = '設定後に表示'); return; }

  const endpoint = 'https://' + code + '.goatcounter.com';
  const script = document.createElement('script');
  script.async = true;
  // GoatCounter公式のcount.js配信元。集計先はdata-goatcounterで指定する。
  script.src = 'https://gc.zgo.at/count.js';
  script.dataset.goatcounter = endpoint + '/count';
  script.onload = async () => {
    try {
      // TOTALはページ単位ではなく、サイト全体の合計。
      const res = await fetch(endpoint + '/counter/TOTAL.json', { credentials: 'omit' });
      if (!res.ok) throw new Error('counter unavailable');
      const data = await res.json();
      const raw = data.count ?? data.count_unique ?? data.count_total;
      const count = typeof raw === 'number' ? raw : Number(String(raw ?? '').replace(/,/g, ''));
      output.forEach(el => el.textContent = Number.isFinite(count) ? count.toLocaleString() : '集計中');
    } catch (_) {
      output.forEach(el => el.textContent = '集計中');
    }
  };
  script.onerror = () => output.forEach(el => el.textContent = '読み込み失敗');
  document.head.appendChild(script);
})();
