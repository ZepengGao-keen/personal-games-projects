(() => {
  'use strict';
  const api=globalThis.GlassSea;
  const int=(value,min,max)=>Number.isInteger(value)&&value>=min&&value<=max;
  const dateLabel=new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  const holder={ink:'水墨',qin:'音序',lantern:'浮灯',mosaic:'织梦珠屏'};
  const collectionGroups={
    all:['全部'],
    life:['万物生灵录','万物生灵录'],
    relic:['山海拾遗录','山海拾遗录','传统器物','海洋文明','文化知识','共同回忆','清欢手记'],
    poems:['沧海诗笺','沧海诗笺'],
    seasons:['四时录','时令与诗笺'],
    scroll:['山海图卷','山海图卷']
  };
  class WorkshopUI {
    constructor({game,registry,render,notify,source,ui}){
      Object.assign(this,{game,registry,render,notify,source,ui});
      this.craft=new api.CraftEngine(game);
      this.sound=new api.QinSound();
      this.melody=[0,2,4,3,2,1,0];
      this.reset();
      this.bindInk();
      document.addEventListener('keydown',event=>{
        if(event.repeat||this.active()!=='qin'||event.altKey||event.ctrlKey||event.metaKey||event.target.closest('input,textarea,select,[contenteditable]'))return;
        const index=Number(event.key)-1;
        if(int(index,0,6)){event.preventDefault();this.pluck(index);}
      });
    }
    reset(){
      this.sound.stop();
      this.message='';
      this.goState={mode:'puzzle',puzzle:0,color:1,game:new api.GoGame(),free:Array(81).fill(0),review:null,hint:false,solved:false};
      this.qin={volume:45,practice:false,progress:0,recording:false,notes:[]};
      this.ink={strokes:[],undo:[],redo:[],color:0,width:18,alpha:68,stamp:null,active:null};
      this.lantern={shape:'lotus',color:0,petals:6,pattern:'ripples',light:74,note:'',floating:false};
      this.porcelain={index:0};this.resetPottery();
      this.stars={index:0,start:null,show:false,edges:[]};
      this.selectedTerm=null;this.calendarDate='';this.collectionFilter='all';this.termMotif='wave';
      this.pendingRemoval=null;
      this.resetGo();
    }
    active(){
      const [,id]=location.hash.slice(1).split('/');
      return location.hash.startsWith('#workshop/')&&api.workshops.some(w=>w.id===id)?id:null;
    }
    pause(){
      this.sound.stop();
      this.qin.recording=false;
      this.ink.active=null;this.lantern.floating=false;this.message='';
    }
    page(){return api.renderWorkshop(this,this.active());}
    result(result,label){
      if(!result.ok){this.notify(result.message);return false;}
      if(label)this.message=label;
      this.render();
      return true;
    }
    resetGo(){
      const state=this.goState;
      const puzzle=api.goPuzzles[state.puzzle];
      state.game=state.mode==='puzzle'?new api.GoGame(api.goSetup(puzzle.black,puzzle.white),puzzle.turn):new api.GoGame();
      state.free=Array(81).fill(0);
      state.review=null;state.solved=false;state.hint=false;
    }
    playGo(point){
      const s=this.goState;
      if(!int(point,0,80)||s.review!==null)return;
      if(s.mode==='free'){s.free[point]=s.color;this.render();return;}
      if(s.mode==='puzzle'){
        if(s.solved)return;
        const spec=api.goPuzzles[s.puzzle];
        if(!api.solveGoPuzzle(spec,point).ok){this.message='这一手还没有提走目标棋块。可以看提示。';this.render();return;}
        const result=this.craft.complete('go-'+spec.id,point);
        if(!result.ok){this.notify(result.message);return;}
        s.game.play(point);s.solved=true;this.message='找对了，这组棋被提走。已记入清欢手记。';this.render();return;
      }
      const g=s.game;
      const moved=g.state==='scoring'?g.markDead(point):g.play(point);
      if(!moved.ok){this.message={occupied:'此处已有落子。',repeat:'这一步会还原旧棋形。',suicide:'这一步落下后没有气。'}[moved.code]??'现在不能在这里落子。';}
      else if(s.mode==='computer'&&g.state==='play'&&g.turn===2)g.computer();
      this.render();
    }
    goAction(op,n){
      const s=this.goState,g=s.game;
      if(op==='place')return this.playGo(n);
      if(op==='reset')this.resetGo();
      if(op==='hint')s.hint=!s.hint;
      if(op==='review')s.review=s.review===null?g.history.length-1:null;
      if(s.review!==null&&op==='back')s.review=Math.max(0,s.review-1);
      if(s.review!==null&&op==='forward')s.review=Math.min(g.history.length-1,s.review+1);
      if(s.review===null){
        if(op==='pass'){g.pass();if(s.mode==='computer'&&g.state==='play'&&g.turn===2)g.pass();}
        if(op==='confirm')g.confirm();
        if(op==='resume'){
          g.resume();
          if(s.mode==='computer'&&g.turn===2)g.computer();
        }
        if(op==='resign')g.resign();
        if(op==='undo'){
          if(g.undo()&&s.mode==='computer'&&g.state==='play'&&g.turn===2)g.undo();
        }
      }
      this.render();
    }
    async pluck(index){
      if(!int(index,0,6))return;
      const q=this.qin;
      if(q.recording&&q.notes.length<96){
        q.started??=performance.now();
        const offset=Math.min(60000,Math.round(performance.now()-q.started));
        q.notes.push([index,offset]);
      }
      if(q.practice){
        if(index===this.melody[q.progress])q.progress++;
        else q.progress=index===this.melody[0]?1:0;
        if(q.progress===this.melody.length){q.practice=false;this.notify('这一小段已经弹完。可以继续自由拨弦。');}
      }
      this.render();
      const string=document.querySelector('[data-value="qin-note/'+index+'"]');
      string?.classList.add('is-ringing');
      void this.sound.pluck(index,q.volume);
    }
    qinAction(op,n){
      const q=this.qin;
      if(op==='note')return this.pluck(n);
      if(op==='mode'){q.practice=!q.practice;q.progress=0;}
      if(op==='demo')this.sound.sequence(this.melody.map((note,i)=>[note,i*380]),q.volume);
      if(op==='record'){
        q.recording=!q.recording;
        if(q.recording){q.notes=[];q.started=null;}
      }
      if(op==='play')this.sound.sequence(q.notes,q.volume);
      if(op==='stop')this.sound.stop();
      if(op==='save'){q.recording=false;return this.result(this.craft.save('qin',q),'音序已保存，可在庭院试听。');}
      this.render();
    }
    inkSnapshot(){
      this.ink.undo.push(structuredClone(this.ink.strokes));
      if(this.ink.undo.length>20)this.ink.undo.shift();
      this.ink.redo=[];
    }
    addStroke(point,stamp=this.ink.stamp){
      if(this.ink.strokes.length>=96){this.notify('这幅画已留九十六笔，可以保存或继续修改。');return null;}
      this.inkSnapshot();
      const {color,width,alpha}=this.ink;
      const stroke={color,width,alpha,stamp,points:[point]};
      this.ink.strokes.push(stroke);
      return stroke;
    }
    bindInk(){
      const coordinates=event=>{
        const {left,top,width,height}=event.target.getBoundingClientRect();
        const round=n=>Math.round(Math.max(0,Math.min(1,n))*1000);
        return [round((event.clientX-left)/width),round((event.clientY-top)/height)];
      };
      document.addEventListener('pointerdown',event=>{
        if(event.target.id!=='work-ink'||event.button!==0||this.ink.active)return;
        const stroke=this.addStroke(coordinates(event));
        if(!stroke)return;
        this.ink.active={id:event.pointerId,stroke};
        event.target.setPointerCapture(event.pointerId);
        api.drawInk(event.target,this.ink.strokes);
      });
      document.addEventListener('pointermove',event=>{
        const active=this.ink.active;
        if(event.target.id!=='work-ink'||active?.id!==event.pointerId||active.stroke.stamp)return;
        const points=active.stroke.points;
        const next=coordinates(event),last=points.at(-1);
        if(Math.hypot(next[0]-last[0],next[1]-last[1])<4)return;
        if(points.length>=120)points[119]=next;
        else points.push(next);
        api.drawInk(event.target,this.ink.strokes);
      });
      for(const name of ['pointerup','pointercancel'])document.addEventListener(name,event=>{
        if(this.ink.active?.id!==event.pointerId)return;
        this.ink.active=null;this.render();
      });
    }
    inkAction(op){
      const ink=this.ink;
      if(op==='clear'&&ink.strokes.length){this.inkSnapshot();ink.strokes=[];}
      if(op==='undo'&&ink.undo.length){ink.redo.push(ink.strokes);ink.strokes=ink.undo.pop();}
      if(op==='redo'&&ink.redo.length){ink.undo.push(ink.strokes);ink.strokes=ink.redo.pop();}
      if(op==='stamp')this.addStroke([260+ink.strokes.length*97%480,380+ink.strokes.length*71%300],ink.stamp??'fish');
      if(op==='save')return this.result(this.craft.save('ink',ink),'作品已保存，可把水墨画框摆到庭院。');
      this.render();
    }
    resetPottery(){
      const m=this.porcelain,spec=api.pottery[m.index];
      m.angles=spec.pieces.map(()=>0);
      m.selected=null;m.placed=[];
    }
    potteryAction(op,n){
      const m=this.porcelain;
      const spec=api.pottery[m.index],piece=spec.pieces[m.selected];
      if(op==='reset')this.resetPottery();
      if(op==='select'&&int(n,0,spec.pieces.length-1)&&!m.placed.some(([id])=>id===n))m.selected=n;
      if(op==='rotate'&&piece)m.angles[piece.id]=(m.angles[piece.id]+90)%360;
      if(op==='hint'){
        const hint=piece??spec.pieces.find(p=>!m.placed.some(([id])=>id===p.id));
        this.message=hint?hint.label+'合适的缺口在第 '+(hint.slot+1)+' 格，朝向 '+hint.angle+'°。':'器物已经拼好。';
      }
      if(op==='fit'){
        if(!piece)this.message='先在托盘里选一枚断片。';
        else{
          const trial=[piece.id,n,m.angles[piece.id]];
          if(!api.potteryMatch(spec,trial)||m.placed.some(([,slot])=>slot===n))this.message='边缘或朝向还没有对上。';
          else{
            const records=[...m.placed,trial];
            if(api.potteryReady(spec,records)){
              const received=this.craft.complete(spec.id,records);
              if(!received.ok){this.notify(received.message);return;}
            }
            m.placed=records;m.selected=null;
          }
        }
      }
      this.render();
    }
    starsAction(op,n){
      const m=this.stars,spec=api.starCharts[m.index];
      if(op==='reset'){m.start=null;m.edges=[];m.show=false;}
      if(op==='show')m.show=!m.show;
      if(op==='point'&&int(n,0,spec.points.length-1)){
        if(m.start===null){m.start=n;}
        else if(m.start===n){m.start=null;}
        else{
          const edge=api.starEdge(m.start,n);
          if(!spec.edges.includes(edge))this.message='这两颗在示意图里不相连，可以换一颗。';
          else if(!m.edges.includes(edge)){
            const proposed=[...m.edges,edge];
            if(api.starsReady(spec,proposed)){
              const received=this.craft.complete(spec.id,proposed);
              if(!received.ok){this.notify(received.message);return;}
            }
            m.edges=proposed;m.start=n;m.show=false;
          }else m.start=n;
        }
      }
      this.render();
    }
    lanternAction(op){
      const m=this.lantern;
      if(op==='save')return this.result(this.craft.save('lantern',m,m.note),'灯已经收进作品册。题字只保存在私人记录中。');
      m.floating=true;
      this.render();
    }
    field(field,value){
      const n=Number(value);
      const [kind,key]=field.split('-');
      if(field==='collection'&&Object.hasOwn(collectionGroups,value)){
        this.collectionFilter=value;this.render();
        document.querySelector('[data-work-field="collection"]')?.focus({preventScroll:true});
        return;
      }
      if(field==='term-date'){this.calendarDate=value;this.selectedTerm=null;this.render();return;}
      if(kind==='go'){
        if(key==='mode'&&['puzzle','free','local','computer'].includes(value)){this.goState.mode=value;this.resetGo();}
        if(key==='puzzle'&&int(n,0,api.goPuzzles.length-1)){this.goState.puzzle=n;this.resetGo();}
        if(key==='color'&&int(n,0,2))this.goState.color=n;
      }
      if(field==='qin-volume'&&int(n,0,100))this.qin.volume=n;
      if(kind==='ink'){
        if(key==='tool')this.ink.stamp=api.inkStamps.includes(value)?value:null;
        if(key==='color'&&int(n,0,api.inkColors.length-1))this.ink.color=n;
        if(key==='width'&&int(n,2,48))this.ink.width=n;
        if(key==='alpha'&&int(n,10,100))this.ink.alpha=n;
      }
      if(field==='pottery-puzzle'&&int(n,0,api.pottery.length-1)){this.porcelain.index=n;this.resetPottery();}
      if(field==='star-chart'&&int(n,0,api.starCharts.length-1))this.stars={index:n,start:null,show:false,edges:[]};
      if(kind==='lantern'){
        if(key==='note'){this.lantern.note=value.slice(0,60);return;}
        if(key==='shape'&&api.lanternShapes.includes(value))this.lantern.shape=value;
        if(key==='pattern'&&api.lanternPatterns.includes(value))this.lantern.pattern=value;
        if(key==='color'&&int(n,0,api.lanternColors.length-1))this.lantern.color=n;
        if(key==='petals'&&int(n,4,10))this.lantern.petals=n;
        if(key==='light'&&int(n,15,100))this.lantern.light=n;
        this.lantern.floating=false;
      }
      this.message='';
      this.render();
      document.querySelector('[data-work-field="'+CSS.escape(field)+'"]')?.focus({preventScroll:true});
    }
    action(key){
      this.message='';
      const [command,param]=key.split('/');
      const [kind,op]=command.split('-');
      if(kind==='go')return this.goAction(op,Number(param));
      if(kind==='qin')return this.qinAction(op,Number(param));
      if(kind==='ink')return this.inkAction(op);
      if(kind==='pot')return this.potteryAction(op,Number(param));
      if(kind==='star')return this.starsAction(op,Number(param));
      if(kind==='lantern')return this.lanternAction(op);
      if(command==='term'){this.selectedTerm=param;this.render();return;}
      if(command==='motif'&&Object.hasOwn(api.seasonMotifs,param)){this.termMotif=param;this.render();return;}
      if(command==='collect'){const result=this.craft.complete(param,param.startsWith('term-')?this.termMotif:undefined);return this.result(result,result.changed?'已收进图鉴。':null);}
      if(command==='read')return this.result(this.game.markRead(param));
      if(command==='feature')return this.result(this.craft.show(param),'庭院将展出这件作品。');
      if(command==='remove'){this.pendingRemoval=param;this.render();return;}
      if(command==='cancel-removal'){this.pendingRemoval=null;this.render();return;}
      if(command==='confirm-removal'){this.pendingRemoval=null;return this.result(this.craft.remove(param),'已移除作品。');}
      if(command==='playwork'||command==='play-featured'){
        const state=this.game.snapshot(),id=param??state.culture.display.qin;
        const work=Object.hasOwn(state.culture.works,id)&&state.culture.works[id];
        if(work?.kind==='qin')this.sound.sequence(work.design.notes,work.design.volume);
      }
      if(command==='stopwork')this.sound.stop();
    }
    works(){
      const {panel,escape,btn,link}=this.ui;
      const {works,display}=this.game.snapshot().culture;
      const notes=this.game.save.legacy().lanternNotes;
      const entries=Object.entries(works).reverse();
      if(!entries.length)return '';
      return panel('<h2>作品册</h2><p class="caption">同类作品可择一件在庭院摆件上展出。浮灯题字可随私人记录单独备份。</p><div class="work-archive">'
        +entries.map(([id,work])=>{
          const visual=work.kind==='ink'?'<canvas width="208" height="116" data-ink-work="'+id+'" aria-label="水墨缩略图"></canvas>':
            work.kind==='lantern'?api.lanternArt(work.design):work.kind==='mosaic'?api.mosaicArt(work.design):'<p>记录了 '+work.design.notes.length+' 个音。</p>';
          const read=work.kind==='lantern'&&notes[id]?'<p class="caption">'+escape(notes[id])+'</p>':'';
          const deletion=this.pendingRemoval===id?'<p>移除这件作品及其题字？</p><div class="actions">'
            +btn('确认移除','workshopAction','confirm-removal/'+id,'ghost')+btn('取消','workshopAction','cancel-removal','text-button')+'</div>':
            btn('移除作品','workshopAction','remove/'+id,'text-button');
          return '<article class="work-card"><h3>'+holder[work.kind]+'</h3>'+visual+read
            +'<span class="caption">'+(display[work.kind]===id?'正在庭院展出':'可以在庭院展出')+'</span><div class="actions">'
            +btn('设为庭院展品','workshopAction','feature/'+id)+(work.kind==='qin'?btn('播放这段音序','workshopAction','playwork/'+id)
              +btn('停止琴音','workshopAction','stopwork','','text-button'):'')+deletion+'</div></article>';
        }).join('')+'</div><div class="actions">'+link('去庭院布置','#home','ghost')+'</div>','work-archive-panel');
    }
    mount(){
      const canvas=document.getElementById('work-ink');
      if(canvas)api.drawInk(canvas,this.ink.strokes);
      const mini=[...document.querySelectorAll('[data-ink-work]')];
      if(!mini.length)return;
      const works=this.game.snapshot().culture.works;
      mini.forEach(element=>{
        const work=works[element.dataset.inkWork];
        if(work?.kind==='ink')api.drawInk(element,work.design.strokes);
      });
    }
    culturePage(){
      const {heading,panel,btn,escape}=this.ui;
      const time=/^\d{4}-\d\d-\d\d$/.test(this.calendarDate)?Date.parse(this.calendarDate+'T12:00:00+08:00'):this.game.save.clock();
      const current=api.solarTermAt(time),next=api.nextSolarTerm(time);
      const term=api.calendarTerms.find(t=>t.id===this.selectedTerm)??current??api.calendarTerms[0];
      const date=new Date(time+8*3600*1000).getUTCFullYear();
      const instant=api.solarTermsForYear(date).find(entry=>entry.id===term.id);
      const {culture,collection}=this.game.snapshot();
      const termButtons=api.calendarTerms.map(entry=>'<button type="button" aria-pressed="'+(entry.id===term.id)
        +'" data-action="workshopAction" data-value="term/'+entry.id+'">'+entry.title+(Object.hasOwn(culture.done,'term-'+entry.id)?'<span aria-label="已收录"> ·</span>':'')+'</button>').join('');
      const marked=Object.hasOwn(culture.done,'term-'+term.id);
      const motif=culture.seasonMarks['term-'+term.id]??this.termMotif;
      const stamp='<div class="season-art" data-season="'+term.season+'" aria-label="'+escape(api.seasonMotifs[motif])+'时令印">'
        +'<i class="season-imprint '+motif+'"></i><span>'+term.title+'</span></div>';
      const motifOptions=marked?'<p class="caption">已盖 '+escape(api.seasonMotifs[motif])+' 印。</p>':'<div class="actions">'+Object.entries(api.seasonMotifs).map(([id,name])=>
        '<button type="button" class="ghost" aria-pressed="'+(id===motif)+'" data-action="workshopAction" data-value="motif/'+id+'">'+name+'印</button>').join('')+'</div>';
      const termContent='<h2>'+term.title+'</h2><p class="caption">'+(instant?(instant.source==='official'?'香港天文台 · ':'太阳视黄经估算 · ')+dateLabel.format(instant.at)+'（UTC+8）':'本年超出计算范围')
        +'</p><p>' +escape(term.activity)+'</p>'+stamp+motifOptions+'<blockquote>'+escape(term.letter)+'</blockquote><p class="caption">'+term.author+' · 原创时令来信</p>'
        +btn(Object.hasOwn(culture.done,'term-'+term.id)?'已收录，仍可回看':'完成时令互动并收录','workshopAction','collect/term-'+term.id);
      const facts=api.cultureSources.map(card=>panel('<p class="caption">'+card.category+'</p><h2>'+escape(card.title)+'</h2><p>'+escape(card.body)
        +'</p>'+this.source(card.source)+btn(Object.hasOwn(culture.done,'culture-'+card.id)?'已收录':'收录到图鉴','workshopAction','collect/culture-'+card.id,'text-button'))).join('');
      const collectionRows=Object.entries(collection).map(([id,record])=>{
        const entry=this.registry.get('collections',id);
        if(!entry||this.collectionFilter!=='all'&&!collectionGroups[this.collectionFilter].slice(1).includes(entry.category))return '';
        return '<div class="list-item"><h3>'+escape(entry.title)+'</h3><p class="caption">'+escape(entry.category)+'</p>'
          +(record.read?'<p>'+escape(entry.description)+'</p>'+(entry.source?this.source(entry.source):''):btn('展开','workshopAction','read/'+id,'text-button'))+'</div>';
      }).join('');
      const filters='<div class="fields"><label>图鉴分类<select data-work-field="collection">'+Object.entries(collectionGroups).map(([key,[label]])=>
        '<option value="'+key+'"'+(key===this.collectionFilter?' selected':'')+'>'+label+'</option>').join('')+'</select></label></div>';
      return heading('','时令与图鉴',current?'当前时令 · '+current.title+'。二十四个节气都可以随时体验。':'节气内容在这里长期开放。')
        +api.seaNav('culture')+'<div class="sea-spread">'+panel('<h2>二十四节气</h2>'
        +(next?'<p class="caption">下一节气 · '+next.title+' · '+dateLabel.format(next.at)+(next.source==='estimate'?'（估算）':'')+'</p>':'')
        +'<label>查看日期 <input type="date" aria-label="查看节气日期" data-work-field="term-date" value="'+escape(this.calendarDate)+'"></label><div class="season-grid">'+termButtons+'</div>')
        +panel(termContent,'sea-story')+'</div><h2 class="culture-heading">文明、器物与沧海诗笺</h2><div class="atlas-cards">'+facts+'</div>'
                +panel('<h2>已发现的图鉴</h2>'+filters+(collectionRows||'<p>这一类的发现会留在这里。</p>'),'work-archive-panel');
    }
  }
  api.WorkshopUI=WorkshopUI;
})();

