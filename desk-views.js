(function(){
  "use strict";
  const catalog=window.BaileyCatalog||[], app=window.Bailey;
  if(!app)return;
  let group="core";
  const $=id=>document.getElementById(id);
  function stats(){
    const all=app.all(), states=Object.values(all), done=states.filter(s=>s.position===6).length;
    const mastered=states.reduce((n,s)=>n+s.position,0), first=states.reduce((n,s)=>n+s.firstTry,0);
    if($("home-completed"))$("home-completed").textContent=done+" / "+catalog.length;
    if($("home-bar"))$("home-bar").style.width=(done/catalog.length*100)+"%";
    if($("home-answered"))$("home-answered").textContent=mastered;
    if($("home-accuracy"))$("home-accuracy").textContent=mastered?Math.round(first/mastered*100)+"%":"—";
    const next=catalog.find(x=>all[x.id]&&all[x.id].position>0&&all[x.id].position<6)||catalog.find(x=>!all[x.id]||all[x.id].position<6);
    if($("continue-link")){
      const link=$("continue-link");link.href=(next?next.id:"next-level")+".html";
      link.textContent=next?(all[next.id]&&all[next.id].position>0?"Continue "+next.title+" →":"Start "+next.title+" →"):"Review lessons →";
    }
    if($("progress-status"))$("progress-status").textContent=app.status()+".";
  }
  function card(x){
    const s=app.get(x.id), label=s.position===6?"Mastered":s.position?"In progress":"Not started";
    const a=document.createElement("a");a.className="course-card";a.href=x.id+".html";
    a.innerHTML='<span class="course-icon">'+window.BaileyIcon(x.icon)+'</span><b></b><p></p><span class="card-end"></span><div class="progress-track" aria-hidden="true"><span></span></div>';
    a.querySelector("b").textContent=x.title;a.querySelector("p").textContent=x.detail;
    a.querySelector(".card-end").textContent=label+" · "+s.position+"/6 →";
    a.querySelector(".progress-track span").style.width=(s.position/6*100)+"%";return a;
  }
  function cards(){
    const grid=$("course-grid");if(grid){grid.replaceChildren(...catalog.filter(x=>x.group===group).map(card));}
    const list=$("progress-list");if(list)list.replaceChildren(...catalog.map(card));
  }
  document.querySelectorAll("[data-group]").forEach(b=>b.addEventListener("click",()=>{
    group=b.dataset.group;document.querySelectorAll("[data-group]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));cards();
  }));
  document.querySelectorAll("[data-answer]").forEach(b=>b.addEventListener("click",()=>{
    document.querySelectorAll("[data-answer]").forEach(x=>x.classList.toggle("chosen",x===b));
    const el=$("challenge-feedback");if(el)el.textContent=b.dataset.answer==="0.15"?"Correct. The spread is ask minus bid: £101.20 − £101.05 = £0.15.":"Try again. Subtract the bid from the ask: £101.20 − £101.05.";
  }));
  function render(){stats();cards();}
  document.addEventListener("bailey:progress",render);document.addEventListener("bailey:sync",stats);
  render();app.ready.then(render);
})();

