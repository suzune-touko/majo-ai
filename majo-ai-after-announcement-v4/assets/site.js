(() => {
  'use strict';
  const characters = window.CHARACTERS || [], cast = window.CAST || {}, media = window.MEDIA || {characters:{}}, progress = window.PROGRESS || {tasks:[],entries:[]};
  const $ = s => document.querySelector(s);
  const el = (tag, cls, value) => { const node = document.createElement(tag); if (cls) node.className=cls; if(value!==undefined) node.textContent=value; return node; };
  const link = (href, label, cls) => { const a=el('a',cls,label);a.href=href;return a; };
  const toggle=$('.menu-toggle'), nav=$('#main-nav');
  toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.focus();}});
  if(media.localPreview){const banner=el('div','preview-banner','確認用プレビュー｜未発表のキャスト情報を含みます。公開リポジトリにはアップロードしないでください。');$('#preview-banner').append(banner);}
  const petals=$('.petals');if(petals&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){for(let i=0;i<10;i++){const p=el('span','petal');p.style.setProperty('--x',`${6+i*10}%`);p.style.setProperty('--dur',`${16+i%4*3}s`);p.style.setProperty('--delay',`${-i*3.7}s`);petals.append(p);}}
  const news=$('#news-list');if(news){for(const entry of progress.entries.slice(0,3)){const a=link(entry.link||`development.html#${entry.id}`,'','news-row');const time=el('time','',entry.date);time.dateTime=entry.date.replaceAll('.','-');a.append(time,el('span','news-tag',entry.tag),el('strong','',entry.title),el('span','arrow','→'));news.append(a);}if(!progress.entries.length)news.append(el('p','notice','最新情報は随時お知らせします。'));}
  const charNav=$('#character-nav'), stage=$('#character-stage');
  if(charNav&&stage){
    const buttons=new Map();
    let playingVoice=null,voiceAttempt=0;
    function setVoicePlaying(item,playing){
      item.button.setAttribute('aria-pressed',String(playing));
      item.button.setAttribute('aria-label',`${item.character} ${item.label}を${playing?'停止':'再生'}`);
      item.icon.textContent=playing?'■':'▶';
    }
    function stopVoice(){
      const item=playingVoice;voiceAttempt++;
      if(!item)return;
      playingVoice=null;
      item.audio.pause();
      try{item.audio.currentTime=0;}catch{}
      setVoicePlaying(item,false);
    }
    function playVoice(item){
      if(playingVoice===item){stopVoice();return;}
      stopVoice();item.status.textContent='';
      playingVoice=item;const attempt=++voiceAttempt;
      setVoicePlaying(item,true);
      const fail=()=>{
        if(playingVoice!==item||voiceAttempt!==attempt)return;
        stopVoice();item.status.textContent='音声を再生できませんでした。もう一度お試しください。';
      };
      try{const result=item.audio.play();if(result?.catch)result.catch(fail);}catch{fail();}
    }
    window.addEventListener('pagehide',stopVoice);
    function makeVoices(c,m){
      const voices=el('div','voice-area');voices.append(el('h3','','Sample Voice'));
      if(m.voices?.length){
        const controls=el('div','voice-controls');
        const status=el('p','voice-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
        m.voices.forEach((v,i)=>{
          const label=v.label||`VOICE ${String(i+1).padStart(2,'0')}`;
          const button=el('button','voice-button');button.type='button';
          const icon=el('span','voice-icon','▶');icon.setAttribute('aria-hidden','true');
          button.append(icon,el('span','voice-button-label',label));
          const audio=el('audio');audio.hidden=true;audio.preload='none';audio.src=v.src;
          audio.setAttribute('aria-hidden','true');
          const item={audio,button,icon,label,character:c.name,status};
          setVoicePlaying(item,false);
          button.addEventListener('click',()=>playVoice(item));
          audio.addEventListener('ended',()=>{if(playingVoice===item)stopVoice();});
          audio.addEventListener('pause',()=>{if(playingVoice===item&&audio.paused)stopVoice();});
          audio.addEventListener('play',()=>{if(playingVoice!==item)audio.pause();});
          audio.addEventListener('error',()=>{if(playingVoice===item){stopVoice();status.textContent='音声を再生できませんでした。もう一度お試しください。';}});
          controls.append(button,audio);
        });
        voices.append(controls,status);
      }else voices.append(el('p','','サンプルボイスは後日公開予定です。'));
      return voices;
    }
    function show(id, updateHash=false){
      const c=characters.find(x=>x.id===id)||characters[0];if(!c)return;
      if(updateHash)history.replaceState(null,'',`#${c.id}`);
      buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===c.id)));
      stopVoice();
      stage.style.setProperty('--accent',c.accent);stage.setAttribute('data-character',c.id);stage.replaceChildren();
      const m=media.characters?.[c.id]||{}, art=el('div','character-art');
      const placeholder=()=>{const ph=el('div','art-placeholder');const inside=el('div');inside.append(el('b','',c.latin.charAt(0)),el('small','','ILLUSTRATION'));ph.append(inside);art.replaceChildren(ph,el('p','art-note','立ち絵は後日掲載予定'));};
      if(m.image||(media.localPreview&&m.reference)){const im=el('img',m.image?'':'reference');im.src=m.image||m.reference;im.alt=m.image?`${c.name}の立ち絵`:`${c.name}のCV募集時の参考資料`;im.addEventListener('error',placeholder,{once:true});art.append(im);if(!m.image)art.append(el('p','art-note','募集時の参考資料（確認用・差し替え予定）'));}else placeholder();
      const copy=el('div','character-copy');copy.append(el('p','role',c.role),el('h2','',c.name),el('p','latin',c.latin.toUpperCase()));
      const cv=el('p','cv-line');cv.append(el('span','','CV'),document.createTextNode(cast[c.id]?.name||'後日発表'));copy.append(cv,el('p','character-description',c.description));
      const voices=makeVoices(c,m);
      copy.append(voices);if(cast[c.id])copy.append(link(`cast.html#${c.id}`,'選考理由を読む →','more-link'));
      stage.append(art,copy);
    }
    characters.forEach(c=>{const b=el('button','character-tab');b.type='button';b.style.setProperty('--accent',c.accent);b.setAttribute('aria-pressed','false');b.append(el('span','',c.latin.toUpperCase()),document.createTextNode(c.name));b.addEventListener('click',()=>show(c.id,true));charNav.append(b);buttons.set(c.id,b);});
    const mainTab=$('#character-main-button'), subTab=$('#character-sub-button'), mainPanel=$('#character-main-panel'), subPanel=$('#character-sub-panel'), subList=$('#sub-character-list');
    if(mainTab&&subTab&&mainPanel&&subPanel&&subList){
      for(const c of window.SUB_CHARACTERS||[]){
        const card=el('article','sub-character-card');
        const heading=el('h2','',c.name);
        const cv=el('p','cv-line');cv.append(el('span','','CV'),document.createTextNode(c.cv||'後日発表'));
        if(c.chapter)card.append(el('p','sub-character-chapter',`登場章：${c.chapter}`));
        card.append(heading,cv,el('p','character-description',c.description));card.append(makeVoices(c,media.characters?.[c.id]||{}));if(cast[c.id]?.reason)card.append(link(`cast.html#${c.id}`,'選考理由を読む →','more-link'));subList.append(card);
      }
      function selectGroup(isSub,updateHash=false){
        mainPanel.hidden=isSub;subPanel.hidden=!isSub;
        mainTab.setAttribute('aria-pressed',String(!isSub));subTab.setAttribute('aria-pressed',String(isSub));
        stopVoice();
        if(updateHash)history.replaceState(null,'',isSub?'#sub':`#${stage.getAttribute('data-character')||characters[0]?.id||''}`);
      }
      function syncCharacterHash(){
        const id=location.hash.slice(1);
        if(id==='sub'){selectGroup(true);return;}
        selectGroup(false);show(id);
      }
      mainTab.addEventListener('click',()=>{if(!stage.getAttribute('data-character'))show(characters[0]?.id);selectGroup(false,true);});
      subTab.addEventListener('click',()=>selectGroup(true,true));
      syncCharacterHash();window.addEventListener('hashchange',syncCharacterHash);
    }else{
      show(location.hash.slice(1));window.addEventListener('hashchange',()=>show(location.hash.slice(1)));
    }
  }
  const castContent=$('#cast-content');if(castContent){
    const listed=characters.filter(c=>cast[c.id]);
    if(!listed.length){const n=el('div','notice');n.append(el('h2','','キャスト情報は後日発表'),el('p','','CV選考結果・選考理由は、正式発表までお待ちください。'));castContent.append(n);}
    else{
      const intro=el('p','subtle','キャラクターのCV選考結果と、作者・鈴音透子によるキャスティング秘話をお届けします。');castContent.append(intro);
      const list=el('div');
      listed.forEach(c=>{const d=el('details','cast-detail');d.id=c.id;const summary=el('summary');const name=el('span');name.append(el('small','',c.latin.toUpperCase()),el('b','',`${c.name}役　${cast[c.id].name}${c.id==='nico'?'':'様'}`));summary.append(name);const body=el('div','cast-body');cast[c.id].reason.split(/\n\s*\n/).forEach(p=>{if(p.trim())body.append(el('p','',p.trim()));});body.append(link(`character.html#${c.id}`,'キャラクター紹介へ →','more-link'));d.append(summary,body);list.append(d);});
      const tools=el('div','cast-tools');for(const [label,open] of [['すべて開く',true],['すべて閉じる',false]]){const b=el('button','small-button',label);b.type='button';b.addEventListener('click',()=>castContent.querySelectorAll('details').forEach(d=>d.open=open));tools.append(b);}
      castContent.append(tools,list);
      const subCast=(window.SUB_CHARACTERS||[]).filter(c=>c.cv);
      if(subCast.length){
        const section=el('section','section');
        const heading=el('div','section-heading');heading.append(el('h2','','サブキャラクター'));
        const credits=el('div');
        for(const c of subCast){
          const d=el('details','cast-detail');d.id=c.id;
          const summary=el('summary');const name=el('span');name.append(el('small','',c.chapter||''),el('b','',`${c.name}役　${c.cv}様`));summary.append(name);
          const body=el('div','cast-body');
          if(cast[c.id]?.reason){cast[c.id].reason.split(/\n\s*\n/).forEach(p=>{if(p.trim())body.append(el('p','',p.trim()));});}
          else body.append(el('p','','選考理由は後日掲載予定です。'));
          body.append(link('character.html#sub','キャラクター紹介へ →','more-link'));d.append(summary,body);credits.append(d);
        }
        section.append(heading,credits);castContent.append(section);
      }
      function reveal(){const id=location.hash.slice(1);const d=document.getElementById(id);if(d?.tagName==='DETAILS'){d.open=true;requestAnimationFrame(()=>d.scrollIntoView({block:'start'}));}}
      window.addEventListener('hashchange',reveal);if(location.hash)reveal();
    }
  }
  const pg=$('#progress-grid');if(pg){$('#as-of').textContent=`${progress.asOf} 時点の制作状況`;for(const t of progress.tasks){const article=el('article','progress-card');const top=el('div','top');top.append(el('h3','',t.title),el('span','state',t.state));article.append(top,el('p','',t.description));pg.append(article);}const timeline=$('#timeline');for(const e of progress.entries){const a=el('article','entry');a.id=e.id;const time=el('time','',e.date);time.dateTime=e.date.replaceAll('.','-');a.append(time,el('h3','',e.title),el('p','',e.body));if(e.link&&e.link!=='development.html#'+e.id)a.append(link(e.link,'詳しく見る →','more-link'));timeline.append(a);}}
})();
