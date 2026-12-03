(() => {
  const app=YuShen;
  app.syncStats=state=>{
    const stats=state.stats??={};
    stats.act2Attempts=state.act2?.attempts??0;
    stats.act3Rewinds??=0;
    stats.act3PolishRetries??=0;
    stats.act5JoinRetries??=0;
    stats.act5RubbingRetries??=Math.max(0,(state.act5?.rubbing?.attempts??0)-1);
    // A normal completed run uses two cuts. Only additional cuts count as rework.
    stats.retries=Math.max(0,stats.act2Attempts-2)+stats.act3Rewinds+stats.act3PolishRetries+stats.act5JoinRetries+stats.act5RubbingRetries;
    return stats;
  };
  function legacyScore(state){
    const {guided:g,act2:cut,act3:craft,act4:archive,act5:handoff}=state;
    const {retries}=app.syncStats(state);
    const decision=retries<=1?10:retries<=3?8:retries<=6?6:retries<=10?4:2;
    const points=(...checks)=>checks.reduce((sum,[earned,value])=>sum+(earned?value:0),0);
    const dimensions=[
      ['完成五幕',state.completed?30:0,30],
      ['眼力',points([g?.finds?.magnifier?.length>=3,1],[g?.finds?.light?.length>=3,1],
        [g?.opened,1],[g?.marksOk&&g?.colorMark,1],[archive?.foundCrack,2],[archive?.foundFill,2],[archive?.measured,2]),10],
      ['取件',points([cut?.result1?.intact&&cut?.result2?.intact,5],[cut?.result2?.grade==='formed',5],[cut?.result2?.kind==='clean',5]),15],
      ['成器',points([craft?.result,5],[craft?.polish?.result==='clean',5],[handoff?.fillDone,5]),15],
      ['入档',points([archive?.corrected,4],[Object.keys(archive?.label??{}).length===6,3],[archive?.light==='neutral',3]),10],
      ['传手',points([handoff?.foundOld,1],[handoff?.foundNew,1],[handoff?.join?.result==='joined',3],
        [handoff?.rubbing?.result==='clear',3],[handoff?.report&&handoff?.stage==='ended',2]),10],
      ['决断',decision,10]
    ];
    const total=dimensions.reduce((sum,[,value])=>sum+value,0);
    const [,title,comment]=[
      [90,'传玉人','看料准，下刀稳，档案记得全。这块玉经你的手，可以放心交给下一双手。'],
      [80,'守玉人','你知道什么时候该停手，料坏了，也知道怎么补救。'],
      [70,'琢玉人','你能把料做成器，档案还要记得更全。'],
      [60,'识玉人','你已经看得出色和裂，下一次会更稳。'],
      [0,'初识玉','你第一次走完一块玉的一生。它记得你动过的每一刀。']
    ].find(([threshold])=>total>=threshold);
    return {total,title,comment,dimensions,retries};
  }
  app.finaleScore=state=>{
    if(state.ruleset!==2&&state.completed)return legacyScore(state);
    const {guided:g,act2:cut,act3:craft,act4:archive,act5:handoff}=state;
    const stats=app.syncStats(state);
    const points=(...checks)=>checks.reduce((sum,[earned,value])=>sum+(earned?value:0),0);
    const observed=g?.finds?.magnifier?.length>=3&&g?.finds?.light?.length>=3&&g?.opened&&g?.marksOk&&g?.colorMark;
    const cutComplete=cut?.result1?.intact&&cut?.result2?.grade==='formed';
    const crafted=Boolean(craft?.result);
    const joined=handoff?.join?.result==='joined';
    const dimensions=[
      ['相玉',points([observed,8],[g?.evidence?.firstCorrect,7]),15],
      ['取件',points([cutComplete,12],[cutComplete&&stats.act2Attempts===2,8]),20],
      ['成器',points([crafted,12],[craft?.result?.cultureMet,12],[crafted&&!stats.act3Rewinds&&!stats.act3PolishRetries,6]),30],
      ['入档',points([archive?.foundCrack&&archive?.foundFill&&archive?.measured,5],[archive?.corrected,5],[archive?.light==='neutral',5]),15],
      ['传手',points([joined&&handoff?.report,10],[handoff?.rubbing?.result==='clear',7],[joined&&!stats.act5JoinRetries,3]),20]
    ];
    const total=dimensions.reduce((sum,[,value])=>sum+value,0);
    const [title,comment]=total>=90?['传玉人','器物和证据都留得明白，接手的人知道从哪里看起。']:
      total>=80?['守玉人','手艺已经成形，再看看哪些记录和处理还可以补全。']:
      total>=70?['琢玉人','跟着证据回看每一步，就知道下一次该在哪儿下功夫。']:
      total>=60?['识玉人','你已看过这块玉的五次转手，先回看材料给出的线索。']:
      ['初识玉','器型、颜色和裂纹都能帮你作判断。'];
    return {total,title,comment,dimensions,retries:stats.retries};
  };
})();
