(() => {
  'use strict';
  const api=globalThis.GlassSea;
  const poems=[
    {id:'moon',title:'海上生明月',credit:'唐 · 张九龄《望月怀远》',quote:'海上生明月，天涯共此时。',
     source:'https://zh.wikisource.org/zh/%E6%9C%9B%E6%9C%88%E6%87%B7%E9%81%A0',scene:'moon-water',
     summary:'海面上的月亮与低低的潮声。',mix:{waves:35,current:14,piano:16},times:[45,65,70],
     cues:['月亮刚越过远处的山脊。可以看看水上哪一处先亮起来。','如果想起了谁，可以让那一点思念和潮声一起待着。','水上的光正慢慢散开。想多留一会儿，或到这里结束，都可以。']},
    {id:'rain',title:'一蓑烟雨任平生',credit:'北宋 · 苏轼《定风波》',quote:'莫听穿林打叶声，何妨吟啸且徐行。',
     source:'https://zh.wikisource.org/zh-hant/%E5%AE%9A%E9%A2%A8%E6%B3%A2_%28%E8%8E%AB%E8%81%BD%E7%A9%BF%E6%9E%97%E6%89%93%E8%91%89%E8%81%B2%29',scene:'bamboo-rain',
     summary:'雨落竹叶，岸灯映在水里。',mix:{rain:32,forest:18,current:10},times:[50,70,90],
     cues:['雨先落到较低的竹叶上。可以随意听近处的一点声响。','风来时，雨往另一侧斜了一会儿。关于此刻的感受，可以先留在原处。','岸灯一直亮着。若愿意，可以再听一阵雨，或者轻轻结束。']},
    {id:'river',title:'春江花月夜',credit:'唐 · 张若虚《春江花月夜》',quote:'春江潮水连海平，海上明月共潮生。',
     source:'https://zh.wikisource.org/zh/%E6%98%A5%E6%B1%9F%E8%8A%B1%E6%9C%88%E5%A4%9C_%28%E5%BC%B5%E8%8B%A5%E8%99%9B%29',scene:'flower-bank',
     summary:'一段有花影、月色与回潮的江岸。',mix:{waves:22,current:25,piano:23,ambient:9},times:[55,85,100],
     cues:['江边的花影挨着月光。可以任选一处水纹，让视线在那儿停一停。','远处潮水很慢，近处的波纹很细。此刻可以只看其中一处。','月在水上还留了一线。想合上这页时，随时都可以。']},
    {id:'kun',title:'北冥有鱼',credit:'《庄子·逍遥游》',quote:'北冥有鱼，其名为鲲。',
     source:'https://zh.wikisource.org/zh-hant/%E9%80%8D%E9%81%99%E9%81%8A',scene:'kun-shadow',
     summary:'扶摇的身影掠过开阔水域。',mix:{current:34,ambient:21,piano:10},times:[70,85,115],
     cues:['上方的光有些远。若愿意，可以看看深水和亮水交界的地方。','扶摇从画面一侧游过。也可以把视线留在它身后那段空水。','远处还有一点潮声。你可以停在这里，也可以慢慢回到海面。']}
  ];
  const mixes=[
    ['qin','弦与远潮',{waves:24,piano:27,ambient:9}],
    ['bamboo','竹叶雨',{rain:35,forest:25,current:12}],
    ['deep','远水',{current:37,ambient:24}],
    ['foam','小浪',{waves:44,current:13}]
  ];
  const content=structuredClone(api.contentForRelease);
  const fragment=content.collections['celadon-fragment-record'];
  fragment.source=['参考器物 · 故宫博物院龙泉窑青釉盘口瓶','https://www.dpm.org.cn/collection/ceramic/227552.html'];
  content.items['mosaic-craft']={title:'织梦珠屏',description:'以选定色珠排成的图案屏风。',category:'decoration',unique:true,assetId:'craft-mosaic'};
  content.collections['mosaic-entry']={title:'织梦珠屏',category:'清欢手记',kind:'original',description:'用几枚颜色留下的格点图案。'};
  content.culture.mosaic={title:'织梦珠屏',reward:{items:['mosaic-craft'],collections:['mosaic-entry']}};
  Object.assign(api,{poems:Object.freeze(poems),quietMixes:mixes,contentForRelease:content});
})();
