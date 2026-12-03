(() => {
  const evidence={
    color:{seen:'这处窗口露出鲜绿色。',pending:'这条鲜绿延伸多远。',check:'切开的料面才露出完整的斜色带。摆模版时对照绿带的走向。'},
    edge:{seen:'裂从外皮延伸进了窗口。',pending:'这道裂延伸到整块料的哪一段。',check:'在料面上核对深色裂纹。第一刀让裂留在废料一侧。'},
    thick:{seen:'这处窗口偏淡，露出几团白棉。',pending:'白棉是否还分布在其他部位。',check:'切面上能分辨白棉的位置。摆样和定纹时留心这些浅白斑。'}
  };
  const evidenceFor=id=>Object.hasOwn(evidence,id)?evidence[id]:null;
  const checkEvidence=(id,choices)=>Boolean(evidenceFor(id)&&choices?.[0]==='seen'&&choices?.[1]==='pending');

  const columns=12,rows=7,total=columns*rows;
  const cellCenter=id=>[(id%columns+.5)*100/columns,(Math.floor(id/columns)+.5)*56/rows];
  const nearest=([x,y],excluded=[])=>Array.from({length:total},(_,id)=>{
    const [a,b]=cellCenter(id);
    return {id,distance:Math.hypot(a-x,b-y)};
  }).filter(item=>!excluded.includes(item.id)).sort((a,b)=>a.distance-b.distance).slice(0,4).map(item=>item.id);
  function rubbingZones(patch){
    const old=nearest([75.4,30.5]);
    return {old,patch:nearest(patch,old)};
  }
  function gradeRubbing(values,patch,zones=rubbingZones(patch)){
    const cells=new Set(Array.from(values??[]).filter(id=>Number.isInteger(id)&&id>=0&&id<total));
    const coverage=cells.size*100/total;
    const marks=Object.fromEntries(Object.entries(zones).map(([key,zone])=>[key,zone.filter(id=>cells.has(id)).length>=2]));
    const result=cells.size<51?'light':cells.size>71?'heavy':marks.old&&marks.patch?'clear':'missing';
    return {count:cells.size,coverage,marks,result};
  }
  YuShen.culture={evidenceFor,checkEvidence,columns,rows,total,cellCenter,rubbingZones,gradeRubbing};
})();
