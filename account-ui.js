(function(){
  "use strict";
  const app=window.Bailey,$=id=>document.getElementById(id);
  if(!app||!$("auth-form"))return;
  let mode="signin", screen="auth", busy=false;
  function message(s,error){const el=$("account-message");el.textContent=s;el.className="form-message"+(error?" error":"");el.hidden=!s;}
  function show(){
    const signed=!!app.user(), recovery=app.recovery();
    $("config-notice").hidden=app.configured;
    $("auth-forms").hidden=!app.configured||signed||screen!=="auth";
    $("reset-form").hidden=!app.configured||signed||screen!=="reset";
    $("password-form").hidden=!app.configured||!recovery;
    $("signed-in").hidden=!signed||recovery;
    $("signed-email").textContent=signed?app.user().email:"";
    $("sync-status").textContent=app.status();
    document.querySelectorAll("[data-mode]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.mode===mode)));
    $("form-title").textContent=mode==="signin"?"Sign in":"Create account";
    $("auth-submit").textContent=mode==="signin"?"Sign in":"Create account";
    $("password").autocomplete=mode==="signin"?"current-password":"new-password";
  }
  async function run(fn){
    if(busy)return;busy=true;document.querySelectorAll("#account-panel button").forEach(b=>b.disabled=true);message("");
    try{await fn();}catch(e){message(e.name==="AbortError"?"The account service took too long. Try again.":e.message||"Something went wrong. Try again.",true);}
    finally{busy=false;document.querySelectorAll("#account-panel button").forEach(b=>b.disabled=false);show();}
  }
  document.querySelectorAll("[data-mode]").forEach(b=>b.addEventListener("click",()=>{mode=b.dataset.mode;message("");show();}));
  $("forgot").addEventListener("click",()=>{screen="reset";$("reset-email").value=$("email").value;message("");show();$("reset-email").focus();});
  $("back-signin").addEventListener("click",()=>{screen="auth";mode="signin";message("");show();});
  $("auth-form").addEventListener("submit",e=>{e.preventDefault();run(async()=>{
    const email=$("email").value.trim(), password=$("password").value;
    if(mode==="signin"){await app.signIn(email,password);message("Signed in. Your progress is ready.");}
    else{const active=await app.signUp(email,password);message(active?"Account created and signed in.":"If confirmation is required, check your email for the account link.");}
    $("password").value="";
  });});
  $("reset-form").addEventListener("submit",e=>{e.preventDefault();run(async()=>{await app.reset($("reset-email").value.trim());screen="auth";mode="signin";message("If an account exists for that email, a reset link has been sent.");});});
  $("password-form").addEventListener("submit",e=>{e.preventDefault();run(async()=>{await app.updatePassword($("new-password").value);$("new-password").value="";message("Password updated.");});});
  $("sync-now").addEventListener("click",()=>run(async()=>{await app.sync();message("Progress synced.");}));
  $("import-guest").addEventListener("click",()=>run(async()=>{await app.importGuest();message("Guest progress imported and synced.");}));
  $("signout").addEventListener("click",()=>run(async()=>{await app.signOut();screen="auth";mode="signin";message("Signed out on this device.");}));
  document.addEventListener("bailey:auth",show);document.addEventListener("bailey:sync",show);
  show();app.ready.then(()=>{show();if(app.error())message(app.error(),true);});
})();

