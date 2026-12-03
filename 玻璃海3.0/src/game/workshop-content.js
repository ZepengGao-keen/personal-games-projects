(() => {
  'use strict';
  const api=globalThis.GlassSea;
  const hko=['香港天文台 · 二十四节气','https://www.hko.gov.hk/sc/gts/astronomy/Solar_Term.htm'];
  const kiln=['故宫博物院 · 龙泉窑青釉盘口瓶','https://www.dpm.org.cn/collection/ceramic/227552.html'];
  const seaCeramics=['故宫博物院 · 天下龙泉','https://www.dpm.org.cn/show/249641.html'];
  const dehua=['故宫博物院 · 德化窑生产及外销','https://img.dpm.org.cn/Uploads/File/2023/02/15/u63ec46a0efec3.pdf'];
  const sky=['香港太空馆 · 中国星区、星官及星名','https://hk.space.museum/sc/web/spm/resources/teachers-corner/constellations-and-myths/glossary-of-chinese-star-regions-asterisms-and-star-names.html'];
  const pottery=[
    {id:'pottery-vase',title:'青釉盘口瓶',asset:'vase',source:kiln,
     fact:'盘口是器口外展、形似浅盘的造型。故宫藏龙泉窑实例可查。这里的裂片及拼合过程为原创玩法。',
     order:['上沿','瓶颈','折肩','下腹'],tiles:['折肩','上沿','下腹','瓶颈'],turns:[1,0,2,3]},
    {id:'pottery-cup',title:'青瓷小盏',asset:'cup',source:seaCeramics,
     fact:'宋元时期龙泉青瓷经海路到达多地。本关的小盏为原创器型，拼合只用于游戏。',
     order:['左沿','右沿','浅腹','圈足','盏心'],tiles:['圈足','左沿','盏心','右沿','浅腹'],turns:[1,3,0,2,1]},
    {id:'pottery-wave',title:'海水纹器',asset:'jar',source:dehua,
     fact:'德化窑的宋元遗址可见青白釉印花水波纹残器。本关借取水波印纹，器型与断口由游戏设定。',
     order:['口轮','左波','右波','肩部','近底','平足'],tiles:['右波','平足','口轮','近底','左波','肩部'],turns:[2,1,3,2,0,1]}
  ].map(spec=>({...spec,pieces:spec.tiles.map((label,id)=>({id,label,slot:spec.order.indexOf(label),angle:spec.turns[id]*90}))}));
  const starCharts=[
    {id:'stars-jiao',title:'角宿',points:[[18,66],[36,36],[62,23],[79,48],[67,77]],edges:['0-1','1-2','2-3','3-4'],source:sky,background:'角为传统二十八宿之一，属于东宫苍龙。这里的五点连线是原创练习。'},
    {id:'stars-xin',title:'心宿',points:[[16,35],[36,49],[53,65],[70,51],[83,27]],edges:['0-1','1-2','2-3','3-4'],source:sky,background:'心宿属于东宫苍龙。心宿二在传统星名中又称大火，练习点位为艺术化示意。'},
    {id:'stars-dou',title:'斗宿',points:[[16,61],[31,39],[48,45],[60,71],[79,53],[84,25]],edges:['0-1','1-2','2-3','3-4','4-5'],source:sky,background:'斗宿属于北宫玄武，和北斗七星是不同的传统星区概念。练习点位与边线均为示意。'}
  ];
  const sources=[
    ['quanzhou','宋元泉州的商贸网络','海洋文明','泉州的遗产点合在一起，展现了生产、交通与商贸设施如何支撑海港运转。',['联合国教科文组织 · 泉州世界遗产','https://whc.unesco.org/en/list/1561/']],
    ['maritime-route','海上丝绸之路的货物','海洋文明','宫藏展览以瓷器、纺织品和科学仪器等对象呈现海路连起的交流。',['故宫博物院 · 海上丝绸之路展','https://www.dpm.org.cn/show/237804.html']],
    ['longquan','龙泉青瓷','传统器物','厚釉与乳浊感是龙泉青瓷成熟期的重要面貌。器物也随宋元海贸传播。',seaCeramics],
    ['official-vase','官窑粉青釉弦纹瓶','传统器物','故宫藏弦纹瓶的粉青釉与隆起的横纹，让造型与釉色的层次能同时被看见。',['故宫博物院 · 官窑粉青釉弦纹瓶','https://www.dpm.org.cn/collection/ceramic/226843.html']],
    ['dehua','德化窑水波纹','传统器物','德化窑宋元瓷器的印花工艺中，可见水波纹等装饰。',dehua],
    ['guqin','古琴的七弦与十三徽','传统器物','古琴有七弦和十三个徽位，传统演奏可运用散音、按音与泛音。',['联合国教科文组织 · 古琴艺术','https://ich.unesco.org/en/RL/guqin-and-its-music-00061']],
    ['asterisms','三垣与二十八宿','文化知识','传统星区以自己的命名和分区方式描述星空；星宿连线关卡使用艺术化示意。',sky],
    ['solar','太阳周年视运动与节气','文化知识','二十四节气将黄道分为相隔十五度的节点，春分为零度。',hko],
    ['moon-memory','《望月怀远》','沧海诗笺','张九龄，唐。海上生明月，天涯共此时。',['《全唐诗》卷四十八 · 中国哲学书电子化计划','https://ctext.org/quantangshi/48']],
    ['spring-river','《春江花月夜》','沧海诗笺','张若虚，唐。春江潮水连海平，海上明月共潮生。',['《全唐诗》卷一百一十七 · 中国哲学书电子化计划','https://ctext.org/text.pl?if=en&node=127868&remap=gb']],
    ['free-wandering','《庄子·逍遥游》','沧海诗笺','《庄子》内篇。北冥有鱼，其名为鲲。扶摇的具体经历为本游戏原创。',['《庄子·逍遥游》原文','https://ctext.org/zhuangzi/enjoyment-in-untroubled-ease/zh']],
    ['water-virtue','《道德经》第八章','沧海诗笺','传老子。上善若水，水善利万物而不争。',['《道德经》第八章原文及对照','https://ctext.org/text.pl?if=en&node=11599&show=parallel']],
    ['equal-things','《庄子·齐物论》','沧海诗笺','《庄子》内篇。彼亦一是非，此亦一是非。',['《庄子·齐物论》原文','https://ctext.org/zhuangzi/adjustment-of-controversies/zh']],
    ['red-cliffs','《赤壁赋》','沧海诗笺','苏轼，北宋。清风徐来，水波不兴。',['《前赤壁赋》原文 · 维基文库','https://zh.wikisource.org/wiki/%E5%89%8D%E8%B5%A4%E5%A3%81%E8%B3%A6']],
    ['walk-in-rain','《定风波》','沧海诗笺','苏轼，北宋。莫听穿林打叶声，何妨吟啸且徐行。',['《定风波》原文 · 维基文库','https://zh.wikisource.org/zh-hant/%E5%AE%9A%E9%A2%A8%E6%B3%A2_%28%E8%8E%AB%E8%81%BD%E7%A9%BF%E6%9E%97%E6%89%93%E8%91%89%E8%81%B2%29']]
  ].map(([id,title,category,body,source])=>({id,title,category,body,source}));
  const workshops=[
    ['go','沧海弈棋','玄之留下五道提子小题，也可以同屏下一局。','penglai'],
    ['qin','拨弦听海','在浮桥边拨七根弦，练一小段或保存自己的音序。','penglai'],
    ['ink','以水为墨','在绢面自由落笔，作品可在庭院展出。','jiaoren'],
    ['pottery','拾遗修瓷','选中断片，转正并放回合适的缺口。','guixu'],
    ['lantern','浮灯寄愿','挑选灯形、纹样和颜色，在浅水试放。','penglai'],
    ['stars','星宿寻踪','循着示意星点连线，展开三张传统星宿练习图。','yuejing']
  ].map(([id,title,body,region])=>({id,title,body,region}));
  const content=structuredClone(api.worldContent);
  content.culture={};
  function register(id,title,body,category,asset,titleItem,source){
    const art=id+'-entry';
    const item=asset?id+'-craft':null;
    content.collections[art]={title,category,kind:category==='时令与诗笺'?'seasonal-original':'culture-workshop',description:body,...(source?{source}:{})};
    if(item)content.items[item]={title:titleItem,description:body,category:'decoration',unique:true,assetId:asset};
    content.culture[id]={title,reward:{collections:[art],items:item?[item]:[]}};
  }
  for(const term of api.calendarTerms)register('term-'+term.id,term.title+'时令小笺',term.activity+' '+term.author+'：'+term.letter,'时令与诗笺',
    ['lichun','chunfen','xiazhi','qiufen','dongzhi'].includes(term.id)?'world-paper':null,term.title+'庭院笺',hko);
  for(const card of sources)register('culture-'+card.id,card.title,card.body,card.category,null,null,card.source);
  for(const puzzle of api.goPuzzles)register('go-'+puzzle.id,puzzle.title,'原创围棋习题。'+puzzle.hint,'清欢手记',puzzle.id==='corner'?'world-board':null,'玄之的棋子');
  for(const puzzle of pottery)register(puzzle.id,puzzle.title,puzzle.fact,'传统器物','world-cup',puzzle.title+'（复原摆件）',puzzle.source);
  for(const chart of starCharts)register(chart.id,chart.title+'连线图',chart.background,'文化知识','world-stars',chart.title+'星图摆件',chart.source);
  register('ink','一幅水墨','观潮人亲手绘成的作品。','清欢手记','craft-ink','水墨画框');
  register('qin','七弦手录','观潮人记录的模拟琴弦音序。','清欢手记','craft-qin','琴谱小案');
  register('lantern','浅水灯记','观潮人设计的原创浮灯。','清欢手记','craft-lantern','自制浮灯');
  function potteryMatch(spec,[id,slot,angle]){
    const piece=spec.pieces.find(p=>p.id===id);
    return !!piece&&piece.slot===slot&&piece.angle===angle;
  }
  function potteryReady(spec,list){
    return Array.isArray(list)&&list.length===spec.pieces.length&&new Set(list.map(v=>v?.[0])).size===list.length
      &&list.every(v=>Array.isArray(v)&&potteryMatch(spec,v));
  }
  const edge=(from,to)=>[Math.min(from,to),Math.max(from,to)].join('-');
  function starsReady(chart,edges){
    if(!Array.isArray(edges)||edges.length!==chart.edges.length)return false;
    const keys=new Set(edges.map(value=>{
      if(typeof value!=='string'||!/^\d+-\d+$/.test(value))return '';
      return edge(...value.split('-').map(Number));
    }));
    return chart.edges.every(key=>keys.has(key));
  }
  Object.assign(api,{pottery,potteryMatch,potteryReady,starCharts,starEdge:edge,starsReady,cultureSources:sources,workshops,contentForRelease:content});
})();

