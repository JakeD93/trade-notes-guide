(function(){
  "use strict";
  const games=[
    {id:"candle-climb",name:"Candle Climb",genre:"Platformer",desc:"Clear increasingly tricky rounds and spend your coins on upgrades.",help:"Move with ← → or A D. Jump with Space, W or ↑. Collect coins and reach the flag."},
    {id:"market-maze",name:"Market Maze",genre:"Adventure puzzle",desc:"Plan a route with limited moves. Every tile can be visited only once.",help:"Use arrows or WASD. Each step costs one move. Collect every token and reach the exit without revisiting a tile."},
    {id:"signal-rhythm",name:"Signal Rhythm",genre:"Rhythm",desc:"Play along to an original cinematic piano piece.",help:"Sound is on for the original piano track. Press D, F, J or K as notes cross the line, or tap the lanes."},
    {id:"portfolio-pairs",name:"Portfolio Pairs",genre:"Memory",desc:"Match colourful picture cards in as few moves as possible.",help:"Tap two cards to match them. Use arrows to select and Enter or Space to flip."},
    {id:"range-runner",name:"Range Runner",genre:"Arcade runner",desc:"Race through faster rounds and grab power-ups to survive.",help:"Jump with Space, W or ↑. Collect S for shield, T for slow time and J for a double jump."}
  ];
  const $=id=>document.getElementById(id),lib=$("arcade-library"),player=$("arcade-player"),canvas=$("game-canvas"),ctx=canvas.getContext("2d");
  const artwork=window.BaileyArcadeArt;
  const keys=new Set(),controls=$("touch-controls"),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  let game=null,mode=null,model=null,state="ready",score=0,best=0,sound=false,rhythmSound=true,audio=null,verb=null,voices=new Set(),last=0,raf=0;
  const fill=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
  const text=(s,x,y,c="#fff",size=16,align="left")=>{ctx.fillStyle=c;ctx.font="bold "+size+"px monospace";ctx.textAlign=align;ctx.fillText(s,Math.round(x),Math.round(y));ctx.textAlign="left";};
  function announce(s){$("game-announcement").textContent=s;}
  function readBest(id){try{return Number(localStorage.getItem("bailey.arcade.best."+id))||0;}catch(e){return 0;}}
  function points(n){score=Math.max(0,score+n);$("game-score").textContent=score;if(score>best){best=score;try{localStorage.setItem("bailey.arcade.best."+game.id,String(best));}catch(e){}}$("game-best").textContent=best;}
  function unlockAudio(){
    if(!sound)return false;
    try{
      if(!audio){
        audio=new (window.AudioContext||window.webkitAudioContext)();
        const master=audio.createGain();master.gain.value=.65;master.connect(audio.destination);
        verb=audio.createConvolver();const length=Math.floor(audio.sampleRate*1.35),buf=audio.createBuffer(2,length,audio.sampleRate);
        for(let c=0;c<2;c++){const d=buf.getChannelData(c);for(let i=0;i<length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/length,3)*.28;}
        verb.buffer=buf;verb.connect(master);audio._dry=master;
      }
      if(audio.state==="suspended")audio.resume().catch(()=>{});
      return true;
    }catch(e){return false;}
  }
  function piano(midi,delay=0,dur=.7,vol=.06){
    if(!sound||!unlockAudio())return;
    const t=audio.currentTime+Math.max(0,delay),freq=440*Math.pow(2,(midi-69)/12);
    const bus=audio.createGain();bus.gain.setValueAtTime(.0001,t);bus.gain.exponentialRampToValueAtTime(vol,t+.009);
    bus.gain.exponentialRampToValueAtTime(.0001,t+dur);bus.connect(audio._dry);bus.connect(verb);
    [1,2.003,3.01,4.02].forEach((h,i)=>{
      const o=audio.createOscillator(),g=audio.createGain();o.type="sine";o.frequency.value=freq*h;g.gain.value=[1,.28,.12,.045][i];
      o.connect(g);g.connect(bus);voices.add(o);o.onended=()=>{voices.delete(o);try{o.disconnect();g.disconnect();}catch(e){}};
      o.start(t);o.stop(t+dur+.02);
    });
  }
  function tone(freq=440,duration=.07){if(sound)piano(69+12*Math.log2(freq/440),0,Math.max(.12,duration*2),.045);}
  function stopAudio(){for(const o of voices){try{o.stop();}catch(e){}}voices.clear();}
  function sky(colors,offset=0){
    if(artwork.backdrop(ctx,colors[0]==="#403451"?"canyon":"city",offset))return;
    fill(0,0,640,360,colors[0]);for(let i=0;i<28;i++){let x=((i*83+31-offset*.12)%680+680)%680;fill(x,18+(i*47)%155,2+i%2,2,"#ffffff66");}
    fill(0,213,640,147,colors[1]);
    for(let i=0;i<24;i++){let x=((i*38-offset*.24)%760+760)%760-45,h=24+(i*37)%74;
      fill(x,214-h,29,h,colors[0]);for(let y=220-h;y<204;y+=12)for(let xx=5;xx<25;xx+=10)fill(x+xx,y,4,5,colors[1]);}
  }
  function token(x,y){if(artwork.sprite(ctx,15,x-17,y-17,34))return;fill(x-5,y-8,10,16,"#f4cd70");fill(x-8,y-5,16,10,"#f4cd70");fill(x-2,y-5,4,10,"#fff4b9");}
  function hero(x,y,c="#b5ec88",pose=0){
    if(artwork.sprite(ctx,pose,x-12,y-16,48))return;
    fill(x+4,y,16,5,c);fill(x,y+5,23,15,c);fill(x+3,y+8,17,8,"#e8f3d8");fill(x+12,y+9,3,4,"#20352e");fill(x+3,y+20,7,5,"#213b36");fill(x+14,y+20,7,5,"#213b36");
  }
  const sprite=(i,x,y,w,h=w)=>artwork.sprite(ctx,i,x,y,w,h);
  const backdrop=(name,offset=0)=>artwork.backdrop(ctx,name,offset);
  const modes=window.BaileyArcadeModes({ctx,fill,text,hero,token,sky,sprite,backdrop,points,tone,piano,soundOn:()=>sound,announce,clamp});
  function preview(c,g,index){
    const a=c.getContext("2d"),colors=[["#263957","#d58472"],["#173b38","#5c9b8a"],["#29254d","#8975cb"],["#253e50","#5793a7"],["#403451","#b17a99"]][index];
    if(index===1&&artwork.ready("sprites")){
      const rows=["1111111111111111","1000001000000001","1011101011110101","1010000010000101","1010111110111101","1000100000000001","1110101111101101","1000001000000001","1111111111111111"];
      rows.forEach((row,y)=>[...row].forEach((v,x)=>{
        const px=x*20,py=y*20;
        a.fillStyle=v==="1"?"#345f53":"#23433c";a.fillRect(px,py,20,20);
        a.fillStyle=v==="1"?"#639582":"#34594e";a.fillRect(px+2,py+2,16,v==="1"?3:1);
        a.fillStyle=v==="1"?"#24483e":"#1e3932";a.fillRect(px+2,py+17,16,2);
      }));
      artwork.sprite(a,0,13,34,38);artwork.sprite(a,15,89,66,24);artwork.sprite(a,15,207,126,24);
      a.fillStyle="#c6ed83";a.fillRect(283,145,13,13);return;
    }
    if([0,2,4].includes(index)&&artwork.backdrop(a,["city","","concert","","canyon"][index],0,320,180)){
      if(index!==2)artwork.sprite(a,1,125,91,58);
      return;
    }
    if(index===3&&artwork.ready("sprites")){
      a.fillStyle="#253e50";a.fillRect(0,0,320,180);
      for(let y=0;y<2;y++)for(let x=0;x<4;x++){
        a.fillStyle="#315467";a.fillRect(12+x*76,12+y*84,64,70);
        artwork.sprite(a,4+y*4+x,18+x*76,16+y*84,52);
      }return;
    }
    const f=(x,y,w,h,col)=>{a.fillStyle=col;a.fillRect(x,y,w,h);};f(0,0,320,180,colors[0]);
    if(index===1){for(let y=0;y<9;y++)for(let x=0;x<16;x++)if(x%3===0||y%3===0)f(x*20,y*20,18,18,colors[1]);f(25,24,12,12,"#f4c76e");}
    else if(index===2){for(let i=0;i<4;i++){f(40+i*62,0,2,180,colors[1]);for(let j=0;j<3;j++)f(45+i*62,20+((i*23+j*43)%135),45,8,"#ffce76");}f(25,150,270,3,"#fff");}
    else if(index===3){for(let y=0;y<2;y++)for(let x=0;x<4;x++){f(15+x*76,12+y*84,64,70,colors[1]);f(35+x*76,32+y*84,22,25,"#d6e98a");}}
    else {f(0,110,320,70,colors[1]);for(let i=0;i<8;i++)f(i*44,80-(i*13)%35,30,40+(i*13)%35,colors[0]);for(let i=0;i<4;i++)f(10+i*85,135-i%2*18,60,8,"#b5ec88");f(35,118,15,20,"#e9f6d9");}
  }
  const covers=[];
  games.forEach((g,i)=>{
    const a=document.createElement("a");a.className="arcade-card";a.href="#"+g.id;
    const art=document.createElement("canvas");art.width=320;art.height=180;art.setAttribute("aria-hidden","true");covers.push(art);preview(art,g,i);
    const body=document.createElement("div");body.className="arcade-card-body";body.innerHTML='<span class="arcade-tag">'+g.genre+'</span><h2>'+g.name+'</h2><p>'+g.desc+'</p><span class="play-label">Play game →</span>';a.append(art,body);lib.append(a);
  });
  document.addEventListener("bailey:art-ready",()=>{
    covers.forEach((c,i)=>preview(c,games[i],i));
    if(game&&mode&&model)mode.draw(model);
  });
  function status(s){$("game-status").textContent=s;}
  function overlay(title,desc,button){$("overlay-title").textContent=title;$("overlay-text").textContent=desc;$("game-start").textContent=button;$("game-overlay").hidden=false;}
  function hideShop(){$("game-shop").hidden=true;$("shop-items").innerHTML="";}
  function showShop(){
    $("game-shop").hidden=false;$("shop-items").innerHTML="";$("shop-balance").textContent="Coins available · "+model.cash;
    mode.offers(model).forEach(item=>{
      const b=document.createElement("button");b.type="button";b.className="shop-item";b.disabled=item.max||model.cash<item.cost;
      b.innerHTML='<strong>'+item.label+'</strong><span>'+item.desc+'</span><b>'+(item.max?"At limit":item.cost+" coins")+'</b>';
      b.addEventListener("click",()=>{if(mode.buy(model,item.id)){tone(660);showShop();announce(item.label+" purchased");}});$("shop-items").append(b);
    });
  }
  function transition(ev){
    if(!ev)return;keys.clear();cancelAnimationFrame(raf);stopAudio();$("game-pause").disabled=true;
    if(ev.type==="shop"||ev.type==="between"){
      state=ev.type;status("Round complete");overlay("Round complete",ev.message,ev.type==="shop"?"View upgrades":"Continue");
      if(ev.type==="shop")showShop();announce(ev.message);
    }else{
      state="over";status(ev.type==="complete"?"Complete":"Game over");
      overlay(ev.type==="complete"?"Course complete!":"Game over",ev.message+" Score "+score+" · Best "+best,"Play again");announce(ev.message);
    }
  }
  function init(){keys.clear();score=0;$("game-score").textContent=0;$("game-best").textContent=best;model=mode.create();last=0;hideShop();}
  function start(){
    if(!mode)return;
    if(state==="shop"||state==="between"){model=mode.next(model);hideShop();}
    else if(state!=="paused")init();
    if(mode.resync)mode.resync(model);
    state="playing";last=0;$("game-overlay").hidden=true;$("game-pause").disabled=false;$("game-pause").textContent="Pause";
    status("Playing");canvas.focus();if(sound)unlockAudio();cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);
  }
  function pause(){
    if(state!=="playing")return;state="paused";keys.clear();cancelAnimationFrame(raf);stopAudio();status("Paused");
    $("game-pause").textContent="Resume";overlay("Paused","Take your time.","Resume");
  }
  function frame(t){
    if(state!=="playing")return;const dt=last?Math.min(.04,(t-last)/1000):0;last=t;
    transition(mode.update(model,dt,keys));mode.draw(model);
    if(state==="playing")raf=requestAnimationFrame(frame);
  }
  function action(a,down){
    if(state!=="playing")return;
    if(down)keys.add(a);else keys.delete(a);
    transition(mode.action&&mode.action(model,a,down));
    if(state==="playing")mode.draw(model);
  }
  function makeControls(){
    controls.innerHTML="";
    const list=game.id==="signal-rhythm"?[["lane0","D"],["lane1","F"],["lane2","J"],["lane3","K"]]:
      game.id==="range-runner"?[["jump","Jump"]]:game.id==="candle-climb"?[["left","←"],["right","→"],["jump","Jump"]]:
      [["left","←"],["up","↑"],["down","↓"],["right","→"],...(game.id==="portfolio-pairs"?[["jump","Flip"]]:[])];
    list.forEach(([a,label])=>{
      const b=document.createElement("button");b.type="button";b.textContent=label;b.setAttribute("aria-label",a);
      b.addEventListener("pointerdown",e=>{e.preventDefault();b.setPointerCapture(e.pointerId);action(a,true);});
      ["pointerup","pointercancel","lostpointercapture"].forEach(ev=>b.addEventListener(ev,()=>action(a,false)));
      b.addEventListener("click",e=>{if(e.detail===0){action(a,true);action(a,false);}});controls.append(b);
    });
  }
  function syncSound(){$("game-sound").textContent=sound?"Sound on":"Sound off";$("game-sound").setAttribute("aria-pressed",String(sound));}
  function route(){
    cancelAnimationFrame(raf);stopAudio();keys.clear();hideShop();const id=location.hash.slice(1);game=games.find(g=>g.id===id)||null;
    lib.hidden=!!game;player.hidden=!game;lib.style.display=game?"none":"";
    $("studio-games").hidden=!!game;
    document.querySelectorAll(".side-group-links a[href^='arcade.html#']").forEach(a=>a.classList.toggle("active",a.getAttribute("href")==="arcade.html#"+id));
    document.querySelectorAll(".side-group-links a[href='arcade.html']").forEach(a=>{a.classList.toggle("active",!game);if(game)a.removeAttribute("aria-current");else a.setAttribute("aria-current","page");});
    if(!game){state="ready";return;}
    mode=modes[game.id];sound=game.id==="signal-rhythm"?rhythmSound:false;syncSound();best=readBest(game.id);state="ready";
    $("game-title").textContent=game.name;$("game-help").textContent=game.help;canvas.setAttribute("aria-label",game.name+" game display");
    init();makeControls();mode.draw(model);status("Ready");$("game-pause").disabled=true;$("game-pause").textContent="Pause";
    overlay(game.name,game.help,"Start game");
  }
  $("game-start").addEventListener("click",()=>{if(state==="shop")$("game-shop").scrollIntoView({behavior:"smooth",block:"center"});else start();});
  $("shop-next").addEventListener("click",()=>{if(state==="shop"){start();canvas.scrollIntoView({behavior:"smooth",block:"center"});}});
  $("game-pause").addEventListener("click",()=>state==="paused"?start():pause());
  $("game-restart").addEventListener("click",()=>{if(game){state="ready";start();}});
  $("game-sound").addEventListener("click",()=>{
    sound=!sound;if(game&&game.id==="signal-rhythm")rhythmSound=sound;
    stopAudio();if(sound)unlockAudio();if(mode&&mode.resync&&model)mode.resync(model);syncSound();
  });
  const bindings={ArrowLeft:"left",a:"left",ArrowRight:"right",d:"right",ArrowUp:"up",w:"up",ArrowDown:"down",s:"down"," ":"jump",Enter:"jump"};
  const lanes={d:"lane0",f:"lane1",j:"lane2",k:"lane3"};
  document.addEventListener("keydown",e=>{
    if(!game||state!=="playing"||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
    const k=e.key.length===1?e.key.toLowerCase():e.key;
    if(e.target.tagName==="BUTTON"&&(k==="Enter"||k===" "))return;
    let a=game.id==="signal-rhythm"?lanes[k]:bindings[k];if(!a)return;
    if(a==="up"&&["candle-climb","range-runner"].includes(game.id))a="jump";
    e.preventDefault();if(!e.repeat)action(a,true);
  });
  document.addEventListener("keyup",e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;let a=bindings[k];if(a==="up"&&game&&["candle-climb","range-runner"].includes(game.id))a="jump";if(a)action(a,false);});
  canvas.addEventListener("pointerdown",e=>{
    if(state!=="playing")return;const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*640/r.width,y=(e.clientY-r.top)*360/r.height;
    if(game.id==="signal-rhythm"&&x>=80&&x<552)action("lane"+clamp(Math.floor((x-80)/120),0,3),true);
    else if(game.id==="portfolio-pairs"){
      const col=Math.floor((x-70)/126),row=Math.floor((y-15)/84);if(col>=0&&col<4&&row>=0&&row<4){mode.flip(model,row*4+col);mode.draw(model);}
    }else if(["range-runner","candle-climb"].includes(game.id))action("jump",true);
  });
  canvas.addEventListener("pointerup",()=>action("jump",false));
  document.addEventListener("visibilitychange",()=>{if(document.hidden)pause();});
  window.addEventListener("blur",()=>{keys.clear();pause();});
  window.addEventListener("hashchange",route);route();
})();
