window.YuShen = {};
(() => {
const STONES = {
  A: {
    id: 'A',
    name: '黑乌砂',
    weight: 3.2,
    price: 62,
    reserve: 58,
    crust: '黑乌砂',
    surface: ['松花明显', '有蟒带', '边上可见一道裂'],
    window: '阳绿，但裂比表面深',
    inside: { species: '冰糯种', color: '阳绿', cracks: ['middle'], inclusions: 1 },
    bestFor: '牌子',
    risk: '中',
    note: '边缘的裂会吃进肉里；手镯风险高，牌子更稳。'
  },
  B: {
    id: 'B',
    name: '黄沙皮',
    weight: 4.0,
    price: 28,
    reserve: 26,
    crust: '黄沙皮',
    surface: ['癣多', '松花少', '皮粗'],
    window: '豆种，色淡，棉多',
    inside: { species: '豆种', color: '淡绿', cracks: [], inclusions: 4 },
    bestFor: '珠子 / 学费',
    risk: '高',
    note: '这块料的主要价值是让玩家学会“便宜有便宜的原因”。'
  },
  C: {
    id: 'C',
    name: '白盐沙',
    weight: 2.6,
    price: 78,
    reserve: 74,
    crust: '白盐沙',
    surface: ['蟒带', '水头长', '皮薄'],
    window: '冰种，阳绿，少量棉',
    inside: { species: '冰种', color: '阳绿', cracks: ['edge'], inclusions: 1 },
    bestFor: '手镯',
    risk: '低',
    note: '最有机会出手镯，但开窗会暴露意图，卖家会加价。'
  }
};
const SITES = {
  slope: {
    id: 'slope', name: '山坡', stone: 'A',
    clue: '皮壳厚，松花从石缝里透出来；边上有一道裂。',
    risk: '裂多，手镯风险高。'
  },
  valley: {
    id: 'valley', name: '溪谷', stone: 'C',
    clue: '水石，皮薄，手电一打就透；个头不大。',
    risk: '个头小，但种水最有希望。'
  },
  old: {
    id: 'old', name: '老坑', stone: 'B',
    clue: '老坑翻过的料，皮细，癣多，松花少。',
    risk: '便宜，但可能是“砖头料”。'
  }
};
const EVIDENCE_CARDS = {
  A: [
    { id: 'A-mag-1', tool: 'magnifier', label: '松花明显，蟒带连续', reliability: '高', fact: '色有表现，但蟒带不等于满色。' },
    { id: 'A-mag-2', tool: 'magnifier', label: '边上可见一道裂', reliability: '高', fact: '裂可能吃进肉里。' },
    { id: 'A-light', tool: 'light', label: '水头中等，绿色有延伸', reliability: '中', fact: '打灯会美化，深部仍不确定。' },
    { id: 'A-window', tool: 'window', label: '阳绿，裂比表面深', reliability: '高', fact: '开窗确认了色，也确认了裂。' },
    { id: 'A-note', tool: 'note', label: '老坑附近，上一任货主急着出手', reliability: '低', fact: '这是故事，不是检测。' }
  ],
  B: [
    { id: 'B-mag-1', tool: 'magnifier', label: '癣多，松花少', reliability: '高', fact: '癣可能吃色，也可能只是脏。' },
    { id: 'B-mag-2', tool: 'magnifier', label: '皮粗，砂粒不均', reliability: '中', fact: '皮粗不等于内部一定粗，但风险高。' },
    { id: 'B-light', tool: 'light', label: '水头短，光散', reliability: '中', fact: '光散提示种粗、棉多。' },
    { id: 'B-window', tool: 'window', label: '豆种，色淡，棉多', reliability: '高', fact: '开窗证实了“砖头料”的判断。' },
    { id: 'B-note', tool: 'note', label: '便宜，适合练手', reliability: '低', fact: '便宜通常有便宜的原因。' }
  ],
  C: [
    { id: 'C-mag-1', tool: 'magnifier', label: '蟒带明显，皮薄', reliability: '高', fact: '蟒带是色带的外部表现之一。' },
    { id: 'C-mag-2', tool: 'magnifier', label: '有松花', reliability: '中', fact: '松花说明有绿，但不知道进多深。' },
    { id: 'C-light', tool: 'light', label: '水头长，绿意深', reliability: '高', fact: '水头好，但仍要确认裂与棉。' },
    { id: 'C-window', tool: 'window', label: '冰种，阳绿，少量棉', reliability: '高', fact: '开窗确认了种水色，也看到了棉。' },
    { id: 'C-note', tool: 'note', label: '溪谷水石，个头不大', reliability: '中', fact: '水石皮薄，但不能保证无裂。' }
  ]
};
const KNOWLEDGE = [
  { id: 'hard-soft', title: '翡翠与和田玉', text: '翡翠是硬玉；和田玉是软玉，主要成分是透闪石。两者是不同的玉。', source: '《总论·观玉思源》' },
  { id: 'origin', title: '场口、山石与水石', text: '翡翠原石按产出环境，分山石、水石和半山半水石。场口是线索，不是保证。', source: '《new01-翡翠概述》' },
  { id: 'crust', title: '皮壳', text: '皮壳是风化层，能提示里面有什么，但不能看透里面。', source: '《new01-翡翠概述》' },
  { id: 'songhua', title: '松花、蟒带、癣', text: '松花和绿色有关；蟒带是带状的表现；癣可能是颜色，也可能是脏。', source: '《new01-翡翠概述》' },
  { id: 'light', title: '打灯与水头', text: '打灯能看水头和内部的色带，但光线会让玉显得更好看，不能代替开窗或检测。', source: '《new01-翡翠概述》' },
  { id: 'quality', title: '种水色工瑕', text: '评价翡翠，常看种、水、色、工、瑕五个方面。', source: '《new02-翡翠概述》' },
  { id: 'gamble', title: '赌石风险', text: '买原石，是在双方信息不一样的情况下做决定，有风险，不是致富的捷径。', source: '课程案例' },
  { id: 'cut', title: '开料与取件', text: '先看裂和颜色，再决定做手镯、牌子、戒面还是珠子。', source: '课程案例' },
  { id: 'pieces', title: '四种取件', text: '手镯最值钱，但要求没有裂；牌子可以避开裂；戒面要颜色集中；珠子最保险。', source: '课程案例' },
  { id: 'crack', title: '裂与出成率', text: '裂会扩展。避开裂、切掉裂、改做小件，都是选择。', source: '课程案例' },
  { id: 'design', title: '因材施艺', text: '先看料，再定题材；不是把图案硬套到玉上。', source: '《玉雕图案释义》' },
  { id: 'color-carve', title: '俏色巧雕', text: '把颜色变成构图的一部分，让色带为主纹服务。', source: '《玉雕图案释义》' },
  { id: 'wufu', title: '五福捧寿', text: '五只蝙蝠围着寿字纹。“蝠”和“福”同音；五福出自《尚书·洪范》。', source: '《玉雕图案释义》第 35 页' },
  { id: 'peace', title: '平安无事与山水', text: '好料不雕，也是一种选择。山水纹可以把瑕疵变成景。', source: '《玉雕图案释义》' },
  { id: 'abc', title: 'A/B/C 货', text: 'A 货是天然的；B 货经过漂白和充填；C 货经过染色；B+C 货两者都有。', source: '《new02-翡翠概述》第 12–26 页' },
  { id: 'cert', title: '证书与实物对应', text: '证书只对送检的样品负责。要核对编号、重量、照片和机构。', source: '课程案例' },
  { id: 'provenance', title: '流传、修复与拍卖', text: '流传有序，会增加信任；修复可能增值，也可能抹掉历史。', source: '课程案例' },
  { id: 'value', title: '谁定义玉的价值', text: '价格由市场定，意义由人写；两者不总是一回事。', source: '本作主题' },
  { id: 'rubbing', title: '传拓与补配记录', text: '传统传拓用纸和墨留存器物上的字纹。本作把旧裂和补配边界作为记录重点，格数和墨量是游戏里的教学判定。', source: '中国非物质文化遗产网《拓片制作》' }
];
Object.assign(YuShen,{STONES,SITES,EVIDENCE_CARDS,KNOWLEDGE,acts:{}});
})();
