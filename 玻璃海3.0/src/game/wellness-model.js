(() => {
  'use strict';
  const api=globalThis.GlassSea;
  const quietRoutes=new Set(['sanctuary','poem','soundscape','bedside','pearls','post','rest','journal']);
  const experienceFor=route=>quietRoutes.has(route)?'quiet':'seek';
  const palette=Object.freeze([
    ['暖阳珠','#e8c98b','喜悦'],['澄心珠','#a9d5c3','平静'],['烟雨珠','#a3bdd0','悲伤'],
    ['赤潮珠','#d99a96','愤怒'],['月华珠','#c3acc7','思念'],['雾隐珠','#d6e7e7','迷茫']
  ]);
  const boundedColor=color=>Number.isInteger(color)&&color>=0&&color<palette.length;
  const mosaicSize=48;
  function cleanMosaic(value){
    if(!Array.isArray(value?.cells)||value.cells.length!==mosaicSize
      ||!value.cells.every(cell=>cell===-1||boundedColor(cell))||value.cells.every(cell=>cell===-1))
      throw Error('请在织梦格中留下至少一颗有颜色的珠。');
    return {cells:value.cells.slice()};
  }
  function validatePearls(records,entries){
    if(!Array.isArray(records)||records.length>100)throw Error('珍珠册最多保存 100 颗。');
    const ids=new Set(),diaries=new Set(entries.map(entry=>entry.id));
    return records.map(record=>{
      if(!record||!/^pearl-[a-f0-9]{16}$/.test(record.id)||ids.has(record.id)
        ||!Array.isArray(record.colors)||!record.colors.length||record.colors.length>3
        ||!record.colors.every(boundedColor)||new Set(record.colors).size!==record.colors.length
        ||typeof record.feeling!=='string'||record.feeling.length>40
        ||!(record.shown===undefined||typeof record.shown==='boolean')
        ||!(record.entryId===null||typeof record.entryId==='string')
        ||!Number.isSafeInteger(record.created)||record.created<0)
        throw Error('珍珠记录格式无效。');
      ids.add(record.id);
      return {id:record.id,colors:record.colors.slice(),feeling:record.feeling,
        entryId:diaries.has(record.entryId)?record.entryId:null,created:record.created,shown:record.shown===true};
    });
  }
  class WellnessTimeline {
    constructor(clock=Date.now){this.clock=clock;this.reset();}
    reset(){this.status='idle';this.durations=[];this.index=0;this.remaining=0;this.last=this.clock();}
    start(durations){
      if(!durations.length||!durations.every(n=>Number.isFinite(n)&&n>0))throw Error('诗境时长无效。');
      this.reset();this.durations=durations.slice();this.remaining=durations[0];this.status='running';
      return this.update();
    }
    update(){
      const now=Math.max(this.last,this.clock()),elapsed=now-this.last;
      this.last=now;
      if(this.status==='running'){
        this.remaining-=elapsed;
        while(this.remaining<=0&&this.status==='running'){
          if(this.index+1===this.durations.length)this.stop();
          else this.remaining+=this.durations[++this.index];
        }
      }
      return {status:this.status,index:this.index,remaining:this.remaining,
        totalRemaining:this.status==='ended'?0:this.remaining+this.durations.slice(this.index+1).reduce((a,b)=>a+b,0)};
    }
    pause(){this.update();if(this.status==='running')this.status='paused';}
    resume(){this.update();if(this.status==='paused')this.status='running';}
    skip(){
      this.update();
      if(!['running','paused'].includes(this.status))return;
      if(this.index+1===this.durations.length)this.stop();
      else this.remaining=this.durations[++this.index];
    }
    stop(){this.status='ended';this.remaining=0;}
  }
  Object.assign(api,{experienceFor,pearlPalette:palette,mosaicSize,cleanMosaic,validatePearls,WellnessTimeline});
})();
