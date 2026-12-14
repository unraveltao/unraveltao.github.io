// Coordinates are in desk units, Y up. Orthographic projection lets
// the same basis serve GPU projection, pointer rays and soft shadow maps.
const vertex=`#version 300 es
precision highp float;
layout(location=0) in vec3 point;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 paint;
layout(location=3) in vec4 attr;
uniform mat3 view;
uniform vec4 fit;
uniform vec2 keys[80];
uniform vec4 state;
out vec3 pos,N,base;
out vec2 uv;
out float lit;
flat out int mat;
void main(){
 pos=point; N=normal; base=paint; uv=attr.xy;
 mat=int(attr.z); vec2 key=keys[int(attr.w)];
 pos.y-=.077*key.x;lit=key.y;
 if(mat==9){
   float a=sin(state.x*1.66)*.18+state.y*.18;
   mat2 rot=mat2(cos(a),sin(a),-sin(a),cos(a));
   vec3 center=vec3(3.292,1.391,1.136);
   vec3 local=pos-center;
   local.xz=rot*local.xz;
   N.xz=rot*N.xz;
   pos=center+local*(1.+.115*state.y+.07*state.z);
   pos.y+=sin(state.x*2.8)*.061+.08*state.y;
 }
 vec3 p=view*pos;
 gl_Position=vec4(p.xy*fit.xy+fit.zw,-p.z/14.,1.);
}`;
const fragment=`#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 pos,N,base;
in vec2 uv;
in float lit;
flat in int mat;
uniform sampler2D displayA,displayB,legends;
uniform sampler2DShadow shade;
uniform vec3 eye,sun;
uniform mat3 sunView;
uniform vec4 state,sky;
out vec4 color;
float shadow(vec3 n){
 vec3 t=sunView*(pos+n*.013);
 vec3 loc=vec3(.5+t.xy/13.,.5-t.z/28.-.00045);
 vec2 d=vec2(.00133,0.);
 return .25*(texture(shade,loc+vec3(d,0.))+texture(shade,loc-vec3(d,0.))+
             texture(shade,loc+vec3(d.yx,0.))+texture(shade,loc-vec3(d.yx,0.)));
}
float fall(vec3 p){return 1./(1.+dot(p,p));}
float boxDistance(vec2 p,vec2 b){
 vec2 d=abs(p)-b;
 return length(max(d,0.))+min(0.,max(d.x,d.y));
}
void main(){
 bool dark=state.w>.5;
 vec3 n=normalize(N);
 vec3 energy=dark?vec3(.1,1.,.52):vec3(.13,.65,1.);
 vec3 signalColor=dark?vec3(1.,.085,.18):vec3(.12,.65,1.);
 if(mat==10){
   float r=boxDistance(pos.xz-vec2(.04,.08),vec2(4.48,1.94));
   color=vec4(dark?vec3(.0,.008,.026):vec3(.056,.141,.245),.46*(1.-smoothstep(-.45,.72,r)));
   return;
 }
 if(mat==11){
   float v=clamp((pos.y-.34)/1.42,0.,1.);
   float band=pow(.5+.5*cos(v*19.-state.x*4.),7.);
   float profile=.046+band*.078+.06*state.y;
   color=vec4(signalColor,(1.-v)*profile);return;
 }
 if(mat==4||mat==5){
   vec3 screen=mat==4?texture(displayA,uv).rgb:texture(displayB,uv).rgb;
   screen+=vec3(.08,.129,.155)*max(0.,.95-uv.x-uv.y*.74);
   color=vec4(screen,1.);return;
 }
 if(mat==2||mat==8){
   color=vec4(base*(mat==8?.9+.5*state.y:1.),1.);return;
 }
 float f=pow(max(0.,1.-abs(dot(eye,n))),3.);
 if(mat==9){
   float scan=.045*sin(pos.y*84.-state.x*4.);
   vec3 hologram=base*(.64+.36*max(0.,n.z)+.05*sin(state.x*2.8)+.31*state.y);
   hologram+=f*.37+scan;
   if(dark&&base.g<.7)hologram*=.72+state.y*.3;
   color=vec4(hologram,dark?1.:base.g>.8?1.:.915);return;
 }
 float day=sky.w;
 float ndl=max(0.,dot(n,sun));
 if(mat==3)ndl=abs(dot(n,sun));
 float s=shadow(n);
 vec3 albedo=base;
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
 if(mat==1){
   float ring=pos.z*81.+sin(pos.x*2.12+pos.z*4.)+2.*sin(pos.x*.71+pos.z*8.)+pos.y*78.;
   albedo*=.9+.078*sin(ring)+.06*sin(2.12*ring+pos.x)+grain*.092;
 }
 float contact=1.;
 if(pos.y>=-.01 && pos.y<.072 && n.y>.95){
   float d=boxDistance(pos.xz-vec2(-.18,1.05),vec2(1.71,.62));
   d=min(d,boxDistance(pos.xz-vec2(3.6,-1.),vec2(.81,.83)));
   d=min(d,length(pos.xz-vec2(3.292,1.136))-.78);
   d=min(d,length(pos.xz-vec2(2.,1.03))-.32);
   d=min(d,boxDistance(pos.xz-vec2(dark?-3.01:-3.26,1.28),vec2(.969,.65)));
   d=min(d,length(pos.xz-vec2(-2.43,.25))-.29);
   d=min(d,boxDistance(pos.xz-vec2(-.12,-1.4),vec2(.6,.35)));
   contact=.42+.58*smoothstep(-.08,.37,d);
 }
 float ambient=(.584+.112*n.y+.055*n.x)*(.61+.37*day);
 vec3 tint=mix(vec3(.53,.71,1.06),vec3(.96,1.,1.),day);
 vec3 value=albedo*(ambient*tint+sky.rgb*(.423*day*ndl*s));
 float gloss=pow(max(0.,dot(n,normalize(sun+eye))),mat==7?36.:64.);
 vec3 refl=reflect(-eye,n);
 float rim=max(0.,1.-abs(refl.x-.38)*2.7);
 value+=sky.rgb*(gloss*.36*s+f*.123)+(mat==7?.073:.012)*(rim+.4*grain)*(.51+day*.49);
 vec3 lamp=vec3(3.292,1.,1.136);
 float projector=fall((pos-lamp)*vec3(1.8,1.43,1.8));
 value+=signalColor*projector*(.235+.64*state.y+.14*state.z);
 float spill=fall((pos-vec3(0.,.87,-.45))*vec3(.57,1.35,1.1));
 value+=mix(energy,dark?signalColor:vec3(1.,.5,.2),state.y*.85)*spill*(dark?.204:.065);
 if(dark)value+=energy*.21*fall(pos-vec3(3.57,1.98,.06));
 if(mat==6){
   vec4 ink=texture(legends,uv);
   if(ink.a<.32)discard;
   value=dark||base.b>base.r*1.5?vec3(.87,.97,1.):vec3(.06,.15,.29);
 }
 if(!dark)value=1.018*value/(1.+.113*value*value);
 if(dark&&pos.y<.25)value*=vec3(.79,.78,.84);
 if(pos.y<.36&&n.y>.8){
   float ring=length(pos.xz-vec2(3.292,1.136));
   value+=signalColor*exp(-ring*ring*2.8)*(.44+state.y*.36);
 }
 value=mix(value,state.y>.5&&dark?signalColor:energy*1.14,lit*.985);
 color=vec4(value*contact,1.);
}`;
function compile(gl,vs,fs){
 const program=gl.createProgram();
 for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
  const sh=gl.createShader(type);
  gl.shaderSource(sh,src);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
  gl.attachShader(program,sh);gl.deleteShader(sh)
 }
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 return program
}
function mesh(scene){
 const data=[];
 function append(f){
  const {p,n,r,g,b,material:m,keyId:id}=f;
  for(let k=2;k<p.length;k++)for(const i of [0,k-1,k]){
   let u=+(i===1||i===2),v=+(i<2);
   if(m===6){u=((id-1)%10+.02+u*.96)/10;v=(floor((id-1)/10)+.02+v*.96)/8}
   data.push(...p[i],...n,r/255,g/255,b/255,u,v,m,id)
  }
 }
 const opaque=scene.faces.filter(f=>f.material!==9&&f.material!==11);
 opaque.forEach(append);
 const count=data.length/13;
 scene.faces.filter(f=>f.material===9).forEach(append);
 const solid=data.length/13;
 scene.faces.filter(f=>f.material===11).forEach(append);
 const total=data.length/13;
 append({p:[[-6,-.596,3.4],[6,-.596,3.4],[6,-.596,-3.4],[-6,-.596,-3.4]],n:Y,r:0,g:0,b:0,material:10,keyId:0});
 return {vertices:new Float32Array(data),count,solid,total}
}
function axes(z){
 const x=unit(cross(Y,z)),y=cross(z,x);
 return {x,y,z,matrix:x.flatMap((_,i)=>[x[i],y[i],z[i]])}
}
function gpu(canvas){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true});
 if(!gl)throw Error('WebGL 2 unavailable');
 const main=compile(gl,vertex,fragment),depth=compile(gl,vertex,'#version 300 es\nprecision mediump float;void main(){}');
 const buffer=gl.createBuffer();
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
 for(let i=0;i<4;i++){
  gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===3?4:3,gl.FLOAT,false,52,i*12)
 }
 const shadowSize=2048,fb=gl.createFramebuffer();
 const tex=[0,1,2,3].map(i=>{
  const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);
  for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,i===3?gl.LINEAR:gl.LINEAR_MIPMAP_LINEAR);
  return t
 });
 const target=gl.TEXTURE_2D;
 gl.texImage2D(target,0,gl.DEPTH_COMPONENT24,shadowSize,shadowSize,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
 gl.texParameteri(target,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,target,tex[3],0);
 gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Shadow framebuffer unavailable');
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.enable(gl.DEPTH_TEST);
 gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 gl.useProgram(main);
 const locations=program=>Object.fromEntries(['view','fit','state','keys[0]','eye','sun','sunView','sky'].map(k=>[k,gl.getUniformLocation(program,k)]));
 const uniforms=locations(main),d=locations(depth);
 ['displayA','displayB','legends','shade'].forEach((k,i)=>gl.uniform1i(gl.getUniformLocation(main,k),i));
 const rest=new Float32Array(160);
 let geo,paint,lastState,shadowTime;
 function setModel(scene,dark){
  geo=mesh(scene);paint=artwork(dark,scene.keys);lastState=shadowTime=null;
  gl.bufferData(gl.ARRAY_BUFFER,geo.vertices,gl.STATIC_DRAW)
 }
 function draw(view,fit,time,dark,track){
  const state=track.state(),{clock,line,phase,alert,done}=state;
  const tag=[floor(clock*7),line,phase].join('|');
  if(lastState!==tag){
   paint.draw(state);
   paint.textures.forEach((image,i)=>{
    if(i===2&&lastState)return;
    gl.activeTexture(gl.TEXTURE0+i);
    gl.texImage2D(target,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);gl.generateMipmap(target)
   });lastState=tag
  }
  const dusk=time==='sunset',sun=axes(unit([dusk?.87:-.64,dusk?.68:1,.61]));
  const light={day:[1,.98,.94,1],night:[.42,.68,1,.32],morning:[1,.86,.7,.83],sunset:[1,.49,.26,.72]}[time];
  function setup(program,u,basis,bounds){
   gl.useProgram(program);
   gl.uniformMatrix3fv(u.view,false,basis.matrix);gl.uniform4fv(u.fit,bounds);
   gl.uniform2fv(u['keys[0]'],program===depth?rest:track.motion);
   gl.uniform4f(u.state,clock,+alert,+done,+dark);
  }
  if(shadowTime!==time){
   gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,shadowSize,shadowSize);gl.clear(gl.DEPTH_BUFFER_BIT);
   setup(depth,d,sun,[2/13,2/13,0,0]);
   gl.drawArrays(gl.TRIANGLES,0,geo.count);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
   shadowTime=time
  }
  gl.viewport(0,0,canvas.width,canvas.height);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  setup(main,uniforms,view,fit);
  gl.uniformMatrix3fv(uniforms.sunView,false,sun.matrix);
  gl.uniform3fv(uniforms.eye,view.z);gl.uniform3fv(uniforms.sun,sun.z);gl.uniform4fv(uniforms.sky,light);
  gl.drawArrays(gl.TRIANGLES,0,geo.count);
  gl.enable(gl.BLEND);
  gl.drawArrays(gl.TRIANGLES,geo.count,geo.solid-geo.count);
  gl.drawArrays(gl.TRIANGLES,geo.total,6);
  gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,geo.solid,geo.total-geo.solid);
  gl.depthMask(true);gl.disable(gl.BLEND)
 }
 return {draw,setModel,destroy(){
  gl.deleteBuffer(buffer);gl.deleteFramebuffer(fb);tex.forEach(t=>gl.deleteTexture(t));
  gl.deleteProgram(main);gl.deleteProgram(depth)
 }}
}