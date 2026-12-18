(function(){
  "use strict";
  window.BaileyArcadeModes=function(e){
    const {ctx,fill,text,hero,token,sky,sprite,backdrop,points,tone,piano,soundOn,announce,clamp}=e;
    function random(seed){return ()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};}
    const platform={
      create(level=1,carry={}){
        const r=random(713+level*317),difficulty=Math.min(7,level-1),platforms=[],coins=[];
        let x=0,y=295;
        for(let i=0;i<8+Math.min(4,level);i++){
          const w=i===0?260:Math.round(205-difficulty*9+r()*35);
          if(i>0)y=clamp(y+[-25,0,20][Math.floor(r()*3)],245,300);
          platforms.push({x,y,w,solid:true});
          for(let j=1;j<=2;j++)coins.push({x:x+w*j/3,y:y-18,got:false});
          if(i>0){
            const p={x:x+w*.32,y:y-62,w:65,solid:false,phase:r()*6};
            platforms.push(p);coins.push({x:p.x+p.w/2,y:p.y-16,got:false});
          }
          x+=w+Math.round(50+difficulty*7+r()*18);
        }
        const end=platforms.filter(p=>p.solid).at(-1);
        return {level,x:42,y:260,vy:0,on:false,cam:0,time:0,platforms,coins,exit:end.x+end.w-30,
          checkpoint:42,lives:carry.lives||3,cash:carry.cash||0,shield:carry.shield||0,jump:carry.jump||0,magnet:carry.magnet||0,request:false};
      },
      next(m){return this.create(m.level+1,m);},
      offers(m){return [
        {id:"jump",label:"Higher jump",cost:5+2*m.jump,max:m.jump>=2,desc:"Jump a little higher."},
        {id:"magnet",label:"Coin magnet",cost:5+2*m.magnet,max:m.magnet>=2,desc:"Collect nearby coins."},
        {id:"shield",label:"Shield charge",cost:5,max:m.shield>=2,desc:"Protect one fall."},
        {id:"life",label:"Extra life",cost:6,max:m.lives>=5,desc:"Add one life, up to five."}
      ];},
      buy(m,id){
        const item=this.offers(m).find(x=>x.id===id);if(!item||item.max||m.cash<item.cost)return false;
        m.cash-=item.cost;if(id==="life")m.lives++;else m[id]++;return true;
      },
      action(m,a,down){if(a==="jump"&&down)m.request=true;},
      update(m,dt,keys){
        m.time+=dt;const old=m.y+25,dir=Number(keys.has("right"))-Number(keys.has("left"));
        m.dir=dir;m.x=clamp(m.x+dir*(190+Math.min(45,(m.level-1)*7))*dt,0,m.exit+25);
        m.vy+=950*dt;m.y+=m.vy*dt;m.on=false;
        for(const p of m.platforms){
          const px=p.solid?p.x:p.x+Math.sin(m.time*1.7+p.phase)*15;
          if(m.x+20>px&&m.x+3<px+p.w&&old<=p.y+2&&m.y+25>=p.y&&m.vy>=0){
            m.y=p.y-25;m.vy=0;m.on=true;
            if(p.solid)m.checkpoint=p.x+Math.min(35,p.w/3);
          }
        }
        if(m.request&&m.on){m.vy=-430-m.jump*30;m.on=false;tone(590);}m.request=false;
        for(const c of m.coins)if(!c.got&&Math.hypot(m.x+12-c.x,m.y+12-c.y)<22+m.magnet*23){
          c.got=true;m.cash++;points(100);tone(780);
        }
        m.cam=clamp(m.x-180,0,Math.max(0,m.exit-470));
        if(m.y>390){
          if(m.shield){m.shield--;tone(440);announce("Shield used");}
          else {m.lives--;tone(180);if(m.lives<=0)return {type:"over",message:"Out of lives at round "+m.level+"."};}
          m.x=m.checkpoint;m.y=200;m.vy=0;
        }
        if(m.x>=m.exit){m.cash+=3;points(250);return {type:"shop",message:"Round "+m.level+" complete. Spend your coins or continue."};}
      },
      draw(m){
        sky(["#263957","#d58472","#b5ec88"],m.cam);ctx.save();ctx.translate(-Math.round(m.cam),0);
        for(const p of m.platforms){
          let x=p.solid?p.x:p.x+Math.sin(m.time*1.7+p.phase)*15;
          fill(x,p.y,p.w,p.solid?65:13,"#305547");fill(x,p.y,p.w,5,p.solid?"#a9da81":"#f4c76e");
          fill(x,p.y+5,p.w,3,"#658d70");
          for(let q=x+9;q<x+p.w-4;q+=23){fill(q,p.y+10,9,5,"#47715c");fill(q+2,p.y+10,5,1,"#80a47a");}
        }
        m.coins.filter(c=>!c.got).forEach(c=>token(c.x,c.y));
        fill(m.exit,220,5,75,"#e6efdc");fill(m.exit+5,220,32,20,"#c6ed83");
        if(m.shield){ctx.strokeStyle="#9ce8f1";ctx.lineWidth=2;ctx.beginPath();ctx.arc(m.x+12,m.y+12,19,0,Math.PI*2);ctx.stroke();}
        hero(m.x,m.y,undefined,!m.on?3:m.dir?1+Math.floor(m.time*9)%2:0);ctx.restore();
        text("ROUND "+m.level+"  LIVES "+m.lives,16,25);text("COINS "+m.cash,624,25,"#ffdf8c",15,"right");
        text("J"+m.jump+"  M"+m.magnet+"  S"+m.shield,16,46,"#e5f3dc",12);
      }
    };
    const maze={
      create(level=1){
        const w=Math.min(19,11+level*2),h=Math.min(11,5+level*2),r=random(913+level*729);
        const grid=Array.from({length:h},()=>Array(w).fill(1)),stack=[[1,1]];grid[1][1]=0;
        while(stack.length){
          const [x,y]=stack.at(-1),dirs=[[2,0],[-2,0],[0,2],[0,-2]].filter(([dx,dy])=>x+dx>0&&x+dx<w-1&&y+dy>0&&y+dy<h-1&&grid[y+dy][x+dx]);
          if(!dirs.length){stack.pop();continue;}
          const [dx,dy]=dirs[Math.floor(r()*dirs.length)];grid[y+dy/2][x+dx/2]=0;grid[y+dy][x+dx]=0;stack.push([x+dx,y+dy]);
        }
        for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
          if(grid[y][x]&&((!grid[y-1][x]&&!grid[y+1][x])||(!grid[y][x-1]&&!grid[y][x+1]))&&r()<.12)grid[y][x]=0;
        }
        const queue=[[1,1]],prev=new Map([["1,1",null]]);let far=queue[0];
        for(let i=0;i<queue.length;i++){
          const [x,y]=queue[i];far=[x,y];
          for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
            const nx=x+dx,ny=y+dy,k=nx+","+ny;if(grid[ny]&&grid[ny][nx]===0&&!prev.has(k)){prev.set(k,[x,y]);queue.push([nx,ny]);}
          }
        }
        const path=[];let p=far;while(p){path.unshift(p);p=prev.get(p[0]+","+p[1]);}
        const count=Math.min(4,Math.floor(path.length/4)),coins=[];
        for(let i=1;i<=count;i++){const [x,y]=path[Math.floor(i*(path.length-1)/(count+1))];coins.push({x,y,got:false});}
        return {level,grid,w,h,x:1,y:1,exit:far,coins,visited:new Set(["1,1"]),moves:0,limit:path.length-1+Math.max(2,7-level*2)};
      },
      next(m){return this.create(m.level+1);},
      action(m,a,down){
        if(!down)return;
        const d={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[a];if(!d)return;
        const x=m.x+d[0],y=m.y+d[1],k=x+","+y;if(!m.grid[y]||m.grid[y][x]!==0||m.visited.has(k))return;
        m.x=x;m.y=y;m.visited.add(k);m.moves++;points(10);
        m.coins.forEach(c=>{if(c.x===x&&c.y===y&&!c.got){c.got=true;points(100);tone(720);}});
        if(x===m.exit[0]&&y===m.exit[1]){
          if(m.coins.every(c=>c.got)){points(200);return {type:"between",message:"Maze "+m.level+" cleared in "+m.moves+" moves."};}
          return {type:"over",message:"The exit needs every token. Plan a fresh route."};
        }
        const possible=[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>m.grid[y+dy]&&m.grid[y+dy][x+dx]===0&&!m.visited.has((x+dx)+","+(y+dy)));
        if(m.moves>=m.limit||!possible)return {type:"over",message:"Route blocked after "+m.moves+" moves. Visited tiles cannot be reused."};
      },
      update(){},
      draw(m){
        fill(0,0,640,360,"#173b38");const s=Math.floor(Math.min(600/m.w,300/m.h)),ox=(640-m.w*s)/2,oy=(320-m.h*s)/2;
        m.grid.forEach((row,y)=>row.forEach((v,x)=>{
          const seen=m.visited.has(x+","+y);fill(ox+x*s,oy+y*s,s-1,s-1,v?"#467a6b":seen?"#52615b":"#234942");
          if(v){fill(ox+x*s+3,oy+y*s+3,s-7,3,"#69a28f");fill(ox+x*s+3,oy+y*s+s-5,s-6,2,"#315e51");}
          else {fill(ox+x*s+4,oy+y*s+4,s-9,2,seen?"#65766c":"#36574d");}
        }));
        const [ex,ey]=m.exit;fill(ox+ex*s+4,oy+ey*s+4,s-8,s-8,m.coins.every(c=>c.got)?"#c6ed83":"#a56d62");
        m.coins.filter(c=>!c.got).forEach(c=>token(ox+(c.x+.5)*s,oy+(c.y+.5)*s));
        hero(ox+(m.x+.5)*s-12,oy+(m.y+.5)*s-12);
        text("MOVES "+m.moves+"/"+m.limit,16,346,"#e4f2e7",14);
        text("TOKENS "+m.coins.filter(c=>c.got).length+"/"+m.coins.length,624,346,"#f4c76e",14,"right");
      }
    };
    const rhythm={
      create(){
        const chords=[[50,57,62,66],[47,54,59,62],[43,50,55,59],[45,52,57,61],[50,57,62,66],[43,50,55,59],[47,54,59,62],[45,52,57,61]];
        const melody=[[0,2,1,3,2],[1,0,2,1,0],[2,1,3,2,1],[0,1,2,3,1],[2,3,1,2,0],[1,2,3,1,2],[3,2,1,0,2],[1,0,2,1,0]];
        const beat=.72,start=2,notes=[],events=[],offsets=[0,.75,1.5,2.5,3.25];
        chords.forEach((ch,b)=>{
          const base=start+b*4*beat;
          [0,2].forEach(v=>events.push({at:base+v*beat,midi:ch[0],dur:1.1,vol:.10}));
          for(let j=0;j<8;j++)events.push({at:base+j*.5*beat,midi:ch[[1,2,3,2,1,3,2,1][j]]+12,dur:.65,vol:.038});
          melody[b].forEach((lane,j)=>{
            const at=base+offsets[j]*beat,midi=[62,66,69,74][lane];
            notes.push({at,lane,done:false});events.push({at,midi,dur:1.05,vol:.095});
          });
        });
        events.sort((a,b)=>a.at-b.at);
        return {level:1,time:0,notes,events,cursor:0,hit:0,miss:0,flash:[0,0,0,0]};
      },
      resync(m){m.cursor=m.events.findIndex(v=>v.at>=m.time+.01);if(m.cursor<0)m.cursor=m.events.length;},
      action(m,a,down){
        if(!down||!a.startsWith("lane"))return;
        const lane=Number(a.slice(4));m.flash[lane]=.12;
        const n=m.notes.filter(n=>!n.done&&n.lane===lane).sort((a,b)=>Math.abs(a.at-m.time)-Math.abs(b.at-m.time))[0];
        if(n&&Math.abs(n.at-m.time)<=.20){n.done=true;m.hit++;points(Math.abs(n.at-m.time)<.09?100:60);}
      },
      update(m,dt){
        m.time+=dt;m.flash=m.flash.map(v=>Math.max(0,v-dt));
        while(m.cursor<m.events.length&&m.events[m.cursor].at<m.time+.16){
          const v=m.events[m.cursor++];if(soundOn()&&v.at>=m.time-.04)piano(v.midi,Math.max(0,v.at-m.time),v.dur,v.vol);
        }
        m.notes.forEach(n=>{if(!n.done&&m.time>n.at+.2){n.done=true;m.miss++;}});
        if(m.notes.every(n=>n.done))return {type:"complete",message:m.hit+" hits and "+m.miss+" misses. Original piano track complete."};
      },
      draw(m){
        if(!backdrop("concert"))fill(0,0,640,360,"#252345");const colors=["#b49cf3","#80c9d4","#f3a989","#e6d080"];
        for(let i=0;i<4;i++){fill(80+i*120,20,112,300,"#252345bb");fill(80+i*120,294,112,8,m.flash[i]>0?"#fff":colors[i]);text(["D","F","J","K"][i],136+i*120,340,colors[i],20,"center");}
        m.notes.filter(n=>!n.done).forEach(n=>{const y=298-(n.at-m.time)*135;if(y>=15&&y<330){
          ctx.save();ctx.shadowColor=colors[n.lane];ctx.shadowBlur=10;fill(88+n.lane*120,y-8,96,16,colors[n.lane]);ctx.restore();
        }});
        text("HITS "+m.hit+"  MISSES "+m.miss,16,18,"#eee8ff",13);
      }
    };
    const artNames=["Sun","Moon","Leaf","Coffee","Fish","Mountain","House","Music"];
    function art(x,y,k,size){
      ctx.save();ctx.translate(x,y);ctx.scale(size/40,size/40);
      const circle=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();};
      const poly=(pts,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(...pts[0]);pts.slice(1).forEach(p=>ctx.lineTo(...p));ctx.closePath();ctx.fill();};
      if(k===0){circle(20,20,10,"#ffd16b");for(let i=0;i<8;i++){ctx.save();ctx.translate(20,20);ctx.rotate(i*Math.PI/4);fill(-2,-19,4,6,"#ffd16b");ctx.restore();}}
      if(k===1){circle(19,20,15,"#c4b5ff");circle(26,13,13,"#315467");circle(31,27,2,"#f1eaff");}
      if(k===2){poly([[5,32],[7,17],[18,7],[35,4],[32,21],[21,33]],"#91dc91");poly([[7,35],[10,35],[30,11],[25,14]],"#3b865d");}
      if(k===3){fill(5,13,24,18,"#f3b795");fill(8,12,18,4,"#704538");fill(29,15,7,4,"#f3b795");fill(33,18,4,8,"#f3b795");fill(28,25,7,3,"#f3b795");fill(3,33,30,3,"#f3b795");fill(13,4,3,6,"#f3b795");fill(21,2,3,7,"#f3b795");}
      if(k===4){poly([[25,20],[38,8],[38,32]],"#70d1dc");ctx.fillStyle="#8ae5e3";ctx.beginPath();ctx.ellipse(17,20,14,9,0,0,Math.PI*2);ctx.fill();circle(10,18,2,"#224758");}
      if(k===5){poly([[1,34],[15,7],[25,25],[31,15],[40,34]],"#b9c9ef");poly([[9,19],[15,7],[21,19],[16,17]],"#fff");}
      if(k===6){fill(8,18,24,17,"#f3c47d");poly([[3,20],[20,4],[37,20]],"#e78d78");fill(17,23,7,12,"#795842");fill(26,22,4,5,"#9cdbef");}
      if(k===7){fill(14,7,4,24,"#f6a3c4");fill(28,3,4,23,"#f6a3c4");poly([[14,7],[32,3],[32,8],[14,12]],"#f6a3c4");circle(11,31,6,"#f6a3c4");circle(25,26,6,"#f6a3c4");}
      ctx.restore();
    }
    const pairs={
      create(){let cards=Array.from({length:16},(_,i)=>({id:i%8,matched:false}));for(let i=15;i>0;i--){let j=Math.floor(Math.random()*(i+1));[cards[i],cards[j]]=[cards[j],cards[i]];}return {level:1,cards,open:[],moves:0,delay:0,selected:0};},
      action(m,a,down){
        if(!down)return;if(a==="left")m.selected=(m.selected+15)%16;if(a==="right")m.selected=(m.selected+1)%16;
        if(a==="up")m.selected=(m.selected+12)%16;if(a==="down")m.selected=(m.selected+4)%16;
        if(a==="jump")this.flip(m,m.selected);
      },
      flip(m,i){
        if(i<0||i>=16||m.delay>0||m.cards[i].matched||m.open.includes(i))return;
        m.selected=i;m.open.push(i);announce("Tile "+(i+1)+": "+artNames[m.cards[i].id]);tone(420);
        if(m.open.length===2){m.moves++;m.delay=.75;}
      },
      update(m,dt){
        if(m.delay<=0)return;m.delay-=dt;if(m.delay>0)return;m.delay=0;
        const [a,b]=m.open;if(m.cards[a].id===m.cards[b].id){m.cards[a].matched=m.cards[b].matched=true;points(150);tone(740);}
        m.open=[];if(m.cards.every(c=>c.matched)){points(Math.max(0,1000-m.moves*40));return {type:"complete",message:"All picture pairs matched in "+m.moves+" moves."};}
      },
      draw(m){
        fill(0,0,640,360,"#253e50");
        m.cards.forEach((c,i)=>{
          const x=70+(i%4)*126,y=15+Math.floor(i/4)*84,show=c.matched||m.open.includes(i);
          fill(x,y,116,74,c.matched?"#35644f":"#42677a");fill(x+4,y+4,108,66,c.matched?"#284e3e":"#315467");
          if(show){if(!sprite(4+c.id,x+30,y+1,56))art(x+37,y+5,c.id,42);text(artNames[c.id],x+58,y+66,"#f3f5e8",12,"center");}
          else {fill(x+50,y+28,16,16,"#789cab");fill(x+54,y+32,8,8,"#42677a");}
          if(i===m.selected){fill(x,y,116,3,"#c6ed83");fill(x,y+71,116,3,"#c6ed83");}
        });text("MOVES "+m.moves,320,357,"#fff",12,"center");
      }
    };
    const runner={
      create(level=1,carry={}){
        const r=random(81+level*617),length=1800+level*300,obstacles=[],items=[];
        let x=460,i=0;const speed=235+Math.min(125,(level-1)*19);
        while(x<length-140){
          const w=22+Math.floor(r()*Math.min(38,14+level*4)),h=25+Math.floor(r()*Math.min(24,10+level*3));
          obstacles.push({x,w,h,cleared:false});const gap=Math.max(300,390-level*13)+Math.floor(r()*45);
          if(i%2===1&&x+gap/2<length-80)items.push({x:x+gap/2,kind:["shield","slow","spring"][Math.floor(i/2)%3],got:false});
          x+=gap;i++;
        }
        return {level,length,speed,obstacles,items,dist:0,credited:0,y:270,vy:0,on:true,request:false,jumps:0,shield:carry.shield||0,slow:0,spring:0};
      },
      next(m){return this.create(m.level+1,m);},
      action(m,a,down){if(a==="jump"&&down)m.request=true;},
      update(m,dt){
        m.slow=Math.max(0,m.slow-dt);m.spring=Math.max(0,m.spring-dt);
        m.dist+=m.speed*(m.slow>0?.68:1)*dt;
        if(m.request&&(m.on||(m.spring>0&&m.jumps<2))){m.vy=-425;m.on=false;m.jumps++;tone(600);}m.request=false;
        m.vy+=1050*dt;m.y+=m.vy*dt;if(m.y>=270){m.y=270;m.vy=0;m.on=true;m.jumps=0;}
        const p=Math.floor(m.dist/10);if(p>m.credited){points(p-m.credited);m.credited=p;}
        for(const item of m.items)if(!item.got&&Math.abs(item.x-m.dist)<20&&m.y+25>255){
          item.got=true;if(item.kind==="shield")m.shield=1;else m[item.kind]=5;
          points(150);tone(780);announce(item.kind+" power-up collected");
        }
        for(const o of m.obstacles)if(!o.cleared&&o.x-m.dist<20&&o.x+o.w-m.dist>-4&&m.y+24>295-o.h){
          if(m.shield){m.shield=0;o.cleared=true;tone(440);announce("Shield used");}
          else return {type:"over",message:"Round "+m.level+" ended at "+m.credited+" distance units."};
        }
        if(m.dist>=m.length){points(300);return {type:"between",message:"Round "+m.level+" cleared. Speed increases next round."};}
      },
      draw(m){
        sky(["#403451","#b17a99","#f2ca79"],m.dist);fill(0,295,640,65,"#503b55");fill(0,295,640,6,"#f2ca79");
        for(let i=0;i<25;i++)fill(((i*32-m.dist)%800+800)%800,317,15,4,"#885c77");
        m.obstacles.filter(o=>!o.cleared).forEach(o=>{const x=o.x-m.dist+95;fill(x,295-o.h,o.w,o.h,"#e3a27c");fill(x,295-o.h,o.w,5,"#ffd29d");});
        m.items.filter(i=>!i.got).forEach(i=>{
          const x=i.x-m.dist+95;
          if(!sprite({shield:12,slow:13,spring:14}[i.kind],x-19,254,38)){
            fill(x-11,263,22,22,i.kind==="shield"?"#75d6dd":i.kind==="slow"?"#bda4ff":"#c6ed83");
            text({shield:"S",slow:"T",spring:"J"}[i.kind],x,279,"#243b36",15,"center");
          }
        });
        if(m.shield){ctx.strokeStyle="#8de5f0";ctx.lineWidth=2;ctx.beginPath();ctx.arc(107,m.y+12,19,0,Math.PI*2);ctx.stroke();}
        hero(95,m.y,"#f2ca79",m.on?1+Math.floor(m.dist/25)%2:3);text("ROUND "+m.level+"  "+Math.min(100,Math.floor(m.dist/m.length*100))+"%",16,26);
        text((m.shield?"SHIELD ":"")+(m.slow>0?"SLOW ":"")+(m.spring>0?"DOUBLE JUMP":""),624,26,"#ffe6a0",12,"right");
      }
    };
    return {"candle-climb":platform,"market-maze":maze,"signal-rhythm":rhythm,"portfolio-pairs":pairs,"range-runner":runner};
  };
})();
