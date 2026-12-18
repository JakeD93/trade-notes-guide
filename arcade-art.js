(function(){
  "use strict";
  const images={};
  const names=["sprites","city","canyon","concert"];
  names.forEach(name=>{
    const image=new Image();images[name]=image;
    image.onload=()=>document.dispatchEvent(new Event("bailey:art-ready"));
    image.src="art/"+name+".png";
  });
  function ready(name){const i=images[name];return !!(i&&i.complete&&i.naturalWidth);}
  function sprite(ctx,index,x,y,w,h=w){
    if(!ready("sprites"))return false;
    const col=index%4,row=Math.floor(index/4);
    ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
    ctx.drawImage(images.sprites,col*256,row*256,256,256,x,y,w,h);ctx.restore();return true;
  }
  function backdrop(ctx,name,offset=0,w=640,h=360){
    if(!ready(name))return false;
    const shift=Math.sin(offset*.0015)*10;
    ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
    ctx.drawImage(images[name],-22-shift,-10,w+44,h+20);ctx.restore();return true;
  }
  window.BaileyArcadeArt={sprite,backdrop,ready};
})();
