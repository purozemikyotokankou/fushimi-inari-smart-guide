(() => {
  'use strict';
  const cfg = window.FUSHIMI_ANALYTICS_CONFIG || {};
  let client = null;
  let readyPromise = null;
  const LANG = () => (localStorage.getItem('language') || document.documentElement.lang || 'ja').slice(0,2);
  const T = {
    ja:{title:'管理者ログイン',sub:'伏見稲荷スマートガイド 管理エリア',email:'メールアドレス',password:'パスワード',login:'ログイン',logging:'ログイン中…',checking:'管理者権限を確認しています…',logout:'ログアウト',denied:'このアカウントには管理者権限がありません。',config:'管理者接続設定を確認してください。',bad:'メールアドレスまたはパスワードが正しくありません。',network:'接続できませんでした。通信状態を確認してください。'},
    en:{title:'Admin sign in',sub:'Fushimi Inari Smart Guide · Admin Area',email:'Email address',password:'Password',login:'Sign in',logging:'Signing in…',checking:'Checking administrator access…',logout:'Sign out',denied:'This account does not have administrator access.',config:'Please check the admin connection settings.',bad:'The email or password is incorrect.',network:'Could not connect. Please check your connection.'},
    zh:{title:'管理员登录',sub:'伏见稻荷智能导览 · 管理区域',email:'电子邮箱',password:'密码',login:'登录',logging:'正在登录…',checking:'正在确认管理员权限…',logout:'退出登录',denied:'此账户没有管理员权限。',config:'请检查管理员连接设置。',bad:'邮箱或密码不正确。',network:'无法连接，请检查网络。'},
    ko:{title:'관리자 로그인',sub:'후시미이나리 스마트 가이드 · 관리자 영역',email:'이메일 주소',password:'비밀번호',login:'로그인',logging:'로그인 중…',checking:'관리자 권한을 확인하는 중…',logout:'로그아웃',denied:'이 계정에는 관리자 권한이 없습니다.',config:'관리자 연결 설정을 확인해 주세요.',bad:'이메일 또는 비밀번호가 올바르지 않습니다.',network:'연결할 수 없습니다. 네트워크를 확인해 주세요.'}
  };
  const tr=()=>T[LANG()]||T.ja;
  function ensureLibrary(){
    if(window.supabase?.createClient) return Promise.resolve(true);
    return new Promise(resolve=>{
      const old=document.querySelector('script[data-admin-supabase]');
      if(old){old.addEventListener('load',()=>resolve(!!window.supabase?.createClient),{once:true});old.addEventListener('error',()=>resolve(false),{once:true});return;}
      const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';s.async=true;s.dataset.adminSupabase='1';
      s.onload=()=>resolve(!!window.supabase?.createClient);s.onerror=()=>resolve(false);document.head.appendChild(s);
      setTimeout(()=>resolve(!!window.supabase?.createClient),12000);
    });
  }
  async function getClient(){
    if(client) return client;
    const url=String(cfg.supabaseUrl||'').trim().replace(/\/$/,'');
    const key=String(cfg.supabaseAnonKey||'').trim();
    if(!url||!key) throw new Error('CONFIG');
    if(!(await ensureLibrary())) throw new Error('LIBRARY');
    client=window.supabase.createClient(url,key,{auth:{storageKey:'sb-jeuuzedqexhhthtnyepb-auth-token',storage:window.localStorage,persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
    return client;
  }
  function makeGate(){
    let gate=document.getElementById('fushimiAdminGate'); if(gate) return gate;
    gate=document.createElement('div'); gate.id='fushimiAdminGate';
    gate.innerHTML=`<div class="fag-backdrop"></div><section class="fag-card" role="dialog" aria-modal="true"><div class="fag-mark">⛩</div><div class="fag-kicker">FUSHIMI INARI</div><h1 data-fag-title></h1><p data-fag-sub></p><form id="fagForm"><label><span data-fag-email-label></span><input id="fagEmail" type="email" autocomplete="username" required></label><label><span data-fag-password-label></span><input id="fagPassword" type="password" autocomplete="current-password" required></label><button id="fagSubmit" type="submit"></button><p id="fagStatus" role="status" aria-live="polite"></p></form></section>`;
    document.body.appendChild(gate); return gate;
  }
  function renderGate(gate,status=''){
    const t=tr(); gate.querySelector('[data-fag-title]').textContent=t.title;gate.querySelector('[data-fag-sub]').textContent=t.sub;
    gate.querySelector('[data-fag-email-label]').textContent=t.email;gate.querySelector('[data-fag-password-label]').textContent=t.password;gate.querySelector('#fagSubmit').textContent=t.login;
    if(status) gate.querySelector('#fagStatus').textContent=status;
  }
  async function isAdmin(c){
    const {data:{user},error}=await c.auth.getUser(); if(error) throw error; if(!user) return null;
    const q=await c.from('feedback_admins').select('user_id').eq('user_id',user.id).maybeSingle();
    if(q.error) throw q.error; return q.data ? user : false;
  }
  async function signIn(email,password,gate){
    const t=tr(), status=gate.querySelector('#fagStatus'), btn=gate.querySelector('#fagSubmit');
    btn.disabled=true;btn.textContent=t.logging;status.textContent=t.checking;
    try{
      const c=await getClient();
      const {error}=await c.auth.signInWithPassword({email,password});
      if(error){status.textContent=/invalid login credentials/i.test(error.message||'')?t.bad:(error.message||t.network);return false;}
      const admin=await isAdmin(c);
      if(!admin){await c.auth.signOut();status.textContent=t.denied;return false;}
      localStorage.setItem('fushimi-admin-portal-authenticated','1'); gate.remove(); document.documentElement.classList.remove('fushimi-admin-locked'); window.dispatchEvent(new CustomEvent('fushimi:admin-ready',{detail:{user:admin}})); return true;
    }catch(e){status.textContent=e?.message==='CONFIG'||e?.message==='LIBRARY'?t.config:(e?.message||t.network);return false;}
    finally{btn.disabled=false;btn.textContent=t.login;}
  }
  async function requireAdmin(options={}){
    const showGate = options.showGate !== false;
    if(!document.body){ await new Promise(resolve=>document.addEventListener('DOMContentLoaded',resolve,{once:true})); }
    // The main settings portal owns the login form. It checks an existing
    // session silently and otherwise shows its single central login panel.
    let admin = null;
    try { const c=await getClient(); admin=await isAdmin(c); }
    catch(e) { if(!showGate) return false; }
    if(admin){
      localStorage.setItem('fushimi-admin-portal-authenticated','1');
      document.documentElement.classList.remove('fushimi-admin-locked');
      window.dispatchEvent(new CustomEvent('fushimi:admin-ready',{detail:{user:admin}}));
      return true;
    }
    if(!showGate){ localStorage.removeItem('fushimi-admin-portal-authenticated'); return false; }
    localStorage.removeItem('fushimi-admin-portal-authenticated');
    const gate=makeGate(); gate.style.display='grid'; renderGate(gate,tr().checking);
    document.documentElement.classList.add('fushimi-admin-locked');
    if(!document.getElementById('fushimi-admin-gate-style')){
      const style=document.createElement('style');style.id='fushimi-admin-gate-style';style.textContent=`#fushimiAdminGate{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:20px;font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}.fag-backdrop{position:absolute;inset:0;background:linear-gradient(135deg,#201b19e8,#5b2d22e8);backdrop-filter:blur(18px)}.fag-card{position:relative;width:min(430px,100%);padding:30px;border:1px solid #ffffff55;border-radius:30px;background:#fffffff5;box-shadow:0 30px 100px #0007;color:#24201e}.fag-mark{width:52px;height:52px;border-radius:17px;display:grid;place-items:center;background:#f7e5df;font-size:25px}.fag-kicker{margin-top:18px;font-size:10px;letter-spacing:.2em;font-weight:900;color:#a04b36}.fag-card h1{margin:6px 0 5px;font-size:26px;letter-spacing:-.04em}.fag-card>p{margin:0 0 20px;color:#756d68;font-size:13px}.fag-card label{display:block;margin:12px 0}.fag-card label span{display:block;margin:0 0 6px;font-size:12px;font-weight:800}.fag-card input{width:100%;padding:13px 14px;border:1px solid #ddd3cf;border-radius:14px;background:#fff;outline:none}.fag-card input:focus{border-color:#b34a35;box-shadow:0 0 0 4px #b34a3515}.fag-card button{width:100%;margin-top:7px;border:0;border-radius:15px;padding:13px 16px;background:linear-gradient(135deg,#9e3d2f,#c65c38);color:#fff;font-weight:900;cursor:pointer}.fag-card button:disabled{opacity:.6;cursor:wait}.fag-card #fagStatus{min-height:20px;margin:12px 0 0;color:#756d68;font-size:12px;line-height:1.5}`;document.head.appendChild(style);
    }
    const form=gate.querySelector('#fagForm'); if(!form.dataset.bound){form.dataset.bound='1';form.addEventListener('submit',e=>{e.preventDefault();signIn(gate.querySelector('#fagEmail').value.trim(),gate.querySelector('#fagPassword').value,gate);});}
    return false;
  }
  window.FushimiAdminAuth={getClient,requireAdmin,isAdmin,logout:async()=>{localStorage.removeItem('fushimi-admin-portal-authenticated');try{if(client)await client.auth.signOut();else{const c=await getClient();await c.auth.signOut();}location.reload();}catch(e){location.reload();}}};
  const isSettingsPortal = /(?:^|\/)settings\.html$/i.test(location.pathname);
  window.FushimiAdminAuthReady = requireAdmin({showGate:!isSettingsPortal});
})();
