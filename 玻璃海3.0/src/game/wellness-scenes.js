(() => {
  'use strict';
  const api=globalThis.GlassSea;
  const palettes={
    'moon-water':['#0c1b27','#3b5d64','#09212c','#152d3b','#bed5ca'],
    'bamboo-rain':['#0c2022','#3c5348','#162b29','#122521','#d3bd86'],
    'flower-bank':['#142030','#506672','#1e3e46','#152737','#e1c7cc'],
    'kun-shadow':['#173c47','#356b71','#163445','#0b1c2e','#a5d2cd']
  };
  const cache=new Map();
  function seeded(){
    let n=522111;
    return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
  }
  function gradient(ctx,colors,y,size){
    const g=ctx.createLinearGradient(0,y,0,y+size);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  function mountains(ctx,y,amp,tone,phase){
    ctx.beginPath();ctx.moveTo(0,y);
    for(let x=0;x<=1100;x+=5){
      const level=Math.pow(Math.abs(Math.sin(x/169+phase)*.76+Math.sin(x/57+phase)*.24),1.5);
      ctx.lineTo(x,y-amp*level+x*.012);
    }
    ctx.lineTo(1100,297);ctx.lineTo(0,297);ctx.fillStyle=tone;ctx.fill();
  }
  function fish(ctx,x,y,scale,shade){
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
    ctx.beginPath();ctx.moveTo(-40,2);ctx.bezierCurveTo(-71,3,-91,-29,-100,-20);ctx.quadraticCurveTo(-95,-4,-100,17);
    ctx.quadraticCurveTo(-77,9,-46,9);ctx.bezierCurveTo(-11,19,16,16,52,7);
    ctx.bezierCurveTo(73,-1,75,-9,65,-19);ctx.bezierCurveTo(34,-34,1,-21,-23,-13);
    ctx.bezierCurveTo(-49,-12,-64,-5,-40,2);ctx.fillStyle=shade;ctx.fill();
    ctx.beginPath();ctx.moveTo(-5,10);ctx.quadraticCurveTo(0,24,-30,41);ctx.quadraticCurveTo(20,27,24,11);ctx.fill();
    ctx.restore();
  }
  function foliage(ctx,rand,flowers){
    for(let i=0;i<(flowers?15:12);i++){
      const x=flowers?i*24-43:980+rand()*175;
      const bend=flowers?-110+rand()*145:-125+rand()*90;
      const top=flowers?292+rand()*116:205-rand()*270;
      ctx.strokeStyle=flowers?'#102b31':'#132b22';ctx.lineWidth=flowers?1.8:3.2;
      ctx.beginPath();ctx.moveTo(x,485);ctx.quadraticCurveTo(x+(bend*.3),(top+480)*.52,x+bend,top);ctx.stroke();
      for(let j=0;j<9;j++){
        const t=j/10,px=x+bend*(.22*t+.78*t*t),py=480+(top-480)*t;
        const s=j%2?1:-1;
        ctx.save();ctx.translate(px,py);ctx.rotate(s*.55);
        ctx.beginPath();
        if(flowers){ctx.fillStyle=['#c4a0b2','#9e839d','#d9c4bd'][j%3];ctx.globalAlpha=.42+rand()*.28;ctx.ellipse(s*4,0,2+rand()*3,1.5+rand()*2,0,0,Math.PI*2);}
        else{ctx.fillStyle=j%3?'#1c3730':'#294538';ctx.ellipse(s*12,0,15+rand()*9,2.4,0,0,Math.PI*2);}
        ctx.fill();ctx.restore();
      }
    }
  }
  function paint(ctx,scene){
    const [sky,haze,water,bottom,light]=palettes[scene],rand=seeded();
    const rain=scene==='bamboo-rain',river=scene==='flower-bank',deep=scene==='kun-shadow';
    ctx.fillStyle=gradient(ctx,[sky,haze,water,bottom],0,480);ctx.fillRect(0,0,1100,480);
    const x=rain?316:river?708:deep?790:733,y=rain?250:deep?-2:121,r=rain?13:deep?31:42;
    const halo=ctx.createRadialGradient(x,y,2,x,y,deep?440:215);
    halo.addColorStop(0,light+(rain?'62':'9b'));halo.addColorStop(.18,light+'29');halo.addColorStop(1,light+'00');
    ctx.fillStyle=halo;ctx.fillRect(0,0,1100,480);
    if(!deep){
      mountains(ctx,235,rain?91:79,'#29474e',.9);
      mountains(ctx,257,rain?100:54,'#1a363e',2.8);
      mountains(ctx,274,rain?55:25,'#19343a',4.1);
      if(!rain){ctx.fillStyle=light;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
      else{ctx.fillStyle='#d8b98a';ctx.fillRect(x-4,y-8,8,9);ctx.fillStyle='#132c31';ctx.fillRect(x-9,y+1,18,4);}
      ctx.fillStyle=gradient(ctx,[water,bottom],270,210);ctx.fillRect(0,275,1100,205);
    }else{
      for(let i=0;i<13;i++){
        ctx.beginPath();ctx.moveTo(x-105+i*17,0);ctx.lineTo(x-142+i*23,0);ctx.lineTo(220+i*40,420);ctx.closePath();
        ctx.fillStyle=i%2?'#a9d6cd07':'#a9d6cd0a';ctx.fill();
      }
    }
    for(let i=0;i<1550;i++){
      const py=rand()*480,px=rand()*1100;
      ctx.fillStyle=i%3?'#d1e9dc':'#122333';ctx.globalAlpha=rand()*(deep?.17:.12);
      ctx.fillRect(px,py,rand()*2.6+.6,rand()+.4);
    }
    ctx.globalAlpha=1;
    for(let i=0;i<(deep?230:650);i++){
      const py=(deep?50:278)+rand()*(deep?415:203);
      const span=rain?65:70+(py-275)*.73;
      const px=i%3?rand()*1100:x+(rand()+rand()-1)*span;
      const focus=Math.exp(-Math.pow((px-x)/(span+1),2));
      ctx.globalAlpha=deep?.06:Math.min(.37,.08+focus*(rain?.2:.26))*rand();
      ctx.fillStyle=light;
      ctx.fillRect(px,py,2+rand()*(deep?14:23)*(1+focus),deep?.65:1.15);
    }
    ctx.globalAlpha=1;
    if(rain){
      ctx.strokeStyle='#a4c1b040';ctx.lineWidth=.8;
      for(let i=0;i<150;i++){
        const px=rand()*1100,py=rand()*480,l=4+rand()*17;
        ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px-l*.24,py+l);ctx.stroke();
      }
      foliage(ctx,rand,false);
    }else if(river)foliage(ctx,rand,true);
  }
  function drawQuietScene(canvas,scene){
    if(!canvas||!Object.hasOwn(palettes,scene))return;
    if(!cache.has(scene)){
      const art=document.createElement('canvas');
      art.width=1100;art.height=480;
      paint(art.getContext('2d'),scene);
      cache.set(scene,art);
    }
    canvas.getContext('2d').drawImage(cache.get(scene),0,0,canvas.width,canvas.height);
  }
  function drawQuietAnimal(canvas,scene){
    const ctx=canvas.getContext('2d');
    ctx.clearRect(0,0,canvas.width,canvas.height);
    if(scene==='kun-shadow'){fish(ctx,642,274,2.6,'#162d3eb8');fish(ctx,345,350,.38,'#142935');}
    if(scene==='moon-water'){fish(ctx,300,344,.28,'#9ac8cc66');fish(ctx,349,356,.23,'#bde5e47a');fish(ctx,374,332,.2,'#c3e8df69');}
  }
  function mosaicArt(design){
    return '<span class="mosaic-mini" role="img" aria-label="织梦图案">'+design.cells.map(n=>
      n<0?'<span></span>':'<span class="pearl-dot" style="--pearl:'+api.pearlPalette[n][1]+'"></span>').join('')+'</span>';
  }
  Object.assign(api,{drawQuietScene,drawQuietAnimal,mosaicArt});
})();
