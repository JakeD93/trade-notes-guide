(function(){
  "use strict";
  const paths = {
    home:'<path d="m3 10 9-7 9 7v10H5V10"/><path d="M9 20v-7h6v7"/>',
    book:'<path d="M3 5c4-1 7 0 9 2 2-2 5-3 9-2v14c-4-1-7 0-9 2-2-2-5-3-9-2z"/><path d="M12 7v14"/>',
    trend:'<path d="m3 17 6-6 4 4 8-10"/><path d="M15 5h6v6"/>',
    plan:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M8 9h8M8 13h8M8 17h5"/>',
    shield:'<path d="M12 3 4 6v6c0 5 4 8 8 10 4-2 8-5 8-10V6z"/><path d="m9 12 2 2 4-5"/>',
    flask:'<path d="M9 3h6M10 3v7l-6 9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2l-6-9V3M7 16h10"/>',
    journal:'<rect x="5" y="3" width="15" height="18" rx="2"/><path d="M8 3v18M11 8h6M11 12h6"/>',
    layers:'<path d="m3 8 9-5 9 5-9 5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
    code:'<path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-13-2 16"/>',
    exchange:'<path d="M3 8h16l-4-4m6 12H5l4 4"/>',
    building:'<path d="M4 21h16M6 21V5l9-3v19m0-13 4 2v11M9 8h3m-3 4h3m-3 4h3"/>',
    grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    key:'<circle cx="8" cy="9" r="5"/><path d="m12 13 8 8m-4-4 3-3m-1 5 3-3"/>',
    chart:'<path d="M4 20V4m0 16h17M8 15v-4m5 4V8m5 7V5"/>',
    user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
    video:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>',
    menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
    arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
    check:'<path d="m4 12 5 5L20 6"/>'
    ,game:'<path d="M7 7h10c3 0 4 3 5 9 .5 3-2 4-4 2l-3-3H9l-3 3c-2 2-4.5 1-4-2 1-6 2-9 5-9z"/><path d="M7 10v5m-2.5-2.5h5M16 11h.1m3 2h.1"/>'
  };
  window.BaileyIcon = function(name){return '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[name]||paths.grid)+'</svg>';};
  const icon=window.BaileyIcon, catalog=window.BaileyCatalog;
  const page=(location.pathname.split("/").pop()||"index.html").replace(/\.html$/,"");
  const names={index:"Overview",progress:"My progress",account:"Account","account-setup":"Account setup",markets:"Markets",videos:"Video library",arcade:"Fun arcade",orbit:"Orbit Run",vault:"Candle Vault","market-practice":"Market practice"};
  catalog.forEach(x=>names[x.id]=x.title);
  const link=(id,label,ic)=>{
    const active=page===id&&!(id==="arcade"&&location.hash);
    return '<a class="side-link'+(active?' active':'')+'" href="'+id+'.html"'+(active?' aria-current="page"':'')+'>'+icon(ic)+'<span>'+label+'</span></a>';
  };
  const brand='<span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 36 36" fill="none"><path d="M7 25V17m8 8V12m8 13V7m6 18H5" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></span><span class="brand-type">Bailey’s<span>Journey to Success</span></span>';
  const side=document.createElement("aside"); side.className="app-sidebar"; side.id="course-nav"; side.setAttribute("aria-label","Course navigation");
  const games=[["candle-climb","Candle Climb"],["market-maze","Market Maze"],["signal-rhythm","Signal Rhythm"],["portfolio-pairs","Portfolio Pairs"],["range-runner","Range Runner"]];
  function group(id,label,body,active){
    let saved=null;try{saved=sessionStorage.getItem("bailey.nav."+id);}catch(e){}
    return '<details class="side-group" data-group="'+id+'"'+((active||saved==="open")?' open':'')+'><summary>'+label+'<span class="side-chevron" aria-hidden="true">⌄</span></summary><div class="side-group-links">'+body+'</div></details>';
  }
  side.innerHTML='<a class="app-brand" href="index.html">'+brand+'</a><div class="side-scroll"><div class="side-label">Workspace</div>'+
    link("index","Overview","home")+link("progress","My progress","chart")+
    group("core","Core learning",catalog.filter(x=>x.group==="core").map(x=>link(x.id,x.title,x.icon)).join(""),catalog.some(x=>x.group==="core"&&x.id===page))+
    group("explore","Explore",link("markets","Markets guide","grid")+link("market-practice","Market practice","trend")+link("videos","Video library","video"),["markets","market-practice","videos"].includes(page))+
    group("markets","Market lessons",catalog.filter(x=>x.group==="market").map(x=>link(x.id,x.title,x.icon)).join(""),catalog.some(x=>x.group==="market"&&x.id===page))+
    group("fun","Fun",link("arcade","Arcade home","game")+games.map(([id,label])=>'<a class="side-link'+(page==="arcade"&&location.hash==="#"+id?' active':'')+'" href="arcade.html#'+id+'">'+icon("game")+'<span>'+label+'</span></a>').join("")+link("orbit","Orbit Run","game")+link("vault","Candle Vault","game"),["arcade","orbit","vault"].includes(page))+
    '</div><div class="side-foot">Study workspace <span>Educational use</span></div>';
  document.body.prepend(side);
  side.querySelectorAll(".side-group").forEach(d=>d.addEventListener("toggle",()=>{
    try{sessionStorage.setItem("bailey.nav."+d.dataset.group,d.open?"open":"closed");}catch(e){}
  }));
  const overlay=document.createElement("button"); overlay.className="nav-overlay"; overlay.setAttribute("aria-label","Close navigation"); overlay.hidden=true; document.body.append(overlay);
  const old=document.querySelector(".wrap > header.top");
  if(old){
    const bar=document.createElement("header"); bar.className="app-bar";
    bar.innerHTML='<div class="bar-left"><button class="menu-toggle" type="button" aria-label="Open navigation" aria-controls="course-nav" aria-expanded="false">'+icon("menu")+'</button><span class="bar-context">Learning desk</span><span class="bar-slash" aria-hidden="true">/</span><strong class="bar-title">'+(names[page]||"Lesson")+'</strong></div><div class="bar-right"><a class="bar-progress" href="progress.html">'+icon("chart")+'<span>Progress</span></a><a class="account-link" href="account.html">'+icon("user")+'<span>Sign in</span></a></div>';
    old.replaceWith(bar);
    const toggle=bar.querySelector(".menu-toggle");
    const narrow=matchMedia("(max-width:850px)");
    function syncNav(){side.inert=narrow.matches&&!document.body.classList.contains("nav-open");}
    function close(){document.body.classList.remove("nav-open");toggle.setAttribute("aria-expanded","false");overlay.hidden=true;syncNav();}
    toggle.addEventListener("click",()=>{const open=!document.body.classList.contains("nav-open"); if(!open){close();return;} document.body.classList.add("nav-open");toggle.setAttribute("aria-expanded","true");overlay.hidden=false;syncNav();side.querySelector("a").focus();});
    narrow.addEventListener("change",close);syncNav();
    overlay.addEventListener("click",close); side.addEventListener("click",e=>{if(e.target.closest("a"))close();});
    document.addEventListener("keydown",e=>{if(e.key==="Escape"&&document.body.classList.contains("nav-open")){close();toggle.focus();}});
  }
  function accountLabel(){
    const el=document.querySelector(".account-link span"); if(!el||!window.Bailey)return;
    el.textContent=window.Bailey.user()?"Account":"Sign in";
  }
  document.addEventListener("bailey:auth",accountLabel); if(window.Bailey)window.Bailey.ready.then(accountLabel);
  document.documentElement.classList.add("desk-ready");
})();

