'use strict';
// The publisher owns the index. The browser independently expires old dates.
const journalFeed=(()=>{
 const base='https://unraveltao.github.io/OpenMemory/';
 const archiveURL='https://github.com/unraveltao/OpenMemory/tree/main/journals';
 const key='memory.public.v1';
 const fmt=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'});
 const today=()=>{
   const {year,month,day}=Object.fromEntries(fmt.formatToParts(new Date()).map(p=>[p.type,p.value]));
   return [year,month,day].join('-')
 };
 const days=(end=today())=>Array.from({length:10},(_,i)=>new Date(Date.parse(end)-i*86400000).toISOString().slice(0,10));
 const valid=(x)=>typeof x==='string' && x.trim().length>0;
 let data,stamp=0,job,stale=false,failed=false;
 function check(j){
   if(j?.version!==1||j.timeZone!=='Asia/Shanghai'||!Array.isArray(j.entries)||j.entries.length>10)throw Error('Invalid index');
   const seen=new Set();
   for(const p of j.entries){
     if(!/^\d{4}-\d{2}-\d{2}$/.test(p.date)||seen.has(p.date)||!valid(p.title)||!valid(p.summary)||!/^[a-f0-9]{64}$/.test(p.digest)||p.url!=='entries/'+p.date+'.json')throw Error('Invalid entry');
     seen.add(p.date)
   }
   return j
 }
 function current(){
   const windowDates=days();
   return (data?.entries||[]).filter(p=>windowDates.includes(p.date)).sort((a,b)=>b.date.localeCompare(a.date)).map(p=>({
    date:p.date,title:p.title,summary:p.summary,slug:p.date,kind:'memory',digest:p.digest,plain:'',
    url:'https://github.com/unraveltao/OpenMemory/blob/main/journals/'+p.date.replaceAll('-','/')+'.md'
   }))
 }
 async function request(file,origin=base){
   const ctl=new AbortController(),timeout=setTimeout(()=>ctl.abort(),7500);
   try{
     const r=await fetch(origin+file,{signal:ctl.signal,credentials:'omit',cache:'no-cache',referrerPolicy:'no-referrer'});
     if(!r.ok)throw Error('Unavailable '+r.status);
     return await r.text()
   }finally{clearTimeout(timeout)}
 }
 async function load(force=false){
   if(!force&&data&&Date.now()-stamp<120000)return current();
   if(!job)job=(async()=>{
     try{
       const value=check(JSON.parse(await request('recent.json')));
       data=value;stamp=Date.now();failed=stale=false;
       try{sessionStorage.setItem(key,JSON.stringify({value,stamp}))}catch{}
     }catch{
       failed=true;
       if(Date.now()-stamp>=3600000||stamp>Date.now()){data=undefined;stamp=0}
       try{
         const cache=JSON.parse(sessionStorage.getItem(key));
         if(cache&&Date.now()-cache.stamp<3600000&&cache.stamp<=Date.now())data=check(cache.value);
       }catch{}
       stale=!!data;
     }finally{job=null}
   })();
   await job;return current()
 }
 // Never interpolate remote HTML. Only a small set of Markdown forms creates markup.
 function inline(text){
   const rx=/\x60([^\x60\n]+)\x60|\*\*([^*\n]+)\*\*|\[([^\]\n]+)\]\((https:\/\/[^\s)]+)\)/g;
   let acc='',prev=0;
   for(const m of text.matchAll(rx)){
     acc+=esc(text.slice(prev,m.index));
     acc+=m[1]?'<code>'+esc(m[1])+'</code>':m[2]?'<strong>'+esc(m[2])+'</strong>':'<a rel="noreferrer noopener" href="'+esc(m[4])+'">'+esc(m[3])+'</a>';
     prev=m.index+m[0].length
   }
   return acc+esc(text.slice(prev))
 }
 function render(text){
   const lines=text.split('\n'),out=[];
   for(let i=0;i<lines.length;i++){
    const line=lines[i].trim();
    if(!line)continue;
    if(/^(\x60{3}|~~~)/.test(line)){
      const fence=line.slice(0,3),code=[];
      while(++i<lines.length&&!lines[i].startsWith(fence))code.push(lines[i]);
      out.push('<pre><code>'+esc(code.join('\n'))+'</code></pre>');continue
    }
    const head=line.match(/^(#{2,5})\s+(.+)$/);
    if(head){let tag='h'+head[1].length;out.push('<'+tag+'>'+inline(head[2])+'</'+tag+'>');continue}
    if(/^(-{3,}|\*{3,})$/.test(line)){out.push('<hr>');continue}
    if(/^([-*+]|\d+[.)])\s+/.test(line)){
      const ordered=/^\d/.test(line),tag=ordered?'ol':'ul',rx=ordered?/^\d+[.)]\s+/:/^[-*+]\s+/;
      const list=[];
      do{list.push('<li>'+inline(lines[i].trim().replace(rx,''))+'</li>')}while(rx.test(lines[i+1]?.trim()||'')&&++i);
      out.push('<'+tag+'>'+list.join('')+'</'+tag+'>');continue
    }
    if(/^>/.test(line)){out.push('<blockquote>'+inline(line.replace(/^>\s?/,''))+'</blockquote>');continue}
    if(line.startsWith('|')&&/^\|[| :\-]+\|$/.test(lines[i+1]?.trim()||'')){
      const cells=(s,tag)=>'<tr>'+s.trim().replace(/^\||\|$/g,'').split('|').map(x=>'<'+tag+'>'+inline(x.trim())+'</'+tag+'>').join('')+'</tr>';
      let html='<table><thead>'+cells(line,'th')+'</thead><tbody>';i++;
      while(lines[i+1]?.trim().startsWith('|'))html+=cells(lines[++i],'td');
      out.push(html+'</tbody></table>');continue
    }
    out.push('<p>'+inline(line)+'</p>')
   }
   return out.join('')
 }
 // Only reconstruct the currently listed public day. The index hash must
 // match the publisher's JSON exactly, even when the source has changed.
 async function fromSource({date,title,summary}){
   const text=await request(date.replaceAll('-','/')+'.md','https://raw.githubusercontent.com/unraveltao/OpenMemory/main/journals/');
   const parts=/^---\n([\s\S]*?)\n---\n+#[ \t]+([^\n]+)\n+([\s\S]+)$/.exec(text.replaceAll('\r\n','\n'));
   if(!parts||parts[2].trim()!==date+' / '+title||/^draft:(?![ \t]*false[ \t]*$)/m.test(parts[1]))throw Error('Invalid public source');
   const markdown=parts[3].replace(/<!--[\s\S]*?-->/g,'').trim();
   return JSON.stringify({date,title,summary,markdown})
 }
 async function body(item,retry=false){
   if(!current().some(p=>p.date===item.date&&p.digest===item.digest))throw Error('No longer listed');
   let raw;
   try{
     raw=await request('entries/'+item.date+'.json?v='+item.digest.slice(0,12)+(retry?'&retry='+Date.now():''));
     if(!raw.trim())throw Error('Empty response')
   }catch(error){
     if(!retry||failed)throw error;
     raw=await fromSource(item)
   }
   const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw));
   if([...new Uint8Array(hash)].map(n=>n.toString(16).padStart(2,'0')).join('')!==item.digest)throw Error('Version mismatch');
   const entry=JSON.parse(raw);
   if(!current().some(p=>p.date===item.date&&p.digest===item.digest)||entry.date!==item.date||entry.title!==item.title||!valid(entry.markdown))throw Error('Metadata mismatch');
   return {...item,plain:entry.markdown,html:render(entry.markdown)}
 }
 return {load,current,days,today,body,archiveURL,get failed(){return failed},get stale(){return stale}}
})();
