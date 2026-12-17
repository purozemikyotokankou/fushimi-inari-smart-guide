(() => {
'use strict';
const cfg=window.FUSHIMI_ANALYTICS_CONFIG||{};
document.querySelectorAll('[data-tab]').forEach(btn=>btn.addEventListener('click',()=>{
 document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-selected',String(b===btn)));
 document.querySelectorAll('[data-panel]').forEach(p=>p.hidden=p.dataset.panel!==btn.dataset.tab);
 const frame=document.querySelector('[data-panel="'+btn.dataset.tab+'"] iframe');if(frame&&!frame.dataset.loaded){frame.src=frame.dataset.src;frame.dataset.loaded='1';}
}));
const client=window.supabase&&cfg.supabaseUrl&&cfg.supabaseAnonKey?window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey):null;
const loginBox=document.getElementById('loginBox'),dash=document.getElementById('ratingDashboard'),status=document.getElementById('loginStatus');
if(!client){status.textContent='SupabaseのURLとanonキーを js/analytics-config.js に設定してください。';return;}
async function load(){const {data:{user}}=await client.auth.getUser();if(!user){loginBox.hidden=false;dash.hidden=true;return;}loginBox.hidden=true;dash.hidden=false;
 const {data,error}=await client.from('route_feedback').select('rating,language,created_at').order('created_at',{ascending:false}).limit(100);
 if(error){status.textContent='評価を読み込めません。管理者登録とRLS設定を確認してください。';dash.hidden=true;loginBox.hidden=false;return;}
 const rows=data||[];const avg=rows.length?rows.reduce((a,r)=>a+r.rating,0)/rows.length:0;
 document.getElementById('ratingTotal').textContent=rows.length;document.getElementById('ratingAverage').textContent=rows.length?avg.toFixed(2)+' / 5':'—';
 const now=Date.now();document.getElementById('rating14').textContent=rows.filter(r=>now-new Date(r.created_at).getTime()<=14*86400000).length;document.getElementById('rating12').textContent=rows.filter(r=>now-new Date(r.created_at).getTime()<=365*86400000).length;
 const dist=document.getElementById('ratingDistribution');dist.innerHTML='';for(let n=5;n>=1;n--){const count=rows.filter(r=>r.rating===n).length;const row=document.createElement('div');row.className='rating-row';row.innerHTML='<strong>'+n+' ★</strong><div class="bar"><span style="width:'+(rows.length?count/rows.length*100:0)+'%"></span></div><span>'+count+'</span>';dist.appendChild(row);}
 const tbody=document.getElementById('ratingRows');tbody.replaceChildren();rows.forEach(r=>{const tr=document.createElement('tr');[new Date(r.created_at).toLocaleString(),r.rating+' ★',r.language].forEach(v=>{const td=document.createElement('td');td.textContent=v;tr.appendChild(td);});tbody.appendChild(tr);});document.getElementById('overviewRating').textContent=rows.length?avg.toFixed(2)+' ★':'0';
}
document.getElementById('adminLogin').addEventListener('click',async()=>{status.textContent='ログイン中…';const {error}=await client.auth.signInWithPassword({email:document.getElementById('adminEmail').value,password:document.getElementById('adminPassword').value});status.textContent=error?'ログインできません。認証情報を確認してください。':'';if(!error)load();});
document.getElementById('adminLogout').addEventListener('click',async()=>{await client.auth.signOut();load();});client.auth.onAuthStateChange(()=>load());load();
})();
