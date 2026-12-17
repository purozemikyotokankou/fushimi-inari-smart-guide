(() => {
  'use strict';
  const cfg = window.FUSHIMI_ANALYTICS_CONFIG || {};
  const code = String(cfg.goatCounterCode || '').trim();
  const output = document.querySelectorAll('[data-visitor-count]');
  if (!code) { output.forEach(el => el.textContent = '設定後に表示'); return; }
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://' + encodeURIComponent(code) + '. goatcounter.com/count.js'.replace(' ', '');
  script.dataset.goatcounter = 'https://' + code + '.goatcounter.com/count';
  script.onload = async () => {
    try {
      const res = await fetch('https://' + code + '.goatcounter.com/counter/' + encodeURIComponent(location.pathname) + '.json');
      if (!res.ok) throw new Error('counter unavailable');
      const data = await res.json();
      const count = Number(data.count ?? data.count_unique ?? data.count_total);
      output.forEach(el => el.textContent = Number.isFinite(count) ? count.toLocaleString() : '集計中');
    } catch (_) { output.forEach(el => el.textContent = '集計中'); }
  };
  script.onerror = () => output.forEach(el => el.textContent = '集計中');
  document.head.appendChild(script);
})();
