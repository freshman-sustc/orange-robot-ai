function head(c,mode){
 const {lastPage,icon,f,label,escapeText,heart,url}=c;
 const isLab=mode==='lab';
 return `<div class="viewer-title">
   <div class="crumb"><a href="${lastPage==='#home'?(isLab?'#labs':'#library/'+f.s):escapeText(lastPage)}">${icon(isLab?'flask':'film',20)}${isLab?'互动实验':'动画片库'}</a>
   <b>/</b><span>${label(f)}</span></div>
   <div class="actions">${heart(f,true)}<button class="soft" data-action="share" data-link="${url(f,mode)}" title="复制本页链接">${icon('share',17)}<span>复制链接</span></button></div>
 </div>`;
}
function dimError(text){
 return '<p class="error-note">'+text+'</p>';
}
const releaseBase='https://github.com/freshman-sustc/orange-robot-ai/releases/download/';

export function startPlayer(c){
 const {f,films,state,main,icon,escapeText:e,pad,time,url,change,save,args,resume,watched,playOnNext,label,seasons}=c;
 const previous=films[f.rank-2],next=films[f.rank];
 const autoMode=args.has('series')?'series':args.has('all')?'all':'';
 const canAuto=next&&(!args.has('series')||next.s===f.s);
 const manual=playOnNext||args.has('t')||!!autoMode;
 let auto=!!autoMode||state.auto;
 let listSeason=f.s;
 const adj=(x,n)=>x?`<a class="soft adj" href="${url(x)}" title="${e(x.title)}">${icon(n?'skip':'back',16)}${n?'下一集':'上一集'}</a>`:`<button class="soft adj" disabled>${icon(n?'skip':'back',16)}${n?'下一集':'上一集'}</button>`;
 const switcher=(id,checked,label)=>`<label class="switch"><input type="checkbox" id="${id}" ${checked?'checked':''}><span></span>${label}</label>`;
 main.innerHTML=`<div class="shell viewer">
 ${head(c,'watch')}
 <div class="cinema">
  <div class="screen-side">
   <div class="stage">
    <video id="movie" controls playsinline preload="metadata" aria-label="${e(f.title)}" poster="stills/${f.code}.webp">
      <track kind="captions" label="中文${f.s===5?' · 含声音提示':''}" srclang="zh" src="text/${f.code}.vtt">
    </video>
    <div id="overlay" hidden></div>
   </div>
   <div class="toolbar">
     <div class="adv">${adj(previous,false)}${adj(next,true)}</div>
     <div class="toggles">${f.ask?switcher('quiz',state.quiz,'提问时暂停'):''}${switcher('auto',auto,autoMode==='series'?'本季连播':'自动连播')}</div>
   </div>
   <section class="detail">
     <div class="detail-title"><div><h1>${e(f.title)}</h1><p class="topic">${e(f.topic)}</p></div>
     <a class="primary lab-link" href="${url(f,'lab')}">${icon('flask',20)}动手实验</a></div>
     <p>${e(f.desc)}</p>
   </section>
  </div>
  <aside class="queue" aria-label="片单与逐句稿">
    <div class="tabs">
      <button id="episodes" aria-pressed="true" aria-controls="list-pane">${icon('list',19)}选集</button>
      <button id="dialogue" aria-pressed="false" aria-controls="lines-pane">${icon('subs',19)}逐句稿</button>
    </div>
    <div id="list-pane">
     <div class="short-seasons">${seasons.map(s=>'<button data-s="'+s.id+'" aria-pressed="'+(s.id===listSeason)+'" title="'+e(s.title)+'">'+s.name.slice(1)+'</button>').join('')}</div>
     <div id="parts" class="scroll-box"></div>
    </div>
    <div id="lines-pane" hidden><div id="lines" class="scroll-box" aria-label="点击台词定位到对应画面">正在读取逐句稿…</div></div>
  </aside>
 </div>
 </div>`;
 const $=s=>main.querySelector(s), $$=s=>[...main.querySelectorAll(s)];
 const v=$('#movie'),over=$('#overlay'),lines=$('#lines'),parts=$('#parts');
 let cues=[],active=-1,lastSaved=-2,disposed=false,attempt=0;
 let pausedForQuiz=false,seenQuiz=false,firstSeek=true,trackLoaded=false,interactUntil=0;
 const ctl=new AbortController();
 function partsList(){
  parts.innerHTML=films.filter(r=>r.s===listSeason).map(r=>`<a class="part" href="${url(r)}" ${r===f?'aria-current="true"':''} title="${e(r.title)}"><em>${r===f?icon('play',13):pad(r.n)}</em><span>${e(r.title)}</span>${watched(r)?icon('tick',15):''}</a>`).join('');
  const current=parts.querySelector('[aria-current]');
  parts.scrollTop=current?current.offsetTop-parts.offsetTop-parts.clientHeight*.34:0;
 }
 partsList();
 $$('.short-seasons button').forEach(b=>{b.onclick=()=>{
   listSeason=Number(b.dataset.s);
   $$('.short-seasons button').forEach(x=>x.setAttribute('aria-pressed',x===b));partsList();
 }});
 function align(node,box){if(!node)return;box.scrollTop=node.offsetTop-box.offsetTop-box.clientHeight*.33}
 function tab(list){
  $('#episodes').setAttribute('aria-pressed',list);$('#dialogue').setAttribute('aria-pressed',!list);
  $('#list-pane').hidden=!list;$('#lines-pane').hidden=list;
  if(list)align(parts.querySelector('[aria-current]'),parts);
  else {interactUntil=0;track()}
 }
 $('#episodes').onclick=()=>tab(true);$('#dialogue').onclick=()=>tab(false);
 function track(){
  if(!trackLoaded||disposed||$('#lines-pane').hidden)return;
  const k=cues.findIndex(([a,b])=>v.currentTime+.03>=a&&v.currentTime<b);
  if(k===active)return;
  if(active>=0)lines.children[active]?.removeAttribute('aria-current');
  active=k;
  if(k>=0){
    lines.children[k]?.setAttribute('aria-current','true');
    if(Date.now()>interactUntil)align(lines.children[k],lines);
  }
 }
 for(const type of ['touchstart','wheel','pointerdown'])lines.addEventListener(type,()=>{interactUntil=Date.now()+4500},{passive:true});
 async function transcript(){
   try{
     const resp=await fetch('text/'+f.code+'.json',{signal:ctl.signal});
     if(!resp.ok)throw Error('Transcript unavailable');
     cues=await resp.json();
     if(disposed)return;
     lines.innerHTML=cues.map(([start,,text],i)=>'<button data-line="'+i+'"><time>'+time(start)+'</time><span>'+e(text)+'</span></button>').join('');
     trackLoaded=true;track();
   }catch{
    if(!disposed)lines.innerHTML=dimError('逐句稿加载失败，请点击重试。')+'<button id="retry-text">重新加载</button>';
   }
 }
 lines.onclick=ev=>{
   if(ev.target.closest('#retry-text')){transcript();return}
   const b=ev.target.closest('[data-line]');if(!b)return;
   const a=cues[Number(b.dataset.line)]?.[0];
   if(a==null)return;
   firstSeek=false;v.currentTime=a+.005;over.hidden=true;play();
 };
 transcript();
 function memory(force=false){
   if(disposed||firstSeek||v.error||v.currentTime===0&&!v.ended)return;
   if(!force&&Math.abs(v.currentTime-lastSaved)<1.5)return;
   lastSaved=v.currentTime;
   state.recent=[f.code,...state.recent.filter(k=>k!==f.code)].slice(0,100);
   state.seen[f.code]=v.ended?90:Math.round(v.currentTime*10)/10;
   save()
 }
 function show(type){
   if(disposed)return;
   over.hidden=false;over.className='show-'+type;
   if(type==='error'){
     over.innerHTML='<strong>视频暂时无法播放</strong><p>请检查网络连接，或使用支持 H.264 的浏览器。</p><button class="primary" data-again>'+icon('refresh',18)+'重新加载</button>';
     return
   }
   if(type==='end'){
     over.innerHTML='<strong>'+ (f.rank===100?'百集放映结束':'本集放映结束')+'</strong><div><a href="'+url(f,'lab')+'" class="primary">'+icon('flask',19)+'动手实验</a>'+(next?'<a href="'+url(next)+'" class="random">'+icon('skip',17)+'看下一集</a>':'')+'<button data-replay class="random">'+icon('refresh',17)+'重播</button></div>';
     return
   }
   over.innerHTML='<button class="primary" data-go>'+icon('play',19)+(type==='quiz'?'想好啦，继续看':resume(f)>0?'继续观看':'播放本集')+'</button>';
 }
 function play(){
   const n=++attempt;over.hidden=true;pausedForQuiz=false;
   v.play()?.catch(err=>{if(!disposed&&n===attempt&&err.name!=='AbortError'&&!v.error)show('paused')})
 }
 function load(){
   firstSeek=true;over.hidden=true;
   v.src=releaseBase+'Season-'+pad(f.s)+'/'+f.code+'.mp4';
   v.load();
   v.defaultPlaybackRate=state.rate;v.playbackRate=state.rate;
   if(manual)play()
 }
 function onLoaded(){
   if(!firstSeek)return;
   const t=args.has('t')?Math.min(89.8,Math.max(0,Number(args.get('t'))||0)):autoMode?0:resume(f);
   if(t>0)v.currentTime=t;
   firstSeek=false;
   seenQuiz=!!(f.ask&&t>=f.ask[1]-.3);
   v.playbackRate=state.rate;
 }
 v.onloadedmetadata=onLoaded;
 v.onplay=()=>{over.hidden=true;pausedForQuiz=false};
 v.onplaying=()=>{if(firstSeek)onLoaded();over.hidden=true};
 v.onpause=()=>memory(true);
 v.onratechange=()=>{if(!firstSeek&&state.rate!==v.playbackRate){state.rate=v.playbackRate;save()}};
 v.onseeking=()=>{if(f.ask&&v.currentTime<f.ask[0]-.8)seenQuiz=false;over.hidden=true};
 v.onseeked=()=>{track();memory(true)};
 v.ontimeupdate=()=>{
   memory();track();
   if(!v.paused&&f.ask&&state.quiz&&!seenQuiz&&v.currentTime>=f.ask[1]-.48&&v.currentTime<f.ask[1]+.15){
     seenQuiz=true;pausedForQuiz=true;v.pause();show('quiz')
   }
 };
 v.onended=()=>{
  memory(true);
  if(auto&&canAuto){change(url(next)+(autoMode?'?'+autoMode+'=1':'?t=0'),true)}
  else show('end')
 };
 v.onerror=()=>{if(!disposed)show('error')};
 $('#auto').onchange=ev=>{auto=state.auto=ev.target.checked;save()};
 if(f.ask)$('#quiz').onchange=ev=>{
    state.quiz=ev.target.checked;save();
    if(!state.quiz&&pausedForQuiz)play();
 };
 over.onclick=ev=>{
   if(ev.target.closest('[data-go]'))play();
   else if(ev.target.closest('[data-replay]')){v.currentTime=0;play()}
   else if(ev.target.closest('[data-again]')){load();if(!manual)play()}
 };
 document.addEventListener('keydown',ev=>{
  if(ev.metaKey||ev.ctrlKey||ev.altKey||ev.target.closest('input,button,a,textarea,dialog,video,select,[contenteditable]')||document.querySelector('dialog[open]'))return;
  if(ev.code==='Space'){ev.preventDefault();v.paused?play():v.pause()}
  if(ev.key==='ArrowRight'||ev.key==='ArrowLeft'){ev.preventDefault();v.currentTime=Math.min(89.96,Math.max(0,v.currentTime+(ev.key==='ArrowRight'?5:-5)))}
 },{signal:ctl.signal});
 window.addEventListener('pagehide',()=>memory(true),{signal:ctl.signal});
 load();
 return ()=>{memory(true);disposed=true;ctl.abort();v.pause();v.removeAttribute('src');v.load()}
}
export function openActivity(c){
 const {f,films,main,state,icon,escapeText:e,url,change,save,pad}=c;
 const next=films[f.rank],prev=films[f.rank-2];
 const jump=(x,forward)=>x?'<a class="soft adj" href="'+url(x,'lab')+'" title="'+e(x.lab)+'">'+icon(forward?'skip':'back',16)+(forward?'下一关':'上一关')+'</a>':'';
 main.innerHTML=`<div class="shell activity">
 ${head(c,'lab')}
 <section id="room">
 <div class="room-top">
  <div class="room-name"><h1>${e(f.title)}</h1><span>${e(f.topic)}</span></div>
  <div class="room-tools">
   <a class="primary" href="${url(f)}">${icon('play',15)}看本集</a>
   <button class="soft" data-size title="展开实验" aria-label="展开实验" aria-pressed="false">${icon('expand',20)}</button>
  </div>
 </div>
 <div class="workspace">
   <div class="waiting"><span>正在打开实验…</span></div>
   <iframe id="desk" src="about:blank" title="${e(f.lab)}互动实验" allow="autoplay; fullscreen" allowfullscreen></iframe>
 </div>
 <div class="activity-foot">${jump(prev,false)}<a href="#labs/${f.s}">${icon('list',18)}本季实验</a>${jump(next,true)}</div>
 </section>
 </div>`;
 const room=document.getElementById('room'),desk=room.querySelector('#desk'),size=room.querySelector('[data-size]');
 const wait=room.querySelector('.waiting');
 let ready=false,timer;
 function expand(on){
   document.body.classList.toggle('fill',on);room.classList.toggle('expanded',on);
   size.innerHTML=icon(on?'shrink':'expand',20);size.title=on?'收起实验':'展开实验';
   size.setAttribute('aria-label',size.title);size.setAttribute('aria-pressed',String(on))
 }
 size.onclick=()=>expand(!room.classList.contains('expanded'));
 function receive(ev){
   if(ev.source!==desk.contentWindow||ev.origin!==location.origin||!ev.data||ev.data.bayLab!==1)return;
   const d=ev.data;
   if(d.type==='ready'&&d.n===f.n){clearTimeout(timer);ready=true;wait.hidden=true}
   if(d.type==='play'&&c.movie(d.code)){change(url(c.movie(d.code))+'?t='+Math.max(0,Math.min(Number(d.at)||0,89.9)),true)}
   if(d.type==='auto'&&f.s===4&&typeof d.enabled==='boolean'){state.auto=d.enabled;save()}
   if(d.type==='done'&&!state.done.includes(f.code)){state.done.push(f.code);save()}
   if(d.type==='close'&&room.classList.contains('expanded'))expand(false);
   if(d.type==='move'){
     const r=films.find(x=>x.s===f.s&&x.n===d.n);
     if(r)change(url(r,'lab'));
   }
 }
 window.addEventListener('message',receive);
 function mount(){
   clearTimeout(timer);
   wait.hidden=false;wait.innerHTML='<span>正在打开实验…</span>';
   // Keep each season at a single HTTP cache key even when switching experiments.
   const rev=(f.s===3||f.s===4)?'?media=1':'';
   const target='labs/'+f.s+'.html'+rev+'#n='+f.n+'&auto='+Number(state.auto);
   if(desk.getAttribute('src')===target)desk.src='about:blank';
   desk.src=target;
   timer=setTimeout(()=>{
    if(ready)return;
    wait.innerHTML='<p>实验资源仍在加载。网络较慢时，请稍候或重试。</p><div><button class="primary">重新加载</button> <a class="soft" href="'+url(f)+'">先看本集</a></div>';
    wait.querySelector('button').onclick=mount;
   },22000);
 }
 mount();
 return ()=>{window.removeEventListener('message',receive);clearTimeout(timer);document.body.classList.remove('fill');desk.remove()};
}
