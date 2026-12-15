'use strict';
const assetBase=new URL('./',document.currentScript.src);
const asset=name=>new URL(name,assetBase).href;
const $=id=>document.getElementById(id),one=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read=k=>{try{return localStorage.getItem(k==='theme'?'theme':'lab.'+k)}catch{}},write=(k,v)=>{try{localStorage.setItem(k==='theme'?'theme':'lab.'+k,v)}catch{}};
const names=['spring','summer','autumn','winter','geeker','hacker'],labels=['Spring','Summer','Autumn','Winter','Geeker','Hacker'];
const clocks=['morning','day','sunset','night','auto'],clockName=['Morning','Afternoon','Sunset','Night'];
const params=new URLSearchParams(location.search);
function choice(k,keys,fallback){return [params.get(k),read(k)].find(v=>keys.includes(v))||fallback}
let theme=choice('theme',names,document.documentElement.dataset.theme||'spring'),mode=choice('time',clocks,'auto'),atHome=false,inView=true;
let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,wind=1,scene,kind,revision=0,book,archive;
let volume=read('volume')===null?.55:Math.max(0,Math.min(1,Number(read('volume'))||0));
const stage=$('stage'),root=document.documentElement,sound=window.gardenSound;
const workshop=()=>names.indexOf(theme)>3;
function light(){
 if(mode!=='auto')return mode;
 const h=new Date().getHours();return h<5||h>=20?'night':h<11?'morning':h<17?'day':'sunset'
}
const loaded={};
function script(name){
 if(!loaded[name])loaded[name]=new Promise((resolve,reject)=>{
   const s=document.createElement('script');s.src=asset(name+'.js');s.onload=resolve;s.onerror=reject;document.head.append(s)
 });return loaded[name]
}
const get=async path=>{const res=await fetch(path);if(!res.ok)throw Error('Unavailable '+path);return res};
const options=()=>({theme,time:light(),wind,playing:playing&&atHome&&inView&&!document.hidden,onLink:visit,stroke:(key,pan)=>sound.stroke(key,pan),paused:()=>notify('Press Play to animate the workshop.'),toggle:toggleMotion,ripple:()=>sound.ripple()});
function visit(name){
 if(stage.classList.contains('focus'))expand(false);
 if(name==='resume'){
   const last=read('bookmark');
   if(archive?.posts.some(p=>p.slug===last)){resume=true;location.hash='/posts/'+last+'/';return}
   name='writing'
 }
 location.hash='/'+name+'/'
}
function sync(){
 scene?.update(options());
 sound.update({theme,time:light(),volume,active:atHome&&!document.hidden});
}
let sky;
async function showScene(){
 const seq=++revision;
 if(!atHome){sync();return}
 let next=workshop()?'workshop':'garden';
 if(kind===next&&scene){sync();return}
 scene?.destroy();scene=undefined;kind=next;
 const canvas=document.createElement('canvas');canvas.id='view';canvas.tabIndex=0;
 canvas.setAttribute('aria-label',next==='garden'?'Drag to look around. Book opens writing. Tree opens Personal OS. Tap water for ripples.':'Drag or use arrows to rotate. Space plays the keyboard. Enter activates the hologram. Display opens projects, notebook opens Open Memory.');
 $('view').replaceWith(canvas);one('.tools').hidden=false;
 try{
  if(next==='garden'){
   sky??=get(asset('sky.bin')).then(r=>r.arrayBuffer()).then(b=>new Uint8Array(b));
   await Promise.all([script('garden'),sky]);if(seq!==revision)return;
   scene=window.makeGarden(canvas,options(),await sky);
   canvas.addEventListener('webglcontextlost',e=>{if(canvas.isConnected&&kind==='garden'){e.preventDefault();fallback()}});
  }else{
   await script('workshop');if(seq!==revision)return;
   scene=window.makeWorkshop(canvas,options());
   canvas.addEventListener('webglcontextlost',e=>{if(canvas.isConnected&&kind==='workshop'){e.preventDefault();fallback()}})
  }
 }catch(err){if(seq===revision){console.warn(err.message);fallback()}}
 function fallback(){
   if(stage.classList.contains('focus'))expand(false);
   const img=document.createElement('img');img.className='fallback';img.id='view';
   img.alt=theme+' still · 3D unavailable';img.src=asset(theme+'.webp');
   canvas.replaceWith(img);one('.tools').hidden=true;scene?.destroy();scene=undefined;kind='';
 }
}
function paint(){
 const i=names.indexOf(theme),time=light();
 root.dataset.theme=theme;root.dataset.time=time;stage.dataset.workshop=workshop();
 $('theme-label').textContent=labels[i];$('switcher').textContent=labels[i]+'   /   '+clockName[clocks.indexOf(time)];
 $('light').value=mode;
 one('#intro .eyebrow').textContent=workshop()?'DIGITAL WORKSHOP':'DIGITAL GARDEN';
 one('#intro h1').innerHTML=workshop()?'Build with <i>Curiosity</i>':'Let Ideas <i>Grow</i>';
 one('.hint').textContent=workshop()?'Drag to rotate · Tap the keys or hologram':'Drag to look around · Try the book, tree or pond';
 all('[data-choice]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.choice===theme));
 syncSound();showScene()
}
function saveTheme(){
 const u=new URL(location.href);
 u.searchParams.set('theme',theme);u.searchParams.set('time',mode);
 history.replaceState(null,'',u);write('theme',theme);write('time',mode);paint()
}
$('seasons').innerHTML=names.map((n,i)=>'<button data-choice="'+n+'"><i></i>'+labels[i]+'</button>').join('');
all('[data-choice]').forEach(b=>b.onclick=()=>{theme=b.dataset.choice;saveTheme();$('palette').close()});
$('settings').onclick=$('switcher').onclick=()=>{$('settings').setAttribute('aria-expanded',true);$('palette').showModal()};
$('palette').onclose=()=>$('settings').setAttribute('aria-expanded',false);
$('light').onchange=e=>{mode=e.target.value;saveTheme()};
setInterval(()=>{if(mode==='auto'&&light()!==root.dataset.time)paint()},60000);
all('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
all('dialog').forEach(d=>d.addEventListener('click',e=>{
 const b=d.getBoundingClientRect();if(e.target===d&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))d.close()
}));
let timer;
function notify(message){
 $('live').textContent=message;$('live').className='show';clearTimeout(timer);timer=setTimeout(()=>$('live').className='',2300)
}
function syncSound(){
 const enabled=sound.enabled;
 $('volume').value=Math.round(volume*100);$('level').value=$('volume').value+'%';
 $('sound').setAttribute('aria-pressed',String(enabled));
 $('sound').title=enabled?'Mute sound':'Enable sound';$('sound').setAttribute('aria-label',$('sound').title);
 $('ambience').textContent=enabled?'Sound on':'Sound off';
 $('sound-note').textContent=atHome?['Leaves and running water','Summer insects','Falling leaves','Soft winter wind','Crisp keys and security chimes','Mechanical switches and server fans'][names.indexOf(theme)]:'Sound is paused while reading.';
 sound.update({theme,time:light(),volume,active:atHome&&!document.hidden})
}
$('volume').oninput=e=>{volume=Number(e.target.value)/100;write('volume',volume);syncSound()};
$('sound').onclick=$('ambience').onclick=async()=>{
 if(sound.enabled)sound.disable();else if(!await sound.enable()){notify('Audio unavailable in this browser.');return}
 syncSound();notify(sound.enabled?(atHome?'Sound on · '+$('level').value:'Sound will play on the homepage'):'Sound off')
};
function toggleMotion(){playing=!playing;setMotion();sync()}
function setMotion(){
 $('toggle').setAttribute('aria-label',playing?'Pause':'Play');
 $('toggle').innerHTML='<svg viewBox="0 0 24 24"><path d="'+(playing?'M8 5v14M16 5v14':'M6 4l13 8-13 8Z')+'"/></svg>';
}
$('toggle').onclick=toggleMotion;setMotion();
$('wind').oninput=e=>{wind=Number(e.target.value)/100;$('strength').value=e.target.value+'%';sync()};
$('plus').onclick=()=>scene?.zoom(1.13);$('minus').onclick=()=>scene?.zoom(1/1.13);$('home').onclick=()=>scene?.reset();
function expand(on){
 stage.classList.toggle('focus',on);document.body.classList.toggle('expanded',on);
 for(let id of ['top','intro','contents','foot'])$(id).inert=on;
 $('focus').setAttribute('aria-pressed',on);$('focus').title=on?'Exit full view':'Explore in 3D';$('focus').setAttribute('aria-label',$('focus').title);
 if(!on)scene?.reset()
}
$('focus').onclick=()=>expand(!stage.classList.contains('focus'));
document.addEventListener('visibilitychange',sync);
new IntersectionObserver(([e])=>{inView=e.isIntersecting;sync()}).observe(stage);
$('back').onclick=()=>{scrollTo(0,0);one('.brand').focus()};
one('.skip').onclick=e=>{e.preventDefault();$('main').focus()};
paint();

// Content is compiled from the public blog and the explicit journal index.
const area=$('contents'),icons=Array.from($('illustrations').content.querySelectorAll('svg'),svg=>svg.outerHTML);
const labelsFor={posts:'Writing',projects:'Projects',memory:'Open Memory'},paths={posts:'writing',memory:'memory',projects:'projects'};
const projectDescription=(p)=>esc(p.summary||'');
const matches=(p,term)=>[p.title,p.summary,p.category,...(p.tags||p.stack||[]),p.plain].join(' ').toLowerCase().includes(term.trim().toLowerCase());
const catLabel=p=>archive.categories[p.category]?.name||'Journal';
const when=(p,year=false)=>new Date(p.date+'T12:00:00Z').toLocaleString('en-US',{month:'short',day:'numeric',year:year?'numeric':undefined,timeZone:'UTC'});
const linkTo=p=>'#/'+p.kind+'/'+p.slug+'/';
const row=(p,year=false)=>'<a class="row" href="'+linkTo(p)+'"><time datetime="'+p.date+'">'+when(p,year)+'</time><span lang="zh-CN">'+esc(p.title)+'</span><em>'+esc(catLabel(p))+'</em></a>';
const title=(eyebrow,name,desc)=>'<div class="eyebrow">'+eyebrow+'</div><h1>'+name+'</h1><p class="lead">'+desc+'</p>';
const section=(id,n,label,href,more,body)=>'<section id="'+id+'"><h2><i>0'+n+' /</i>'+label+'<a href="#/'+href+'/">'+more+' ↗</a></h2>'+body+'</section>';
function homepage(){
 const cards=archive.projects.map((p,i)=>'<a class="card" href="'+linkTo(p)+'">'+(icons[i]||'')+'<div><h3>'+esc(p.title)+'</h3><p>'+projectDescription(p)+'</p></div></a>').join('');
 area.innerHTML=section('writing',1,'Latest Writing','writing','All writing',archive.posts.slice(0,3).map(p=>row(p)).join(''))+section('projects',2,'Selected Projects','projects','All projects','<div class="cards">'+cards+'</div>');
}
function writing(filter){
 const last=archive.posts.find(p=>p.slug===read('bookmark'));
 const bookmark=last&&Number(read('position.'+last.slug))>.018?'<button class="jump" id="resume">Continue reading · '+esc(last.title)+' ↗</button>':'';
 const groups=Object.entries(archive.categories).filter(([k])=>archive.posts.some(p=>p.category===k));
 const years=[...new Set(archive.posts.map(p=>p.date.slice(0,4)))];
 const options=groups.map(([k,v])=>'<option value="'+k+'">'+esc(v.name)+'</option>').join('');
 area.innerHTML='<section class="inner">'+title('FIELD NOTES','Writing','Notes on building tools, learning and putting ideas into practice.')+bookmark+
 '<div class="filters"><input id="find" type="search" placeholder="Search writing" aria-label="Search writing"><select id="category" aria-label="Category"><option value="">All categories</option>'+options+'</select><select id="year" aria-label="Year"><option value="">All years</option>'+years.map(y=>'<option>'+y+'</option>').join('')+'</select><button id="reset">Reset</button></div><div id="list" class="rule"></div></section>';
 if($('resume'))$('resume').onclick=()=>visit('resume');
 if(groups.some(([k])=>k===filter))$('category').value=filter;
 function list(){
   const items=archive.posts.filter(p=>p.date.startsWith($('year').value)&&(!$('category').value||p.category===$('category').value)&&matches(p,$('find').value));
   $('list').innerHTML=items.map(p=>row(p,true)).join('')||'<p>No matches. Try a different word or category.</p>';
 }
 $('find').oninput=$('category').onchange=$('year').onchange=list;
 $('reset').onclick=()=>{$('category').value=$('year').value=$('find').value='';list()};list()
}
function osPage(){
 const items=Object.entries(archive.categories).map(([key,v],i)=>{
  const journal=key==='log',data=journal?archive.memory:archive.posts.filter(p=>p.category===key);
  if(!data.length&&!journal)return '';
  return '<a href="'+(journal?'#/memory/':'#/writing/'+key+'/')+'"><small>0'+(i+1)+' / '+data.length+' '+(journal?'ENTRIES':'POSTS')+'</small><h3>'+(journal?'Open Memory':esc(v.name))+'<span>↗</span></h3><p>'+(journal?'Public journal entries from the OpenMemory repository.':esc(v.description))+'</p><div lang="zh-CN">'+esc(data[0]?.title||'Full journal archive ↗')+'</div></a>'
 }).join('');
 area.innerHTML='<section class="inner">'+title('KNOWLEDGE INDEX','Personal OS','How I think, review my work and turn experience into repeatable methods.')+'<div class="series">'+items+'</div><h2>From the archive<a href="#/writing/">All writing ↗</a></h2>'+archive.posts.slice(0,6).map(p=>row(p)).join('')+'</section>'
}
let syncSeq=0;
let today=journalFeed.today();
function indexMemory(rows){
 archive.memory=rows;
 items=items.filter(x=>x.kind!=='memory').concat(rows);
 if($('finder').open)search()
}
async function syncMemory(force=false){
 const rows=await journalFeed.load(force);
 indexMemory(rows);
 return rows
}
function archiveButton(){
 return '<a class="jump" href="'+journalFeed.archiveURL+'">Full archive ↗</a>'
}
function journalStatus(message,entry){
 document.title=message+' · Open Memory';
 area.innerHTML='<section class="inner journal"><div class="eyebrow">OPEN MEMORY</div><h1>'+message+'</h1><div class="trail"><a href="#/memory/">Recent entries</a>'+(entry?'<a class="jump" href="'+esc(entry.url)+'">Read on GitHub ↗</a>':'')+archiveButton()+'<button id="retry" class="jump">Retry</button></div></section>';
 $('retry').onclick=()=>showJournal(location.hash.split('/')[2],true)
}
function journals(){
 const dates=journalFeed.days();
 const stamp=str=>new Date(str+'T12:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
 const text=journalFeed.stale?'Showing the last saved index.':journalFeed.failed?'The journal is temporarily unavailable.':'';
 const meta='<div class="journal-head"><div><div class="eyebrow">PUBLIC JOURNAL</div><h1>Open Memory</h1><p class="lead">The last ten days of my journal.</p></div><div class="journal-range"><time>'+stamp(dates.at(-1))+' — '+stamp(dates[0])+'</time>'+archiveButton()+'</div></div>';
 let month='';
 const body=archive.memory.map(p=>{
   const date=new Date(p.date+'T12:00Z');
   const m=date.toLocaleDateString('en-US',{month:'long',year:'numeric',timeZone:'UTC'});
   const heading=month===m?'':'<h2>'+m+'</h2>';month=m;
   return heading+'<a class="entry" href="'+linkTo(p)+'"><time datetime="'+p.date+'">'+p.date.slice(-2)+'<small>'+date.toLocaleDateString('en-US',{weekday:'short',timeZone:'UTC'})+'</small></time><div lang="zh-CN"><h3>'+esc(p.title)+'</h3><p>'+esc(p.summary)+'</p></div><i aria-hidden="true">↗</i></a>'
 }).join('');
 area.innerHTML='<section class="inner journal">'+meta+(text?'<p class="notice">'+text+' <button id="retry" class="jump">Retry</button></p>':'')+(body||(text?'':'<p>No public entries in this window.</p>'))+'<div class="journal-bottom">'+archiveButton()+'</div></section>';
 if($('retry'))$('retry').onclick=()=>showJournal('',true)
}
async function showJournal(slug,force=false){
 const seq=++syncSeq;
 if(!force)area.innerHTML='<p class="loading" role="status">Opening the journal…</p>';
 let rows=await syncMemory(force);
 if(seq!==syncSeq)return;
 if(!slug){journals();document.title='Open Memory · unraveltao';return}
 let entry=rows.find(p=>p.slug===slug);
 if(!entry){journalStatus(journalFeed.failed?'Journal unavailable':'Outside the recent journal');return}
 try {
   const result=await journalFeed.body(entry,force);
   if(seq!==syncSeq)return;
   detail(result);document.title=entry.title+' · unraveltao'
 }catch{
   if(seq!==syncSeq)return;
   if(!force){showJournal(slug,true);return}
   journalStatus('Could not load this entry',entry)
 }
}
function refreshDay(){
 const day=journalFeed.today();
 if(!archive||document.hidden)return;
 const changed=day!==today;
 today=day;
 if(changed)indexMemory(journalFeed.current());
 if(location.hash==='#/memory/'||location.hash==='#/memory')showJournal('',true);
 else if(changed&&location.hash.startsWith('#/memory/'))route();
 else if(location.hash.startsWith('#/personal-os'))syncMemory(true).then(()=>{if(location.hash.startsWith('#/personal-os'))osPage()})
}
setInterval(()=>{if(today!==journalFeed.today())refreshDay()},30000);
setInterval(refreshDay,15*60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshDay()});
function shot(p){
 const img={lattice:'lattice','computer-science-atlas':'atlas',skills:'skills'}[p.slug];
 return img?'<img class="screen" src="'+esc(asset(img+'.jpg'))+'" width="1280" height="800" alt="'+esc(p.title)+' interface">':''
}
function projects(){
 area.innerHTML='<section class="inner">'+title('IN THE WORKSHOP','Projects','Tools and open projects I’m building.')+'<div class="folio">'+archive.projects.map((p,i)=>'<a href="'+linkTo(p)+'"><small>0'+(i+1)+' / '+(p.status==='active'?'IN DEVELOPMENT':esc(p.status))+'<span>↗</span></small><figure>'+shot(p)+'</figure><h3>'+esc(p.title)+'</h3><p>'+projectDescription(p)+'</p><div class="meta">'+p.stack.map(esc).join(' · ')+'</div></a>').join('')+'</div></section>'
}
let resume=false,items=[],tracking;
// Text preferences stay local, as do reading positions.
function applyReader(){
 const face=$('face').value,leading=$('leading').value,measure=$('measure').value;
 const size=Math.max(15,Math.min(26,Number($('scale').value)));
 root.dataset.face=face;root.dataset.leading=leading;root.dataset.measure=measure;
 root.style.setProperty('--read-size',size+'px');$('pt').value=size+' px';
 if($('less')){$('less').disabled=size===15;$('more').disabled=size===26}
}
function resetReading(reset){
 for(const [id,value] of Object.entries({face:'site',leading:'normal',measure:'normal',scale:String(innerWidth<760?17:19)})){
  const el=$(id);el.value=reset?value:read(id==='scale'?'font':id)||value;
  if(!el.value)el.value=value;
  if(reset)write(id==='scale'?'font':id,el.value);
 }
 applyReader()
}
for(const id of ['face','leading','measure','scale'])$(id).oninput=()=>{
 write(id==='scale'?'font':id,$(id).value);applyReader()
};
$('default').onclick=()=>resetReading(true);resetReading(false);
$('contact').onclick=()=>{$('copy-status').textContent='';$('contact-panel').showModal()};
all('[data-copy]').forEach(btn=>btn.onclick=async()=>{
 try{
   await navigator.clipboard.writeText(btn.dataset.copy);
   $('copy-status').textContent=(btn.parentElement.querySelector('.contact-brand-label')?.textContent.trim() || btn.parentElement.querySelector('div').firstChild.textContent.trim())+' copied.'
 }catch{
   const visibleId=btn.parentElement.querySelector('code');
   if(!visibleId){$('copy-status').textContent='Could not copy. Check your browser clipboard permissions and try again.';return}
   const r=document.createRange();r.selectNodeContents(visibleId);
   const s=getSelection();s.removeAllRanges();s.addRange(r);$('copy-status').textContent='ID selected. Use Copy on your device.'
 }
});
function detail(p){
 const type=p.kind,project=type==='projects',posts=archive[type],idx=posts.findIndex(x=>x.slug===p.slug),next=posts[(idx+1)%posts.length];
 const meta=project?p.stack.map(esc).join(' · '):when(p,true)+' &nbsp; / &nbsp; '+Math.max(1,Math.round(p.plain.length/400))+' min read';
 const source=project?[['GitHub',p.repo],['Docs',p.docs],['Visit site',p.demo]]:type==='memory'?[['Source',p.url]]:[];
 area.innerHTML='<section class="inner reading"><div id="progress"></div><aside><a href="#/'+paths[type]+'/">← '+labelsFor[type]+'</a><details class="toc"><summary>Contents</summary><div id="toc"></div></details></aside><article class="article"><div class="meta">'+meta+'<div class="readtools"><button id="aa" aria-label="Reading preferences" title="Reading preferences" aria-haspopup="dialog">Aa</button><button id="less" aria-label="Decrease font size">A−</button><button id="more" aria-label="Increase font size">A+</button></div></div><h1>'+esc(p.title)+'</h1><p class="summary">'+esc(p.summary)+'</p><div class="trail">'+source.filter(pair=>pair[1]).map(([label,url])=>'<a href="'+esc(url)+'">'+label+' ↗</a>').join('')+'</div>'+(project?shot(p):'')+'<div class="prose" lang="zh-CN">'+p.html+'</div><div class="next"><span class="eyebrow">READ NEXT</span><h3><a href="'+linkTo(next)+'">'+esc(next.title)+' →</a></h3></div></article></section>';
 all('.prose img').forEach(img=>img.loading='eager');
 all('.prose a[href^="/posts/"], .prose a[href^="/projects/"]').forEach(a=>{
  const match=/^\/(posts|projects)\/([a-z0-9-]+)\/$/.exec(a.pathname);
  if(match&&!a.hash&&archive[match[1]].some(item=>item.slug===match[2]))a.setAttribute('href','#/'+match[1]+'/'+match[2]+'/');
 });
  const canonical=one('link[rel="canonical"]');
  if(type!=='memory')canonical.href=new URL(p.url,'https://unraveltao.github.io').href;
 if(posts.length===1)one('.next').hidden=true;
 const heads=all('.prose h2');one('.toc').hidden=!heads.length;one('.toc').open=innerWidth>950;
 heads.forEach((h,i)=>{let b=document.createElement('button');b.textContent=h.textContent;b.onclick=()=>h.scrollIntoView();$('toc').append(b)});
 $('aa').onclick=()=>{$('sample').textContent=(one('.prose p')?.textContent||p.title).replace(/\s+/g,' ').trim().slice(0,42)+'…';$('reader').showModal()};
 function step(delta){$('scale').value=Number($('scale').value)+delta;$('scale').oninput()}
 $('less').onclick=()=>step(-1);$('more').onclick=()=>step(1);applyReader();
 if(type==='posts')write('bookmark',p.slug);
 const saved=Number(read('position.'+p.slug));
 const buttons=all('#toc button');
 tracking=()=>{
   let progress=scrollY/Math.max(1,root.scrollHeight-innerHeight);
   $('progress').style.width=(progress*100)+'%';
   // Returning to the header to navigate must not erase the last reading point.
   if(type==='posts'&&progress>.018)write('position.'+p.slug,Math.min(1,progress));
   const active=heads.filter(h=>h.getBoundingClientRect().top<innerHeight*.29).length-1;
   buttons.forEach((b,i)=>b.classList.toggle('current',i===active))
 };
 if(resume&&saved>0){
    const restore=()=>{if(tracking===here)scrollTo(0,saved*(root.scrollHeight-innerHeight))};
    const here=tracking;restore();
    Promise.allSettled(all('.prose img').map(img=>img.decode())).then(restore);
 }
 resume=false;tracking()
}
matchMedia('(max-width:950px)').addEventListener('change',e=>{if(one('.toc'))one('.toc').open=!e.matches});
let scrollFrame=0;
addEventListener('scroll',()=>{if(tracking&&!scrollFrame)scrollFrame=requestAnimationFrame(()=>{scrollFrame=0;tracking?.()})},{passive:true});
function route(){
 if(!archive)return;
 ++syncSeq;tracking=null;
  one('link[rel="canonical"]').href='https://unraveltao.github.io/';
 const [path,slug]=location.hash.replace(/^#\/?/,'').split('/');
 atHome=!path||['#writing','#projects'].includes(location.hash);
 if(!atHome&&stage.classList.contains('focus'))expand(false);
 stage.hidden=!atHome;
 if(!atHome){scene?.destroy();scene=undefined;kind=''}
 scrollTo(0,0);
 if(atHome)homepage();
 else if(path==='writing')writing(slug);
 else if(path==='personal-os'){osPage();const seq=syncSeq;syncMemory().then(()=>{if(seq===syncSeq)osPage()})}
 else if(path==='memory')showJournal(slug);
 else if(path==='projects'&&!slug)projects();
 else{
   const found=items.find(p=>p.kind===path&&p.slug===slug);
   if(found)detail(found);else area.innerHTML='<section class="inner"><h1>Page not found</h1><a class="jump" href="#/">Back to home →</a></section>'
 }
 all('nav a').forEach(a=>{if(!atHome&&a.hash==='#/'+(path==='posts'?'writing':path)+'/')a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 document.title=(atHome?'Digital Garden':one('#contents h1')?.textContent||'Open Memory')+' · unraveltao';
 paint();$('main').focus({preventScroll:true});
 if(atHome&&path)$(path).scrollIntoView()
}
function search(){
 const list=items.filter(p=>matches(p,$('query').value));
 $('results').innerHTML=list.map(p=>'<a href="'+linkTo(p)+'"><small>'+labelsFor[p.kind].toUpperCase()+' · '+(p.date||'PROJECT')+'</small>'+esc(p.title)+'</a>').join('')||'<p>No matches found.</p>'
}
$('query').oninput=search;$('search').onclick=()=>{$('query').value='';search();$('finder').showModal();$('query').focus();if(archive)syncMemory()};
$('results').onclick=e=>{if(e.target.closest('a'))$('finder').close()};
document.addEventListener('keydown',e=>{
 if(one('dialog[open]'))return;
 if(e.key==='Escape'&&stage.classList.contains('focus'))expand(false);
 if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.target.matches('input,select,textarea')&&!stage.classList.contains('focus')){e.preventDefault();$('search').click()}
});
addEventListener('hashchange',route);
history.scrollRestoration='manual';
get(asset('content.json')).then(r=>r.json()).then(data=>{
 archive=data;archive.memory=[];
 for(const kind of ['posts','projects'])for(const p of data[kind]){
   p.kind=kind;p.plain=p.html.replace(/<[^>]+>/g,' ');items.push(p)
 }
 route()
}).catch(e=>{console.error(e);area.innerHTML='<p class="loading">Could not open the archive. <button onclick="location.reload()">Try again</button></p>'})
