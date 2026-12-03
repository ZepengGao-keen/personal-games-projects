(() => {
  'use strict';
  const api=globalThis.GlassSea;
  const regionGame={guixu:['pottery','拾遗修瓷'],jiaoren:['ink','以水为墨'],yuejing:['stars','星宿寻踪'],penglai:['go','沧海弈棋'],sishi:['seasons','二十四节气']};
  class WorldUI {
    constructor({game,registry,scene,render,notify,go,audio,dive,ui}){
      Object.assign(this,{game,registry,scene,render,notify,go,audio,dive,ui});
      this.listening=false;
      this.reset();
    }
    reset(){this.stopSound();this.focus=null;this.storyId=null;this.activity=null;this.tokens=[];this.review=false;}
    stopSound(){
      if(!this.listening)return;
      this.listening=false;
      this.audio.stop();
    }
    async toggleSound(){
      if(this.listening){this.stopSound();this.render();return;}
      const region=this.game.snapshot().region;
      const key=this.registry.get('regions',region)?.sound;
      if(!key)return;
      const levels={waves:0,current:0,rain:0,forest:0,piano:0,ambient:0,[key]:27};
      if(region==='beiming')levels.current=13;
      if(region==='jiaoren')levels.current=9;
      if(region==='yuejing')levels.ambient=14;
      if(region==='sishi')levels.rain=13;
      this.audio.setTimer(0);this.listening=true;
      try{await this.audio.play(levels);}
      catch{this.listening=false;this.notify('这个浏览器暂时无法播放海域音景。');}
      this.render();
    }
    result(result){
      if(!result.ok){this.notify(result.message);return false;}
      this.render();
      return true;
    }
    open(region,id){
      const result=this.game.enterRegion(region);
      if(!result.ok){this.notify(result.message);return;}
      this.reset();
      this.storyId=id||null;
      this.go(region==='chulan'&&!id?'journey':'world');
    }
    action(key){
      const [command,value,extra,option]=key.split('/');
      const state=this.game.snapshot(),region=state.region;
      const has=id=>Object.hasOwn(state.discoveries,id);
      if(command==='sound')return this.toggleSound();
      if(command==='visit')return this.open(value,extra);
      if(command==='dive'){const index=this.scene.config(region)?.site;if(Number.isInteger(index))this.dive(index);return;}
      if(command==='story'){
        this.storyId=value;this.review=false;
        return this.result(this.game.startStory(value));
      }
      if(command==='review'){
        this.review=!this.review;
        this.render();return;
      }
      if(command==='advance')return this.result(this.game.advance(value,extra,option));
      if(command==='read')return this.result(this.game.markRead(value));
      if(command==='find'){
        const spec=this.registry.get('discoveries',value);
        if(!spec||spec.region!==region)return;
        if(spec.activity&&!has(value)){
          const missing=api.discoveryRequirements(spec).find(id=>!has(id));
          if(missing){this.notify('先'+this.registry.get('discoveries',missing).action+'。');return;}
          this.activity=value;this.tokens=[];this.focus=null;this.render();return;
        }
        const result=this.scene.interact(region,value);
        if(result.ok){this.focus=value;this.activity=null;}
        return this.result(result);
      }
      if(command==='reset'){this.tokens=[];this.render();return;}
      if(command==='tile'&&this.activity){
        const {activity}=this.registry.get('discoveries',this.activity);
        const index=Number(value);
        if(!Number.isInteger(index)||index<0||index>=activity.tiles.length)return;
        if(activity.type==='order'&&this.tokens.includes(index))return;
        this.tokens.push(index);
        const length=activity.type==='weave'?6:activity.order.length;
        if(this.tokens.length!==length){this.render();return;}
        const result=this.scene.interact(region,this.activity,this.tokens);
        this.tokens=[];
        if(result.ok){this.focus=this.activity;this.activity=null;}
        else this.notify('这条线还没有接好，可以再换一个顺序。');
        this.render();
      }
    }
    atlas(){
      const {heading,panel,btn,escape}=this.ui;
      const state=this.game.snapshot();
      const regionButtons=this.registry.entries('regions').map(([id,region])=>'<button type="button" class="atlas-pin" data-action="world" data-value="visit/'+id
        +'" style="--x:'+region.position[0]+'%;--y:'+region.position[1]+'%">'+escape(region.title)+'</button>').join('');
      const cards=this.registry.entries('regions').map(([id,region])=>panel('<h2>'+escape(region.title)+'</h2><p>'+escape(region.description)
        +'</p><p class="caption">'+(Object.hasOwn(state.visits,id)?'曾到访 · ':'')+escape(region.soundLabel)+'</p>'+btn('进入'+region.title,'world','visit/'+id),'atlas-card')).join('');
      return heading('','山海舆图','八片水域都可以自由进入。主线随找到的图页逐章接续。')+api.seaNav('atlas')
        +'<div class="atlas-board" role="group" aria-label="八大海域示意图">'+regionButtons+'</div><div class="atlas-cards">'+cards+'</div>';
    }
    activityPanel(){
      if(!this.activity)return '';
      const {escape,btn}=this.ui;
      const {activity}=this.registry.get('discoveries',this.activity);
      const tokens=this.tokens.map(i=>'<span>'+escape(activity.tiles[i])+'</span>').join('');
      const remaining=(activity.type==='weave'?6:activity.order.length)-this.tokens.length;
      return '<div class="sea-discovery" aria-live="polite"><h3>'+escape(activity.title)+'</h3><div class="world-tokens">'+tokens
        +'</div><p>还有 '+remaining+' 格。</p><div class="actions">'
        +activity.tiles.map((label,index)=>activity.type==='order'&&this.tokens.includes(index)?'':btn(label,'world','tile/'+index)).join('')
        +btn('重排','world','reset','','text-button')+'</div></div>';
    }
    world(){
      const {heading,panel,btn,link,escape}=this.ui;
      const state=this.game.snapshot();
      const region=this.registry.get('regions',state.region);
      if(!region)return this.atlas();
      const [companionId]=region.companions,partner=this.registry.get('companions',companionId);
      const available=this.registry.entries('stories').filter(([,s])=>s.region===state.region);
      const main=available.filter(([,s])=>s.kind!=='side');
      const accessible=main.find(([id,s])=>!state.stories[id]?.completed&&(!s.previous||state.stories[s.previous]?.completed));
      const selected=available.find(([id])=>id===this.storyId)??Object.keys(state.stories).reverse().map(id=>available.find(([key])=>key===id)).find(entry=>entry&&!state.stories[entry[0]].completed)??accessible??main.at(-1)??available[0];
      const [id,story]=selected;
      const progress=state.stories[id],locked=story.previous&&!state.stories[story.previous]?.completed;
      const gameLink=regionGame[state.region];
      const pins=this.scene.targets(state.region).map(([pin,spec])=>'<button type="button" class="sea-pin" data-action="world" data-value="find/'+pin
        +'" data-found="'+Object.hasOwn(state.discoveries,pin)+'" style="--x:'+spec.spot[0]+'%;--y:'+spec.spot[1]+'%"><span class="pin-dot"></span>'+escape(spec.action)+'</button>').join('');
      const art='<section class="sea-chart world-chart" style="--water:'+region.tint+'" aria-label="'+escape(region.title)+'探索地图"><span class="world-wave" aria-hidden="true"></span>'
        +'<div class="chart-moor"><h2>'+escape(region.title)+'</h2><p>'+escape(region.description)+'</p></div>'+pins+'</section>';
      const own=this.focus&&this.registry.get('discoveries',this.focus);
      const discovery=this.activityPanel()||(own?'<div class="sea-discovery" role="status"><strong>'+escape(own.title)+'</strong><p>'+escape(own.description)+'</p></div>':'');
      const profile='<h2>'+escape(partner.title)+'</h2><p class="speaker-name">'+(partner.kind==='mythic-original'?'原创神话伙伴':'原创小鱼伙伴')+'</p><p>'
        +escape(partner.description)+'</p><p class="caption">'+escape(partner.relations)+'</p>';
      let dialogue='<h2>'+escape(story.title)+'</h2>';
      if(!progress){
        const guidance=locked?'接续条件 · 《'+this.registry.get('stories',story.previous).title+'》':'这一页还有一段未听过的见闻。';
        dialogue+='<p>'+escape(guidance)+'</p>'+(locked?link('查看主线顺序','#scroll','ghost'):btn('开始阅读','world','story/'+id,'primary'));
      }else if(progress.completed){
        dialogue+='<p>这段见闻已留在山海录。</p>'+btn(this.review?'收起回顾':'回顾已走的分支','world','review');
        if(this.review)dialogue+=progress.history.map(node=>'<p>'+escape(story.nodes[node].text)+'</p>').join('');
      }else{
        const node=story.nodes[progress.node];
        const missing=api.discoveryRequirements(node).filter(key=>!Object.hasOwn(state.discoveries,key));
        const pickAny=node.requiresAny?.length&&!node.requiresAny.some(key=>Object.hasOwn(state.discoveries,key));
        dialogue+='<p class="speaker-name">'+escape(this.registry.get('companions',node.speaker)?.title)+'</p><p>'+escape(node.text)+'</p>';
        dialogue+=missing.length||pickAny?'<p class="sea-cue">'+(pickAny?'任选一项 · ':'')+(pickAny?node.requiresAny:missing).map(key=>escape(this.registry.get('discoveries',key).action)).join(' · ')+'</p>':
          '<div class="actions">'+Object.entries(node.options).map(([key,o])=>btn(o.label,'world',['advance',id,progress.node,key].join('/'),'primary')).join('')+'</div>';
      }
      if(id==='letters-from-afar'&&progress?.vars.route)dialogue+='<div class="actions">'+link('到信箱替蓝蓝安排旅行','#letters','ghost','mail')+'</div>';
      const other=available.filter(([key])=>key!==id).map(([key,s])=>btn(s.title,'world','visit/'+s.region+'/'+key)).join('');
      const related=Object.entries(state.collection).filter(([key,record])=>{
        const spec=this.registry.get('collections',key);
        const [kind,origin]=record.source.split('/');
        return spec.region===state.region||this.registry.get(kind,origin)?.region===state.region;
      }).map(([key,record])=>{
        const definition=this.registry.get('collections',key);
        const source=definition.source?'<p><a class="source" href="'+escape(definition.source[1])+'" target="_blank" rel="noopener noreferrer">'+escape(definition.source[0])+'</a></p>':'';
        return '<article class="list-item"><h3>'+escape(definition.title)+'</h3><p class="caption">'+escape(definition.category)+' · 原创游戏条目</p>'
           +(record.read?'<p>'+escape(definition.description)+'</p>'+source:btn('展开'+definition.title,'world','read/'+key,'text-button'))+'</article>';
      }).join('');
      return heading('',escape(region.title),escape(region.soundLabel))+api.seaNav('world')+'<div class="sea-spread"><div>'+art+discovery+'<div class="actions sea-shortcuts">'
        +(Number.isInteger(region.scene.site)?btn('进入原版 3D 潜点','world','dive'):'')
        +(api.WorkshopUI&&gameLink?link(gameLink[1],gameLink[0]==='seasons'?'#culture':'#workshop/'+gameLink[0],'ghost'):'')
        +btn(this.listening?'暂停海域音景':'听本海域的音景','world','sound')+link('去静海','#rest','ghost','moon')+'</div>'
        +(related?panel('<h2>本海域的发现</h2>'+related,'world-finds'):'')+'</div><div class="stack">'
        +panel(profile)+panel(dialogue,'sea-story')+(other?panel('<h2>其他见闻</h2><div class="actions">'+other+'</div>'):'')+'</div></div>';
    }
    scroll(){
      const {heading,panel,btn,escape}=this.ui;
      const state=this.game.snapshot();
      const chapters=state.stories['home-again']?.vars.route==='change'&&state.stories['home-again'].completed?[...api.mainChapters].reverse():api.mainChapters;
      const pages=chapters.map(id=>{
        const story=this.registry.get('stories',id),reg=this.registry.get('regions',story.region),progress=state.stories[id];
        const required=story.previous&&!state.stories[story.previous]?.completed;
        const collection=story.reward.collections.find(cid=>this.registry.get('collections',cid).category==='山海图卷');
        const page=this.registry.get('collections',collection);
        const title=progress?.completed?page.title:story.title;
        const line=progress?.completed?story.nodes[progress.node].text:required?'前一页还未接上。':'可以从这里接续。';
        return panel('<p class="caption">'+escape(reg.title)+'</p><h2>'+escape(title)+'</h2><p>'+escape(line)+'</p>'
          +btn(progress?.completed?'回到这段故事':'前往'+reg.title,'world','visit/'+story.region+'/'+id),'scroll-page'+(progress?.completed?' scroll-found':''));
      }).join('');
      const finished=state.stories['home-again']?.completed;
      const notices=Object.keys(state.visits).map(id=>this.registry.get('regions',id).title);
      const choices=api.mainChapters.flatMap(id=>{
        const story=this.registry.get('stories',id),progress=state.stories[id];
        if(!progress?.completed)return [];
        return progress.history.slice(1).flatMap((next,index)=>{
          const node=story.nodes[progress.history[index]];
          const chosen=Object.values(node.options).find(o=>o.next===next&&o.set);
          return chosen?['<li>'+escape(story.title)+' · '+escape(chosen.label)+'</li>']:[];
        });
      }).join('');
      const keepsakes=Object.keys(state.inventory).slice(-3).map(id=>this.registry.get('items',id).title);
      const recall=finished?panel('<h2>回来的路</h2><p>到过 '+escape(notices.join('、'))+'。</p>'
        +'<p>案边放着 '+escape(keepsakes.join('、'))+'。</p><details><summary>重看旅途里的选择</summary><ul>'+choices+'</ul></details>','world-finds'):'';
      return heading('','山海寻光图',finished?'潮页已经接成一卷。伙伴的信和新的见闻还可以继续夹在卷中。':'从初见沧海开始。每一页保留你走过的那条分支。')
        +api.seaNav('scroll')+recall+'<div class="scroll-atlas">'+pages+'</div>';
    }
  }
  api.WorldUI=WorldUI;
})();

