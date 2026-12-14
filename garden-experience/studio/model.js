const {cos,sin,PI,hypot,min,max,round,floor,sqrt,abs}=Math, tau=PI*2;
const add=(a,b)=>a.map((n,i)=>n+b[i]), sub=(a,b)=>a.map((n,i)=>n-b[i]);
const mul=(a,s)=>a.map(n=>n*s), dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
const unit=v=>mul(v,1/(hypot(...v)||1));
const Y=[0,1,0], Z=[0,0,1], X=[1,0,0];
const clamp=(a,b,c)=>min(c,max(b,a));

function build(dark) {
 const faces=[],keys=[];
 let keyId=0;
 let seed=528;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const graphite=dark?0x1a2630:0x304062,black=0x0b1521,steel=dark?0x526172:0x91a7be;
 const cream=dark?0x354452:0xe8f1ff, trim=dark?0xb87d44:0xb9cada;
 const key=dark?0x60ff9d:0x35bcff,cyan=dark?0xb6ffca:0xa6f7ff;
 const accent=dark?0x098452:0x2476dd, wire=dark?0xf19a4a:0x569ad5;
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
  faces.push({p,n,r:color>>16,g:color>>8&255,b:color&255,material,link,keyId});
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
 const cyl=(x,y,z,r,h,c,s=r,m=0)=>rod([x,y,z],[x,y+h,z],r,c,s,48,m);
 function cable(path,r,c,m=0){
  for(let i=1;i<path.length;i++)rod(path[i-1],path[i],r,c,r,12,m)
 }
 const panel=(x,y,z,w,h,c,m=2)=>face([[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]],c,m);

 // Face material 4/5 receives one display, 6 the key legends, 7 anodized metal.
 function screen(x,z,w,h,b,a,primary){
  group(x,0,z,a,()=>{
   box(0,.07,-.2,1.2,.14,.72,steel,.06,7);
   box(0,b*.68,-.26,.34,b*1.35,.22,steel,.052,7);
   link=1;
   box(0,b+h/2,-.04,w+.155,h+.18,.19,dark?graphite:steel,.067,7);
   box(0,b+h/2,.049,w+.099,h+.108,.031,black,.012);
   panel(0,b+h/2,.068,w,h,0xffffff,primary?4:5);
   box(0,b-.065,.063,w+.052,.052,.028,dark?steel:cream,.007,7);
   box(w*.45,b-.068,.082,.083,.017,.009,key,0,2);
   if(primary&&!dark){
    box(0,b+h+.125,0,2.12,.095,.18,graphite,.035,7);
    box(0,b+h+.086,.097,1.96,.027,.043,0xfffada,0,2);
    cyl(0,b+h+.065,0,.13,.064,steel);
   }
   link=0;
   for(let i of [-1,1])cable([[.2*i,b+.37,-.18],[.2*i,.2,-.47],[.26*i,.05,-.61],[.75*i,.04,-.7]],.03,graphite);
  })
 }
 // A laminated top and a recessed equipment rail.
 box(0,-.387,0,9.48,.344,4.28,dark?0x1b2229:0x8799ab,.135,7);
 box(0,-.226,0,9.55,.048,4.34,dark?0x24c17e:0xc1eaff,.022,2);
 box(0,-.111,0,9.62,.222,4.38,dark?0x633921:0xe1e7ed,.088,dark?1:7);
 if(dark){
  for(let i=-19;i<=19;i++)box(.222*i,-.39,2.144,.126,.148,.01,i< -15?key:black,0,i< -15?2:0);
  for(const x of [-4.53,4.53]){
   box(x,-.32,2.167,.25,.39,.065,steel,.027,7);
   for(const y of [-.43,-.22])rod([x,y,2.19],[x,y,2.21],.04,black);
  }
 }else{
  for(let i=-1;i<=1;i++){
   box(i*3.04,-.389,2.139,2.99,.286,.057,cream,.026,7);
   box(i*3.04,-.356,2.186,.81,.04,.096,steel,.015,7)
  }
 }
 box(.23,.023,1.03,4.65,.046,1.97,dark?0x1e252a:0x7593b4,.02);
 box(.23,.05,1.03,4.55,.013,1.87,dark?0x141b24:0x89abc9,.006);
 for(let i=0;i<3;i++)cable([[3.94,.58,-1.63],[3.08,.05,-1.88+i*.11],[.36,.07,-1.91+i*.12],[-3.52,.08,-1.85+i*.108]],.036,i===1?wire:graphite);
 if(dark){
  screen(-.12,-1.16,4.32,2.51,.67,.018,true);
  screen(-3.26,-.86,1.83,1.85,.84,.49,false);
 }else{
  screen(-.12,-1.2,4.55,2.26,.74,.018,true);
  screen(-3.08,-.85,1.34,2.39,.52,.52,false);
 }
 // Compact staggered layout. All faces of a key use the same motion channel.
 group(-.18,.052,1.05,0,()=>{
  link=3;
  box(0,.085,0,3.44,.17,1.27,steel,.075,7);
  box(0,.16,0,3.39,.094,1.193,dark?black:cream,.038);
  box(0,.211,0,3.284,.02,1.133,graphite,.009);
  const rows=[
   ['Esc',...'1234567890-=', ['Back',2]],
   [['Tab',1.5],...'QWERTYUIOP[]',['\\',1.5]],
   [['Caps',1.75],...'ASDFGHJKL;\'',['Enter',2.25]],
   [['Shift',2.25],...'ZXCVBNM,./',['Shift',1.75],'↑'],
   [['Ctrl',1.25],['Alt',1.25],['Fn',1.25],[' ',6.25],'Alt','Fn','←','↓','→']
  ];
  rows.forEach((row,j)=>{
   let offset=-7.5;
   for(const entry of row){
    const [label,span]=Array.isArray(entry)?entry:[entry,1];
    const x=(offset+span/2)*.216,z=(j-2)*.216;
    offset+=span;keys.push({label,x});keyId=keys.length;
    const color=['Enter','Esc'].includes(label)?accent:span===1||label===' '?cream:dark?0x26323f:0x83a6ce;
    box(x,.275,z,span*.216-.016,.128,.2,color,.031);
    const size=label.length>1?.182:.148;
    face([[x-size/2,.34,z+size/2],[x+size/2,.34,z+size/2],[x+size/2,.34,z-size/2],[x-size/2,.34,z-size/2]],color,6);
    keyId=0
   }
  });
  link=0;
 });
 group(2.004,.065,1.026,-.18,()=>{
  box(0,.079,0,.51,.156,.803,graphite,.068);
  box(0,.154,0,.54,.172,.83,cream,.082);
  box(0,.242,-.211,.015,.007,.4,graphite);
  box(0,.248,-.163,.076,.077,.155,steel,.022,7);
  box(0,.244,.191,.094,.012,.032,key,0,2);
 });
 // The notebook has its own picking ID, including its ribbon and pencil.
 group(dark?-3.01:-3.26,0,1.28,.159,()=>{
  link=2;
  box(0,.048,0,2.02,.09,1.42,accent,.038);
  for(const s of [-1,1]){
   box(.488*s,.12,0,.938,.102,1.32,0xd1b38a,.032);
   box(.485*s,.171,0,.928,.012,1.298,dark?0xac9468:0xf8fbff);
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
  function plant(x,y,z,k){
   group(x,y,z,0,()=>{
    cyl(0,0,0,.341*k,.64*k,0xc5d1db,.487*k);
    cyl(0,.59*k,0,.531*k,.164*k,0xf5faff);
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

 // Tall equipment stack. One machine has patch cables and a spectrum meter,
 // the other a machined cooling grille with a single circular vent.
 group(dark?3.842:3.693,0,-1.083,-.124,()=>{
  const shell=dark?0x28353f:cream;
  box(0,dark?1.523:1.285,0,1.65,dark?3.046:2.57,1.67,shell,.097,7);
  for(let j=0;j<18;j++)box(.827,1.38,j*.079-.676,.02,1.927,.038,steel,0,7);
  if(dark){
   box(0,1.502,.833,1.49,2.888,.046,black,.019);
   for(let i=0;i<6;i++){
    const y=.717+i*.241;
    box(0,y,.87,1.434,.211,.093,graphite,.026,7);
    for(let j=0;j<7;j++){
     const x=-.56+j*.186;
     box(x,y,.925,.123,.111,.029,black);
     panel(x,y+.03,.941,.069,.019,j===i||j===5?key:j%3?steel:0xffac46)
    }
   }
   for(let i=0;i<4;i++){
    const x=-.55+i*.186,y=1.919-.242*i;
    const path=Array.from({length:27},(_,j)=>{
     const t=j*PI/26;
     return [x+.287*(1-cos(t)),y-.24*(1-cos(t))-.151*sin(t),.953+.26*sin(t)]
    });
    cable(path,.027,[0xf79833,0x2db79d,steel,0xe9d05d][i])
   }
   for(let i=0;i<2;i++){
    const x=i*.695-.351;
    const ring=(z,r,c,m=0)=>rod([x,2.488,z],[x,2.488,z+.017],r,c,r,48,m);
    ring(.87,.33,steel);ring(.892,.297,key,2);ring(.914,.266,black);
    for(let j=0;j<9;j++){
     const a=tau*j/9,point=(u,r)=>[x+cos(a+u)*r,2.488+sin(a+u)*r,.943];
     face([point(0,.056),point(.32,.25),point(.78,.242),point(.33,.081)],0x276552)
    }
    ring(.953,.093,steel);ring(.976,.048,key,2);
   }
   for(const s of [-1,1])rod([s*.597,3.04,-.374],[s*.78,3.64,-.446],.037,steel,.015);
  }else{
   box(0,.66,.836,1.496,.919,.041,steel,.017,7);
   for(let i=0;i<30;i++)box(i*.045-.655,.664,.863,.022,.781,.017,graphite);
   for(const [z,r,col,m] of [[.83,.585,steel,7],[.86,.542,graphite,0],[.89,.49,cyan,2],[.92,.439,graphite,0],[.95,.231,steel,7],[.98,.184,cream,7]])
    rod([0,1.83,z],[0,1.83,z+.034],r,col,r,64,m);
   for(let i=0;i<32;i++){
    const a=i*tau/32,p=r=>[r*cos(a),1.83+r*sin(a),.969];
    rod(p(.244),p(.426),.011,0x6c90ab,.009,6)
   }
   plant(.053,2.57,0,.465);
  }
 });
 if(!dark)plant(-4.235,0,-.286,.852);
 else{
  // Sidecar telemetry stack and umbilical on the walnut bench.
  group(-3.785,0,.316,.211,()=>{
   for(let j=0;j<3;j++){
    box(0,.103+.19*j,0,1.129,.181,.677,graphite,.039,7);
    for(let k=0;k<7;k++)panel(-.416+.127*k,.109+.19*j,.344,.076,.047,k===j?0xff934f:k<5?key:steel)
   }
  });
  cable([[-4.12,.315,.05],[-4.45,.235,.2],[-4.557,.074,.777],[-4.47,.049,1.66],[-4.212,.04,1.93],[-3.8,.05,1.855]],.035,wire)
 }
 // Cup, rim, handle and coffee.
 group(dark?-2.348:-2.449,.008,dark?.267:.24,.11,()=>{
  cyl(0,0,0,.346,.041,steel);
  cyl(0,.043,0,.242,.539,dark?0x3f4b53:0xfafaff,.301);
  cyl(0,.582,0,.301,.018,trim);
  cyl(0,.601,0,.267,.006,0x462519);
  cable(Array.from({length:25},(_,i)=>[.268+.197*sin(i*PI/24),.352+.148*cos(i*PI/24),0]),.039,dark?steel:cream);
 });
 // Projector, concentric lenses and emissive volume.
 group(3.292,.004,1.136,-.14,()=>{
  link=4;
  cyl(0,0,0,.796,.144,graphite,.789,7);
  cyl(0,.144,0,.786,.047,dark?0xff4652:key,.779,8);
  cyl(0,.191,0,.78,.099,steel,.739,7);
  cyl(0,.29,0,.656,.015,black);
  cyl(0,.306,0,.597,.012,dark?0xff4b57:key,.597,8);
  cyl(0,.319,0,.519,.013,graphite);
  for(let j=0;j<32;j++){
   let a=j*tau/32;
   group(.693*cos(a),.293,.693*sin(a),-a,()=>box(0,0,0,.04,.01,.022,black));
  }
  if(dark){
   const map=['..#...#..','...#.#...','#.#####.#','.#######.','..#####..','####.####','..##.##..','.###.###.','#.#####.#','...###...'];
   for(const s of [-1,1])box(.14*s,1.411,.13,.098,.094,.053,0xfff5ee,.013,9);
   map.forEach((line,i)=>[...line].forEach((c,j)=>{
    if(c==='#')box((j-4)*.14,1.344+(.45-i*.1)*1.37,0,.142,.139,.224,0xff364c,.014,9)
   }));
  }else{
   const outline=[[0,.82],[.706,.565],[.683,-.103],[.517,-.438],[0,-.851],[-.517,-.438],[-.683,-.103],[-.706,.565]];
   for(let j=0;j<8;j++){
    const p=(i,r,z)=>[outline[i%8][0]*r,1.387+outline[i%8][1]*r,z];
    face([p(j+1,1,.07),p(j,1,.07),[0,1.387,.275]],j<4?0x167cec:0x35aeff,9);
    face([p(j,1,-.085),p(j+1,1,-.085),[0,1.387,-.148]],0x2179ea,9);
    face([p(j,1,.07),p(j+1,1,.07),p(j+1,1,-.085),p(j,1,-.085)],0x1761c8,9);
    rod(p(j,1,.082),p(j+1,1,.082),.029,cyan,.029,12,9);
    rod(p(j,.873,.129),p(j+1,.873,.129),.012,cyan,.012,8,9);
   }
   cable(Array.from({length:25},(_,i)=>[.153*cos(PI*i/24),1.509+.202*sin(PI*i/24),.312]),.042,0xf1ffff,9);
   box(0,1.311,.318,.488,.393,.116,0xe9ffff,.05,9);
   rod([0,1.332,.377],[0,1.332,.401],.065,0x154ca9,.065,20,9);
   box(0,1.252,.394,.054,.113,.025,0x154ca9,0,9)
  }
  // The projection cone gets its own transparent pass.
  for(let i=0;i<48;i++){
   const edge=(j,h)=>[cos(tau*j/48)*(.399+.11*h),.341+h,sin(tau*j/48)*(.399+.11*h)];
   face([edge(i,0),edge(i+1,0),edge(i+1,1.411),edge(i,1.411)],key,11)
  }
  link=0
 });
 return {faces,keys};
}