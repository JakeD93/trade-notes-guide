(function(){
  "use strict";
  const cfg=window.BAILEY_AUTH_CONFIG||{}, url=String(cfg.url||"").replace(/\/$/,""), key=String(cfg.publishableKey||"");
  const configured=/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)&&/^sb_publishable_[A-Za-z0-9_-]+$/.test(key);
  const SESSION="bailey.session.v1", GUEST="bailey.guest.v1", PREFIX="bailey.user.v1.", RECOVERY="bailey.recovery.v1";
  const ids=new Set((window.BaileyCatalog||[]).map(x=>x.id));
  const read=k=>{try{return JSON.parse(localStorage.getItem(k)||"null");}catch(e){return null;}};
  const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){return false;}};
  const remove=k=>{try{localStorage.removeItem(k);}catch(e){}};
  const emit=name=>document.dispatchEvent(new Event("bailey:"+name));
  const blank=()=>({position:0,attempts:0,firstTry:0,misses:0,completedAt:null,updatedAt:null});
  function clean(s){
    if(!s||typeof s!=="object")return blank();
    const n=(v,max)=>Number.isInteger(v)?Math.min(max,Math.max(0,v)):0;
    const position=n(s.position,6), attempts=Math.max(position,n(s.attempts,100000));
    return {position,attempts,firstTry:Math.min(position,n(s.firstTry,6)),misses:position===6?0:n(s.misses,100000),
      completedAt:position===6?(typeof s.completedAt==="string"?s.completedAt:new Date().toISOString()):null,
      updatedAt:typeof s.updatedAt==="string"?s.updatedAt:null};
  }
  function better(a,b){a=clean(a);b=clean(b);return b.position>a.position||(b.position===a.position&&b.attempts>a.attempts)?b:a;}
  function cleanMap(m){const out={};if(m&&typeof m==="object")Object.keys(m).forEach(id=>{if(ids.has(id))out[id]=clean(m[id]);});return out;}
  function merge(a,b){const out=cleanMap(a);Object.entries(cleanMap(b)).forEach(([id,s])=>{out[id]=better(out[id],s);});return out;}
  let session=configured?read(SESSION):null, cloudReady=false, status=configured?"Starting":"Account sync not configured", data=cleanMap(read(session&&session.user?PREFIX+session.user.id:GUEST));
  let recovery=false, callbackError="", queue=Promise.resolve();
  async function req(path,method,body,token){
    if(!configured)throw new Error("Account sync is not configured yet.");
    const headers={apikey:key,"Content-Type":"application/json"};
    if(token)headers.Authorization="Bearer "+token;
    const ctl=new AbortController(), timer=setTimeout(()=>ctl.abort(),15000);
    try{
      const res=await fetch(url+path,{method:method||"GET",headers,body:body===undefined?undefined:JSON.stringify(body),signal:ctl.signal});
      const raw=await res.text();let value=null;try{value=raw?JSON.parse(raw):null;}catch(e){}
      if(!res.ok){const err=new Error((value&&(value.msg||value.message||value.error_description||value.error))||"Account service request failed.");err.status=res.status;throw err;}
      return value;
    }finally{clearTimeout(timer);}
  }
  function saveSession(s){
    if(!s||!s.access_token||!s.refresh_token||!s.user||!s.user.id)throw new Error("The account service did not return a valid session.");
    session={access_token:s.access_token,refresh_token:s.refresh_token,expires_at:s.expires_at||Math.floor(Date.now()/1000)+(s.expires_in||3600),user:{id:s.user.id,email:s.user.email||""}};
    write(SESSION,session);
  }
  function saveData(){return write(session&&session.user?PREFIX+session.user.id:GUEST,data);}
  function setStatus(s){status=s;emit("sync");}
  function clearSession(){session=null;cloudReady=false;remove(SESSION);data=cleanMap(read(GUEST));}
  async function token(){
    if(!session)throw new Error("Sign in again to sync.");
    if(session.expires_at>Math.floor(Date.now()/1000)+60)return session.access_token;
    const refresh=async()=>{
      const latest=read(SESSION);
      if(latest&&latest.user&&session.user&&latest.user.id===session.user.id&&latest.expires_at>Math.floor(Date.now()/1000)+60){session=latest;return session.access_token;}
      const s=await req("/auth/v1/token?grant_type=refresh_token","POST",{refresh_token:session.refresh_token});saveSession(s);return session.access_token;
    };
    return navigator.locks?navigator.locks.request("bailey-auth-refresh",refresh):refresh();
  }
  async function mergeRemote(id,s){
    await req("/rest/v1/rpc/merge_learning_progress","POST",{p_lesson_id:id,p_position:s.position,p_attempts:s.attempts,p_first_try:s.firstTry,p_misses:s.misses},await token());
  }
  async function syncAll(){
    if(!session||!cloudReady)return;
    setStatus("Syncing");
    try{
      const rows=await req("/rest/v1/learning_progress?select=lesson_id,position,attempts,first_try,misses,completed_at,updated_at","GET",undefined,await token());
      const remote={};(rows||[]).forEach(r=>{if(ids.has(r.lesson_id))remote[r.lesson_id]={position:r.position,attempts:r.attempts,firstTry:r.first_try,misses:r.misses,completedAt:r.completed_at,updatedAt:r.updated_at};});
      data=merge(data,remote);saveData();
      for(const [id,s] of Object.entries(data)){
        const r=remote[id];if(!r||better(r,s).position!==clean(r).position||better(r,s).attempts!==clean(r).attempts)await mergeRemote(id,s);
      }
      setStatus("Synced");emit("progress");
    }catch(e){setStatus("Sync unavailable · saved on this device");throw e;}
  }
  function scheduleSync(){
    if(!session||!cloudReady)return;
    queue=queue.catch(()=>{}).then(()=>syncAll()).catch(()=>{});
  }
  async function activate(s){
    saveSession(s);cloudReady=true;data=cleanMap(read(PREFIX+session.user.id));emit("auth");emit("progress");
    await syncAll().catch(()=>{});
  }
  async function boot(){
    if(!configured){setStatus("Account sync not configured");return;}
    const fragment=new URLSearchParams(location.hash.slice(1));
    if(fragment.has("access_token")||fragment.has("error_description")){
      const access=fragment.get("access_token"),refresh=fragment.get("refresh_token");
      recovery=fragment.get("type")==="recovery";callbackError=fragment.get("error_description")||"";
      history.replaceState(null,"",location.pathname+location.search);
      if(access&&refresh){
        try{
          const user=await req("/auth/v1/user","GET",undefined,access);
          await activate({access_token:access,refresh_token:refresh,expires_in:Number(fragment.get("expires_in"))||3600,user});
          if(recovery)try{sessionStorage.setItem(RECOVERY,"1");}catch(e){}
        }catch(e){callbackError="This account link could not be verified. Request a new link.";clearSession();}
      }
    }else if(session&&session.user){
      try{
        const access=await token();const user=await req("/auth/v1/user","GET",undefined,access);
        if(!user||user.id!==session.user.id)throw Object.assign(new Error("Session expired."),{status:401});
        cloudReady=true;await syncAll().catch(()=>{});
      }catch(e){
        if(e.status===400||e.status===401||e.status===403){clearSession();setStatus("Please sign in again");}
        else setStatus("Offline · saved on this device");
      }
    }else setStatus("Guest progress on this device");
    try{recovery=recovery||sessionStorage.getItem(RECOVERY)==="1";}catch(e){}
    emit("auth");emit("progress");
  }
  const ready=boot().catch(()=>{setStatus("Account service unavailable");});
  const redirect=()=>new URL("account.html",location.href).href.split("#")[0].split("?")[0];
  const api={
    ready,configured,user:()=>session&&session.user?{...session.user}:null,status:()=>status,
    recovery:()=>recovery,error:()=>callbackError,
    get:id=>clean(data[id]),all:()=>cleanMap(data),
    save:(id,s)=>{
      if(!ids.has(id))return;
      const next=clean({...s,updatedAt:new Date().toISOString()});data[id]=better(data[id],next);saveData();emit("progress");scheduleSync();
    },
    signIn:async(email,password)=>{await ready;const s=await req("/auth/v1/token?grant_type=password","POST",{email,password});await activate(s);},
    signUp:async(email,password)=>{await ready;const s=await req("/auth/v1/signup?redirect_to="+encodeURIComponent(redirect()),"POST",{email,password});if(s&&s.access_token){await activate(s);return true;}return false;},
    reset:async email=>{await ready;await req("/auth/v1/recover?redirect_to="+encodeURIComponent(redirect()),"POST",{email});},
    updatePassword:async password=>{await req("/auth/v1/user","PUT",{password},await token());recovery=false;try{sessionStorage.removeItem(RECOVERY);}catch(e){}emit("auth");},
    importGuest:async()=>{if(!session)throw new Error("Sign in first.");data=merge(data,read(GUEST));saveData();emit("progress");await syncAll();},
    sync:async()=>{if(!session)return;if(!cloudReady){const user=await req("/auth/v1/user","GET",undefined,await token());if(user.id!==session.user.id)throw new Error("Sign in again.");cloudReady=true;}await syncAll();},
    signOut:async()=>{await ready;await queue.catch(()=>{});if(session&&cloudReady)await syncAll().catch(()=>{});const old=session;if(status==="Synced"&&old&&old.user)remove(PREFIX+old.user.id);clearSession();recovery=false;try{sessionStorage.removeItem(RECOVERY);}catch(e){}setStatus("Guest progress on this device");emit("auth");emit("progress");if(old&&configured)await req("/auth/v1/logout?scope=local","POST",{},old.access_token).catch(()=>{});}
  };
  window.Bailey=api;
  window.addEventListener("online",()=>{if(session)api.sync().catch(()=>{});});
  window.addEventListener("storage",e=>{if(e.key===SESSION){location.reload();return;}const expected=session&&session.user?PREFIX+session.user.id:GUEST;if(e.key===expected){data=merge(data,read(expected));emit("progress");}});
})();

