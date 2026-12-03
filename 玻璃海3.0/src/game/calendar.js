(() => {
  'use strict';
  const api=globalThis.GlassSea;
  const terms=[
    ['xiaohan','小寒','给白石旁的灯添一层暖色。','玄之','砚边的光移得很慢，我把棋盘挪到那边。'],
    ['dahan','大寒','辨认最安静的一圈暗纹。','小澜','今天看水，我只留下最细的那条线。'],
    ['lichun','立春','在潮洲桌边放下一枚种子。','米粒','泥里有一颗浅绿的尖，我让它和旧图上的绿点做邻居。'],
    ['yushui','雨水','把雨中的第一圈水纹收进册子。','阿橘','有一圈落在礁石边，另一圈一会儿才跟上。'],
    ['jingzhe','惊蛰','翻看潮洲新露的泥痕。','米粒','那条细沟还没名字，我准备明天再来认一次。'],
    ['chunfen','春分','对照两侧长度相近的影纹。','扶摇','我从两边各游了一次，发现有相等的路，也有不一样的水。'],
    ['qingming','清明','为旧时去过的水域留一个路标。','锦书','信里少一行，我留给这次刚好没有写下的话。'],
    ['guyu','谷雨','用淡青在纸角拓一条雨线。','织月','雨线落到浅绡上，背面也跟着显了一点。'],
    ['lixia','立夏','打开浮桥下的第一扇水窗。','玄之','窗一直向着水，今天的风先来替它翻页。'],
    ['xiaoman','小满','选一颗带着微微潮色的珠。','织月','我的盒子没有装满，放进去最后一颗刚合适。'],
    ['mangzhong','芒种','给庭院的海草预留一块沙地。','阿橘','留一点给它长，也留一点给从这里游过的鱼。'],
    ['xiazhi','夏至','从亮水里找一枚长长的光斑。','扶摇','我游出水面，又把那道还没看完的影带回来了。'],
    ['xiaoshu','小暑','在暗礁边留一小片凉影。','小澜','有一阵光过去后，这里凉得刚好。'],
    ['dashu','大暑','从最明亮的一串波里找一道暗线。','蓝蓝','帆背上的影子很清楚，像船另挂了一面帆。'],
    ['liqiu','立秋','把第一枚深色贝壳放进潮册。','阿橘','回来时发现颜色改了，也可能是回程的光不一样。'],
    ['chushu','处暑','从回流处取一笔逐渐清浅的色。','织月','等它自己淡下去以后，最后一点紫才显出来。'],
    ['bailu','白露','观察银白贝壳的两种反光。','米粒','一侧照着潮沟，另一侧还保持着最早的白。'],
    ['qiufen','秋分','将两页白浪图沿折痕合上。','锦书','两边都留了一个小口，寄给你时正好可以用它拆封。'],
    ['hanlu','寒露','给深蓝的水纹描一圈较浅的边。','小澜','夜水上才亮一点，我从远处看见了它。'],
    ['shuangjiang','霜降','收藏一页在冷青里留白的潮图。','蓝蓝','海图上的白线先装进信，余下的蓝等返航再画。'],
    ['lidong','立冬','把帆绳换到背流的船桩。','锦书','我从另一侧系了一次，这回信口没被风吹开。'],
    ['xiaoxue','小雪','挑一缕稀疏的白色水纹。','织月','我只织了断断续续的一小段，长的那段让它空着。'],
    ['daxue','大雪','收下从浮岛带回的一片淡白浪印。','扶摇','起风时先见两片，现在只带回靠近桥柱的那片。'],
    ['dongzhi','冬至','在回家的水路上点一盏虚拟庭院灯。','阿橘','我把灯放在原来的白石边，最小的鱼游回家也能看见。']
  ].map(([id,title,activity,author,letter],index)=>Object.freeze({id,title,activity,author,letter,
    season:['冬','春','夏','秋','冬'][Math.floor((index+4)/6)],longitude:(285+index*15)%360}));
  const mod=(n,m)=>(n%m+m)%m;
  const day=86400000, degree=Math.PI/180;
  function apparentSun(time){
    const t=(time/day+2440587.5-2451545)/36525;
    const mean=mod(280.46646+t*(36000.76983+0.0003032*t),360);
    const anomaly=(357.52911+t*(35999.05029-0.0001537*t))*degree;
    const center=(1.914602-t*(0.004817+0.000014*t))*Math.sin(anomaly)
      +(0.019993-0.000101*t)*Math.sin(2*anomaly)+0.000289*Math.sin(3*anomaly);
    return mod(mean+center-0.00569-0.00478*Math.sin((125.04-1934.136*t)*degree),360);
  }
  const caches=new Map();
  function solarTermsForYear(year){
    if(!Number.isInteger(year)||year<1900||year>2199)return [];
    if(caches.has(year))return caches.get(year);
    const official=api.hkoSolarMinutes?.[year];
    const entries=terms.map((term,index)=>{
      if(official)return Object.freeze({...term,at:official[index]*60000,source:'official'});
      const center=Date.UTC(year,Math.floor(index/2),index%2?21:6);
      let lo=center-6*day,hi=center+6*day;
      // Solve apparent ecliptic longitude closest to the seasonal crossing.
      for(let n=0;n<32;n++){
        const mid=(lo+hi)/2;
        if(mod(apparentSun(mid)-term.longitude+180,360)<180)hi=mid;
        else lo=mid;
      }
      return Object.freeze({...term,at:Math.round(hi/60000)*60000,source:'estimate'});
    });
    caches.set(year,Object.freeze(entries));return entries;
  }
  function solarTermAt(now=Date.now()){
    const y=new Date(now+8*3600*1000).getUTCFullYear();
    return [...solarTermsForYear(y-1),...solarTermsForYear(y)].findLast(term=>term.at<=now);
  }
  function nextSolarTerm(now=Date.now()){
    const y=new Date(now+8*3600*1000).getUTCFullYear();
    return [...solarTermsForYear(y),...solarTermsForYear(y+1)].find(term=>term.at>now);
  }
  Object.assign(api,{calendarTerms:Object.freeze(terms),solarTermsForYear,solarTermAt,nextSolarTerm});
})();

