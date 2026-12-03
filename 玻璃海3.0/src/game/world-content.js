(() => {
  'use strict';
  const api=globalThis.GlassSea;
  const world=structuredClone(api.stageContent);
  const palette=[
    ['sishi','四时潮洲','31645b','mi','红树根把一股潮分成几股。泥滩出头之后，米粒在第一条水沟旁停下来。',33,34,'雨落泥滩','current'],
    ['yuanfan','远帆水道','365b74','blue','几艘小帆错开行过狭口，把港里的颜色带到外海。蓝蓝把三件旅行用品排开。',69,27,'帆影与远浪','waves'],
    ['guixu','归墟遗梦','3d536b','jinshu','沉船已经很久没有木头的味道。旧信还夹在两块相互扣着的木板之间。',77,57,'沉船下的回流','current'],
    ['jiaoren','鲛人织梦湾','605477','zhiyue','绡在水里比在窗前更轻。织月把三种色珠放在同一张矮案上。',48,75,'水织微光','ambient'],
    ['beiming','北冥之境','254762','fuyao','远处有两道相拧的海流。扶摇知道大鱼会走哪一道，还想看看另一道。',29,17,'北冥长浪','waves'],
    ['yuejing','沧海月境','46466f','lan','小澜把星图翻过来，好让眼睛先习惯黑暗。水里有比星图更多的光。',23,72,'月下微流','ambient'],
    ['penglai','蓬莱浮岛','456d65','xuanzhi','浮桥远处有木与水相触的声音。玄之在小案上留了半局棋。',68,79,'浮岛竹雨','rain']
  ];
  Object.assign(world.regions.chulan,{theme:'相遇与归属',tint:'#528d86',position:[49,45],sound:'current',soundLabel:'白石后的潮响'});
  for(const [id,title,color,companion,description,x,y,soundLabel,sound] of palette){
    world.regions[id]={title,tint:'#'+color,companions:[companion],description,position:[x,y],soundLabel,sound,scene:{kind:'tidal-map'}};
  }
  Object.assign(world.regions.guixu.scene,{site:1});
  Object.assign(world.regions.yuejing.scene,{site:2});
  Object.assign(world.companions.aju,{region:'chulan',description:'小丑鱼阿橘，总记得是哪一块白石先露出水面。',relations:'它把近湾的见闻留给总往远方游的蓝蓝。'});
  Object.assign(world.companions.mi,{region:'sishi',description:'弹涂鱼米粒把歪一点的线叫作「泥上的记号」。',relations:'它会把新水道画给锦书看。'});
  Object.assign(world.companions.blue,{region:'yuanfan',description:'蓝蓝爱远行，也爱记一只杯子从哪里来到身边。',relations:'同阿橘交换耽搁在路上的故事。'});
  Object.assign(world.companions.lan,{region:'yuejing',description:'小澜习惯等眼睛适应黑暗，再谈自己看见了什么。',relations:'向玄之借星册，从来不把它按原样折好。'});
  for(const [id,title,region,description,relations] of [
    ['fuyao','扶摇','beiming','原创小鲲。有云水般的纹路，想亲自看看每股海流通到哪里。','常给小澜带去海面上见到的光，喜欢向观潮人发问。'],
    ['zhiyue','织月','jiaoren','原创鲛人。能用色珠和绡记录水色，常从织坏的地方重新起头。','替锦书补信袋，也拿自己织得太密的绡跟米粒换草绳。'],
    ['xuanzhi','玄之','penglai','原创灵龟。会数气、辨星，遇到一手好棋也会停下来磨一会儿甲壳。','给小澜留星册，偶尔邀请扶摇下很慢的一局棋。'],
    ['jinshu','锦书','guixu','原创锦鲤邮使。认识各种信纸，总能从破损的边角猜到一封信走过哪条水路。','从织月那里学到一种绑绳法，帮阿橘把近湾的信送得再远一点。']
  ])world.companions[id]={title,kind:'mythic-original',region,description,relations};

  const slots=[[22,36],[68,30],[54,72]];
  const spots={
    sishi:[
      ['mud-crab','观察泥滩足迹','米粒在三道细痕旁敲了敲泥。第三道在浅水边中断，它就把那里画作一个圆点。','潮泥印板','print'],
      ['mangrove-mark','辨认红树标记','第二个标记系在最低的根上。白绳湿透后接近泥色，站在远处几乎看不到。','浅水草绳','rope'],
      ['seasons-route','连起水道记号','从足迹连到红树，再沿水沟拐回湾口，米粒新地图的第一条路线有了。']
    ],
    yuanfan:[
      ['sail-signal','辨认归港的帆','蓝蓝先认出帆脚上一道补丁，才认出那是从外海转回来的船。','补帆纹签','paper'],
      ['harbor-chart','展开港口小图','蓝蓝把补给点和换船处指给你看。真实的泉州商贸港史收在清欢的文明图鉴。','水道图架','paper'],
      ['prepare-voyage','备一件旅行用品','在港口的案上备好一张信笺和一枚借用贝壳。实际出发时可在信箱选一样。']
    ],
    guixu:[
      ['ship-log','查阅船底手记','手记最后几页写的是每天压在信角下的东西。最后那天，只写了「找不到压信的石头」。','帆船木样','boat'],
      ['celadon-fragment','寻找瓷器残片','船舷旁、旧案下与信袋边各有一片。它们的断口可以排成一条温润的弧。','船底瓷片','cup'],
      ['wreck-fit','比对三片断口','三片的开口依次合拢，留下的缺口仍能看见。锦书把它说成器物自己的时间。']
    ],
    jiaoren:[
      ['pearl-hues','挑一枚色珠','织月分给你一小碟空白创作珠，深蓝、黛紫、杏白都可以自行选用。','月白珠盒','pearls'],
      ['dream-weave','编排第一行','几种颜色挨在一起时，连原先不起眼的一颗都有了能落下的位置。','织月绡','ribbon'],
      ['loom-edge','收紧绡的边线','织月把最外沿的线放松了一点。水从边缘钻了进去，反而看清了整幅纹样。']
    ],
    beiming:[
      ['whale-shadow','远望鲸影','第一片影子过去以后，扶摇缓了半拍，才看见水上那道银灰的回纹。','鲸影风铃','bell'],
      ['current-line','触察岔流','两股水在你掌边分开。沿外侧会经过宽阔的水，下沉则能看见几处独立的亮点。','岔流浮木','boat'],
      ['north-turn','循着暗流折返','扶摇在岔口留了一块能认出来的石，回去时便找到了来时方向。']
    ],
    yuejing:[
      ['moon-reflection','校对两片月影','同一轮月亮映在两处水面，鱼尾一扫，靠近白石的一片先动了。','月华灯','lamp'],
      ['star-thread','排列星点','小澜从水面倒影里找回三颗彼此相邻的星。清欢的星宿寻踪可继续练习连线。','折星小图','stars'],
      ['quiet-sound','挑一层夜声','小澜把唱得最轻的水响留下，让别的声部偶尔游进来。闭眼听或只看水都可以。']
    ],
    penglai:[
      ['island-board','拈一颗棋子','玄之把一颗棋子放端正，等你看清附近还有几个空位。','浮岛棋盘','board'],
      ['island-string','拨一根琴弦','浮桥另一头的水波先动，弦上的余音比那一下触弦长得多。','青梧琴案','qin'],
      ['island-lamp','试放一盏灯','浮灯沿桥下往外漂，拐过桥柱时在水面留下一点暖色。']
    ]
  };
  for(const [region,entries] of Object.entries(spots)){
    entries.forEach(([id,title,description,item,asset],index)=>{
      const note=id+'-record';
      if(item)world.items[id+'-keepsake']={title:item,category:'decoration',description,unique:true,assetId:'world-'+asset};
      world.collections[note]={title,category:'山海拾遗录',kind:'original',description};
      world.discoveries[id]={title,action:title,description,region,spot:slots[index],reward:{items:item?[id+'-keepsake']:[],collections:[note]}};
    });
  }
  world.discoveries['seasons-route'].requires=['mud-crab','mangrove-mark'];
  world.discoveries['wreck-fit'].requires=['ship-log','celadon-fragment'];
  world.discoveries['dream-weave'].requires=['pearl-hues'];
  world.discoveries['north-turn'].requires=['current-line'];

  const chapters=[
    ['four-seasons','四时有信','sishi','mi',['mud-crab','mangrove-mark','seasons-route'],
      '我昨天画三道沟，今天只剩一道。新出来的那道在这里，你帮我找找另外两个记号？',
      '找到三个位置了。昨天那张图有几个点已经对不上，画在一张纸上容易看错。我们怎么留？',
      ['把旧路夹在新图背面','另画一张退潮图'],
      ['我还是认得旧图上那截歪线。把它放背面吧，翻过去就能看见昨天我在哪里转错了弯。','这回不用直尺。把那条大弯留着，明天我想知道，它会往哪边继续拐。'],'四时图卷','海草种子','grass'],
    ['letters-from-afar','远方来信','yuanfan','blue',['sail-signal','harbor-chart','prepare-voyage'],
      '港里的船还没开。昨晚给你写的信有一笔太长，像根系在岸上的缆绳。先帮我看看案上要带什么。',
      '信笺可以沿路记，贝壳可以拿来压住它。罗盘饰物只占一点位置。我想好了路线，还差一件小东西。',
      ['替蓝蓝备空白信笺','替蓝蓝备贝壳','替蓝蓝备罗盘饰物'],
      ['好，那我每停一个地方，就用一小角。回来纸要是不够，我就从背面写。','这枚贝壳底下有个淌水的小眼。路过浅湾时我会拿它压一会儿纸。','我会把罗盘饰物系在信口，回来多画一道朝外海的虚线。'],'远帆图卷','远帆信匣','paper'],
    ['wreck-dream','归墟拾梦','guixu','jinshu',['ship-log','celadon-fragment','wreck-fit'],
      '信从这段木缝里露半寸。我怕纸被拖坏，想先认认它旁边的那几样东西。',
      '信写了一半，瓷也缺一片。我能把虚拟复原的瓷器带到博物馆，或送到你庭院，由你保留它的缺口。',
      ['把它留给博物馆','带回自己的庭院'],
      ['我把它放在信的旁边。来看的人可以先认断口，再读我们从船上整理出的手记。','我给你缠一层旧绡。摆在不太亮的地方，那道缺口会显得比别处更清楚。'],'归墟图卷','归墟复原盏','cup'],
    ['weave-moon','鲛人织月','jiaoren','zhiyue',['pearl-hues','dream-weave','loom-edge'],
      '亮珠我留在最中间，织到一半忽然看不出前后。你替我在绡上排几颗试试看。',
      '原来绕开最亮的一颗，水面反而有了方向。你想把哪一段纹织进新页？',
      ['给深色珠留一条水路','把几种亮度错着织'],
      ['就从这个折角开始。等从窗那边看，它会像一层刚刚进门的暮色。','这一行总能多看出半颗珠。把边线也留松一点吧，这样我还能再织一行。'],'鲛人图卷','月织团扇','ribbon'],
    ['north-fish','北冥有鱼','beiming','fuyao',['whale-shadow','current-line','north-turn'],
      '我听见鲸尾在左边拍了一下。右边更轻，可能没有大鱼。你愿意跟我在岔口看几个来回吗？',
      '大的那条水路很稳，小的那条会拐弯。还有个背流的礁，坐在那里也能看到鲸群过去。你想走哪里？',
      ['沿鲸群走一程','到礁背停一会儿','随岔流去看亮点'],
      ['它们最后转向时，我没继续追。我记住最后一抹白，把它画在卷里。','坐着看久了，鲸群过去之后，水还沿着原路走了好远。那一段我也想画下来。','岔流下边的小光往上走，我陪了一会儿。回过头，原来还看得见出发的礁。'],'北冥图卷','北冥潮石','stone'],
    ['moon-over-sea','海上明月','yuejing','lan',['moon-reflection','star-thread','quiet-sound'],
      '现在抬头会觉得什么都没有。等眼睛习惯一点，我们把水里能看见的三件事记下来。',
      '我把两片月影叠在一页。还可以把这页放在案上，或给另一片海送一张。你喜欢哪一种？',
      ['把月光留在案上','寄一角月影去远处'],
      ['那就压平纸的一边，另一边留它自己卷起来。等明天它干了，我再拿给你看。','我请锦书从阴面送过去，免得忙着看亮的那面，把纸弄湿了。'],'月境图卷','月影窗格','stars'],
    ['leisure-island','浮岛清欢','penglai','xuanzhi',['island-board','island-string','island-lamp'],
      '先坐一会儿。手边有棋，也有琴，桥下可以放灯。今天哪一样都没排进日程。',
      '你可以挑一个留下。若要等棋局下完，我可能还得煮第二壶茶。',
      ['留一颗收局棋子','留一声琴音','留一盏浮灯'],
      ['别收整盘，只留那颗在角上的。下次我从它旁边再摆一局。','弦停之后还有一点余音。你听见了吗？我把卷放在琴下面，正好可以接住它。','它转过桥柱时抖了一下，灯却还亮着。等它自己去吧，剩下的水声留着给我们。'],'蓬莱图卷','浮岛闲案','board']
  ];
  function chapter({id,title,region,speaker,required,open,decision,labels,replies,reward,kind='main',previous}){
    const routeKeys=['keep','change','other'];
    const options=Object.fromEntries(labels.map((label,i)=>[routeKeys[i],{label,next:'reply-'+routeKeys[i],set:{key:'route',value:routeKeys[i]}}]));
    const nodes={
      arrival:{speaker,text:open,options:{continue:{label:'听下去',next:'encounter'}}},
      encounter:{speaker,text:required.length?'我在地图上留下了位置。去看看那些地方，回来的时候我们再接下去。':'我只给你看这一个地方，别的我想留到以后再讲。',
        requires:required,options:{continue:{label:'回到这里',next:'choice'}}},
      choice:{speaker,text:decision,options}
    };
    replies.forEach((text,i)=>{nodes['reply-'+routeKeys[i]]={speaker,text,options:{continue:{label:kind==='main'?'留下这一页':'把这段见闻记下',next:null}}};});
    world.stories[id]={title,region,start:'arrival',kind,nodes,reward,...(previous?{previous}:{})};
  }
  const mainChapters=['first-tide'];
  for(const [id,title,region,speaker,required,open,decision,labels,replies,scroll,item,asset] of chapters){
    const fragment=id+'-scroll',keepsake=id+'-gift';
    world.collections[fragment]={title:scroll,category:'山海图卷',kind:'original',description:replies[0],region};
    world.items[keepsake]={title:item,category:'decoration',description:'来自'+world.regions[region].title+'的剧情纪念。',unique:true,assetId:'world-'+asset};
    chapter({id,title,region,speaker,required,open,decision,labels,replies,reward:{collections:[fragment],items:[keepsake]},previous:mainChapters.at(-1)});
    mainChapters.push(id);
  }
  world.collections['return-scroll']={title:'此心安处',category:'山海图卷',kind:'original',description:'几页长卷在家中相接，伙伴的来信可以继续夹在边上。'};
  world.items['scroll-rack']={title:'山海卷架',category:'decoration',description:'将已找到的卷页收在同一张案上的纪念器物。',assetId:'world-paper',unique:true};
  chapter({id:'home-again',title:'此心安处',region:'chulan',speaker:'aju',required:[],
    open:'我把大家的信放在这一端，怕一不小心按先后排错。后来发现卷边有水印，顺它们的弯沿就能接回去。',
    decision:'卷子可以都展开，也能留几小页夹在桌底。下次有客人来，你想先给它看哪一边？',
    labels:['从初澜湾这一页看起','从最后一次回家的地方看起'],
    replies:['我会把初澜湾这边垫高些，让你一伸手就能翻到。出发时见过的鱼，这会儿还在礁后。','先看回来的地方也好。再往前推一页，就会看见那段我们以为要记不住的岔流。'],
    reward:{collections:['return-scroll'],items:['scroll-rack']},previous:mainChapters.at(-1)});
  mainChapters.push('home-again');
  world.stories['moon-over-sea'].nodes.encounter.requires=['moon-reflection','star-thread'];
  const leisure=world.stories['leisure-island'].nodes.encounter;
  leisure.requiresAny=leisure.requires;leisure.requires=[];
  leisure.text='桥边有棋、琴和灯。选一样试过，就可以回来接上这一页。';

  const sideStories=[
    ['aju-lamplight','借一盏晚灯','aju','chulan','阿橘把灯举得太近，影子被赶到了礁石背面。它说有个邻居来借灯，怕人家找不到门。','摆在两家中间，还是留个纸条？','灯摆在中间。那块白石刚好替它挡一下水。','那我画三道水纹，拐第二个弯就能看见。'],
    ['aju-shoal','让半条鱼路','aju','chulan','夜里有几条银鱼把你家门前借成了路。阿橘绕了一次，想把靠沙的那一边让出来。','我们替它们挪灯，还是坐远一点等？','挪到这里。现在还看得见门口，银鱼的路也更宽。','在旧石头背后坐下，等它们从刚好能看清的地方经过。'],
    ['mi-footprints','泥面小信','mi','sishi','米粒在晒暖的泥上留下一个脚印，隔一会回来，旁边多了两个更小的。','把脚印画下来，还是留在这里？','我给这第三个地方留一点空，画太圆就不像了。','先留着。退潮以后也许还有第四个。'],
    ['mi-knot','系绳的人','mi','sishi','旧地图泡开后，系纸的草绳竟然还有原来的结。米粒绕着看了半天。','解开重系，还是把旧结一起带走？','这回把松端留长一点，容易解，也好找。','带这个结。真正怎么系的，我回去再拆给锦书看。'],
    ['blue-teacup','一盏两边','blue','yuanfan','蓝蓝看见一只杯盏在两条船之间接手。杯里只有几滴水，船却来自两个方向。','问它从哪里出发，还是问最后靠哪边？','出发的码头很小。我在图的最边上添一个短点。','在那座长栈桥上。去那里前，它还得过一道窄门。'],
    ['blue-wind','风不在纸上','blue','yuanfan','航路画得笔直，可船从旧水道外沿绕了一大圈。蓝蓝忘了把那天的风画进去。','加一枚风标，还是留一条绕行线？','借补帆的斜纹，风标就画成今天这个样子。','让路多弯一截。下次有人看图，会想起来问为什么。'],
    ['lan-dim','少一颗光','lan','yuejing','小澜发现原来的星图上有一颗不在。它屏住游动，让水面先平一会儿。','把图翻过来，还是等片刻？','翻过来后星点还在，只是离水面更近了。','等了一会儿，那道暗光从后面慢慢浮上来。'],
    ['lan-night','替夜留白','lan','yuejing','我先把夜里的光都画在角上，后来发现中间不画也能看清这里是海。','留中间的白，还是只淡淡添一点？','那就留着。等眼睛习惯的时候再看。','从最浅的地方添一点。远看就像纸自己亮着。'],
    ['fuyao-depth','第二种尺度','fuyao','beiming','扶摇在一块小石前停了许久。它说，从小鱼身旁经过时，好像在它眼里看见了另一层海。','把石画大，还是把旁边的大海也画进去？','石上的纹就会显出很多，我们可以挑一条顺着看。','海画到纸边，石还是画在原来的地方。'],
    ['zhiyue-loose','松一根线','zhiyue','jiaoren','旧绡上的一根线比别的先松。织月以为要补，后来发现鱼穿过时，绡顺着让了一下。','把线穿回去，还是留一道缝？','我先穿一半，另一头用宽一点的扣系着。','就留一道缝。鱼过去时我再看它怎么动。'],
    ['xuanzhi-pass','这一手棋','xuanzhi','penglai','玄之摆回一颗棋子，说刚才那一手也可以停。“我总是不舍得把停手记进棋谱。”','也把停手记进去，还是留张空签？','那就在这一手旁边点一个小圈，后来的人会知道我们在这里等过。','在空签上不写字。棋盘收起来时，它还可以压住那页纸。'],
    ['jinshu-address','收件处有潮','jinshu','guixu','信袋上只剩一个写错方向的箭头。锦书认识一位老收信人，说倒着看才认得。','按箭头背面送，还是先把信挂起来？','我走另一条路。到终点后试着从门那边走回来。','那就挂到白石高一点的地方。水退了，它自己会转到能看清的角度。']
  ];
  for(const [id,title,speaker,region,open,decision,left,right] of sideStories){
    const note=id+'-memory';
    world.collections[note]={title,category:'共同回忆',kind:'original',description:open,region};
    chapter({id,title,region,speaker,required:[],open,decision,labels:['照前一个办法试试','也可以照后一个办法'],replies:[left,right],reward:{collections:[note]},kind:'side'});
  }
  const newVoyages=[
    ['root-inlet','红根浅口','sishi','mi','沿红树的岔根拐进不常露出的那条水道。','潮洲草签','grass',
      ['把歪线留在地图上','我把信纸垫在根下一会儿，纸上拓得一截树影，原来是水里的根比岸上的还细。'],
      ['顺着两条足迹','普通贝壳搁在潮沟边，第一次潮退时它还在，第二次就到了泥滩另一边。']],
    ['quiet-mooring','候帆泊处','yuanfan','blue','过两条补过的帆，在最后一根系缆桩旁停一停。','候帆木架','boat',
      ['正好画一根缆绳','风把空白信笺卷成了管子。我就顺着卷曲的地方画缆绳，算是给它找了个用途。'],
      ['从远处认一枚壳','我把贝壳放在桩上，回程从三艘船后面看见一点白，才发现原来这里最容易找到方向。']],
    ['moon-pocket','纳月浅屿','yuejing','lan','绕过月面的倒影，从影子的边沿穿回深水。','纳月灯座','lamp',
      ['留一张没有画完的星图','纸角被水浸软，少画了几颗。我把那片皱纹留下来，正好是月影折回去的位置。'],
      ['贝壳有一点月色','壳有一侧在暗的时候会亮。换个方向就没了，我试了三回才画出它那道光的边。']],
    ['pavilion-steps','浮桥木阶','penglai','xuanzhi','沿桥柱听水响，到最末一个木阶坐坐。','浮桥木签','board',
      ['这回没有把棋画满','我记了六手，在纸背点了一个圈给停手。后来风从桥下过去，那个圈竟像一枚棋子。'],
      ['一只坐在桥上的贝壳','贝壳搁在级边时会敲响木阶。我就把它推回背风处，坐在那里听了两回水。']]
  ];
  for(const [id,title,region,companion,description,item,asset,left,right] of newVoyages){
    const souvenir=id+'-souvenir',collection=id+'-letter-record';
    world.items[souvenir]={title:item,category:'decoration',assetId:'world-'+asset,unique:true,description:'伙伴从'+title+'带回的原创旅行纪念。'};
    world.collections[collection]={title:title+'来信',category:'山海拾遗录',kind:'original',description:left[1]};
    const letters={};
    for(const [index,[subject,body]] of [left,right].entries()){
      const suffix=index?'shell':'note',letterId=id+'-'+suffix;
      letters[index?'shell-token':'blank-note']=letterId;
      world.letters[letterId]={title:subject,destination:id,companion,body,observation:'原创旅行手记 · '+title,reward:{items:[souvenir],collections:[collection]}};
    }
    world.destinations[id]={title,region,companion,description,letters};
  }
  world.supplies['compass-token']={title:'罗盘饰物',description:'蓝蓝把一枚虚拟的罗盘饰物系在信口。'};
  const blueRoute=world.destinations['quiet-mooring'];
  blueRoute.letters['compass-token']='quiet-mooring-compass';
  world.letters['quiet-mooring-compass']={title:'船尾画了一道短线',destination:'quiet-mooring',companion:'blue',
    body:'我系在信口的罗盘饰物老往一边滑，原来我把纸折得不平。后来就沿着滑下去那条线补了个箭头，正好是回港时最后一段水路。',
    observation:'原创旅行手记 · 候帆泊处',reward:world.letters['quiet-mooring-note'].reward};
  const activities={
    'seasons-route':{type:'order',title:'把三个标记连成退潮路线',tiles:['湾口','泥滩足迹','红树结绳'],order:[1,2,0]},
    'wreck-fit':{type:'order',title:'沿器口到器底排三片断口',tiles:['器腹弧片','平底碎片','带青釉的器口'],order:[2,0,1]},
    'dream-weave':{type:'weave',title:'在六格绢面织一段水色',tiles:['黛紫','月白','浅青']},
    'star-thread':{type:'order',title:'由低至高排好水里的三个光点',tiles:['靠近水面的光','水底的光','水中间的光'],order:[1,2,0]}
  };
  for(const [id,activity] of Object.entries(activities))world.discoveries[id].activity=activity;
  Object.assign(api,{worldContent:world,mainChapters:Object.freeze(mainChapters)});
})();

