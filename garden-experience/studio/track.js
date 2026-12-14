// One visual clock. A key reaches the bottom on the same frame as the
// text edit and the Web Audio impulse. Never replay a backlog on resume.
function performanceTrack(keys,dark,emit){
 const map=new Map(keys.map((k,i)=>[k.label,i+1]));
 const motion=new Float32Array(160),strikes=new Map();
 const first=dark?'render(frame08)':'verify(node07)',second=dark?'repair(frame08)':'isolate(node07)';
 let clock=0,deadline=.54,queue=[],phase='standby',line='',attempt=0;
 function start(action){
  const attention=action==='signal';
  strikes.clear();motion.fill(0);line='';deadline=clock+.025;
  phase=attention?'alert':'input';
  if(attention){deadline=clock+1.45;emit('alert',0)}
  const type=s=>[...s,'Enter'];
  const typo=dark?'render(framr':'verify(nodr';
  const input=attempt++%2?[...typo,'Back',...type(first.slice(typo.length-1))]:type(first);
  queue=attention?['correct',...type(second),'done']:action==='keys'?
    [...type(dark?'trace loop':'audit flow'),'done']:[...input,'inspect','alert','correct',...type(second),'done'];
 }
 function advance(dt){
  clock+=min(dt,.095);
  if(clock>=deadline){
   const token=queue.shift();
   if(!token)start();
   else if(['inspect','alert','correct','done'].includes(token)){
    phase=token;
    if(phase==='correct')line='';
    if(phase==='alert'||phase==='done')emit(phase,0);
    deadline=clock+({inspect:.88,alert:1.84,correct:.21,done:3.1+Math.random()*3.7})[phase]
   }else{
    const id=map.get(token==='('?'9':token===')'?'0':token.length===1?token.toUpperCase():token);
    if(token==='('||token===')')strikes.set(map.get('Shift'),{at:clock,token:'Shift',hit:true,bottom:clock+.04});
    strikes.set(id,{at:clock,token,hit:false});
    deadline=clock+(token==='Enter'?.29:token==='Back'?.254:(dark?.092:.128)+Math.random()*.061+(Math.random()<.12?.142:0))
   }
  }
  for(const [id,s] of strikes){
   const age=clock-s.at;
   if(!s.hit&&age>=.034){
    s.hit=true;s.bottom=clock;
    if(s.token==='Back')line=line.slice(0,-1);
    else if(s.token!=='Enter')line+=s.token;
    emit(s.token,keys[id-1].x/4)
   }
   const t=s.hit?clock-s.bottom:0;
   motion[2*id]=s.hit?max(0,1-max(0,t-.042)/.087)**2:min(.9,age/.038);
   motion[2*id+1]=s.hit?max(0,1-t/.39)**2:.32;
   if(s.hit&&t>.39)strikes.delete(id)
  }
 }
 return {advance,start,motion,state:()=>({phase,line,clock,alert:phase==='alert'||phase==='correct',done:phase==='done'})}
}

function artwork(dark,keys){
 const make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')};
 const primary=make(1024,544),secondary=make(448,692),caps=make(640,512);
 const mint=dark?'#58ff97':'#75d7ff',white=dark?'#d7ffe1':'#effaff',muted=dark?'#69ad8a':'#6898c7';
 function label(c,s,x,y,size,color,bold=false){
  c.font=(bold?'bold ':'')+size+'px Consolas,monospace';c.fillStyle=color;c.fillText(s,x,y)
 }
 function block(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function dotAt(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
 caps.textAlign='center';caps.textBaseline='middle';
 keys.forEach(({label:s},i)=>label(caps,s,i%10*64+32,floor(i/10)*64+33,s.length>1?19:48,'white',true));
 function draw(state){
  const {clock,line,phase,alert,done}=state;
  const status=alert?(dark?'BUG  /  FRAME 08':'CHECK  /  NODE 07'):done?(dark?'BUILD PASSED':'SECURE'):(dark?'LIVE OUTPUT':'MONITORING');
  const tint=alert?(dark?'#ff5362':'#ffba67'):mint;
  const c=primary,l=secondary;
  for(const ctx of [c,l]){
   let bg=ctx.createLinearGradient(0,0,ctx.canvas.width,ctx.canvas.height);
   bg.addColorStop(0,dark?'#10221f':'#102854');bg.addColorStop(1,dark?'#03100f':'#071b39');
   block(ctx,0,0,1100,710,bg);block(ctx,0,0,1100,56,dark?'#18352b':'#1e4274');
   ['#fd716f','#f9c55a','#55de9b'].forEach((s,i)=>dotAt(ctx,29+26*i,28,7,s))
  }
  label(c,dark?'01  /  NIGHTSHIFT     ~  studio.log':'01  /  SENTINEL     ~  network.map',125,37,25,white,true);
  label(c,'●  LIVE',875,37,24,mint);
  block(c,561,56,2,431,dark?'#20523a':'#23518b');
  const src=dark?['const pulse = frames.map(','  (frame, i) => {','    let t = i / 60','    draw(frame, t)','    return t','  }',')','// preview canvas']:['const nodes = mesh.all()','for (const n of nodes) {','  if (n.ready) {','    light(n, "blue")','    audit(n)','  }','}','// check status'];
  src.forEach((s,i)=>{
   let y=104+i*40;
   if(phase==='input'&&line&&i===3)s='    '+line+'▏';
   if(i===3&&alert){block(c,67,y-30,474,40,dark?'#7e1c31':'#76411d');s=dark?'    // BUG: frame 08':'    // review node 07'}
   if(i===3&&done)s=dark?'    draw(frame, t) ✓':'    audit(n) ✓';
   label(c,String(i+1).padStart(2,'0'),23,y,23,muted);
   label(c,s,78,y,29,i===7?muted:i%3===0?mint:i%3===1?white:dark?'#adf392':'#b4baff')
  });
  block(c,17,423,526,55,dark?'#14382c':'#193b6b');
  label(c,'> '+line,34,461,32,dark?mint:white,true);
  if(floor(clock*2)%2===0||phase==='input')block(c,38+(line.length+2)*17.6,434,15,32,mint);
  label(c,dark?'FRAME TRACE':'TRUST MAP',596,110,29,white,true);
  for(let x=598;x<=999;x+=27)for(let y=138;y<420;y+=27)dotAt(c,x,y,1.7,muted);
  if(!dark){
   const nodes=Array.from({length:8},(_,i)=>[790+156*cos(PI*i/4),278+118*sin(PI*i/4)]);
   nodes.forEach(([x,y],i)=>{
    c.strokeStyle=i===6&&alert?tint:'#397bc5';c.lineWidth=4;c.beginPath();c.moveTo(790,278);c.lineTo(x,y);c.lineTo(...nodes[(i+1)%8]);c.stroke();
    const color=i===6&&alert?tint:mint;
    dotAt(c,x,y,i===floor(clock*3)%8?23:16,color);dotAt(c,x,y,8,'#173665')
   });
   dotAt(c,790,278,48,'#1067c5');dotAt(c,790,278,37,tint);dotAt(c,790,278,25,'#103968');
   label(c,done?'✓':'S',779,291,35,white,true)
  }else{
   for(let j=0;j<48;j++){
    let h=13+abs(sin(j*.17+clock)*cos(j*.078-clock*.41))*(90+27*sin(j*3.6));
    block(c,598+j*8.2,287-h,5,h*2,j%7===0?white:tint);
   }
   if(alert){
    block(c,666,240,253,85,'#751d2b');label(c,'!  ERROR',692,298,45,'#ffced3',true)
   }
  }
  label(c,status,595,467,30,tint,true);
  block(c,0,490,1024,54,alert?(dark?'#ae2639':'#a24e1d'):dark?'#125039':'#185899');
  label(c,alert?(dark?'!  FRAME MISSING    /    retry pending':'!  NODE DELAY    /    review pending'):done?'✓  ALL CHECKS PASSED':'●  workspace  /  local          UTF-8',25,528,27,white,true);
  label(l,dark?'02 / LOG':'02 / AUDIT',119,38,27,white,true);
  label(l,dark?'CACHE':'UPTIME',26,123,33,white,true);
  label(l,alert?'WARN':dark?'64 GB':'99.9%',26,208,73,tint,true);
  for(let i=0;i<29;i++){
   const h=28+76*abs(sin(i*.21+clock*.56))*(.76+sin(i*3)*.21);
   block(l,25+i*14,343-h,9,h,i===24?tint:mint)
  }
  for(let i=0;i<6;i++){
   const y=401+49*i;
   const bad=alert&&i===(dark?3:2);
   dotAt(l,35,y-7,7,bad?tint:mint);
   label(l,(dark?'frame  /  ':'node   /  ')+String(5+i).padStart(2,'0'),61,y,26,muted);
   label(l,bad?'ERR':'OK',336,y,27,bad?tint:mint,true)
  }
 }
 return {draw,textures:[primary.canvas,secondary.canvas,caps.canvas]}
}