
// Bench and journal share a rotated coordinate system.
// Upright stems and spring seed heads around the water's edge.
for(let i=0;i<16;i++){
 let x=3.53+rr(-.14,.33),z=.46+rr(-.48,.34),top=rr(.79,1.42),dx=rr(-.36,.36),dz=rr(-.08,.08);
 let stem=[[x,.03,z],[x+dx*.32,top*.55,z+dz*.5],[x+dx,top,z+dz]];
 tube(stem,[.009,.007,.003],col(0x9a8b31),0,5,0);
 for(let j=0;j<10;j++){
  let a=j*2.4,base=add(stem[2],[dx*.17*j/10,.014*j,0]);
  tube([base,add(base,[.032*cos(a)+.018*dx,.062,.035*sin(a)])],[.012,.002],col(0xdda941),0,4,0)
 }
}
function seat(x,y,z){return [-1.17+x*1.185+z*.31,y+.018,.14+z*1.17-x*.31]}
function plank(x,y,z,l,h,d,c,type=7,tilt=0){

 for(let [i,j,k] of [[0,1,2],[1,2,0],[2,0,1]])for(let s of [-1,1]){
  let start=count,L=[l,h,d],B=.013;
  for(let v of [-1,-.74,.74,1])for(let u of [-1,-.74,.74,1]){
    let raw=[];raw[k]=s;raw[i]=u;raw[j]=v;
    let n=norm(raw.map(m=>abs(m)==1?m:0)),q=raw.map((m,w)=>Math.sign(m)*(L[w]*.5-B)+B*n[w]);
    vertex(seat(x+q[0],y+q[1],z+q[2]-tilt*q[1]),norm([n[0]*.976+n[2]*.215,n[1]+tilt*n[2],n[2]*.976-n[0]*.215]),c,type,0,l>h?q[0]:q[1],(l>h?q[1]:q[0])+q[2]+x+z+y);
  }
  grid(start,3,3)
 }
}
for(let s of [-1,1]){
 for(let z of [-.235,.23])plank(s*.78,.364,z,.157,.704,.153,col(0xa87e4b));
 plank(s*.78,.624,0,.106,.119,.69,col(0xb17b40));
 plank(s*.78,.976,-.297,.094,.75,.085,col(0x926332),7,.16)
}
for(let i=-1;i<=1;i++)plank(0,.713,.214*i,1.91,.078,.204,col(0xc19966));
plank(0,.535,-.18,1.5,.08,.078,col(0x805738));
for(let j=0;j<2;j++){
 let y=1.046+j*.212,z=-.31-j*.032;
 plank(0,y,z,1.81,.163,.088,col([0xb58f5d,0xc09c69,0xc6935d][j]),7,.16);
 for(let x of [-.78,.78])blob(seat(x,y,z+.045),[.016,.016,.009],col(0x55442b),0,7,4)
}
for(let s of [-1,1])for(let j=0;j<5;j++){
 let st=count;
 for(let z of [-.107,.274])for(let i=0;i<=16;i++){
  let t=i/16;vertex(seat(.016+s*(.363+j*.002)*t,.771+.009*j+.052*sin(PI*t)+t*.027,z),norm([s*(-cos(PI*t)*.55-.09),1,0]),col(j===0?0x81452b:j<4?0xe3c691:0xfff1ce),j===4?8:0,0,t,(z+.107)/.381);
 }
 grid(st,16,1)
}
let rs=count;
for(let i=0;i<=12;i++)for(let side of [-1,1]){
 let t=i/12;vertex(seat(.15+side*.038+.018*sin(t*4),.866-.33*t+(i===12?side*.018:0),.235+.158*(1-exp(-t*6))),[0,1-t,t],col(0xeaa610),9,t*t*.24)
}grid(rs,1,12);
// Seasonal geometry uses the same light, reflection and camera passes.
const seasonalStart=count;
seed=741;
function seasonalMesh(code,fn){
 let first=count;fn();
 for(let i=first;i<count;i++)buf[13*i+9]+=code
}
// Summer grows a second tier of shoots with wider, darker leaves.
seasonalMesh(100,()=>{
 for(let [a,b] of [
 [[163,389,.06],[100,410,1.12]],[[225,377,-.16],[212,383,.68]],[[257,363,-.22],[274,341,1.1]],
 [[278,366,-.24],[211,303,1.26]],[[312,313,-.34],[287,250,.62]],[[245,264,.01],[177,259,-.54]],
 [[328,324,-.17],[343,244,.04]],[[354,318,-.09],[396,279,.64]],[[372,320,-.91],[435,307,-.95]],
 [[413,305,.01],[466,271,.74]],[[457,362,-.68],[443,350,.34]],[[476,314,-.36],[540,310,.97]],
 [[553,366,-.56],[558,401,.79]],[[550,283,-.52],[579,253,.61]],[[610,320,-.42],[656,301,.88]],
 [[620,392,-.17],[690,401,1.11]],[[685,421,.31],[770,396,1.24]],[[742,422,.55],[807,449,.25]]
 ])spray(a,b,1.23,10)
 // Lily pads, flower centres and curved nested petals
 for(let [x,z,r,flower] of [[1.64,.48,.27,1],[1.81,.83,.18],[2.14,.97,.15],[3.1,.35,.29,1],[2.78,.56,.18],[2.83,.04,.15],[2.41,-.42,.18]]){
  let phase=rr(0,6),k=count;vertex([x,.022,z],Y,col(0x92b34c),13);
  for(let i=0;i<=32;i++){
    let a=i*6.06/32+phase;vertex([x+r*cos(a),.043+.009*sin(8*a),z+r*sin(a)],Y,col(i%2?0x416b30:0x577b31),13);
    if(i)tri(k,k+i,k+i+1);
  }
  if(!flower)continue;
  for(let i=0;i<16;i++){
   let a=2.4*i,R= i<9?.157:.094,H=i<9?.123:.209,st=count;
   for(let j=0;j<=5;j++)for(let m=-1;m<=1;m++){
    let t=j/5,w=.054*m*sin(PI*t);
    vertex([x+R*t*cos(a)-w*sin(a),.036+H*t*t+abs(w)*.35,z+R*t*sin(a)+w*cos(a)],norm([-t*cos(a),1,-t*sin(a)]),mix(col(0xfff8dc),col(0xff88a9),t*t),14)
   }grid(st,2,5)
  }
  blob([x,.127,z],[.06,.04,.06],col(0xffc646),14)
 }
})
seed=9373;
seasonalMesh(200,()=>{
 for(let i=0;i<480;i++){
  let x=rr(-4.45,3.6),z=rr(-1.65,2.25),y=ground(x,z);
  if(y<.06||radius(x,z)>.94)continue;
  let a=rnd()*TAU;
  leaf([x,y+.059,z],[.149*cos(a),.016,.149*sin(a)],.054,col(pick([0x984321,0xf0981e,0xeab13f,0xc83d16])),15,0)
 }
 for(let i=0;i<50;i++){
   let x=rr(-4.5,2.9),z=rr(-.35,1.8),a=rnd()*TAU;
   leaf([x,0,z],[.141*cos(a),.029,.142*sin(a)],.062,col(pick([0xf79520,0xe35212,0xfaaf27])),16,i);
   for(let j=count-12;j<count;j++)buf[j*13+10]=i
 }
})
seasonalMesh(300,()=>{
 for(let i=0;i<362;i++){
  let r=rr(.007,.026),k=count;
  blob([rr(-4.7,4.35),0,rr(-2.1,1.8)],[r,r,r],col(0xffffff),17,5,3);
  for(let j=k;j<count;j++)buf[j*13+10]=i
 }
 // Snow pillows on the bank.
 for(let i=0;i<215;i++){
  let x=rr(-4.6,4.6),z=rr(-2.36,2.31),y=ground(x,z);
  if(y<.055||pond(x,z)<1.04)continue;
  let r=rr(.09,.34);
  blob([x,y+.012,z],[r,.096,r*.8],col(0xf6faff),18,10,6,.07)
 }
})
// Brass pathway lantern, visible in winter and at low light.
seasonalMesh(400,()=>{
 let x=.25,z=-.54,Y0=ground(x,z);
 function lathe(profile,color,id){
   tube(profile.map(([h])=>[x,h+Y0,z]),profile.map(([,r])=>r),col(color),id,8)
 }
 lathe([[0,.13],[.05,.13],[.09,.07],[.71,.041],[.74,.156],[.78,.153]],0x554332,19)
 lathe([[.78,.119],[1.087,.141]],0xffda7e,20)
 lathe([[1.086,.215],[1.12,.215],[1.20,.059],[1.255,.005]],0x47392d,19)
 for(let a=0;a<6.27;a+=PI*.5)tube([[x+.12*cos(a),Y0+.77,z+.12*sin(a)],[x+.143*cos(a),Y0+1.1,z+.143*sin(a)]],[.015,.017],col(0x584335),19,5)
})
const solidEnd=ic;
function plane(y,x,z,w,d,type){let s=count;for(let [a,b] of [[-1,-1],[-1,1],[1,1],[1,-1]])vertex([x+a*w,y,z+b*d],Y,Y,type);quad(s,s+1,s+2,s+3)}
// Close the water just inside the bank, including in the exported mesh.
let origin=count;
vertex([2.395,0,.34],Y,Y,10);
for(let i=0;i<=160;i++){
 let a=i*TAU/160,r=1.03;
 for(let j=0;j<6;j++)r+=1.034-pond(2.395+cos(a)*1.452*r,.34+sin(a)*1.22*r);
 vertex([2.395+cos(a)*1.452*r,0,.34+sin(a)*1.22*r],Y,Y,10);
 if(i)tri(origin,origin+i+1,origin+i)
}
const floorIndex=ic;plane(floorY,0,0,10,9,11);
for(let i=0;i<17;i++)blob([rr(-4,4),rr(.58,1.93),rr(-1.8,1.9)],[.011,.011,.011],col(0xffeba7),12,4,3);
