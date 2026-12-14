
// Branching and curled, folded leaf meshes
function leaf(p,d,w,c,type=4,bend=1){
 let l=hypot(...d),s=count,u=norm(d),a=norm(cross(u,abs(u[1])>.94?X:Y));
 let b=norm(cross(a,u));let roll=rr(-.98,.98);a=add(mul(a,cos(roll)),mul(b,sin(roll)));b=norm(cross(a,u));
 for(let j=0;j<4;j++){
  let t=[0,.38,.71,1][j],center=add(add(p,mul(d,t)),mul(Y,l*(.15*sin(t*PI)-.14*t*t)));
  for(let i=-1;i<=1;i++){
   let k=[.012,1,.73,.007][j];
   vertex(add(add(center,mul(a,i*w*k)),mul(b,-.3*w*abs(i)*k)),norm(add(add(b,mul(a,.45*i)),mul(u,.7*t-.25))),mul(c,(.8+.24*t)*(i===0?1.06:1)),type,bend*t*l,i,t);
  }
 }
 grid(s,2,3)
}
function flowers(x,z,n,spread,h){
 for(let i=0;i<n;i++){
  let u=x+rr(-spread,spread),v=z+rr(-spread,spread)*.58,y=ground(u,v);
  if(y<.075||path.some(([a,b,c,d])=>((u-a)/c)**2+((v-b)/d)**2<1.2))continue;
  let r=rr(.026,.062),p=[u+rr(-.05,.05),y+rr(.078,h),v],a=rr(.42,1.58),phi=rr(-1,1);
  let N=[sin(a)*sin(phi),cos(a),sin(a)*cos(phi)],right=norm(cross(N,Y)),up=cross(N,right);
  tube([[u,y,v],p],[.004,.003],col(0x587533),0,4);
  for(let j=0;j<9;j++){
   let ang=j/9*TAU,d=add(mul(right,cos(ang)),mul(up,sin(ang))),e=cross(N,d);
   let k=count;for(let [t,w] of [[.13,0],[.61,-.21],[.91,-.145],[1,0],[.91,.145],[.61,.21]])
   vertex(add(add(p,mul(d,r*t)),add(mul(e,w*r),mul(N,r*.19*t*t))),N,col(0xfffdf0),5);
   for(let q=1;q<5;q++)tri(k,k+q,k+q+1)
  }
  blob(add(p,mul(N,.008)),[r*.29,r*.245,r*.26],col(0xffb11a),5,6,4)
 }
}
for(let pt of [[-2.24,1.53,14,.56,.337],[-3.48,.97,13,.36,.4],[-1.02,1.84,12,.36,.24],[.91,1.94,13,.4,.29],[3.48,1.16,12,.42,.32],[4.06,-.45,19,.4,.47],[1.63,-1.63,22,.62,.3],[-4.21,.12,13,.35,.31],[-.43,-1.33,12,.49,.28]])flowers(...pt)

seed=235;
for(let [x,z,height] of [[-3.78,-.84,.72],[-3.96,-.51,.42],[-2.34,-.97,.73],[-1.89,-1.12,.47],[.24,-1.3,.32],[-4.24,.23,.48],[-1.64,1.1,.21],[.92,1.46,.23],[3.91,.7,.34],[-2.69,1.4,.3]]){
 for(let i=0;i<9;i++){
  let a=i*2.4,d=height*rr(.55,1.12),p=[x,ground(x,z),z],q=add(p,[d*.58*sin(a),d,d*cos(a)*.46]);
  tube([p,mix(p,q,.58),q],[.009,.006,.002],col(0x728635),0,5);
  for(let j=0;j<6;j++)leaf(mix(p,q,.26+j*.14),[.149*cos(a+j*2.4),.073,.155*sin(a+j*2.4)],.053,col(pick([0x75912b,0x99ae31,0x829435])),4,.6)
 }
}
