
"use strict";

const WHO = ["世界卫生组织 · 压力管理图解指南", "https://www.who.int/publications/b/53604"];
const NOAA_TIDES = ["NOAA · 潮汐", "https://oceanservice.noaa.gov/facts/tides.html"];
const fish = [
  { id:"aju", name:"阿橘", species:"眼斑双锯鱼（小丑鱼）", latin:"Amphiprion ocellaris", color:"#e7ad91", kind:"clown", home:"热带珊瑚礁", links:"日常琐事 · 人际相处",
    voice:"热情，好奇，说话像在礁石旁招手。", looks:"橙色身体，白色条带有细黑边。", opening:"嗨，要不要在海葵旁歇一会儿？今天的小事也可以说。",
    fact:"这种小丑鱼生活在印度—西太平洋的礁区，会与特定种类的海葵共生。海葵的触手为它提供庇护。", source:["佛罗里达自然历史博物馆","https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/clown-anemonefish/"],
    stories:[
      { title:"海葵门口的一盏灯", place:"家门口的珊瑚礁", text:"早潮还没到，阿橘把一粒贝壳推到海葵旁。贝壳里没有灯，只有一小块照进来的太阳。它原本要找邻居借一片海草，可等太阳移过沙地，它只记住了海葵触手的影子，一根根，像有人从里面拉开的帘。\n\n今天它决定再往礁石背面游一点。没有要去很远，只是想看看，从另一边看家会是什么样。" },
      { title:"逆流的银鱼", place:"礁脊背面", text:"礁石背面的水流比想象中快。阿橘看见一队银鱼贴着岩面转弯，转过去的一刻，满身的光一起灭了。它等了两个来回，终于看懂：最省力的路在岩缝边上。\n\n它把这个发现带回海葵门口。傍晚很安静。它们没谈下一次要游多远，只一起看了看水面。" }
    ] },
  { id:"lan", name:"小澜", species:"杜氏灯笼鱼", latin:"Diaphus dumerilii", color:"#b9b7df", kind:"lantern", home:"海洋中层", links:"夜间思绪 · 安静倾听",
    voice:"说得轻，常留一点停顿。", looks:"细小身形，腹部排列着发光器。", opening:"这一层水很安静。你可以从任何一句开始。",
    fact:"杜氏灯笼鱼属于灯笼鱼科。这个类群的许多成员生活在海洋中层，并随昼夜在水层间迁移。", source:["NOAA · 灯笼鱼研究","https://repository.library.noaa.gov/view/noaa/49113/noaa_49113_DS1.pdf"],
    stories:[
      { title:"上方的微光", place:"海洋中层", text:"小澜每天醒来，头顶都是一片模糊的蓝。它试过记住上一夜的浮游生物，可每次只数到四，队伍就散了。\n\n今晚它慢了一拍，发现一小片透明的身体从旁边掠过，像一页翻得太轻的书。它没有追，只等那道光从眼前消失。" },
      { title:"光的交接", place:"上层水域", text:"小澜夜里跟着鱼群往上游，快到转弯处，恰好遇见一只向下漂的小虾。它们各自赶着自己的时间，碰面只够彼此绕开。\n\n很久之后，小澜还记得那个转弯。那是整晚唯一的一次，谁都没有抢先。" }
    ] },
  { id:"mi", name:"米粒", species:"弹涂鱼", latin:"Periophthalmus argentilineatus", color:"#e2ceb0", kind:"mud", home:"红树林潮间带", links:"面对变化 · 尝试新事",
    voice:"轻快，喜欢把大问题拆成小步。", looks:"眼睛凸在头顶，胸鳍能撑住身体。", opening:"我刚在泥地上试了一条新路线。你今天有什么想说的？",
    fact:"这种弹涂鱼见于热带红树林及潮间带，退潮时可在湿润泥滩活动。阿橘的礁区和米粒的泥滩是各自的家园。", source:["澳大利亚博物馆 · 弹涂鱼资料","https://museum-publications.australian.museum/media/dd/Uploads/Documents/28767/AMS368_V3-10_lowres.3324b42.pdf"],
    stories:[
      { title:"潮水退去以后", place:"红树林泥滩", text:"退潮后，米粒第一次爬上最远的那条树根。泥滩上明明处处湿润，树根的背面却晒得温热。它趴了一会儿，听见后面有一连串小泡破开。\n\n回程时它没走来路。它沿着小螃蟹留下的脚印绕了个圈，发现新路线最后也能回到洞口。" },
      { title:"第二张泥地图", place:"潮间带水道", text:"米粒昨天画在泥里的路线，夜里被潮水擦掉了。它有点舍不得，在同一个地方蹲了很久。\n\n等到太阳落下，新的水沟露出来了。米粒在地图原来的位置挖了个小坑，打算明早看看，潮水会留下什么。" }
    ] },
  { id:"blue", name:"蓝蓝", species:"拟刺尾鲷（蓝吊）", latin:"Paracanthurus hepatus", color:"#91cae4", kind:"tang", home:"印度—太平洋珊瑚礁", links:"自然见闻 · 兴趣探索",
    voice:"喜欢旅行，常把新发现带到岸边。", looks:"蓝色身体，黑色纹带和醒目的黄尾。", opening:"我在礁边记下了一个新地方。要听故事，还是先聊聊你的今天？",
    fact:"拟刺尾鲷分布在印度—太平洋海域，在珊瑚礁环境中活动。", source:["澳大利亚博物馆 · 蓝吊鱼","https://australian.museum/learn/animals/fishes/blue-tang-paracanthurus-hepatus/"],
    stories:[
      { title:"没有画完的礁线", place:"印度洋礁坡", text:"蓝蓝打算画一条从礁顶一路画到礁底的线，没想到礁坡在深处还有一截。它在纸上留了一个空白，把尾巴上的沙抖掉。\n\n第二天它带着画又来了。绕过第一道突起时，岩石挡住的海面消失了一瞬。蓝蓝觉得，这段路值得单独画一张。" },
      { title:"绕岛的一天", place:"西太平洋潟湖", text:"蓝蓝沿着一座小岛游了一天。岛迎着风的一侧水很快，背风的一侧能看清海底每一颗石头。它把剩下的时间花在背风处，等两条还没见过的鱼游过。\n\n回家前，它在地图上画了两条并排的曲线。两条路都到了同一片珊瑚，只是看到的东西不一样。" }
    ] }
];

const moods = [
  ["calm","平静","#9ed8cd"],["breeze","有微风","#a5cbe0"],["tide","潮汐起伏","#d5b9dd"],["cloud","阴天","#aebdc5"],["unknown","难以描述","#e2c9a7"]
];

const scenes = { dawn:"晴昼海域", dusk:"黄昏海域", night:"深夜海域", rain:"雨雾海域" };
const exercises = [
  { id:"ground", title:"回到当下", minutes:3, setting:"白天短休 · 可睁眼", theory:"正念与当下觉察", source:WHO, steps:["找一个舒服的姿势，感受椅子或地面对身体的承托。","轻轻留意眼前一个颜色、周围一种声音。","回到眼前正在做的事，准备好时结束。"] },
  { id:"breath", title:"留意自然呼吸", minutes:3, setting:"晨间放松 · 随时结束", theory:"正念与注意力练习", source:WHO, steps:["双眼可以睁开，也可以轻轻闭上。","留意空气经过鼻尖或胸口起伏，用平常的速度呼吸。","如果感到不适，停下练习，看看身边的环境。"] },
  { id:"body", title:"温柔地结束今天", minutes:5, setting:"睡前放松 · 身体觉察", theory:"正念与自我关怀", source:WHO, steps:["感受背部、手或脚与身下的接触，挑一个舒服的位置停留片刻。","看看还有哪里能稍微放松一点，也允许它保持原样。","把注意力移回房间，给自己时间决定接下来做什么。"] },
  { id:"name", title:"给感受一个名字", minutes:2, setting:"情绪整理 · 可跳过", theory:"情绪觉察", source:WHO, steps:["观察此刻有什么感受，挑一个贴近的词。","如果感受有好几种，可以先说出其中一种。","给自己一点停顿，然后决定想继续记录，还是去做别的事。"] },
  { id:"kind", title:"给自己一点喘息空间", minutes:3, setting:"自我关怀 · 白天短休", theory:"自我关怀", source:WHO, steps:["想一件今天已经做过的小事。","写一句你愿意对一个关心的朋友说的话。","读给自己听，或者把它留在纸上。"] },
  { id:"value", title:"今天在意的一小件事", minutes:3, setting:"价值探索 · 自由书写", theory:"ACT 与价值方向", source:WHO, steps:["选一个今天在意的方向，例如学习、休息或关系。","想一个和这个方向有关的小动作。","你可以现在做，也可以把它记下来，留到合适的时候。"] },
  { id:"fact", title:"事实和我当时的想法", minutes:3, setting:"思绪整理 · 选轻松的话题", theory:"CBT 思维记录", source:["NHS · Thought record","https://www.nhs.uk/every-mind-matters/mental-wellbeing-tips/self-help-cbt-techniques/thought-record/"], steps:["选一件愿意回顾的事，写下当时具体发生了什么。","另起一行，补上你当时怎样理解这件事。","写一个其他可能的解释，也可以在这里结束。"] },
  { id:"sleep", title:"把明天留给明天", minutes:2, setting:"睡前书写 · 思绪整理", theory:"自我觉察与任务整理", source:WHO, steps:["写下一件还留在心里的小事。","如果愿意，再写下何时可以回来看它。","把纸放在一旁，回到此刻能听见的声音。"] }
];

const regions = [
  {id:"indian",name:"印度洋",point:[63,65],title:"宁格鲁的近岸礁",fact:"澳大利亚西岸的宁格鲁礁靠近海岸。热带与温带海洋生物在同一片保护区域交汇，鲸鲨会在这里出现。",source:["UNESCO · 宁格鲁海岸","https://whc.unesco.org/en/list/1369/"], fish:"blue"},
  {id:"pacific",name:"太平洋",point:[19,42],title:"马绍尔群岛的涌浪",fact:"马绍尔群岛的航海传统里，木棍图用于出发前学习涌浪与岛屿的关系。图上呈现的是海浪线索和岛屿之间的联系。",source:["NOAA · The Ocean Shows Us the Way","https://oceantoday.noaa.gov/oceanshowsusway/"],fish:"blue"},
  {id:"south",name:"南太平洋",point:[16,72],title:"海中的珊瑚家园",fact:"太平洋岛屿的航海者曾乘远航独木舟跨越开阔海面。海浪、星空和风向都能成为航程线索。",source:["NOAA · The Ocean Shows Us the Way","https://oceantoday.noaa.gov/oceanshowsusway/"],fish:"blue"},
  {id:"east",name:"东亚近海",point:[80,32],title:"东亚岸边的潮水",fact:"潮汐是周期很长的海面起落。月球和太阳的引力共同作用，实际海岸的水位随地形等因素而变。",source:NOAA_TIDES,fish:"mi"},
  {id:"seasia",name:"东南亚",point:[77,53],title:"礁石与红树林之间",fact:"小丑鱼在印度—西太平洋礁区的海葵附近可以找到庇护。红树林潮间带也住着能在湿泥上活动的弹涂鱼。",source:fish[0].source,fish:"aju"},
  {id:"med",name:"地中海",point:[53,32],title:"面向地中海的港口",fact:"马耳他的瓦莱塔建在天然港口之间。城市保存着长期海上战略活动留下的防御工事与历史建筑。",source:["UNESCO · 瓦莱塔","https://whc.unesco.org/en/list/131/"],fish:"blue"},
  {id:"arctic",name:"北极海域",point:[47,12],title:"移动的冰面",fact:"北冰洋的海冰随季节扩张和收缩。亮色冰面能反射一部分阳光，与海洋吸收的热量有关。",source:["NOAA · 海冰与气候","https://oceanservice.noaa.gov/facts/sea-ice-climate.html"],fish:"lan"},
  {id:"reef",name:"大堡礁",point:[89,70],title:"礁群与海岛",fact:"大堡礁位于澳大利亚东北部，广阔的礁群连接珊瑚沙洲、大陆岛屿与近岸生态。不同水深和地形形成许多栖息环境。",source:["UNESCO 世界遗产中心","https://whc.unesco.org/en/list/154/"],fish:"aju"},
  {id:"mangrove",name:"红树林",point:[69,47],title:"随潮水露出的树根",fact:"红树林可生长在潮间带。浸水的根系周围构成许多小生物觅食和躲藏的空间。",source:["NOAA · 红树林","https://oceanservice.noaa.gov/facts/mangroves.html"],fish:"mi"}
];

const letters = [
  ["阿橘","今天在海葵门口看到一小条光。它停了好一会儿才移走。我也跟着多留了一会儿。"],
  ["小澜","水层里有时候很安静，刚好能听见自己想停一停。今天要是累了，就在这里坐一会儿吧。"],
  ["米粒","退潮时多了一条小路，就在昨天走过的那条旁边。没什么急事，我打算下回再去看看。"],
  ["蓝蓝","我给地图留了一小块空白。以后遇到喜欢的地方，再慢慢填进去。"]
];

const soundTracks = [
  ["waves","海浪"],["current","深海水流"],["rain","雨落水面"],["forest","远林细响"],["piano","轻柔钢琴"],["ambient","深海微光"]
];

