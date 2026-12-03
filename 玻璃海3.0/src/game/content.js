(() => {
  'use strict';
  const api = globalThis.GlassSea ??= {};
  const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const idPattern = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
  const validId = value => typeof value==='string' && idPattern.test(value) && !Object.hasOwn(Object.prototype,value);
  const groups = ['regions','companions','discoveries','items','collections','stories','destinations','supplies','letters'];
  const deepFreeze = value => {
    if (value && typeof value === 'object' && !Object.isFrozen(value)) {
      Object.values(value).forEach(deepFreeze);
      Object.freeze(value);
    }
    return value;
  };
  function discoveryRequirements(entry){return Array.isArray(entry.requires)?entry.requires:entry.requires?[entry.requires]:[]}
  class ContentRegistry {
    constructor(content) {
      this.content = structuredClone(content);
      for (const group of groups) {
        if (!isRecord(this.content[group])) throw Error('缺少内容类别 ' + group);
        for (const [id,entry] of Object.entries(this.content[group])) {
          if (!validId(id) || !isRecord(entry) || !entry.title) throw Error('无效内容 ' + group + '/' + id);
        }
      }
      const must = (group,id) => {
        if (!this.get(group,id)) throw Error('无法解析 ' + group + '/' + id);
      };
      for (const region of Object.values(this.content.regions)) {
        region.companions.forEach(id=>must('companions',id));
      }
      for (const discovery of Object.values(this.content.discoveries)) {
        must('regions',discovery.region);
        discoveryRequirements(discovery).forEach(id=>must('discoveries',id));
        this.validateReward(discovery.reward,must);
      }
      for (const [id,destination] of this.entries('destinations')) {
        must('regions',destination.region);
        must('companions',destination.companion);
        for (const [supplyId,letterId] of Object.entries(destination.letters)) {
          must('supplies',supplyId);
          must('letters',letterId);
          const letter=this.get('letters',letterId);
          if(letter.destination!==id || letter.companion!==destination.companion)throw Error('来信与旅行路线不符 '+letterId);
        }
      }
      for (const letter of Object.values(this.content.letters)) this.validateReward(letter.reward,must);
      for (const [id,story] of this.entries('stories')) {
        must('regions',story.region);
        if(story.previous)must('stories',story.previous);
        this.validateReward(story.reward,must);
        if (!isRecord(story.nodes) || !Object.hasOwn(story.nodes,story.start)) throw Error('缺少剧情起点 ' + id);
        let hasEnd=false;
        for (const [key,node] of Object.entries(story.nodes)) {
          if (!validId(key) || !node.text) throw Error('无效剧情节点 ' + key);
          if (node.speaker) must('companions',node.speaker);
          discoveryRequirements(node).forEach(id=>must('discoveries',id));
          node.requiresAny?.forEach(id=>must('discoveries',id));
          if (!isRecord(node.options) || !Object.keys(node.options).length) throw Error('缺少剧情选项 ' + key);
          for (const [optionId,option] of Object.entries(node.options)) {
            if (!validId(optionId) || !option.label) throw Error('无效剧情选项 ' + optionId);
            if (option.next === null) hasEnd=true;
            else if (!Object.hasOwn(story.nodes,option.next)) throw Error('无效后续节点 ' + option.next);
            if (option.set && (!validId(option.set.key) || !validId(option.set.value))) throw Error('无效剧情变量 ' + optionId);
          }
        }
        if (!hasEnd) throw Error('缺少剧情结点 ' + id);
      }
      if(this.content.culture){
        for(const [id,entry] of this.entries('culture')){
          if(!validId(id)||!entry?.title)throw Error('无效清欢条目 '+id);
          this.validateReward(entry.reward,must);
        }
      }
      deepFreeze(this.content);
    }
    get(group,id) {
      const entries = Object.hasOwn(this.content,group) && this.content[group];
      return typeof id === 'string' && entries && Object.hasOwn(entries,id) ? entries[id] : undefined;
    }
    entries(group) { return Object.entries(this.content[group]); }
    validateReward(reward,resolve) {
      if (!reward) return;
      for (const id of reward.items ?? []) resolve('items',id);
      for (const id of reward.collections ?? []) resolve('collections',id);
    }
  }

  // 筑基条目的 ID 和分支节点沿用原值，以便读取已有进度。
  const stageContent = {
    regions:{
      chulan:{title:'初澜湾',theme:'相遇、归属',description:'白石挡住外海的急流。礁背有鱼群，潮水刚把一小片浅沙露出来。',companions:['aju'],scene:{kind:'legacy-3d',site:0,fallback:'tidal-map'}}
    },
    companions:{
      aju:{title:'阿橘',kind:'original-character',legacyId:'aju'},lan:{title:'小澜',kind:'original-character',legacyId:'lan'},
      mi:{title:'米粒',kind:'original-character',legacyId:'mi'},blue:{title:'蓝蓝',kind:'original-character',legacyId:'blue'}
    },
    discoveries:{
      shoal:{title:'观察礁石旁的鱼群',action:'观察鱼群',spot:[34,30],region:'chulan',description:'细小的鱼群沿着礁缝折返。阿橘留在离沙面更近的位置。',reward:{collections:['reef-note']}},
      'ripple-shell':{title:'拾起水纹贝',action:'拾取水纹贝',spot:[68,57],region:'chulan',description:'潮水把一枚薄薄的贝壳留在砂里，壳沿的纹路像几道细浪。',reward:{items:['ripple-shell'],collections:['shell-note']}},
      'tide-mark':{title:'看白石上的潮痕',action:'辨认潮痕',spot:[70,22],region:'chulan',description:'石头上有两道颜色。旧的一道已经晒白，新的一道是阿橘今天用碎贝比着画的。',reward:{collections:['tide-mark-note']}},
      eelgrass:{title:'浅沙里的海草',action:'查看海草',spot:[30,72],region:'chulan',description:'松动的草茎挂在沙纹上。阿橘留了一株海草摆件的草稿，你可以把它带回庭院。',reward:{items:['seagrass-bundle'],collections:['grass-note']}}
    },
    items:{
      'ripple-shell':{title:'水纹贝',category:'natural',description:'初澜湾拾得的虚构贝壳，壳沿有浅浅的水纹。',unique:true,assetId:'home-ripple-shell'},
      'stone-lamp':{title:'石灯',category:'decoration',description:'阿橘送来的石灯，灯座上留着一枚小贝壳的位置。',unique:true,assetId:'home-stone-lamp'},
      'seagrass-bundle':{title:'青叶海草',category:'natural',description:'顺着水流舒展的一株海草。',unique:true,assetId:'home-eelgrass'},
      'celadon-cup':{title:'青瓷小盏',category:'decoration',description:'阿橘从礁背湾口带回的原创器物。',unique:true,assetId:'home-celadon'},
      'tide-ribbon':{title:'潮纹绡带',category:'decoration',description:'以浅沙水道的水纹绘成的庭院装饰。',unique:true,assetId:'home-ribbon'}
    },
    collections:{
      'reef-note':{title:'礁边鱼群',category:'万物生灵录',kind:'original',description:'一则来自初澜湾的原创观察条目。'},
      'shell-note':{title:'水纹贝札记',category:'山海拾遗录',kind:'original',description:'阿橘在低潮时找到了这枚贝壳。'},
      'first-light':{title:'初澜一页',category:'山海图卷',kind:'original',description:'观潮人在初澜湾留下的第一页。'},
      'tide-mark-note':{title:'白石潮痕',category:'山海拾遗录',kind:'original',description:'阿橘以白石和贝壳给湾口绘下自己的潮汐记号。'},
      'grass-note':{title:'浅沙青叶',category:'万物生灵录',kind:'original',description:'初澜湾的一则原创海草观察。'},
      'reef-postcard':{title:'礁背来信',category:'山海拾遗录',kind:'original',description:'阿橘寄回的礁背湾口见闻，记下了一盏被水纹照亮的青瓷。'},
      'channel-postcard':{title:'浅沙来信',category:'山海拾遗录',kind:'original',description:'阿橘沿浅沙水道绕行，在回程留下了一张纹样。'}
    },
    stories:{
      'first-tide':{
        title:'初见沧海',region:'chulan',start:'shore',reward:{items:['stone-lamp'],collections:['first-light']},
        nodes:{
          shore:{speaker:'aju',text:'哎，你是从白石另一边过来的？我是阿橘。白石背后有个浅窝，潮水一退，鱼就会从那里转出来。跟我来，脚下这边的沙软一些。',options:{continue:{label:'走向礁石',next:'watch'}}},
          watch:{speaker:'aju',text:'它们平时游得散。来了浪，就突然挤成一小团。',requires:'shoal',options:{continue:{label:'看看沙地',next:'shell'}}},
          shell:{speaker:'aju',text:'那枚贝壳纹路很细。我试着数过，每次都被下一道潮打断。',requires:'ripple-shell',options:{continue:{label:'把贝壳拿给阿橘看',next:'reply'}}},
          reply:{speaker:'aju',text:'今天这一页怎么留？我带了张潮纸，水干了也还能写。',options:{
            listen:{label:'记下听到的潮声',next:'sound',set:{key:'reply',value:'listen'}},
            sketch:{label:'描一描贝壳的纹路',next:'drawing',set:{key:'reply',value:'sketch'}}
          }},
          sound:{speaker:'aju',text:'那我画两条短线，留空一会儿，第三条等下一道潮来再添。我把石灯留给你。白石背风的那片沙是你的庭院，先给灯找个不会挡住鱼路的位置吧。',options:{continue:{label:'收下石灯和图卷',next:null}}},
          drawing:{speaker:'aju',text:'这道弯曲的纹路比我之前画得准。我先把纸压在灯座下。白石背风的那片沙是你的庭院。纸干了，就把这盏灯和贝壳一起摆过去看看。',options:{continue:{label:'收下石灯和图卷',next:null}}}
        }
      }
    },
    supplies:{
      'blank-note':{title:'空白信笺',description:'给阿橘一张可以拓下潮纹的纸。'},
      'shell-token':{title:'普通贝壳',description:'借阿橘一枚旅行用的贝壳。庭院里收藏的水纹贝仍在原处。'}
    },
    destinations:{
      'reef-mouth':{title:'礁背湾口',region:'chulan',companion:'aju',description:'绕过白石，去看湾口的回流。',letters:{'blank-note':'reef-note-letter','shell-token':'reef-shell'}},
      'sand-channel':{title:'浅沙水道',region:'chulan',companion:'aju',description:'沿着浅沙间的水道，到薄浪背后看看。',letters:{'blank-note':'channel-note','shell-token':'channel-shell'}}
    },
    letters:{
      'reef-note-letter':{title:'一枚倒过来的水纹',destination:'reef-mouth',companion:'aju',
        body:'我把信笺压在小盏底下拓水纹。回程翻过来才发现拓反了，像是看见另一面的海。我在纸角留了个空位置，等你替我写方向。',
        observation:'在初澜湾的这段故事里，绕过白石的水流沿着另一侧折返。',reward:{items:['celadon-cup'],collections:['reef-postcard']}},
      'reef-shell':{title:'让贝壳替我占个位置',destination:'reef-mouth',companion:'aju',
        body:'湾口有两道水流，我拿你给的贝壳压住一片薄叶，看它往哪边弯。来的时候往左，回去的时候往右。小盏一直稳稳待在两道水中间，我把它带回来了。',
        observation:'在初澜湾的这段故事里，湾口的叶片会随两道水流改变方向。',reward:{items:['celadon-cup'],collections:['reef-postcard']}},
      'channel-note':{title:'沙上的第二封信',destination:'sand-channel',companion:'aju',
        body:'我抄了三条沙纹。第三条才画一半，水就把原稿抹了。我把断掉的地方留空，回来的路上又看见一道很像的，就画在旁边。',
        observation:'在初澜湾的这段故事里，浅沙上的纹路会在下一道涌浪中改写。',reward:{items:['tide-ribbon'],collections:['channel-postcard']}},
      'channel-shell':{title:'跟着一只小壳走',destination:'sand-channel',companion:'aju',
        body:'我把贝壳搁在沙脊上，它竟沿着最低的一道浅沟滑了半圈。我再走回原地，才看见两边像织物一样的纹。画了一段给你，挂起来也行。',
        observation:'在初澜湾的这段故事里，贝壳会滑向浅沙沟中更低的位置。',reward:{items:['tide-ribbon'],collections:['channel-postcard']}}
    }
  };
  Object.assign(api,{ContentRegistry,stageContent,isRecord,discoveryRequirements});
})();

