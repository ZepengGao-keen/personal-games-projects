(() => {
  'use strict';
  const api=globalThis.GlassSea;
  const pitches=[65.406,73.416,87.307,97.999,110,130.813,146.832];
  class QinSound {
    constructor(){this.context=null;this.notes=new Set();this.timers=[];this.generation=0;}
    async pluck(index,volume){
      const generation=this.generation;
      try{
        const Audio=window.AudioContext||window.webkitAudioContext;
        if(!Audio||!pitches[index]||volume<1)return false;
        this.context??=new Audio();
        await this.context.resume();
        if(generation!==this.generation)return false;
        const ctx=this.context,start=ctx.currentTime;
        for(const [harmonic,level,tail] of [[1,.13,2.9],[2,.07,1.4],[3,.036,.65],[5,.018,.35]]){
          const voice=ctx.createOscillator(),gain=ctx.createGain();
          voice.frequency.value=pitches[index]*harmonic;
          voice.type='sine';
          gain.gain.setValueAtTime(.00005,start);
          gain.gain.exponentialRampToValueAtTime(Math.max(.00006,volume/100*level),start+.022);
          gain.gain.exponentialRampToValueAtTime(.00005,start+tail);
          voice.connect(gain).connect(ctx.destination);
          this.notes.add(voice);
          voice.onended=()=>{this.notes.delete(voice);voice.disconnect();gain.disconnect();};
          voice.start(start);
          voice.stop(start+tail+.025);
        }
        return true;
      }catch{return false;}
    }
    sequence(notes,volume){
      this.stop();
      for(const [index,ms] of notes){
        if(ms===0)void this.pluck(index,volume);
        else {
        const timer=setTimeout(()=>{
          this.timers=this.timers.filter(id=>id!==timer);
          void this.pluck(index,volume);
        },ms);
        this.timers.push(timer);
      }
      }
    }
    stop(){
      this.generation++;
      this.timers.splice(0).forEach(clearTimeout);
      for(const voice of this.notes){
        try{voice.stop();}catch{/* A voice can end between frames. */}
      }
      this.notes.clear();
      if(this.context?.state==='running')this.context.suspend().catch(()=>{});
    }
  }
  function drawInk(canvas,strokes){
    if(!canvas)return;
    const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
    ctx.fillStyle='#e6e4cb';
    ctx.fillRect(0,0,w,h);
    for(const stroke of strokes){
      ctx.save();
      const point=([x,y])=>[x*w/1000,y*h/1000];
      const p=stroke.points.map(point),color=api.inkColors[stroke.color];
      const brush=stroke.width*w/768;
      ctx.strokeStyle=color;ctx.fillStyle=color;
      ctx.globalAlpha=stroke.alpha/100;
      ctx.lineWidth=brush;ctx.lineCap='round';ctx.lineJoin='round';
      ctx.shadowColor=color;ctx.shadowBlur=brush*.62;
      ctx.beginPath();
      if(stroke.stamp){
        const [x,y]=p[0],r=Math.max(6,brush*1.7);
        ctx.translate(x,y);
        if(stroke.stamp==='fish'){
          ctx.ellipse(0,0,r,r*.48,0,0,Math.PI*2);
          ctx.moveTo(r*.77,0);ctx.lineTo(r*1.65,-r*.55);ctx.lineTo(r*1.65,r*.55);ctx.closePath();ctx.fill();
        }else if(stroke.stamp==='lotus'){
          for(let i=0;i<5;i++)ctx.ellipse((i-2)*r*.31,0,r*.43,r*.88,(i-2)*.43,0,Math.PI*2);
          ctx.fill();
        }else{
          ctx.lineWidth=Math.max(1.5,r*.16);
          for(let i=-2;i<=2;i++){
            ctx.moveTo(0,r*.55);ctx.quadraticCurveTo(i*r*.24,0,i*r*.42,-r*(1-Math.abs(i)*.14));
            ctx.moveTo(i*r*.25,-r*.29);ctx.lineTo(i*r*.4-r*.18,-r*.73);
          }
          ctx.stroke();
        }
      }else if(p.length===1){
        ctx.arc(p[0][0],p[0][1],brush/2,0,Math.PI*2);ctx.fill();
      }else{
        ctx.moveTo(...p[0]);p.slice(1).forEach(v=>ctx.lineTo(...v));ctx.stroke();
      }
      ctx.restore();
    }
  }
  function lanternArt(design,extra=''){
    const petals=Array.from({length:design.petals},(_,i)=>'<i style="--a:'+i*360/design.petals+'deg"></i>').join('');
    return '<span aria-hidden="true" class="craft-lantern '+design.shape+' '+design.pattern+' '+extra
      +'" style="--paper:'+api.lanternColors[design.color]+';--light:'+design.light/100+'">'+petals+'<b></b></span>';
  }
  Object.assign(api,{QinSound,drawInk,lanternArt});
})();

