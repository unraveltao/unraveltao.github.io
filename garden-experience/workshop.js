// A small orthographic software renderer. Static geometry, shadow maps and depth
// are cached between camera changes. Only the light and vapour layers animate.
(function () {
'use strict';
const {cos,sin,PI,hypot,min,max,round,floor,sqrt,abs}=Math, tau=PI*2;
const add=(a,b)=>a.map((n,i)=>n+b[i]), sub=(a,b)=>a.map((n,i)=>n-b[i]);
const mul=(a,s)=>a.map(n=>n*s), dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
const unit=v=>mul(v,1/(hypot(...v)||1));
const Y=[0,1,0], Z=[0,0,1], X=[1,0,0];
const clamp=(a,b,c)=>min(c,max(b,a));

function build(dark) {
 const faces=[], lights=[];
 let seed=528;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const graphite=0x253040, black=0x101727, steel=dark?0x435564:0x677078;
 const cream=dark?0x354556:0xe4d9bf, trim=dark?0x526771:0xc89251;
 const key=dark?0x39ffcf:0xff913c, cyan=dark?0x43fff1:0x6ee3dd;
 const accent=dark?0x167b78:0xd96a32, wire=dark?0x149589:0xe7a953;
 let link=0, origin=[0,0,0], ax=X, az=Z;
 const world=([x,y,z])=>[origin[0]+x*ax[0]+z*az[0],origin[1]+y,origin[2]+x*ax[2]+z*az[2]];
 function group(x,y,z,a,fn){
  const old=[origin,ax,az];
  origin=world([x,y,z]);
  ax=add(mul(old[1],cos(a)),mul(old[2],-sin(a)));
  az=add(mul(old[1],sin(a)),mul(old[2],cos(a)));
  fn();[origin,ax,az]=old;
 }
 function face(points,color,material=0) {
  const p=points.map(world);
  const n=unit(cross(sub(p[1],p[0]),sub(p[2],p[0])));
  faces.push({p,n,r:color>>16,g:color>>8&255,b:color&255,material,link});
 }
 // horizontal chamfers and rolled edges on equipment enclosures
 function box(x,y,z,w,h,d,c,b=0,m=0){
  const a=w/2,l=d/2,t=h/2;
  b=min(b,a*.68,l*.68,t*.68);
  const loop=(s,v)=>[[-a+s,-l],[a-s,-l],[a,-l+s],[a,l-s],[a-s,l],[-a+s,l],[-a,l-s],[-a,-l+s]].map(([u,q])=>[x+u,y+v,z+q]);
  if(!b){
   const [p,,q,,r,,s]=loop(0,-t),[P,,Q,,R,,S]=loop(0,t);
   for(const f of [[p,q,r,s],[S,R,Q,P],[p,P,Q,q],[q,Q,R,r],[r,R,S,s],[s,S,P,p]]) face(f,c,m);
   return;
  }
  const ring=(v,k)=>loop(b,v).map(([u,j,q],i)=>[u+(i===0||i===5?1:i===1||i===4?-1:0)*k,j,q+(i===2||i===7?1:i===3||i===6?-1:0)*k]);
  const top=ring(t-b*.6,0),bot=ring(-t+b*.6,0);
  function inset(v){return loop(b,v).map(([u,j,q])=>[u-Math.sign(u-x)*b*.5,j,q-Math.sign(q-z)*b*.5])}
  const p=inset(-t),P=inset(t);
  face(p,c,m);face(P.slice().reverse(),c,m);
  for(const [a,b] of [[p,bot],[bot,top],[top,P]])for(let i=0;i<8;i++){
   let j=(i+1)%8;face([a[i],b[i],b[j],a[j]],c,m)
  }
 }
 function rod(a,b,r,c,s=r,n=10,m=0){
  let v=unit(sub(b,a)),u=unit(cross(abs(v[1])>.97?X:Y,v)),w=cross(v,u);
  let p=[],q=[];
  for(let j=0;j<n;j++){
   const t=tau*j/n,h=add(mul(u,cos(t)),mul(w,sin(t)));
   p.push(add(a,mul(h,r)));q.push(add(b,mul(h,s)));
  }
  face(p.slice().reverse(),c,m);face(q,c,m);
  for(let i=0;i<n;i++){
   let j=(i+1)%n;face([p[i],p[j],q[j],q[i]],c,m)
  }
 }
 const cyl=(x,y,z,r,h,c,s=r,m=0)=>rod([x,y,z],[x,y+h,z],r,c,s,24,m);
 function cable(path,r,c,m=0){
  for(let i=1;i<path.length;i++)rod(path[i-1],path[i],r,c,r,7,m)
 }
 const halo=(x,y,z,r,c,rate=0)=>lights.push({p:world([x,y,z]),r,c,rate});
 const panel=(x,y,z,w,h,c,m=2)=>face([[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]],c,m);
 // The thick slab and edge details carry the silhouette even at thumbnail scale.
 box(0,-.39,0,10.05,.36,3.83,dark?0x182433:0x6b3c2b,.14,1);
 box(0,-.226,0,10.16,.056,3.94,dark?0x0da79a:0xc2884d,.022,dark?2:0);
 box(0,-.103,0,10.25,.206,4,dark?0x2a3847:0xc68b55,.088,1);
 for(const x of [-4.72,4.72]){
  box(x,-.381,1.91,.27,.305,.05,trim,.02);
  for(const y of [-.46,-.30])rod([x,y,1.93],[x,y,1.95],.026,steel);
 }
 if(dark)for(let j=0;j<39;j++)box(j*.225-4.27,-.39,1.917,.095,.14,.02,j%6===0?key:black,0,j%6===0?2:0);
 else for(let j=0;j<3;j++){
  box(j*2.9-2.9,-.39,1.92,2.82,.272,.07,0x905239,.025,1);
  box(j*2.9-2.9,-.368,1.99,.62,.06,.13,trim,.025);
 }
 box(.24,.018,.92,4.56,.037,1.85,dark?0x172333:0x356063,.016);
 // Rear signal/power looms
 for(let i=0;i<4;i++){
  cable([[3.85,.32,-1.43],[3.11,.045,-1.68+i*.12],[1.6,.055,-1.52+i*.15],[.08,.12,-1.32+i*.13],[-2.7,.05,-1.53+i*.1]],.034,i===1?wire:black);
 }
 function display(x,z,w,h,y,a,primary){
  group(x,y,z,a,()=>{
   box(0,.05,-.18,1.15,.1,.74,steel,.038);
   box(0,.55,-.29,.27,1,.21,steel,.056);
   const b=primary?.65:.4;
   link=1;
   box(0,b+h/2,0,w+.16,h+.21,.184,primary?black:graphite,.064);
   box(0,b-.022,.084,w+.12,.115,.041,primary?cream:steel,.017);
   const left=-w/2,top=b+h;
   panel(0,b+h/2,.094,w,h,dark?0x061619:0x172332);
   panel(0,top-.066,.096,w,.132,dark?0x154342:0x38475c);
   for(let i=0;i<3;i++)panel(left+.085+i*.085,top-.068,.097,.042,.042,[0xff725b,0xffcd62,cyan][i]);
   panel(0,b+.025,.098,w,.05,dark?0x167972:0x3a858e);
   const colors=dark?[0x13bac2,0x79e4c2,0x62f3a4,0x249675]:[0x85dbf0,0xff9973,0xc9b2ef,0xfac567];
   const codeW=primary?w*.39:w*.79;
   for(let i=0;i<(h-.39)/.105;i++){
    let u=left+.18+(i%6)*.038,v=top-.24-i*.105;
    panel(left+.068,v,.098,.048,.031,steel);
    if(i%6===5)continue;
    for(let j=0;j<5;j++){
     let len=.09+rand()*.28;
     if(u+len>left+codeW)break;
     panel(u+len/2,v,.099,len,.037,colors[floor(rand()*4)]);u+=len+.057;
    }
   }
   if(primary){
    const center=w*.197,W=w*.552,H=h-.32;
    const cx=center-W/2,cy=b+.13;
    panel(center,cy+H/2,.098,W,H,dark?0x082327:0x303e61);
    if(!dark){
     // A miniature sunset built from bands, a striped disk and mountain ridges.
     for(let j=0;j<20;j++){
      let v=j/20, c=(round(243-197*v)<<16)+(round(143-89*v)<<8)+round(68+40*v);
      panel(center,cy+.52+v*(H-.53),.1,W,(H-.53)/19,c)
     }
     for(let j=-9;j<=9;j++){
      panel(center+.16,cy+H*.53+j*.041,.101,.82*sqrt(1-(j/10)**2),j<0?.032:.043,0xffdc8a);
     }
     for(let layer=0;layer<3;layer++)for(let j=0;j<40;j++){
      const height=.68-layer*.143+sin(j*.21+layer)*.142+cos(j*.31+layer)*.065+rand()*.087;
      panel(cx+W*(j+.5)/40,cy+height/2,.102+layer*.002,W/39.8,height,[0x965078,0x493f6a,0x172f48][layer])
     }
    }else{
     for(let j=1;j<12;j++)panel(cx+j*W/12,cy+H/2,.1,.009,H,0x164946);
     for(let j=1;j<9;j++)panel(center,cy+j*H/9,.1,W,.009,0x164946);
     // Luminous simulated oscilloscope trace
     for(let j=0;j<80;j++){
      let t=j/80,h=.12+.6*abs(sin(t*9)*cos(t*12))*(.66+rand()*.34);
      panel(cx+(j+.5)*W/80,cy+h/2,.104,W/106,h,0x1c9a83);
      panel(cx+(j+.5)*W/80,cy+h,.105,W/80,.04,key);
     }
     for(let s of [0,1])for(let j=0;j<3;j++)panel(cx+.2+.13*j,cy+H-.25+(j-1)*.082*(s?1:-1),.11,.136,.07,key);
     panel(cx+.74,cy+H-.38,.11,.33,.064,key);
    }
    halo(center,cy+H*.52,.115,1.3,dark?key:0xffbb67,1);
   }
   halo(w*.43,b-.015,.11,.075,cyan,3);
   link=0;
  })
 }
 display(-.14,-.91,3.88,2.14,0,.02,true);
 display(-2.99,-.59,1.48,2.24,0,.47,false);

 // Mechanical keyboard, two-tone keycaps and pointing device
 group(-.19,.035,1.03,.015,()=>{
  box(0,.086,0,2.95,.165,1.05,cream,.065);
  box(0,.169,0,2.82,.033,.941,graphite,.012);
  for(let j=0;j<5;j++)for(let i=0;i<15;i++){
   let span=j===4&&i===3?6:(j===2||j===3)&&i===13?2:1;
   const x=(i+(span-1)/2-7)*.185,z=(j-2)*.183;
   box(x,.227,z,.185*span-.021,.093,.157,i===14||i===0&&j===0||span===6?accent:(i<2||i>11||j===0)?steel:cream,.028);
   if(span===1)box(x,.275,z-.02,.043,.004,.019,dark?cyan:graphite,0,dark?2:0);
   i+=span-1;
  }
 });
 group(1.931,.037,1.041,-.19,()=>{
  box(0,.097,0,.525,.19,.759,cream,.085);
  box(0,.193,-.157,.019,.004,.36,graphite);
  box(0,.204,-.14,.088,.081,.14,steel,.025);
  box(0,.193,.138,.102,.006,.036,key,0,2);
 });
 // The notebook has its own picking ID, including its ribbon and pencil.
 group(-3.374,0,1.04,.159,()=>{
  link=2;
  box(0,.048,0,2.02,.09,1.42,accent,.038);
  for(const s of [-1,1]){
   box(.488*s,.12,0,.938,.102,1.32,0xd1b38a,.032);
   box(.485*s,.171,0,.928,.012,1.298,0xffefcb);
   for(let i=0;i<8;i++){
    const width=.33+.37*rand();
    box(.48*s-.35+width/2,.179,i*.123-.45,width,.003,.021,i%4?0xb5a388:accent);
   }
  }
  box(.23,.19,.169,.09,.022,1.32,accent);
  rod([.59,.208,.63],[.91,.208,-.435],.046,0xf9b548);
  rod([.91,.208,-.435],[.94,.208,-.55],.046,graphite,.003);
  link=0;
 });
 // Twin outboard cooling fans and side vents
 group(3.91,0,-.79,-.07,()=>{
  const body=dark?graphite:0xd4c7ad;
  box(0,1.336,0,1.52,2.647,1.83,body,.112);
  box(0,1.302,.926,1.331,2.34,.062,black,.024);
  for(let i=0;i<18;i++)box(.761,1.568,i*.079-.656,.032,1.751,.036,steel);
  for(const y of [.753,1.86]){
   const disc=(z,r,c,m=0)=>rod([0,y,z],[0,y,z+.023],r,c,r,36,m);
   disc(.96,.546,steel);
   disc(.984,.502,dark?cyan:key,2);disc(1.011,.459,black);
   for(let j=0;j<9;j++){
    const a=tau*j/9;
    const pt=(t,r)=>[r*cos(a+t),y+r*sin(a+t),1.04];
    face([pt(0,.11),pt(.37,.434),pt(.87,.43),pt(.38,.12)],dark?0x166460:0x845546);
   }
   disc(1.044,.18,steel);disc(1.069,.101,cyan,2);
   halo(0,y,1.09,.75,dark?cyan:key,1.3);
  }
  box(.33,2.566,.921,.3,.04,.022,key,0,2);
 });
 if(dark){
  // Rack switches and patch leads
  group(-4.442,0,-.986,.29,()=>{
   box(0,1.378,0,1.028,2.735,1.407,steel,.078);
   for(let j=0;j<9;j++){
    box(0,.205+j*.288,.717,.875,.262,.09,black,.022);
    for(let k=0;k<5;k++)panel(-.29+.147*k,.217+.288*j,.764,.074,.056,k===j%5?key:k===2?0xff9c41:0x2a605d);
    halo(-.29+.147*(j%5),.217+.288*j,.773,.126,cyan,2+j%3);
   }
   for(const s of [-1,1])rod([s*.347,2.7,0],[s*.515,3.36,0],.043,graphite,.017);
   for(let j=0;j<3;j++)cable([[.24,2.501-j*.28,.763],[.21,2.417-j*.29,1],[-.13,1.87-j*.28,1.17],[-.28,1.61-j*.29,1],[-.32,1.608-j*.29,.76]],.034,[wire,0xff8c33,steel][j]);
  });
  for(let j=0;j<3;j++){
   let z=.186+j*.16;
   cable([[2.021,.14,-.503],[2.18,.074,z],[2.67,.048,z+.07],[3.01,.082,z],[3.337,.477,z-.15],[3.337,.489,.195]],.044,[wire,steel,0xb86431][j]);
  }
 }else{
  // Split leaves around the ceramic pot
  function plant(x,y,z,k){
   group(x,y,z,0,()=>{
    cyl(0,0,0,.341*k,.64*k,0xd56e46,.487*k);
    cyl(0,.59*k,0,.531*k,.164*k,0xe89165);
    cyl(0,.753*k,0,.494*k,.016,0x43291d);
    for(let j=0;j<33;j++){
     const a=2.4*j,h=1.13+rand()*1.097,r=.53+rand()*.54,b=.1+rand()*.122;
     const point=(t,s)=>[(r*t*cos(a)-s*sin(a))*k,(.716+h*t+t*(1-t)*1.828-r*t*.67)*k,(r*t*sin(a)+s*cos(a))*k];
     const c=[0x698638,0x42834d,0x78a345,0x3f7140][j%4];
     rod(point(0,0),point(.488,0),.019*k,0x597639,.013*k,5);
     for(const s of [-1,1])for(let i=0;i<5;i++){
      const mid=t=>point(.48+t*.104,0);
      const side=t=>add(point(.48+t*.104,b*s*sin(PI*t/5)),[0,-.068*k*sin(PI*t/5),0]);
      const f=[mid(i),side(i),side(i+1),mid(i+1)];
      if(!i)f.shift();
      if(i===4)f.pop();
      face(f,c,3);
     }
    }
   });
  }
  plant(-4.427,0,-.629,1.11);
  plant(3.896,2.657,-.822,.481);
  // Jointed brass counterbalance lamp
  const arm=[[2.51,.08,-1.43],[2.956,1.816,-1.341],[1.97,3.124,-.62]];
  cyl(2.51,0,-1.43,.437,.121,trim);
  cable(arm,.061,graphite);
  cable(arm.map(p=>add(p,[.103,0,0])),.023,trim);
  for(const p of arm)rod(p,add(p,[0,0,.12]),.108,trim);
  rod(arm[2],[1.811,2.963,-.493],.142,graphite);
  rod([1.811,2.963,-.493],[1.569,2.651,-.316],.159,accent,.451,24);
  rod([1.569,2.651,-.316],[1.553,2.639,-.3],.409,0xffefb6,.395,24,2);
  halo(1.473,2.573,-.238,.826,0xffb84c,1);
 }
 // Stack of manuals with a breadboard
 group(3.967,0,1.18,-.141,()=>{
  for(let j=0;j<2;j++)group(0,.196*j,0,j*.22,()=>{
   box(0,.093,0,1.49,.159,.92,dark?steel:0xffedc2,.035);
   for(const y of [.016,.173])box(0,y,0,1.544,.031,.988,j?accent:graphite,.014);
   box(-.734,.09,0,.105,.174,.982,j?accent:graphite,.042);
  });
  box(.08,.413,0,1.029,.059,.681,0x21795c,.017);
  box(.08,.497,0,.401,.119,.391,black,.024);
  for(let j=0;j<10;j++)for(let s of [-1,1])box(j*.094-.346,.47,.277*s,.049,.066,.072,trim);
  for(let j=0;j<3;j++)cyl(-.337,.438,j*.147-.15,.05,.094,j?cyan:0xff8037,.05,2);
  halo(-.337,.542,0,.154,cyan,3.1);
 });
 if(!dark){
  cyl(2.679,.016,.766,.41,.053,0x66432d);
  cyl(2.679,.07,.766,.268,.556,0xeee2bb,.314);
  cyl(2.679,.626,.766,.269,.004,0x4a2b1c);
  cable([[2.937,.216,.766],[3.091,.256,.766],[3.129,.467,.766],[2.933,.52,.766]],.041,0xeee2bb);
 }
 return {faces,lights};
}

// Orthographic scan conversion. Both picking and shadows use this depth test.
function raster(faces,X,Y,Z,width,height,scale,dx,dy,shadow=false){
 const depth=new Float32Array(width*height).fill(-50);
 const ids=shadow?null:new Int32Array(width*height).fill(-1);
 const project=p=>[dot(p,X)*scale+dx,dy-dot(p,Y)*scale,dot(p,Z)];
 for(let id=0;id<faces.length;id++){
  const f=faces[id];
  if(f.material!==3&&dot(f.n,Z)<=0)continue;
  let p=f.p.map(project);
  const [x,y,z]=p[0];
  for(let k=2;k<p.length;k++){
   const [a,b,c]=p[k-1],[u,v,w]=p[k],d=(a-x)*(v-y)-(b-y)*(u-x);
   if(abs(d)<1e-7)continue;
   let x0=max(0,Math.ceil(min(x,a,u))),x1=min(width-1,floor(max(x,a,u)));
   let y0=max(0,Math.ceil(min(y,b,v))),y1=min(height-1,floor(max(y,b,v)));
   const ax=(v-y)/d,bx=(y-b)/d,ay=(x-u)/d,by=(a-x)/d;
   for(let j=y0;j<=y1;j++){
    let m=ax*(x0-x)+ay*(j-y),n=bx*(x0-x)+by*(j-y);
    for(let i=x0,h=j*width+i;i<=x1;i++,h++,m+=ax,n+=bx){
     if(m<-.00001||n<-.00001||m+n>1.00001)continue;
     const t=z+m*(c-z)+n*(w-z);
     if(t<=depth[h])continue;
     depth[h]=t;if(ids)ids[h]=id;
    }
   }
  }
 }
 return {depth,ids,project}
}

function render(scene,camera,dark,time,width,height,fast){
 const {faces}=scene,{yaw,pitch,zoom}=camera;
 const X=[cos(yaw),0,-sin(yaw)],Z=[sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)],Y=cross(Z,X);
 let ax=Infinity,bx=-Infinity,ay=Infinity,by=-Infinity;
 for(const f of faces)for(const p of f.p){
  let x=dot(p,X),y=dot(p,Y);
  ax=min(ax,x);bx=max(bx,x);ay=min(ay,y);by=max(by,y);
 }
 const scale=min(width/(bx-ax),height/(by-ay))*.91*zoom;
 const dx=width*.5-(ax+bx)*scale*.5,dy=height*.494+(ay+by)*scale*.5;
 const {ids,depth,project}=raster(faces,X,Y,Z,width,height,scale,dx,dy);
 const night=time==='night',sunset=time==='sunset',morn=time==='morning';
 const sun=unit([sunset?.91:-.69,sunset?.61:1,.68]);
 const east=unit(cross([0,1,0],sun)),north=cross(sun,east);
 const span=1024,k=span/13;
 if(scene.time!==time){
  scene.shadow=raster(faces,east,north,sun,span,span,k,span/2,span/2,true).depth;
  scene.time=time;
 }
 const output=document.createElement('canvas');output.width=width;output.height=height;
 const ctx=output.getContext('2d'),buffer=ctx.createImageData(width,height),data=buffer.data;
 const daylight=night?.23:sunset?.69:morn?.87:1;
 const taps=[];
 for(let i=0;i<(fast?4:18);i++){
  const r=max(2,(.028+.24*i/(fast?4:18))*scale);
  let x=round(cos(2.4*i)*r),y=round(sin(2.4*i)*r);
  taps.push([x,y,y*width+x]);
 }
 for(const f of faces){
  const n=f.n;
  f.slope=taps.map(([x,y])=>x*dot(n,X)-y*dot(n,Y));
  f.nz=dot(n,Z);f.lambert=f.material===3?.42+.48*abs(dot(n,sun)):max(0,dot(n,sun));
  f.sky=.57+.164*n[1]+.05*n[0];
  f.rim=.105*(1-abs(f.nz))**4;
 }
 const offsets=[-1,0,1,-span,span,-span-1,-span+1,span-1,span+1];
 for(let j=0,index=0;j<height;j++)for(let i=0;i<width;i++,index++){
  const id=ids[index];if(id===-1)continue;
  const f=faces[id],h=index*4;data[h+3]=255;
  if(f.material===2){data[h]=f.r;data[h+1]=f.g;data[h+2]=f.b;continue}
  const a=(i-dx)/scale,b=(dy-j)/scale,z=depth[index];
  const x=a*X[0]+b*Y[0]+z*Z[0],y=b*Y[1]+z*Z[1],q=a*X[2]+b*Y[2]+z*Z[2];
  let ao=0;
  for(let t=0;t<taps.length;t++){
   const tap=taps[t],dist=(depth[index+tap[2]]-z)*scale;
   if(abs(dist)>.54*scale||!Number.isFinite(dist))continue;
   const d=f.slope[t]+dist*f.nz;
   if(d>.2)ao+=(d-.2)/sqrt(tap[0]*tap[0]+tap[1]*tap[1]+dist*dist);
  }
  const ambient=max(.41,1-ao*.95/taps.length);
  const u=round(k*(x*east[0]+q*east[2])+span/2);
  const v=round(span/2-k*(x*north[0]+y*north[1]+q*north[2]));
  const test=x*sun[0]+y*sun[1]+q*sun[2]+.017+.033*(1-f.lambert);
  let shadow=0;
  for(let s=0;s<offsets.length;s++)if(scene.shadow[u+v*span+offsets[s]]>test)shadow++;
  const light=f.lambert*daylight*(1-shadow/9);
  const ambientLight=f.sky*ambient;
  const noise=(Math.imul(index,15485863)%107)/107;
  let grain=1+noise*.043;
  if(f.material===1&&!dark){
   let rings=(q+.64*y)*84+sin(x*1.8+q*2.73)+.5*sin(q*7+x);
   grain+=.057*sin(rings)+.041*sin(2.47*rings+x);
  }
  let spill=1/(1+(q+.64)**2+(y-1)**2+.39*x*x);
  let lamp=dark?0:(night?1.39:.63)/(1+1.2*(x-1.3)**2+.7*(y-1.48)**2+.82*(q-.36)**2);
  let fan=dark?.58/(.9+(x-3.9)**2+(q-.34)**2+.23*(y-1)**2):0;
  let diffuse=ambientLight*(.53+.53*daylight),shine=f.rim*daylight;
  data[h]=f.r*grain*(diffuse+.65*light+.46*lamp)*(dark?.75:1)+255*shine+lamp*52;
  data[h+1]=f.g*grain*(diffuse+light*(sunset?.32:.55)+.28*lamp)+210*shine+lamp*22+fan*58+spill*(dark?35:7);
  data[h+2]=f.b*grain*(ambientLight*(night?.87:sunset?.81:1)+(sunset?.17:.43)*light)+166*shine+fan*48+spill*(dark?28:14);
 }
 ctx.putImageData(buffer,0,0);
 // Soft contact shadow follows the rotating base footprint.
 ctx.globalCompositeOperation='destination-over';
 ctx.save();ctx.translate(dx,dy);ctx.scale(scale,scale);
 ctx.transform(X[0],-Y[0],X[2],-Y[2],0,Y[1]*.61);
 for(let i=0;i<13;i++){
  ctx.fillStyle=dark?'rgba(4,18,26,.07)':'rgba(67,38,20,.031)';
  ctx.beginPath();ctx.roundRect(-5-i*.041,-1.903-i*.047,10+i*.082,3.806+i*.094,.12+i*.047);ctx.fill();
 }
 ctx.restore();
 return {output,project,ids,depth,scale,width,height};
}

window.makeWorkshop=function(canvas,options={}){
 const ctx=canvas.getContext('2d');
 let {theme='geeker',time='day',playing=true,onLink}=options;
 const defaults={yaw:.315,pitch:.451,zoom:1};
 let camera={...defaults},scene=build(theme==='hacker'),frame=null,raf=0,t=0,prior=0;
 let drag=null,dirty=true,visible=true,dead=false;
 const previousCursor=canvas.style.cursor;
 function invalidate(){
  if(!dead&&visible&&!raf&&!document.hidden)raf=requestAnimationFrame(paint);
 }
 function paint(now){
  raf=0;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  const dark=theme==='hacker';
  if(dirty){
   const ratio=min(max(1.8,devicePixelRatio),2.5,1900/w,1450/h);
   const fast=!!drag?.moved;
   if(canvas.width!==round(w*ratio))canvas.width=round(w*ratio);
   if(canvas.height!==round(h*ratio))canvas.height=round(h*ratio);
   const dpr=fast?min(ratio,640/w):ratio;
   frame=render(scene,camera,dark,time,round(w*dpr),round(h*dpr),fast);
   dirty=false;
  }else if(prior&&now-prior<40){if(playing)invalidate();return}
  if(playing&&prior)t+=min(.1,(now-prior)/1000);
  prior=now;
  const {output,project,ids,depth,scale,width,height}=frame;
  ctx.save();ctx.scale(canvas.width/width,canvas.height/height);ctx.clearRect(0,0,width,height);
  ctx.drawImage(output,0,0);
  ctx.globalCompositeOperation='screen';
  for(const {p,r,c,rate} of scene.lights){
   const [x,y,z]=project(p),index=round(x)+round(y)*width;
   if(depth[index]-z>.12)continue;
   const radius=scale*r;
   const g=ctx.createRadialGradient(x,y,0,x,y,radius);
   g.addColorStop(0,'#'+c.toString(16).padStart(6,'0'));g.addColorStop(1,'transparent');
   ctx.globalAlpha=(r>1?.18:r<.2?.86:.39)*(.82+.18*sin(t*rate+x));ctx.fillStyle=g;
   ctx.fillRect(x-radius,y-radius,2*radius,2*radius);
  }
  if(!dark)for(let i=0;i<2;i++){
   ctx.beginPath();ctx.lineWidth=scale*.017;ctx.lineCap='round';
   for(let j=0;j<=26;j++){
    const v=j/26;
    const [x,y]=project([2.624+.116*i+sin(7*v-1.9*t+i)*.061,.63+v*.587,.766]);
    ctx.lineTo(x,y)
   }
   ctx.globalAlpha=.38+.17*sin(1.94*t+i);ctx.strokeStyle='#fff6e7';ctx.stroke()
  }
  ctx.restore();
  if(playing)invalidate();
 }
 function target(e){
  if(!frame)return;
  const b=canvas.getBoundingClientRect();
  const x=floor((e.clientX-b.left)*frame.width/b.width),y=floor((e.clientY-b.top)*frame.height/b.height);
  return [null,'projects','memory'][scene.faces[frame.ids[y*frame.width+x]]?.link];
 }
 function redraw(){dirty=true;invalidate()}
 const events=new AbortController();
 const listen=(el,name,fn)=>el.addEventListener(name,fn,{signal:events.signal});
 listen(canvas,'pointerdown',e=>{
  if(e.button!==0||drag)return;
  canvas.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,...camera}
 });
 listen(canvas,'pointermove',e=>{
  if(!drag){canvas.style.cursor=target(e)?'pointer':'grab';return}
  if(e.pointerId!==drag.id)return;
  const x=e.clientX-drag.x,y=e.clientY-drag.y;
  if(!drag.moved&&hypot(x,y)<5)return;
  drag.moved=true;canvas.style.cursor='grabbing';
  camera.yaw=clamp(drag.yaw-2.63*x/canvas.clientWidth,-1.32,1.32);
  camera.pitch=clamp(drag.pitch+1.23*y/canvas.clientHeight,.18,1.14);
  redraw()
 });
 function release(e){
  if(!drag||e.pointerId!==drag.id)return;
  const moved=drag.moved;
  drag=null;canvas.style.cursor='grab';
  if(moved)redraw();
  else if(e.type==='pointerup'&&target(e))onLink?.(target(e))
 }
 for(const name of ['pointerup','pointercancel','lostpointercapture'])listen(canvas,name,release);
 listen(document,'visibilitychange',()=>{prior=0;invalidate()});
 const resize=new ResizeObserver(redraw),observer=new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;prior=0;if(visible)invalidate();
 });
 canvas.style.cursor='grab';resize.observe(canvas);observer.observe(canvas);invalidate();
 return {
  update(next={}){
   if(next.theme&&next.theme!==theme){theme=next.theme;scene=build(theme==='hacker');frame=null;dirty=true}
   if(next.time&&time!==next.time){time=next.time;dirty=true}
   if(next.playing!=null&&next.playing!==playing){playing=next.playing;prior=0}
   invalidate()
  },
  reset(){camera={...defaults};redraw()},
  zoom(factor){camera.zoom=clamp(camera.zoom*factor,.77,1.85);redraw()},
  destroy(){dead=true;events.abort();resize.disconnect();observer.disconnect();cancelAnimationFrame(raf);canvas.style.cursor=previousCursor;frame=null;scene=null}
 }
};
})();
