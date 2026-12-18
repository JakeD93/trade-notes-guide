(function(){
  "use strict";
  const games=[
    {id:"candle-climb",name:"Candle Climb",genre:"Platformer",desc:"Leap across a pixel skyline and collect bright tokens.",help:"Move with ← → or A D. Jump with Space, W or ↑. Reach the flag.",colors:["#263957","#d58472","#b5ec88"]},
    {id:"market-maze",name:"Market Maze",genre:"Adventure puzzle",desc:"Explore a winding maze, gather tokens and find the exit.",help:"Use arrow keys or WASD to move. Collect every token to open the exit.",colors:["#173b38","#5c9b8a","#f4c76e"]},
    {id:"signal-rhythm",name:"Signal Rhythm",genre:"Rhythm",desc:"Time your moves to a colourful stream of musical signals.",help:"Press D, F, J or K as each note crosses the glowing line. You can also tap the lanes.",colors:["#29254d","#8975cb","#ffce76"]},
    {id:"portfolio-pairs",name:"Portfolio Pairs",genre:"Memory",desc:"Turn over tiles and match the pixel symbols in as few moves as possible.",help:"Tap two tiles to match them. Use arrow keys and Enter or Space to play with a keyboard.",colors:["#253e50","#5793a7","#d6e98a"]},
    {id:"range-runner",name:"Range Runner",genre:"Arcade runner",desc:"Sprint through a scrolling course and hop over obstacles.",help:"Press Space, W or ↑ to jump. Time your jumps to clear the obstacles.",colors:["#403451","#b17a99","#f2ca79"]}
  ];
  const $=id=>document.getElementById(id), lib=$("arcade-library"), player=$("arcade-player");
  const canvas=$("game-canvas"), ctx=canvas.getContext("2d"), W=640,H=360;
  const keys=new Set(), controls=$("touch-controls");
  let game=null,state="ready",score=0,best=0,sound=false,audio=null,model=null,last=0,raf=0;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const fill=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
  const text=(s,x,y,c="#fff",size=16,align="left")=>{ctx.fillStyle=c;ctx.font="bold "+size+"px monospace";ctx.textAlign=align;ctx.fillText(s,Math.round(x),Math.round(y));ctx.textAlign="left";};
  const tone=(freq=440,duration=.07)=>{if(!sound)return;try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();if(audio.state==="suspended")audio.resume();const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;o.type="square";o.frequency.value=freq;g.gain.setValueAtTime(.035,t);g.gain.exponentialRampToValueAtTime(.001,t+duration);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+duration);}catch(e){}};
  function readBest(id){try{return Number(localStorage.getItem("bailey.arcade.best."+id))||0;}catch(e){return 0;}}
  function points(n){score=Math.max(0,score+n);$("game-score").textContent=score;if(score>best){best=score;try{localStorage.setItem("bailey.arcade.best."+game.id,String(best));}catch(e){}}}
  function announce(s){$("game-announcement").textContent=s;}
  function sky(colors,offset=0){
    fill(0,0,W,H,colors[0]);
    for(let i=0;i<28;i++){let x=((i*83+31-offset*.12)%680+680)%680;fill(x,18+(i*47)%155,2+(i%2),2,"#ffffff66");}
    fill(0,213,W,147,colors[1]);
    for(let i=0;i<24;i++){
      let x=((i*38-offset*.24)%760+760)%760-45,h=24+(i*37)%74;
      fill(x,214-h,29,h,colors[0]);
      for(let y=220-h;y<204;y+=12)for(let xx=5;xx<25;xx+=10)fill(x+xx,y,4,5,colors[1]);
    }
  }
  function token(x,y,c="#f4cd70"){fill(x-5,y-8,10,16,c);fill(x-8,y-5,16,10,c);fill(x-2,y-5,4,10,"#fff4b9");}
  function hero(x,y,c="#b5ec88"){
    fill(x+4,y,16,5,c);fill(x,y+5,23,15,c);fill(x+3,y+8,17,8,"#e8f3d8");
    fill(x+12,y+9,3,4,"#20352e");fill(x+3,y+20,7,5,"#213b36");fill(x+14,y+20,7,5,"#213b36");
  }
  function tileSymbol(x,y,k,scale=1){
    const patterns=[
      ["00100","01110","11111","01110","00100"],
      ["11111","10001","10101","10001","11111"],
      ["00100","01110","11111","10101","00100"],
      ["10000","11000","11100","11110","11111"],
      ["01110","11011","11011","11011","01110"],
      ["11111","00100","00100","00100","11111"],
      ["10101","01110","11111","01110","10101"],
      ["00100","00110","11111","01100","00100"]
    ];
    patterns[k].forEach((row,j)=>[...row].forEach((v,i)=>{if(v==="1")fill(x+i*scale,y+j*scale,scale,scale,"#c6ed83");}));
  }
  function preview(c,g){
    const a=c.getContext("2d");a.save();a.scale(c.width/W,c.height/H);
    const f=(x,y,w,h,col)=>{a.fillStyle=col;a.fillRect(x,y,w,h);};
    f(0,0,W,H,g.colors[0]);
    if(g.id==="market-maze"){
      for(let y=0;y<8;y++)for(let x=0;x<15;x++)if((x%3===0||y%3===0)&&((x+y)%5!==0))f(x*44,y*48,38,42,g.colors[1]);
      f(48,97,21,21,g.colors[2]);f(480,240,23,23,g.colors[2]);
    }else if(g.id==="signal-rhythm"){
      for(let i=0;i<4;i++){f(75+i*130,0,3,H,g.colors[1]);for(let j=0;j<3;j++)f(88+i*130,35+((i*47+j*93)%250),90,15,g.colors[2]);}
      f(55,300,535,6,"#fff");
    }else if(g.id==="portfolio-pairs"){
      for(let y=0;y<2;y++)for(let x=0;x<4;x++){f(45+x*145,28+y*165,120,140,g.colors[1]);f(79+x*145,65+y*165,52,52,g.colors[2]);}
    }else{
      f(0,230,W,130,g.colors[1]);for(let i=0;i<15;i++)f(i*48,150-(i*29)%65,35,80+(i*29)%65,g.colors[0]);
      for(let i=0;i<4;i++){f(15+i*165,260-(i%2)*35,120,15,g.colors[2]);f(60+i*165,226-(i%2)*35,18,18,"#fff0ad");}
      f(90,213,26,33,"#e9f6d9");f(96,221,12,7,g.colors[0]);
    }a.restore();
  }
  games.forEach(g=>{
    const a=document.createElement("a");a.className="arcade-card";a.href="#"+g.id;
    const art=document.createElement("canvas");art.width=320;art.height=180;art.setAttribute("aria-hidden","true");preview(art,g);
    const body=document.createElement("div");body.className="arcade-card-body";
    body.innerHTML='<span class="arcade-tag">'+g.genre+'</span><h2>'+g.name+'</h2><p>'+g.desc+'</p><span class="play-label">Play game →</span>';
    a.append(art,body);lib.append(a);
  });
  const ground=[[0,460],[590,430],[1150,430],[1710,710]];
  const ledges=[[210,236,110],[395,230,100],[505,274,90],[770,230,115],[985,245,105],[1070,275,90],[1330,232,110],[1540,247,105],[1630,274,90],[1890,230,115],[2100,245,110]];
  function platformModel(){
    const platforms=ground.map(([x,w])=>({x,y:295,w})).concat(ledges.map(([x,y,w])=>({x,y,w})));
    const coins=ledges.map(([x,y,w])=>({x:x+w/2,y:y-18,got:false}));
    return {x:45,y:260,vx:0,vy:0,on:false,lives:3,cam:0,platforms,coins,jump:false};
  }
  function mazeModel(){
    const w=21,h=11,grid=Array.from({length:h},()=>Array(w).fill(1));let seed=913;
    const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
    const stack=[[1,1]];grid[1][1]=0;
    while(stack.length){const [x,y]=stack[stack.length-1],dirs=[[2,0],[-2,0],[0,2],[0,-2]].filter(([dx,dy])=>x+dx>0&&x+dx<w-1&&y+dy>0&&y+dy<h-1&&grid[y+dy][x+dx]);if(!dirs.length){stack.pop();continue;}
      const [dx,dy]=dirs[Math.floor(rand()*dirs.length)];grid[y+dy/2][x+dx/2]=0;grid[y+dy][x+dx]=0;stack.push([x+dx,y+dy]);}
    const spots=[];for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++)if(!grid[y][x]&&!(x===1&&y===1)&&!(x===19&&y===9))spots.push([x,y]);
    const coins=[];for(let i=0;i<6;i++){const n=Math.floor(rand()*spots.length);coins.push({p:spots.splice(n,1)[0],got:false});}
    return {grid,x:1,y:1,coins,cool:0};
  }
  function rhythmModel(){
    const notes=Array.from({length:28},(_,i)=>({at:2+i*.55+(i>13?.5:0),lane:[0,2,1,3,1,0,3,2][i%8],done:false}));
    return {time:0,notes,hit:0,miss:0,flash:[0,0,0,0]};
  }
  function pairsModel(){
    let cards=Array.from({length:16},(_,i)=>({id:i%8,matched:false}));for(let i=15;i>0;i--){let j=Math.floor(Math.random()*(i+1));[cards[i],cards[j]]=[cards[j],cards[i]];}
    return {cards,open:[],moves:0,delay:0,selected:0};
  }
  function runnerModel(){return {y:270,vy:0,on:true,dist:0,obstacles:[],next:460,seed:81,jump:false};}
  function init(){
    keys.clear();score=0;$("game-score").textContent="0";last=0;
    model=game.id==="candle-climb"?platformModel():game.id==="market-maze"?mazeModel():game.id==="signal-rhythm"?rhythmModel():game.id==="portfolio-pairs"?pairsModel():runnerModel();
  }
  function overlay(title,desc,button){$("overlay-title").textContent=title;$("overlay-text").textContent=desc;$("game-start").textContent=button;$("game-overlay").hidden=false;}
  function status(s){$("game-status").textContent=s;}
  function finish(won,reason){
    state="over";keys.clear();status(won?"Complete":"Game over");$("game-pause").disabled=true;
    overlay(won?"Course complete!":"Game over",reason+" Score "+score+" · Best "+best,"Play again");tone(won?740:180,.16);announce(won?"Game complete":"Game over");
  }
  function start(){
    if(state!=="paused")init();state="playing";last=0;$("game-overlay").hidden=true;$("game-pause").disabled=false;$("game-pause").textContent="Pause";status("Playing");canvas.focus();tone(520);cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);
  }
  function pause(){
    if(state!=="playing")return;state="paused";keys.clear();cancelAnimationFrame(raf);status("Paused");$("game-pause").textContent="Resume";overlay("Paused","Take your time.","Resume");
  }
  function drawPlatform(){
    const m=model;sky(game.colors,m.cam);ctx.save();ctx.translate(-Math.round(m.cam),0);
    m.platforms.forEach(p=>{fill(p.x,p.y,p.w,p.y===295?65:14,"#305547");fill(p.x,p.y,p.w,5,"#a9da81");for(let x=p.x+9;x<p.x+p.w-4;x+=23)fill(x,p.y+8,9,5,"#47715c");});
    m.coins.filter(c=>!c.got).forEach(c=>token(c.x,c.y));
    fill(2350,235,5,60,"#e6efdc");fill(2355,235,35,20,"#c6ed83");hero(m.x,m.y);ctx.restore();
    text("LIVES "+m.lives,16,26);text("COURSE "+Math.min(100,Math.floor(m.x/2350*100))+"%",624,26,"#fff",14,"right");
  }
  function updatePlatform(dt){
    const m=model,old=m.y+25;let dir=(keys.has("right")?1:0)-(keys.has("left")?1:0);
    m.x=clamp(m.x+dir*185*dt,0,2390);m.vy+=950*dt;m.y+=m.vy*dt;m.on=false;
    for(const p of m.platforms)if(m.x+20>p.x&&m.x+3<p.x+p.w&&old<=p.y+2&&m.y+25>=p.y&&m.vy>=0){m.y=p.y-25;m.vy=0;m.on=true;}
    if(m.jump&&m.on){m.vy=-430;m.on=false;tone(590);}m.jump=false;
    m.coins.forEach(c=>{if(!c.got&&Math.abs(m.x+12-c.x)<20&&Math.abs(m.y+12-c.y)<23){c.got=true;points(100);tone(780);}});
    m.cam=clamp(m.x-190,0,1760);
    if(m.y>H+30){m.lives--;if(!m.lives){finish(false,"Try the gaps again.");return;}m.x=Math.max(45,Math.floor(m.x/590)*590+30);m.y=255;m.vy=0;tone(200);}
    if(m.x>=2340){points(m.lives*100);finish(true,"You reached the flag.");}
  }
  function drawMaze(){
    const m=model;fill(0,0,W,H,"#173b38");const s=28,ox=26,oy=26;
    m.grid.forEach((row,y)=>row.forEach((v,x)=>{fill(ox+x*s,oy+y*s,s-1,s-1,v?"#467a6b":"#234942");if(v)fill(ox+x*s+3,oy+y*s+3,s-7,3,"#69a28f");}));
    fill(ox+19*s+4,oy+9*s+4,20,20,m.coins.every(c=>c.got)?"#c6ed83":"#a56d62");
    m.coins.filter(c=>!c.got).forEach(c=>token(ox+c.p[0]*s+14,oy+c.p[1]*s+14));
    fill(ox+m.x*s+5,oy+m.y*s+5,18,18,"#e8f3d8");fill(ox+m.x*s+10,oy+m.y*s+9,8,5,"#24483a");
    text("TOKENS "+m.coins.filter(c=>c.got).length+"/6",320,350,"#d8ecd7",14,"center");
  }
  function updateMaze(dt){
    const m=model;m.cool-=dt;if(m.cool>0)return;
    const dir=keys.has("up")?[0,-1]:keys.has("down")?[0,1]:keys.has("left")?[-1,0]:keys.has("right")?[1,0]:null;if(!dir)return;
    let x=m.x+dir[0],y=m.y+dir[1];m.cool=.12;if(m.grid[y]&&m.grid[y][x]===0){m.x=x;m.y=y;
      m.coins.forEach(c=>{if(!c.got&&c.p[0]===x&&c.p[1]===y){c.got=true;points(100);tone(720);}});
      if(x===19&&y===9&&m.coins.every(c=>c.got)){points(300);finish(true,"You found every token and the exit.");}}
  }
  function drawRhythm(){
    const m=model;fill(0,0,W,H,"#252345");
    const colors=["#b49cf3","#80c9d4","#f3a989","#e6d080"];
    for(let i=0;i<4;i++){fill(80+i*120,20,112,300,"#34305a");fill(80+i*120,294,112,8,m.flash[i]>0?"#fff":colors[i]);text(["D","F","J","K"][i],136+i*120,340,colors[i],20,"center");}
    m.notes.filter(n=>!n.done).forEach(n=>{let y=298-(n.at-m.time)*135;if(y>=15&&y<330)fill(88+n.lane*120,y-8,96,16,colors[n.lane]);});
    text("HITS "+m.hit+"  MISSES "+m.miss,16,18,"#eee8ff",13);
  }
  function rhythmHit(lane){
    const m=model;if(!m||state!=="playing"||game.id!=="signal-rhythm")return;
    m.flash[lane]=.12;const n=m.notes.filter(n=>!n.done&&n.lane===lane).sort((a,b)=>Math.abs(a.at-m.time)-Math.abs(b.at-m.time))[0];
    if(n&&Math.abs(n.at-m.time)<=.20){n.done=true;m.hit++;points(Math.abs(n.at-m.time)<.09?100:60);tone(330+lane*110);}
    else {tone(160,.035);}
  }
  function updateRhythm(dt){
    const m=model;m.time+=dt;m.flash=m.flash.map(v=>Math.max(0,v-dt));
    m.notes.forEach(n=>{if(!n.done&&m.time>n.at+.2){n.done=true;m.miss++;}});
    if(m.notes.every(n=>n.done))finish(true,"Rhythm finished with "+m.hit+" hits and "+m.miss+" misses.");
  }
  function drawPairs(){
    const m=model;fill(0,0,W,H,"#253e50");
    m.cards.forEach((c,i)=>{let x=70+(i%4)*126,y=15+Math.floor(i/4)*84;
      fill(x,y,116,74,c.matched?"#35644f":"#42677a");fill(x+4,y+4,108,66,c.matched?"#284e3e":"#315467");
      if(c.matched||m.open.includes(i))tileSymbol(x+45,y+20,c.id,5);else text("?",x+58,y+49,"#b9d2d5",27,"center");
      if(i===m.selected) {fill(x,y,116,3,"#c6ed83");fill(x,y+71,116,3,"#c6ed83");}
    });text("MOVES "+m.moves,320,357,"#fff",12,"center");
  }
  function flip(i){
    const m=model;if(state!=="playing"||i<0||i>=16||m.delay>0||m.cards[i].matched||m.open.includes(i))return;
    m.selected=i;m.open.push(i);tone(420);
    if(m.open.length===2){m.moves++;m.delay=.65;}
  }
  function updatePairs(dt){
    const m=model;if(m.delay<=0)return;m.delay-=dt;if(m.delay>0)return;m.delay=0;
    const [a,b]=m.open;if(m.cards[a].id===m.cards[b].id){m.cards[a].matched=m.cards[b].matched=true;points(150);tone(740);}
    m.open=[];if(m.cards.every(c=>c.matched)){points(Math.max(0,1000-m.moves*40));finish(true,"All pairs matched in "+m.moves+" moves.");}
  }
  function drawRunner(){
    const m=model;sky(game.colors,m.dist);fill(0,295,W,65,"#503b55");fill(0,295,W,6,"#f2ca79");
    for(let i=0;i<25;i++)fill(((i*32-m.dist)%800+800)%800,317,15,4,"#885c77");
    m.obstacles.forEach(o=>{let x=o.x-m.dist+95;fill(x,295-o.h,o.w,o.h,"#e3a27c");fill(x,295-o.h,o.w,5,"#ffd29d");});
    hero(95,m.y,"#f2ca79");text("DISTANCE "+Math.floor(m.dist/10),16,26);
  }
  function updateRunner(dt){
    const m=model;m.dist+=(215+Math.min(100,m.dist/80))*dt;
    if(m.jump&&m.on){m.vy=-425;m.on=false;tone(600);}m.jump=false;
    m.vy+=1050*dt;m.y+=m.vy*dt;if(m.y>=270){m.y=270;m.vy=0;m.on=true;}
    while(m.next<m.dist+650){m.seed=(m.seed*1664525+1013904223)>>>0;let h=23+(m.seed%18);m.obstacles.push({x:m.next,w:20+(m.seed%12),h});m.next+=210+(m.seed%85);}
    m.obstacles=m.obstacles.filter(o=>o.x-m.dist+95>-40);
    for(const o of m.obstacles){let x=o.x-m.dist+95;if(x<115&&x+o.w>99&&m.y+24>295-o.h){finish(false,"You ran "+Math.floor(m.dist/10)+" units.");return;}}
    const p=Math.floor(m.dist/10);if(p>score)points(p-score);
  }
  function draw(){
    if(!model)return;
    if(game.id==="candle-climb")drawPlatform();else if(game.id==="market-maze")drawMaze();else if(game.id==="signal-rhythm")drawRhythm();else if(game.id==="portfolio-pairs")drawPairs();else drawRunner();
  }
  function frame(t){
    if(state!=="playing")return;let dt=last?Math.min(.04,(t-last)/1000):0;last=t;
    if(game.id==="candle-climb")updatePlatform(dt);else if(game.id==="market-maze")updateMaze(dt);else if(game.id==="signal-rhythm")updateRhythm(dt);else if(game.id==="portfolio-pairs")updatePairs(dt);else updateRunner(dt);
    draw();if(state==="playing")raf=requestAnimationFrame(frame);
  }
  function action(a,down){
    if(state!=="playing")return;
    if(a.startsWith("lane")){if(down)rhythmHit(Number(a.slice(4)));return;}
    if(down){keys.add(a);if(a==="jump"){if(game.id==="candle-climb"||game.id==="range-runner")model.jump=true;}}
    else keys.delete(a);
    if(game.id==="portfolio-pairs"&&down){
      const m=model;if(a==="left")m.selected=(m.selected+15)%16;if(a==="right")m.selected=(m.selected+1)%16;
      if(a==="up")m.selected=(m.selected+12)%16;if(a==="down")m.selected=(m.selected+4)%16;if(a==="jump")flip(m.selected);
    }
  }
  function makeControls(){
    controls.innerHTML="";
    const list=game.id==="signal-rhythm"?[["lane0","D"],["lane1","F"],["lane2","J"],["lane3","K"]]:
      game.id==="range-runner"?[["jump","Jump"]]:game.id==="candle-climb"?[["left","←"],["right","→"],["jump","Jump"]]:
      [["left","←"],["up","↑"],["down","↓"],["right","→"],...(game.id==="market-maze"?[]:[["jump","Flip"]])];
    list.forEach(([a,label])=>{const b=document.createElement("button");b.type="button";b.textContent=label;b.setAttribute("aria-label",a);
      b.addEventListener("pointerdown",e=>{e.preventDefault();b.setPointerCapture(e.pointerId);action(a,true);});
      ["pointerup","pointercancel","lostpointercapture"].forEach(ev=>b.addEventListener(ev,()=>action(a,false)));
      b.addEventListener("click",e=>{if(e.detail===0){action(a,true);action(a,false);}});controls.append(b);});
  }
  function route(){
    cancelAnimationFrame(raf);keys.clear();const id=location.hash.slice(1);game=games.find(g=>g.id===id)||null;
    lib.hidden=!!game;player.hidden=!game;lib.style.display=game?"none":"";
    document.querySelectorAll(".side-group-links a[href^='arcade.html#']").forEach(a=>a.classList.toggle("active",a.getAttribute("href")==="arcade.html#"+id));
    document.querySelectorAll(".side-group-links a[href='arcade.html']").forEach(a=>{
      a.classList.toggle("active",!game);
      if(game)a.removeAttribute("aria-current");else a.setAttribute("aria-current","page");
    });
    if(!game){state="ready";return;}
    best=readBest(game.id);state="ready";$("game-title").textContent=game.name;$("game-help").textContent=game.help;
    canvas.setAttribute("aria-label",game.name+" game display");init();makeControls();draw();status("Ready");
    $("game-pause").disabled=true;$("game-pause").textContent="Pause";overlay(game.name,game.help,"Start game");
  }
  $("game-start").addEventListener("click",start);
  $("game-pause").addEventListener("click",()=>state==="paused"?start():pause());
  $("game-restart").addEventListener("click",()=>{if(game){state="ready";start();}});
  $("game-sound").addEventListener("click",()=>{sound=!sound;$("game-sound").textContent=sound?"Sound on":"Sound off";$("game-sound").setAttribute("aria-pressed",String(sound));if(sound)tone();});
  const bindings={ArrowLeft:"left",a:"left",ArrowRight:"right",d:"right",ArrowUp:"up",w:"up",ArrowDown:"down",s:"down"," ":"jump",Enter:"jump"};
  const laneKeys={d:0,f:1,j:2,k:3};
  document.addEventListener("keydown",e=>{
    if(!game||state!=="playing"||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
    const k=e.key.length===1?e.key.toLowerCase():e.key;
    if(game.id==="signal-rhythm"&&Object.hasOwn(laneKeys,k)){e.preventDefault();if(!e.repeat)rhythmHit(laneKeys[k]);return;}
    const a=bindings[k];if(!a)return;
    if(e.target.tagName==="BUTTON"&&k==="Enter")return;
    e.preventDefault();if(!e.repeat)action((game.id==="candle-climb"||game.id==="range-runner")&&a==="up"?"jump":a,true);
  });
  document.addEventListener("keyup",e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;const a=bindings[k];if(a)action(game&&["candle-climb","range-runner"].includes(game.id)&&a==="up"?"jump":a,false);});
  canvas.addEventListener("pointerdown",e=>{
    if(state!=="playing")return;const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;
    if(game.id==="signal-rhythm"&&x>=80&&x<552)rhythmHit(clamp(Math.floor((x-80)/120),0,3));
    if(game.id==="portfolio-pairs"){let col=Math.floor((x-70)/126),row=Math.floor((y-15)/84);if(col>=0&&col<4&&row>=0&&row<4)flip(row*4+col);}
    if(game.id==="range-runner"||game.id==="candle-climb")action("jump",true);
  });
  canvas.addEventListener("pointerup",()=>action("jump",false));
  document.addEventListener("visibilitychange",()=>{if(document.hidden)pause();});
  window.addEventListener("blur",()=>{keys.clear();if(state==="playing")pause();});
  window.addEventListener("hashchange",route);route();
})();
