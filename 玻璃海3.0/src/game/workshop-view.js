(() => {
  'use strict';
  const api=globalThis.GlassSea;
  const make=(ui,label,key,style='ghost')=>ui.btn(label,'workshopAction',key,style);
  const option=(id,title,current)=>'<option value="'+id+'"'+(id===current?' selected':'')+'>'+title+'</option>';
  function fieldSelect(id,title,list,current){
    return '<label>'+title+'<select data-work-field="'+id+'" aria-label="'+title+'">'
      +list.map(([value,label])=>option(value,label,String(current))).join('')+'</select></label>';
  }
  function fieldRange(id,title,min,max,value){
    return '<label>'+title+'<input type="range" data-work-field="'+id+'" aria-label="'+title+'" min="'+min+'" max="'+max+'" value="'+value+'"></label>';
  }
  function goView(app){
    const ui=app.ui, state=app.goState, game=state.game;
    const puzzle=state.mode==='puzzle'?api.goPuzzles[state.puzzle]:null;
    const review=state.review!==null?game.history[state.review]:null;
    const board=review?.board??(state.mode==='free'?state.free:game.board);
    const dead=review?.dead??game.current.dead;
    const pieces=board.map((stone,i)=>{
      const tone=stone===1?'黑子':stone===2?'白子':'空';
      const style='go-point '+(stone===1?'black':stone===2?'white':'')+(dead.includes(i)?' dead':'')+(review?.move===i||!review&&game.current.move===i&&state.mode!=='free'?' latest':'');
      return '<button type="button" class="'+style+'" data-action="workshopAction" data-value="go-place/'+i+'" aria-label="第'+(Math.floor(i/9)+1)+'行第'+(i%9+1)+'列，'+tone+'"><i></i></button>';
    }).join('');
    const score=game.score();
    const summary=review?'回看第 '+state.review+' 手':state.mode==='free'?'选择颜色，再点棋盘摆放或移除。':puzzle
      ?(state.solved?'已找到提子点。':(puzzle.turn===1?'黑先':'白先')+' · 找到目标棋块最后一口气。')
      :game.state==='play'?(game.turn===1?'黑方':'白方')+'落子'+(game.current.passes?' · 对方刚停一手':''):game.current.resigned
        ?(game.current.resigned===1?'黑方':'白方')+'认输，对局结束。'
        :'黑 '+score.black+' · 白 '+score.white+' ＋ 5.5 · 公气 '+score.neutral+(game.state==='finished'?'；'+(score.winner==='black'?'黑':'白')+'方领先 '+score.margin:'；点选死子整组标记，再确认数子。');
    const setup='<div class="work-fields">'+fieldSelect('go-mode','棋局模式',[['puzzle','提子小题'],['free','自由摆棋'],['local','双人同屏'],['computer','与玄之对弈']],state.mode)
      +(puzzle?fieldSelect('go-puzzle','练习题',api.goPuzzles.map((p,i)=>[String(i),p.title]),state.puzzle):'')+'</div>';
    let controls=make(ui,'重置棋盘','go-reset');
    if(puzzle){
      controls+=make(ui,state.hint?'收起提示':'看提示','go-hint');
      if(state.hint)controls+='<p class="sea-cue">'+ui.escape(puzzle.hint)+'</p>';
    }else if(state.mode==='free'){
      controls+='<div class="work-fields">'+fieldSelect('go-color','摆放工具',[['1','黑子'],['2','白子'],['0','移除']],state.color)+'</div>';
    }else{
      controls+=make(ui,'悔棋','go-undo')+(game.state==='play'?make(ui,'停一手','go-pass')+make(ui,'认输','go-resign','text-button'):'')
        +(game.state==='scoring'?make(ui,'确认数子','go-confirm','primary')+make(ui,'继续对局','go-resume'):'')
        +make(ui,review?'返回棋局':'回看棋谱','go-review');
      if(review)controls+=make(ui,'上一手','go-back')+make(ui,'下一手','go-forward');
    }
    return '<div class="work-split"><div>'+setup+'<div class="go-board" role="group" aria-label="九路棋盘">'+pieces+'</div><p class="work-feedback" aria-live="polite">'
      +ui.escape(app.message||summary)+'</p></div><aside>'+ui.panel('<h2>棋盘边</h2><p>轮流落子。无气的棋块会被提走，禁止自杀和还原任一旧棋形。双方连续停一手后，可标出双方认可的死子，再按子与围地计分；白贴 5.5。玄之按合法落子和提子机会选择。</p>'
      +'<div class="actions">'+controls+'</div>')+'</aside></div>';
  }
  function qinView(app){
    const ui=app.ui,q=app.qin;
    const strings=['一弦','二弦','三弦','四弦','五弦','六弦','七弦'];
    const buttons=strings.map((label,index)=>make(ui,label,'qin-note/'+index,'qin-string'+(q.practice&&app.melody[q.progress]===index?' qin-next':''))).join('');
    return '<div class="work-split"><div><div class="qin-board" role="group" aria-label="七根模拟琴弦">'+buttons+'</div>'
      +'<p id="qin-status" class="work-feedback" aria-live="polite">'+(q.practice?'练习：'+q.progress+' / '+app.melody.length:'可用 1–7 键拨弦。')+'</p></div>'
      +ui.panel('<h2>拨弦与音序</h2><p>模拟琴音。音序是程序合成的原创练习，音高和指法采用简化设计。</p>'
      +fieldRange('qin-volume','音量',0,100,q.volume)+'<div class="actions">'
      +make(ui,q.practice?'返回自由演奏':'练一小段','qin-mode')
      +make(ui,'试听练习旋律','qin-demo')
      +make(ui,q.recording?'结束记录':'开始记录','qin-record')
      +(q.notes.length?make(ui,'播放我的音序','qin-play')+make(ui,'保存音序','qin-save','primary'):'')
      +make(ui,'停止全部琴音','qin-stop','text-button')+'</div>')+'</div>';
  }
  function inkView(app){
    const ui=app.ui,ink=app.ink;
    return '<div class="work-split"><div><canvas id="work-ink" width="768" height="430" aria-label="水墨画布，可拖动落笔"></canvas>'
      +'<p class="work-feedback" aria-live="polite">'+(app.message||ink.strokes.length+' 笔 · 拖动手指或鼠标落笔。')+'</p></div>'
      +ui.panel('<h2>调墨</h2><div class="work-fields">'+fieldSelect('ink-color','墨色',['墨黑','石青','苔绿','胭脂','烟紫','松花'].map((v,i)=>[String(i),v]),ink.color)
      +fieldSelect('ink-tool','笔刷或印记',[['','自由笔刷'],['fish','鱼群印'],['lotus','莲叶印'],['coral','珊瑚印']],ink.stamp??'')
      +fieldRange('ink-width','笔锋',2,48,ink.width)+fieldRange('ink-alpha','透明度',10,100,ink.alpha)+'</div><div class="actions">'
      +make(ui,'盖一枚印记','ink-stamp')+make(ui,'撤销','ink-undo')+make(ui,'重做','ink-redo')+make(ui,'清空画面','ink-clear')
      +(ink.strokes.length?make(ui,'保存水墨','ink-save','primary'):'')+'</div>')+'</div>';
  }
  function potteryView(app){
    const ui=app.ui,model=app.porcelain,spec=api.pottery[model.index];
    const deposited=new Set(model.placed.map(([id])=>id));
    const slots=spec.order.map((piece,index)=>{
      const mark=model.placed.find(([,slot])=>slot===index);
      return '<button type="button" class="pottery-slot '+(mark?'filled':'')+'" data-action="workshopAction" data-value="pot-fit/'+index+'" aria-label="放入缺口 '+ui.escape(piece)+'"'
        +(mark?' disabled':'')+'><i aria-hidden="true" class="shard shard-'+(index%6)+'"></i><span>'+ui.escape(piece)+'</span></button>';
    }).join('');
    const tray=spec.pieces.filter(p=>!deposited.has(p.id)).map(p=>
      '<button type="button" class="pottery-piece" aria-pressed="'+(model.selected===p.id)+'" data-action="workshopAction" data-value="pot-select/'+p.id+'"><i aria-hidden="true" class="shard shard-'+(p.slot%6)+'" style="--turn:'+(model.angles[p.id]-p.angle)+'deg"></i>'
        +'<span>'+ui.escape(p.label)+' · '+model.angles[p.id]+'°</span></button>').join('');
    return '<div class="work-split"><div>'+fieldSelect('pottery-puzzle','器型',api.pottery.map((p,i)=>[String(i),p.title]),model.index)
      +'<div class="pottery-case '+spec.asset+'" aria-label="器物缺口">'+slots+'</div><div class="shard-tray">'+tray+'</div><p class="work-feedback" aria-live="polite">'
      +ui.escape(app.message||(model.placed.length===spec.pieces.length?'器物已拼合，复原摆件可以带回庭院。':'选断片并转向，然后点击器型内的对应缺口。'))+'</p></div>'
      +ui.panel('<h2>'+ui.escape(spec.title)+'</h2><p>'+ui.escape(spec.fact)+'</p>'+app.source(spec.source)+'<div class="actions">'
      +make(ui,'旋转断片 90°','pot-rotate')+make(ui,'看一处拼合提示','pot-hint')+make(ui,'拆开重试','pot-reset')+'</div>')+'</div>';
  }
  function starsView(app){
    const ui=app.ui,model=app.stars,spec=api.starCharts[model.index];
    const lines=(model.show?spec.edges:model.edges).map(e=>{
      const [a,b]=e.split('-').map(i=>spec.points[i]);
      return '<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'"/>';
    }).join('');
    const dots=spec.points.map(([x,y],i)=>'<button type="button" class="star-dot" style="--x:'+x+'%;--y:'+y+'%" aria-pressed="'+(model.start===i)
      +'" data-action="workshopAction" data-value="star-point/'+i+'" aria-label="星点 '+(i+1)+'"><i></i><span>'+(i+1)+'</span></button>').join('');
    return '<div class="work-split"><div>'+fieldSelect('star-chart','星宿图',api.starCharts.map((s,i)=>[String(i),s.title]),model.index)
      +'<div class="star-board" aria-label="艺术化星宿示意图"><svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">'+lines+'</svg>'+dots+'</div>'
      +'<p class="work-feedback" aria-live="polite">'+ui.escape(app.message||(model.edges.length===spec.edges.length?'连线完成，图鉴和庭院都可查看。':'按示意点位连线，已连接 '+model.edges.length+' / '+spec.edges.length+' 条。'))+'</p></div>'
      +ui.panel('<h2>'+ui.escape(spec.title)+'</h2><p>'+ui.escape(spec.background)+'</p>'+app.source(spec.source)
      +'<div class="actions">'+make(ui,model.show?'收起完整图':'观看完整图','star-show')+make(ui,'重新连线','star-reset')+'</div>')+'</div>';
  }
  function lanternView(app){
    const ui=app.ui,model=app.lantern;
    const design=api.lanternArt(model,model.floating?'floating':'');
    return '<div class="work-split"><div><div class="lantern-water" aria-label="浮灯水面">'+design+'</div><p class="work-feedback" aria-live="polite">'
      +ui.escape(app.message||'任选灯形与纹样。先试放，也可以把这盏灯带回庭院。')+'</p></div>'
      +ui.panel('<h2>做一盏浮灯</h2><div class="work-fields">'
      +fieldSelect('lantern-shape','灯形',[['lotus','莲瓣灯'],['paper','方笺灯'],['shell','贝壳灯']],model.shape)
      +fieldSelect('lantern-color','灯色',['淡金','烟粉','藕紫','浅玉','石青'].map((v,i)=>[String(i),v]),model.color)
      +fieldSelect('lantern-pattern','纹样',[['plain','素面'],['ripples','水波'],['dots','圆点']],model.pattern)
      +fieldRange('lantern-petals','花瓣',4,10,model.petals)+fieldRange('lantern-light','亮度',15,100,model.light)+'</div>'
      +'<label for="lantern-note">题字（选填，仅自己可见）</label><input id="lantern-note" data-work-field="lantern-note" maxlength="60" value="'+ui.escape(model.note)+'">'
      +'<div class="actions">'+make(ui,'放入水流','lantern-float')+make(ui,'保存浮灯','lantern-save','primary')+'</div>')+'</div>';
  }
  const views={go:goView,qin:qinView,ink:inkView,pottery:potteryView,stars:starsView,lantern:lanternView};
  function renderWorkshop(app,active){
    const {heading,link,panel}=app.ui;
    if(!active)return heading('','清欢坊','随手挑一项。作品与纪念物可以带回庭院。')+api.seaNav('workshop')+
      '<div class="atlas-cards workshop-cards">'+api.workshops.map(w=>panel('<h2>'+w.title+'</h2><p>'+w.body+'</p>'
        +link('进入'+w.title,'#workshop/'+w.id,'ghost'))).join('')+'</div>'+app.works();
    const spec=api.workshops.find(entry=>entry.id===active);
    return heading('',spec.title,spec.body)+api.seaNav('workshop')+'<div class="actions work-top">'+link('暂停并返回清欢坊','#workshop','ghost')+
      app.ui.btn('返回'+app.registry.get('regions',spec.region).title,'world','visit/'+spec.region,'ghost')+'</div>'+views[active](app)+app.works();
  }
  api.renderWorkshop=renderWorkshop;
})();

