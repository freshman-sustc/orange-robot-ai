import {films,seasons,units} from './catalog.js';
import {icon} from './icons.js';
import {startPlayer, openActivity} from './viewer.js?media=1';
const $=s=>document.querySelector(s);
const all=s=>[...document.querySelectorAll(s)];
const main=$('#main'),input=$('#q'),search=$('#search'),clear=$('#clearq'),sheet=$('#sheet');
const name='橘子和机器人的 AI 奇遇记';
const escapeText=str=>String(str??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>('0'+n).slice(-2);
const time=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t%60));
const byCode=new Map(films.map(f=>[f.code,f]));
const movie=code=>byCode.get(code);
const seasonName=f=>seasons[f.s].name;
const label=f=>seasonName(f)+' · 第 '+pad(f.n)+' 集';
const url=(f,mode='watch')=>'#'+mode+'/'+f.code;
const storageKey='bay.cinema.public.v1';
let transient=false;
function read(){
  let d={};
  try{d=JSON.parse(localStorage.getItem(storageKey)||'{}')||{}}catch{transient=true}
  const only=xs=>Array.isArray(xs)?[...new Set(xs.filter(x=>byCode.has(x)))]:[];
  const pts={};
  for(const f of films){
    const p=Number(d.seen?.[f.code]);
    if(Number.isFinite(p)&&p>0)pts[f.code]=Math.min(p,90);
  }
  return {seen:pts,recent:only(d.recent),saved:only(d.saved),done:only(d.done),auto:d.auto===true,quiz:d.quiz===true,rate:[.5,.75,1,1.25,1.5,1.75,2].includes(Number(d.rate))?Number(d.rate):1};
}
const state=read();
function save(){
  try{localStorage.setItem(storageKey,JSON.stringify(state));transient=false}
  catch{transient=true}
}
const liked=f=>state.saved.includes(f.code);
const watched=f=>state.seen[f.code]>=88;
const resume=f=>!watched(f)&&state.seen[f.code]>=1.5?state.seen[f.code]:0;
const recent=()=>state.recent.map(movie);
let toastTimer;
function say(s){
  const el=$('#toast');el.textContent=s;el.hidden=false;clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>{el.hidden=true},2500);
}
const markSvg=(x,y,z,c,r)=>'<svg aria-hidden="true" class="spark" style="--x:'+x+'%;--y:'+y+'%;--z:'+z+'em;--r:'+r+'deg" viewBox="0 0 36 44"><path d="M18 0C19 14 23 20 36 22 23 24 19 29 18 44 16 29 13 24 0 22 13 20 16 14 18 0Z" fill="'+c+'"/></svg>';
const wishes=[['K01','S02E06','S01E01','S05E04'],['S02E10','S04E04','K08','S03E05'],['S01E05','S05E03','K15','S03E10']];
let pick=0;
function heart(f,full=false){
 const saved=liked(f),text=saved?'取消收藏':'收藏本集';
 return '<button type="button" class="'+(full?'soft':'pin')+' fav" data-like="'+f.code+'" title="'+text+'" aria-label="'+text+'《'+escapeText(f.title)+'》" aria-pressed="'+saved+'">'+icon('heart',full?18:19)+(full?'<span>'+(saved?'已收藏':'收藏')+'</span>':'')+'</button>';
}
function poster(f,kind='watch',eager=false){
  const lab=kind==='lab',done=lab&&state.done.includes(f.code);
  const pos=state.seen[f.code]||0;
  return `<article class="poster" data-id="${f.code}">
    <a class="open-card" href="${url(f,kind)}" aria-label="${lab?'实验':'播放'} · ${label(f)} · ${escapeText(lab?f.lab:f.title)}">
      <div class="art-frame s${f.s}">
        <img width="640" height="360" alt="" loading="${eager?'eager':'lazy'}" decoding="async" src="stills/${f.code}.webp" ${['S01E02','S01E03','S05E02','S05E06','S05E07','S05E08','S05E09'].includes(f.code)?'class="crop"':''}>
        <span class="badge">${seasonName(f)} · ${pad(f.n)}</span>
        <span class="play-float">${icon(lab?'flask':'play',24)}</span>
        <span class="clock">${lab?icon(done?'tick':'flask',14)+(done?'已完成':'实验'):watched(f)?icon('tick',14)+'看完了':'01:30'}</span>
        ${!lab&&pos>0&&pos<88?'<i class="bar"><b style="width:'+Math.min(99,pos*100/90)+'%"></b></i>':''}
      </div>
      <h3>${escapeText(lab?f.lab:f.title)}</h3>
      <p>${escapeText(lab?f.title:f.topic)}</p>
    </a>
    ${heart(f)}
  </article>`;
}
function cards(xs,kind='watch'){return xs.map((f,i)=>poster(f,kind,i<4)).join('')}
function featured(){
  return cards(wishes[pick].map(movie));
}
function refreshHero(){
 const f=recent().find(resume);
 return `<section class="hero" aria-labelledby="welcome">
    <div class="hero-in">
      <div class="marquee" aria-hidden="true"><picture>
        <source media="(max-width:800px)" srcset="art/bay-small.webp">
        <img src="art/bay.webp" width="1792" height="816" fetchpriority="high" alt="">
      </picture></div>
      <div class="sky" aria-hidden="true"></div>
      <div class="shell feature">
        <div class="lead">
          <h1 id="welcome" aria-label="${name}"><span class="opening">橘子和机器人的</span><span class="last"><em>AI</em> 奇遇记${markSvg(104,11,.37,'#ffda72',12)}${markSvg(112,46,.21,'#fff6ce',16)}<svg class="brush" aria-hidden="true" viewBox="0 0 340 20"><path d="M2 17Q83-6 298 4Q330 5 338 10Q339 13 312 12Q151 6 7 19Z" fill="#ff9a41"/></svg></span></h1>
          <div class="facts" aria-label="6 季，100 集，每集 90 秒"><span>${icon('film',19)}6 季</span><i></i><span>100 集</span><i></i><span>每集 90 秒</span></div>
          <div class="launch">
            <a class="primary big" href="${url(f||films[0])}" ${f?'title="继续观看《'+escapeText(f.title)+'》"':''}>${icon('play',20)}${f?'继续观看':'开始观看'}</a>
            <button class="random big" data-action="random">${icon('shuffle',20)}随机一集</button>
          </div>
        </div>
      </div>
    </div>
  </section>`;
}
function seasonCards(){
 const covers=['K08','S01E05','S02E10','S03E07','S04E10','S05E03'];
 return seasons.map((s,i)=>`<a href="#library/${i}" class="cover-link">
  <img loading="lazy" src="stills/${covers[i]}.webp" alt="" width="640" height="360">
  <div><span>${s.name} · ${s.count} 集</span><h3>${s.title}</h3><p>${s.topic}</p></div>
 </a>`).join('');
}
function home(){
 return refreshHero()+`<div class="shell sections">
    <section aria-labelledby="choices"><div class="cap">
       <h2 id="choices">${icon('star',28)}推荐观看</h2>
       <button data-action="refresh" class="line-link">${icon('refresh',17)}换一批</button>
    </div>
    <div id="picks" class="grid" aria-live="polite">${featured()}</div></section>
    <section aria-labelledby="choose-season"><div class="cap"><h2 id="choose-season">${icon('stack',27)}按季观看</h2><a class="line-link" href="#library">${icon('list',19)}全部 100 集</a></div>
    <div class="seasons">${seasonCards()}</div></section>
    <section aria-labelledby="things"><div class="cap"><h2 id="things">${icon('flask',26)}互动实验</h2><a class="line-link" href="#labs">${icon('list',19)}全部实验</a></div>
    <div class="grid">${cards(['S05E01','S02E04','S03E04','K06'].map(movie),'lab')}</div></section>
  </div>`;
}
const normalize=s=>String(s).normalize('NFKC').toLowerCase().replace(/[\s·，,。?？!！、：:”‘’“~《》_\-]/g,'');
const index=films.map(f=>{const sea=seasons[f.s];return {f,str:normalize([f.title,f.code,f.legacy||'',f.topic,f.lab,f.desc,f.aka,f.unit,sea.name,sea.title,sea.topic,'第'+f.s+'季第'+f.n+'集','第'+f.n+'集','第'+pad(f.n)+'集','s'+f.s+'e'+f.n].join(' '))}});
function matches(query,s){
 const terms=query.trim().split(/\s+/).map(normalize).filter(Boolean);
 return index.filter(({f,str})=>(s===null||s===f.s)&&terms.every(t=>{
   if(/^\d{1,3}$/.test(t))return Number(t)===(s===null?f.rank:f.n);
   if(/^k\d{1,2}$/.test(t))return f.s===0&&f.n===Number(t.slice(1));
   if(/^p\d{1,2}$/.test(t))return f.legacy==='P'+pad(Number(t.slice(1)));
   let m=t.match(/^s(\d{1,2})e(\d{1,2})$/);
   if(m)return f.s===+m[1]&&f.n===+m[2];
   return str.includes(t);
 })).map(m=>m.f);
}
const headings={library:['film','全部动画'],labs:['flask','互动实验'],saved:['heart','我的收藏'],history:['history','观看记录'],find:['search','搜索结果']};
function empty(title,description,back='library',text='浏览全部动画'){
 return `<div class="empty"><img src="art/friends.png" alt="橘子和机器人" width="180" height="108"><h2>${title}</h2><p>${description}</p><a href="#${back}" class="primary">${text}</a></div>`;
}
const filterPath=(part,s=null,q='')=>'#'+part+(s===null?'':'/'+s)+(q?'?q='+encodeURIComponent(q):'');
function listing(part,s,query){
 const [symbol,title]=headings[part];
 const lab=part==='labs',key=lab?'lab':'watch';
 const allX=part==='saved'?state.saved.map(movie):part==='history'?recent():matches(query,s);
 const count=allX.length;
 let content='';
 if(['library','labs','find'].includes(part)){
   content='<div class="filters" aria-label="按季筛选">'+[null,...seasons.map(sea=>sea.id)].map(i=>`<a class="chip" href="${filterPath(part,i,query)}" ${s===i?'aria-current="true"':''}>${i===null?'全部':seasons[i].name}</a>`).join('')+'</div>';
   if(s!==null&&!query)content+=`<div class="season-line"><div><h2>${seasons[s].title}</h2><span>${seasons[s].topic}</span></div>${!lab?'<a href="'+url(allX[0])+'?series=1" class="mini-main">'+icon('play',16)+'本季连播</a>':''}</div>`;
 }
 if(!count){
   content+=part==='saved'?empty('还没有收藏','点一下动画封面上的爱心，下次就能在这里找到它。'):
           part==='history'?empty('还没有观看记录','看过的动画会保存在这个浏览器里，方便下次接着看。'):
           empty('没找到匹配的故事','试试“机器学习”“脚步”或“K01”，也可以看看其他季。');
 }else content+='<div class="grid long">'+cards(allX,key)+'</div>';
 return `<div class="shell archive"><div class="cap main-cap"><h1>${icon(symbol,29)}${title}<small>${count} ${lab?'个':'集'}</small></h1>
 ${part==='history'&&count?'<button class="line-link" data-action="clear">'+icon('bin',17)+'清除记录</button>':''}
 ${part==='library'&&!query&&s===null?'<a class="mini-main" href="#watch/K01?all=1">'+icon('play',16)+'百集连播</a>':''}
 </div>
 ${query?'<p class="summary">“'+escapeText(query)+'”</p>':''}
 ${['history','saved'].includes(part)&&count?'<p class="summary">仅保存在当前浏览器中。</p>':''}
 ${content}</div>`;
}
let dispose=()=>{},here='home',routeHash='',refreshing=false;
const scrolls=new Map();
let lastPage='#home',playOnNext=false;
function change(target,autoPlay=false){
 playOnNext=autoPlay;
 if(location.hash===target)render(true);
 else location.hash=target;
}
const isViewer=x=>['lab','watch'].includes(x);
function parse(){
 const [head,raw='']=location.hash.slice(1).split('?');
 const [part='home',slug]=head.split('/');
 return {part:part||'home',slug,args:new URLSearchParams(raw)};
}
function render(user=false){
 const now=parse();let {part,slug,args}=now;
 if(part==='main'){main.focus();history.replaceState(null,'',routeHash||'#home');return}
 const f=movie(slug);
 if((isViewer(part)&&!f)||!['home','watch','lab',...Object.keys(headings)].includes(part)){
   part='home';history.replaceState(null,'','#home')
 }
 if(sheet.open)sheet.close();
 if(routeHash)scrolls.set(routeHash,window.scrollY);
 const previous=here;
 if(!isViewer(here)&&routeHash)lastPage=routeHash;
 here=part;routeHash=location.hash||'#home';
 dispose();dispose=()=>{};
 document.body.dataset.page=part;document.body.dataset.ready='1';
 const q=part==='find'?(args.get('q')||'').slice(0,75).trim():'';
 if(input.value!==q)input.value=q;
 clear.hidden=!q;
 let area=part==='watch'?'library':part==='lab'?'labs':part;
 document.querySelectorAll('[data-area]').forEach(a=>{
  if(a.dataset.area===area)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')
 });
 const pageName=part==='home'?name:isViewer(part)?(part==='watch'?f.title:f.lab):headings[part][1]+' · '+name;
 document.title=pageName+' · 海湾放映室';
 if(part==='home'){main.innerHTML=home()}
 else if(isViewer(part)){
   const ctx={f,films,seasons,main,byCode,state,save,heart,label,escapeText,pad,time,change,args,playOnNext,lastPage,say,icon,url,movie,watched,resume,seasonName};
   dispose=part==='watch'?startPlayer(ctx):openActivity(ctx);
 }else main.innerHTML=listing(part,/^[0-5]$/.test(slug||'')?+slug:null,q);
 playOnNext=false;
 const y=!user&&isViewer(previous)&&!isViewer(here)?scrolls.get(routeHash)||0:0;
 window.scrollTo({top:y,behavior:'instant'});
 if(document.activeElement!==input)main.focus({preventScroll:true});
}
function dialog(title,body,buttons=''){
 sheet.innerHTML=`<div class="dialog-head"><h2 id="sheet-title">${title}</h2><button aria-label="关闭" data-action="close">${icon('x',23)}</button></div>${body}${buttons}`;
 sheet.showModal();
}
async function share(target){
 const link=new URL(target,location.href).href;
 try{await navigator.clipboard.writeText(link);say('链接已复制')}
 catch{
  dialog('分享链接','<p>复制这个网址，朋友就能直接打开这一页。</p><input type="text" aria-label="分享链接" id="url-text" readonly>');
  $('#url-text').value=link;$('#url-text').select();
 }
}
function like(button){
 const f=movie(button.dataset.like); if(!f)return;
 const old=liked(f);
 if(old)state.saved=state.saved.filter(x=>x!==f.code);
 else state.saved.unshift(f.code);
 save();
 if(here==='saved'&&old){
   const el=button.closest('article');
   const next=el?.nextElementSibling||el?.previousElementSibling;
   el?.remove();
   if(!state.saved.length)main.innerHTML=listing('saved',null,'');
   else {main.querySelector('.main-cap small').textContent=state.saved.length+' 集';next?.querySelector('a')?.focus({preventScroll:true})}
 }else{
  all('[data-like="'+f.code+'"]').forEach(b=>{
    b.setAttribute('aria-pressed',String(!old));
    b.title=old?'收藏本集':'取消收藏';b.setAttribute('aria-label',b.title+'《'+f.title+'》');
    if(b.querySelector('span'))b.querySelector('span').textContent=old?'收藏':'已收藏';
  })
 }
 say((old?'已取消收藏':'已收藏《'+f.title+'》')+(transient?' · 仅本次有效':''));
}
let searchTimer;
const narrow=window.matchMedia?.('(max-width:430px)');
const veryNarrow=window.matchMedia?.('(max-width:360px)');
function updatePlaceholder(){
 input.placeholder=veryNarrow?.matches?'搜片名':narrow?.matches?'搜片名或集号':'搜片名、知识点或集号';
}
for(const size of [narrow,veryNarrow])size?.addEventListener?.('change',updatePlaceholder);
updatePlaceholder();
// Expand after the input itself gains focus. Moving the submit button
// mid-tap on a small screen can swallow its click.
input.addEventListener('focus',()=>search.classList.add('editing'));
search.addEventListener('focusout',ev=>{
 if(!search.contains(ev.relatedTarget))search.classList.remove('editing');
});
function runSearch(replace=false){
 clearTimeout(searchTimer);
 const q=input.value.trim();
 const dest=q?filterPath('find',null,q):'#library';
 if(here==='find'&&(replace||q)){
  history.replaceState(null,'',dest);render(true);
 }else if(location.hash!==dest)change(dest);
 else render(true)
}
input.addEventListener('input',ev=>{
  clear.hidden=!input.value;
  if(ev.isComposing)return;
  clearTimeout(searchTimer);
  if(input.value.trim()||here==='find')searchTimer=setTimeout(()=>runSearch(true),300);
});
input.addEventListener('compositionend',()=>{clearTimeout(searchTimer);searchTimer=setTimeout(()=>runSearch(true),280)});
clear.onclick=()=>{input.value='';clear.hidden=true;input.focus();if(here==='find')runSearch(true)};
search.onsubmit=e=>{
 e.preventDefault();
 if(!input.value.trim()){clearTimeout(searchTimer);input.focus();return}
 input.blur();runSearch()
};
sheet.addEventListener('click',e=>{if(e.target===sheet){const r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)sheet.close()}});
document.addEventListener('click',e=>{
 const b=e.target.closest('button,[data-action],a');
 if(!b||b.disabled||e.defaultPrevented)return;
 if(b.id==='skip'){e.preventDefault();main.focus();return}
 if(b.dataset.like){like(b);return}
 const a=b.dataset.action;
 if(a==='refresh'){
  if(refreshing)return;
  refreshing=true;pick++;
  if(pick>=wishes.length){
   const seen=new Set(wishes[pick-1]);
   const pool=films.filter(f=>!seen.has(f.code));
   const choices=[];
   while(choices.length<4&&pool.length){
    const i=Math.floor(Math.random()*pool.length);
    const [f]=pool.splice(i,1);
    if(!choices.some(c=>c.s===f.s))choices.push(f);
   }
   wishes.push(choices.map(f=>f.code));
  }
  $('#picks').innerHTML=featured();
  b.classList.add('rotating');setTimeout(()=>{b.classList.remove('rotating');refreshing=false},340)
 }else if(a==='random'){
   const pool=films.filter(f=>f.code!==state.recent[0]);
   change(url(pool[Math.floor(Math.random()*pool.length)]),true);
 }else if(a==='share')share(b.dataset.link||location.hash);
 else if(a==='close')sheet.close();
 else if(a==='clear'){
  dialog('清除观看记录','<p>将清除这个浏览器中的观看历史和续播进度，保留收藏与实验记录。</p>','<div class="d-actions"><button class="soft" data-action="close">取消</button><button class="primary" data-action="confirm-clear">清除记录</button></div>');
 }else if(a==='confirm-clear'){
  state.seen={};state.recent=[];save();sheet.close();render(true);say('观看记录已清除')
 }else if(a==='about'){
  dialog('关于海湾放映室','<p>《橘子和机器人的 AI 奇遇记》共 6 季、100 集。每集 90 秒，看完故事，可以到互动实验里自己试一试。</p><p>视频按需加载，保留原版配音和画面字幕。播放器的「逐句稿」支持点选台词回看。第五季还标注了说话人和环境音。</p><p>观看记录、收藏和实验进度仅保存在当前浏览器。更换设备、使用无痕模式或清理站点数据后，记录可能不再保留。</p>');
 }else if(b.tagName==='A'&&b.hash&&b.origin===location.origin&&!e.ctrlKey&&!e.shiftKey&&!e.metaKey&&!e.altKey){
   clearTimeout(searchTimer);
   if(b.hash.startsWith('#watch/'))playOnNext=true;
   if(location.hash===b.hash){e.preventDefault();if(isViewer(here))render(true);else window.scrollTo(0,0)}
 }
});
document.addEventListener('keydown',e=>{
 if(sheet.open)return;
 if(e.key==='/'&&!['INPUT','TEXTAREA','SELECT','VIDEO'].includes(e.target.tagName)&&!e.metaKey&&!e.altKey&&!e.ctrlKey){
  e.preventDefault();input.focus();input.select()
 }
 if(e.key==='Escape'&&main.querySelector('.expanded'))main.querySelector('[data-size]')?.click();
});
all('[data-symbol]').forEach(el=>{el.outerHTML=icon(el.dataset.symbol,el.closest('nav')?19:21)});
if('scrollRestoration' in history)history.scrollRestoration='manual';
window.addEventListener('hashchange',()=>{clearTimeout(searchTimer);render()});
window.addEventListener('storage',e=>{
 if(e.key!==storageKey||isViewer(here))return;
 Object.assign(state,read());const y=window.scrollY;render();window.scrollTo(0,y);
});
render();
