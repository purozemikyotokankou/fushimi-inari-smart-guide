(() => {
  'use strict';
  const cfg = window.FUSHIMI_ANALYTICS_CONFIG || {};
  const dialog = document.getElementById('routeFeedbackDialog');
  if (!dialog) return;
  const stars = [...dialog.querySelectorAll('[data-rating]')];
  const status = document.getElementById('routeFeedbackStatus');
  const title = document.getElementById('routeFeedbackTitle');
  const desc = document.getElementById('routeFeedbackDescription');
  const lang = () => (document.getElementById('languageSelect')?.value || document.documentElement.lang || 'ja').slice(0,2).toLowerCase();
  const words = {
    ja:{title:'ルート案内はいかがでしたか？',desc:'星を押して評価してください。',thanks:'評価ありがとうございます！',error:'送信できませんでした。時間をおいて再度お試しください。',skip:'あとで'},
    en:{title:'How was your route guidance?',desc:'Tap a star to rate your experience.',thanks:'Thank you for your feedback!',error:'Could not submit. Please try again later.',skip:'Later'},
    zh:{title:'路线导航体验如何？',desc:'请点击星星进行评价。',thanks:'感谢您的评价！',error:'提交失败，请稍后重试。',skip:'稍后'},
    ko:{title:'경로 안내는 어떠셨나요?',desc:'별을 눌러 평가해 주세요.',thanks:'평가해 주셔서 감사합니다!',error:'전송하지 못했습니다. 잠시 후 다시 시도해 주세요.',skip:'나중에'}
  };
  let sending=false;
  function open(){const t=words[lang()]||words.ja;title.textContent=t.title;desc.textContent=t.desc;status.textContent='';sending=false;dialog.classList.remove('is-sending');stars.forEach(b=>{b.classList.remove('is-active');b.disabled=false;});dialog.hidden=false;}
  function close(){dialog.hidden=true;}
  window.addEventListener('fushimi:route-feedback-open',open);
  dialog.querySelectorAll('[data-feedback-close]').forEach(b=>b.addEventListener('click',close));
  document.getElementById('routeFeedbackSkip')?.addEventListener('click',close);
  stars.forEach(btn=>btn.addEventListener('click',async()=>{
    if(sending)return; const rating=Number(btn.dataset.rating); stars.forEach(s=>s.classList.toggle('is-active',Number(s.dataset.rating)<=rating));
    const t=words[lang()]||words.ja; const url=String(cfg.supabaseUrl||'').replace(/\/$/,''); const key=String(cfg.supabaseAnonKey||'');
    if(!url||!key){status.textContent=t.thanks+'（保存先の設定後に集計されます）';setTimeout(close,1800);return;}
    sending=true;status.textContent='…';
    try{
      const response=await fetch(url+'/rest/v1/route_feedback',{method:'POST',headers:{'Content-Type':'application/json','apikey':key,'Authorization':'Bearer '+key,'Prefer':'return=minimal'},body:JSON.stringify({rating,language:lang(),completion_id:(window.crypto?.randomUUID ? window.crypto.randomUUID() : ('rf-'+Date.now()+'-'+Math.random().toString(16).slice(2)))})});
      if(!response.ok)throw new Error('submit failed');status.textContent=t.thanks;setTimeout(close,1600);
    }catch(_){status.textContent=t.error;}finally{sending=false;}
  }));
})();
