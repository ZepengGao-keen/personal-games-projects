(() => {
  'use strict';
  const api=globalThis.GlassSea;
  const props={'home-stone-lamp':'lamp','home-ripple-shell':'shell','home-eelgrass':'grass','home-celadon':'cup','home-ribbon':'ribbon'};
  Object.assign(props,{'world-paper':'paper','world-print':'print','world-boat':'boat','world-stone':'stone',
    'world-rope':'rope','world-pearls':'pearls','world-bell':'bell','world-stars':'stars','world-board':'board','world-qin':'qin',
    'world-lamp':'lamp','world-grass':'grass','world-ribbon':'ribbon','world-cup':'cup'});
  const prop=(asset,angle=0,culture)=>{
    const ink=culture?.display.ink;
    const lamp=culture?.works[culture.display.lantern];
    const mosaic=culture?.works[culture.display.mosaic];
    if(asset==='craft-mosaic'&&mosaic)return '<span class="garden-feature" aria-hidden="true" style="--mosaic-angle:'+angle+'deg">'+api.mosaicArt(mosaic.design)+'</span>';
    if(asset==='craft-ink'&&ink)return '<canvas aria-label="庭院水墨展品" width="96" height="62" data-ink-work="'+ink+'" style="--angle:'+angle+'deg"></canvas>';
    if(asset==='craft-lantern'&&lamp)return '<span class="garden-feature" style="transform:rotate('+angle+'deg)">'+api.lanternArt(lamp.design)+'</span>';
    const shape=props[asset]??(asset==='craft-lantern'?'lamp':asset==='craft-qin'?'qin':'paper');
    return '<i aria-hidden="true" class="garden-prop '+shape+'" style="--angle:'+angle+'deg"></i>';
  };
  function renderHome({registry,state,ui,view,listening}){
    const {btn,link,heading,panel,escape}=ui;
    const headingHtml=heading('GLASS SEA · A WORLD WITHIN','一隅沧海','沿着白石往里，一小片沙地归你照看。')+api.seaNav('home');
    if(!api.isHomeUnlocked(state))return headingHtml+panel('<h2>白石后的庭院</h2><p>先去初澜湾见见阿橘。它会把石灯和庭院留给你。</p><div class="actions">'
      +link('返回初澜湾','#journey','primary')+link('去静海','#rest','ghost','moon')+'</div>');
    const {home,inventory}=state;
    const {columns,rows}=api.HOME_SIZE;
    const renderSlot=(x,y)=>{
      const item=home.layout.find(part=>part.x===x&&part.y===y);
      const spec=item&&registry.get('items',item.itemId);
      if(!view.edit)return '<span class="garden-slot">'+(item?prop(spec.assetId,item.rotation,state.culture):'')+'</span>';
      const active=item?.instanceId===view.instanceId;
      const label='第'+(y+1)+'行第'+(x+1)+'格'+(item?'，'+spec.title:'，空位');
      return '<button type="button" class="garden-slot" data-action="homeCell" data-value="'+x+','+y+'"'
        +(item?' data-instance="'+escape(item.instanceId)+'"':'')+' aria-label="'+escape(label)+'" aria-pressed="'+active+'">'
        +(item?prop(spec.assetId,item.rotation,state.culture):'<i aria-hidden="true" class="cell-center"></i>')+'</button>';
    };
    const cells=Array.from({length:columns*rows},(_,i)=>renderSlot(i%columns,Math.floor(i/columns))).join('');
    const stage='<div class="garden-water" data-light="'+home.lighting+'" data-surface="'+home.backdrop+'" data-edit="'+view.edit+'"><div class="garden-sand"></div>'
      +'<div class="garden-rock" aria-hidden="true"></div><div class="garden-plant garden-plant-left" aria-hidden="true"></div><div class="garden-plant garden-plant-right" aria-hidden="true"></div>'
      +'<div id="home-board" class="garden-grid" role="group" aria-label="六列四行的庭院布局">'+cells+'</div></div>';
    const chosen=home.layout.find(entry=>entry.instanceId===view.instanceId);
    const chosenTitle=chosen?registry.get('items',chosen.itemId).title:view.itemId?registry.get('items',view.itemId)?.title:'';
    const controls=view.edit?'<div class="actions garden-tools">'
      +(chosen?btn('旋转 90°','homeRotate',chosen.instanceId)+btn('收回摆设','homeRemove',chosen.instanceId):'')
      +(home.previous?btn('撤销上次编辑','homeUndo','','text-button'):'')+'</div>':'';
    const groups={natural:'自然物',decoration:'器物与装饰'};
    const stock=Object.entries(groups).map(([category,label])=>{
      const cards=Object.entries(inventory).map(([id,total])=>{
        const spec=registry.get('items',id);
        if(spec?.category!==category||!spec.assetId)return '';
        const available=total.quantity-home.layout.filter(entry=>entry.itemId===id).length;
        return '<button type="button" class="garden-stock" data-action="homeStock" data-value="'+escape(id)+'" aria-pressed="'+(view.itemId===id)+'"'
          +(available&&view.edit?'':' disabled')+'>'+prop(spec.assetId,0,state.culture)+'<span><strong>'+escape(spec.title)+'</strong><small>'+(available?'可摆放 '+available:'已摆放')+'</small></span></button>';
      }).join('');
      return cards?'<h3>'+label+'</h3><div class="garden-stock-list">'+cards+'</div>':'';
    }).join('');
    const settings=view.edit?'<h2>庭院环境</h2><div class="garden-settings">'
      +[['backdrop','背景'],['lighting','光照'],['sound','音景']].map(([field,label])=>'<label>'+label+'<select aria-label="'+label+'" data-home-env="'+field+'">'
        +Object.entries(api.HOME_OPTIONS[field]).map(([id,copy])=>'<option value="'+id+'"'+(home[field]===id?' selected':'')+'>'+copy+'</option>').join('')+'</select></label>').join('')
      +'</div>':'<h2>庭院环境</h2><p>'+api.HOME_OPTIONS.backdrop[home.backdrop]+' · '+api.HOME_OPTIONS.lighting[home.lighting]+' · '+api.HOME_OPTIONS.sound[home.sound]+'</p>';
    return headingHtml+'<div class="sea-spread garden-spread"><section class="garden-scene"><div class="garden-head"><h2>庭院</h2>'
      +btn(view.edit?'进入观赏':'开始布置','homeToggle','','ghost')+'</div>'+stage
      +'<p class="sea-discovery" aria-live="polite">'+(view.edit?(chosenTitle?escape(chosenTitle)+' · '+(chosen?'点空格移动，也可拖动。':'点一个空格摆下。'):'从物品栏选一件摆件，或点选院里的摆件。'):'在沙地上停一会儿。')+'</p>'
      +controls+(state.culture?.display.qin&&home.layout.some(part=>part.itemId==='qin-craft')
        ?'<div class="actions">'+btn('试听庭院琴谱','workshopAction','play-featured')+btn('停止琴音','workshopAction','stopwork','','text-button')+'</div>':'')
      +'<div class="actions sea-shortcuts">'+link('再去初澜湾探索','#journey','ghost','compass')+link('和阿橘准备出发','#letters','primary','mail')+'</div></section>'
      +'<div class="stack">'+panel('<h2>庭院物品</h2>'+stock,'garden-side')
      +panel(settings+(home.sound!=='quiet'?btn(listening?'暂停庭院音景':'播放庭院音景','homeAudio','','ghost','volume'):''),'garden-side')
      +'</div></div>';
  }
  function bindHomeDrag(doc,move){
    let drag=null;
    doc.addEventListener('pointerdown',event=>{
      const cell=event.target.closest('#home-board button[data-instance]');
      if(!cell||event.button!==0)return;
      drag={id:event.pointerId,instance:cell.dataset.instance,x:event.clientX,y:event.clientY,moved:false,cell};
      cell.setPointerCapture(event.pointerId);
    });
    doc.addEventListener('pointermove',event=>{
      if(!drag||drag.id!==event.pointerId||drag.moved||Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<9)return;
      drag.moved=true;
      drag.cell.classList.add('is-dragging');
    });
    doc.addEventListener('pointerup',event=>{
      if(!drag||drag.id!==event.pointerId)return;
      const active=drag;
      drag=null;
      if(!active.moved)return;
      active.cell.classList.remove('is-dragging');
      const preventClick=click=>click.stopPropagation();
      active.cell.addEventListener('click',preventClick,{once:true});
      setTimeout(()=>active.cell.removeEventListener('click',preventClick),0);
      const target=doc.elementFromPoint(event.clientX,event.clientY)?.closest('#home-board button[data-value]');
      if(target)move(active.instance,target.dataset.value);
    });
    doc.addEventListener('pointercancel',event=>{
      if(!drag||drag.id!==event.pointerId)return;
      drag.cell.classList.remove('is-dragging');
      drag=null;
    });
  }
  Object.assign(api,{renderHome,bindHomeDrag});
})();

