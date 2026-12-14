
// Local coordinates are in garden metres. +Z faces the viewer.
const {sin,cos,PI,sqrt,pow,max,min,abs,hypot,exp,floor}=Math,TAU=2*PI;
let seed=7821;
function rnd(){seed=Math.imul(1664525,seed)+1013904223|0;return (seed>>>0)/4294967296}
const rr=(a,b)=>a+(b-a)*rnd(),pick=arr=>arr[floor(rnd()*arr.length)],clamp=(a,b,c)=>min(c,max(a,b));
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],sub=(a,b)=>add(a,mul(b,-1)),norm=a=>mul(a,1/(hypot(...a)||1)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mix=(a,b,f)=>add(mul(a,1-f),mul(b,f));
const Y=[0,1,0],X=[1,0,0],Z=[0,0,1],col=n=>[(n>>16)/255,(n>>8&255)/255,(n&255)/255];
let buf=new Float32Array(13*300000),inds=new Uint32Array(1200000),count=0,ic=0;
function vertex(p,n,c,type=0,w=0,u=0,v=0){
 if(count*13>=buf.length){let b=new Float32Array(buf.length*2);b.set(buf);buf=b}
 let k=count*13;buf[k]=p[0];buf[k+1]=p[1];buf[k+2]=p[2];buf[k+3]=n[0];buf[k+4]=n[1];buf[k+5]=n[2];buf[k+6]=c[0];buf[k+7]=c[1];buf[k+8]=c[2];buf[k+9]=type;buf[k+10]=w;buf[k+11]=u;buf[k+12]=v;
 return count++
}
function tri(a,b,c){if(ic+3>inds.length){let i=new Uint32Array(2*inds.length);i.set(inds);inds=i}inds[ic++]=a;inds[ic++]=b;inds[ic++]=c}
function quad(a,b,c,d){tri(a,b,c);tri(a,c,d)}
function grid(start,n,m){for(let i=0;i<m;i++)for(let j=0;j<n;j++){let k=start+i*(n+1)+j;quad(k,k+1,k+n+2,k+n+1)}}
function tube(P,r,c,type=0,sides=7,bend=0,rough=0){
 let start=count,tangent,side,h=0;
 for(let j=0;j<P.length;j++){
  let p=P[j],t=norm(sub(P[min(P.length-1,j+1)],P[max(0,j-1)]));
  if(!j)side=norm(cross(t,abs(t[1])>.92?Z:Y));
  else {side=norm(cross(cross(t,side),t));h+=hypot(...sub(p,P[j-1]))}
  let other=cross(t,side);
  for(let i=0;i<=sides;i++){
   let a=i/sides*TAU,n=add(mul(side,cos(a)),mul(other,sin(a))),f=1+rough*(sin(a*5+h*2)*.6+cos(a*9-h*3)*.4);
   vertex(add(p,mul(n,r[j]*f)),n,c,type,bend*j/(P.length-1),i/sides,h);
  }
 }
 grid(start,sides,P.length-1)
}
function blob(pos,scale,c,type=0,N=10,M=6,jitter=0){
 let start=count,phase=rr(0,6);
 for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
  let a=TAU*i/N,b=PI*(j/M-.5),n=[cos(a)*cos(b),sin(b),sin(a)*cos(b)];
  let f=1+jitter*(sin(3*a+phase+2*b)*.6+cos(5*a-2*b)*.4)*cos(b);
  let d=n.map((x,k)=>x*scale[k]*f);
  vertex(add(pos,d),norm(n.map((x,k)=>x/scale[k])),c,type,0,i/N,j/M);
 }
 grid(start,N,M)
}
const pond=(x,z)=>hypot((x-2.395)/1.452,(z-.34)/1.22)+.046*sin(3*x+z*2)+.035*sin(z*5+x);
const radius=(x,z)=>hypot(x/4.82,z/2.54)+.031*sin(x*4+z)+.031*cos(x+z*5)+.012*cos(x*17-z*6);
function ground(x,z){
 let r=radius(x,z),p=pond(x,z);
 let h=.18+.031*cos(6*x+z*5)*sin(10*z-x)+.054*sin(x*2+z)*cos(4*z)+.027*cos(5*x-z*3)+.015*sin(x*10+z*8)+.2*exp(-((x+3)**2+(z+.45)**2)*1.2)+.13*exp(-((x-3)**2+(z+1.1)**2)*1.6);
 return min(h-max(0,r-.81)**2*7.3,(p-.98)*1.25-.03)
}
const floorY=-.085;
function land(){
 let st=count,n=240,m=132;
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  let x=(i/n-.5)*10.6,z=(j/m-.5)*5.9,h=ground(x,z);
  let c=mix(col(0x868435),col(0xabb54b),.5+.25*cos(4*x-z*3)+.18*sin(x*3+z*4));
  if(h<.12)c=mix(col(0x897344),c,max(0,h/.12));
  vertex([x,h,z],norm([ground(x-.02,z)-ground(x+.02,z),.04,ground(x,z-.02)-ground(x,z+.02)]),c,1)
 }
 grid(st,n,m);
}
land();
const path=[ [1.04,2.145,.53,.245],[.15,1.796,.48,.193],[-.09,1.295,.44,.218],[.29,.83,.401,.183],[.64,.454,.38,.19],[.58,.081,.31,.16],[.82,-.26,.29,.16],[1,-.585,.25,.143],[1.29,-.859,.21,.125],[1.58,-1.12,.18,.125],[1.75,-1.43,.158,.13],[1.96,-1.65,.134,.097]];
function rock(x,z,a,b,h,step=false){
 let y=ground(x,z),N=a>.18?21:8,M=a>.18?10:5,k=count,phi=rr(0,6.28);
 let c=col(pick(step?[0xcdb69a,0xe1d2b4,0xd6c3a6]:[0x968977,0xa99885,0x8f846f,0x776f5d]));
 let moss=!step&&a>.18;
 for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
   let f=i/N*TAU,ang=j/M*PI-.5*PI,cx=cos(f),sz=sin(f),q=pow(max(0,cos(ang)),step?.47:.74)*(1+.102*sin(3*f+phi+ang)+.042*cos(7*f+phi*3));
   let r=sin(ang),lift=Math.sign(r)*pow(abs(r),step?.39:.74)+(.108*sin(5*f+phi)+.092*cx)*q;
   let u=x+q*cx*a,v=z+q*sz*b;
   let n=norm([cx*pow(cos(ang),1.3)/a,Math.sign(r)*pow(abs(r),1.35)/h,sz*pow(cos(ang),1.3)/b]);
   let pct=moss?clamp((lift+.166*sin(u*23+v*18)+.12*cos(u*6-v*21)-.52)*6,0,1):0;
   vertex([u,y+h*lift+(step?-.003+min(0,lift)*.142:-.025),v],n,mix(c,col(0x87902d),pct),2,pct,0,0)
 }
 grid(k,N,M)
}
for(let [x,z,a,b] of path)rock(x,z,a,b,.069,true);
for(let a of [[-3.93,.65,.47,.455,.47],[-3.47,.69,.58,.53,.52],[-3.09,1.14,.58,.41,.355],[-2.86,1.4,.17,.14,.14],[-4.13,-.57,.42,.3,.32],[3.41,-.72,.38,.31,.53],[3.76,-.43,.27,.28,.32],[3.91,.18,.27,.22,.23],[2.95,-1.13,.4,.31,.29],[.88,-1.45,.32,.25,.28],[1.13,1.71,.245,.18,.18]])rock(...a);
for(let i=0;i<155;i++){let a=rnd()*TAU,d=rr(1.01,1.15),x=2.395+cos(a)*1.452*d,z=.34+sin(a)*1.22*d,r=rr(.024,.135);if(x>.63)rock(x,z,r,r*.88,r*rr(.55,1.1))}
// Grass blades are anchored at their roots, bending only above the ground.
function blade(x,y,z,a,h,w,lean,c,kind=3){
 let dx=cos(a),dz=sin(a),s=count;
 for(let i=0;i<3;i++){
  let t=i*.5,k=lean*t*t,q=w*(1-t*.64),n=norm([-dx*t*.65,.38+t*.38,-dz*t*.65]);
  for(let side of [-1,1])vertex([x+dx*k+dz*q*side,y+h*t,z+dz*k-dx*q*side],n,mul(c,.48+t*.51),kind,h*t*t,side,t)
 }
 vertex([x+dx*lean*2,y+h*(1.12+min(.08,h*.09)),z+dz*lean*2],Y,mul(c,1.08),kind,h*1.5,0,1.2);
 quad(s,s+1,s+3,s+2);quad(s+2,s+3,s+5,s+4);tri(s+4,s+5,s+6)
}
for(let i=0;i<29900;i++){
 let x=rr(-4.9,4.9),z=rr(-2.55,2.55),y=ground(x,z);
 if(y<-.024||radius(x,z)>.999||path.some(([px,pz,a,b])=>((x-px)/a)**2+((z-pz)/b)**2<1.2))continue;
 let h=rr(.029,.105)*(.94+.46*cos(x*3.5+z*5));if(x>-2.4&&x<.3&&abs(z)<.85)h*=.48;
 let c=mix(col(0x818531),col(0xc9c953),rnd());
 blade(x,y-.017,z,rr(0,TAU),h,rr(.004,.013),rr(.14,.45)*h,c)
}
for(let [x,z,h] of [[3.42,-.17,1.04],[3.76,.33,.83],[3.61,.78,.68],[2.52,-.94,.52],[1.9,-1.02,.45],[3.05,1.53,.48],[.88,.95,.36],[-3.8,.87,.35],[-2.56,1.32,.3],[-3.91,-.89,.54],[.58,-1.35,.38]]){
 for(let i=0;i<36;i++){let a=rr(0,TAU),l=h*rr(.35,1),u=x+rr(-.15,.15),v=z+rr(-.12,.12);
 blade(u,max(.001,ground(u,v))-.025,v,a,l,rr(.012,.039),l*rr(.1,.38),mix(col(0x416525),col(0xb8c343),rnd()))}
}

seed=3124;
for(let i=0;i<1320;i++){
 let a=rr(0,TAU),r=rr(.915,1.025),x=4.81*cos(a)*r,z=2.54*sin(a)*r,y=ground(x,z);
 if(y<-.04||pond(x,z)<1.05)continue;
 let f=rr(.014,.056);blob([x,y,z],[f*1.63,f*.77,f],mul(col(0x979843),rr(.69,1.09)),1,6,4,.3)
}
for(let i=0;i<600;i++){
 let x=rr(-3.7,3.7),z=rr(-2,2.36),y=ground(x,z);
 if(y<.04||pond(x,z)<1.04||path.some(([u,v,a,b])=>((x-u)/a)**2+((z-v)/b)**2<1.15))continue;
 let f=rr(.008,.034);blob([x,y+.032,z],[f*1.34,f,f],mul(col(0xbab196),rr(.67,1.18)),2,5,3,.24)
}
