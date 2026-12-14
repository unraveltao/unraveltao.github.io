const vao=gl.createVertexArray();gl.bindVertexArray(vao);
function upload(type,v){gl.bindBuffer(type,gl.createBuffer());gl.bufferData(type,v,gl.STATIC_DRAW)}
upload(gl.ARRAY_BUFFER,buf.subarray(0,count*13));upload(gl.ELEMENT_ARRAY_BUFFER,inds.subarray(0,ic));buf=inds=null;
[3,3,3,4].forEach((dim,k)=>{gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,dim,gl.FLOAT,false,52,k*12)});

let skyBytes=new Uint8Array(count).fill(206);skyBytes.set(bakedSky.subarray(0,seasonalStart));
upload(gl.ARRAY_BUFFER,skyBytes);
gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,1,gl.UNSIGNED_BYTE,true,1,0);

// Three passes: sunlight depth, reflected garden, then the view including the water.
const common=`#version 300 es
precision highp float;
uniform vec3 eyeX,eyeY,eyeZ,center,sunX,sunY,sunZ;
uniform float clock,wind,pass,refined;
uniform highp int season,period;
uniform vec4 ripples[5];
vec3 shadePos(vec3 p){
 vec3 q=p-vec3(0,1,0);return vec3(dot(q,sunX)/6.2,dot(q,sunY)/5.4,-dot(q,sunZ)/11.);
}
vec3 project(vec3 p){vec3 q=p-center;return vec3(dot(q,eyeX),dot(q,eyeY),-dot(q,eyeZ)/14.);}
`;
const vs=common+`
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 color;
layout(location=3) in vec4 attrs;
layout(location=4) in float sky;out float openness;out float weight;
out vec3 P,N,C;out vec2 uv;flat out int mat;
void main(){
 openness=sky;weight=attrs.y;vec3 p=pos,n=normal;
 mat=int(attrs.x+.5);uv=attrs.zw;C=color;
 float t=clock, w=attrs.y;
 int family=mat/100;mat=mat%100;
 if((family>0&&family<4&&season!=family)||(family==4&&period<2&&season!=3)
    ||(season==3&&(mat==4||mat==5))||(season==2&&mat==5)){
     gl_Position=vec4(2.,2.,2.,1.);return;
 }
 if(mat==16||mat==17){
   float f=fract(w*.61803-t*(mat==16?.102:.078)*(1.+.27*sin(w)));
   p.y+=4.48*f;
   p.x+=wind*(.37*sin(1.4*t+w)+.28*(.5-f));
   p.z+=.215*sin(1.7*t-w);
 }
 if(season==3){
   if(mat==6)p.y+=max(0.,n.y)*min(.055,w*.39);
   if(mat==1&&p.y>.025)p.y+=.041;
   if(mat==3)p.y-=.42*w;
 }
 if(season==1&&mat==4)p.y-=.24*w;
 float flow=sin(t*1.64-p.x*1.34+p.z*.86)+.36*sin(t*3.2-p.x*2.2+p.y+p.z*2.);
 float gust=(.7+.3*sin(t*.77-p.x*.4))*wind;
 if(mat==4 || mat==6){
   float sway=smoothstep(1.,4.6,p.y)*gust;
   p.x+=sway*(.079*flow+.059);
   p.y+=sway*.039*sin(t*1.76-p.x*1.66);
   p.z+=sway*.054*cos(t*1.74-p.x);
   if(mat==4){
    float flutter=sin(t*5.1+p.z*9.+p.y*8.-p.x*2.)+.32*cos(t*8.2+p.z*13.-p.x*5.);
    p+=w*gust*vec3(.19*flow+.06,.295*flutter,.13*flow);
    n.y+=flutter*gust*(uv.y+.2)*.75;
    n.x+=.28*flow*gust;
   }
 }
 if(mat==3 || mat==9){
  p.x+=gust*w*(flow*.25+.14);p.z+=w*.096*gust*sin(t*2.+p.x*5.);
  n.x+=.35*gust*flow*uv.y;
 }
 if(mat==12){
   p.x+=wind*.54*sin(t*.56+p.y*4.);p.y+=.22*sin(t*1.4+p.z*5.);p.z+=.35*cos(t*.73+p.x);
 }
 P=p;N=n;vec3 q;
 if(pass<.5)q=shadePos(p);
 else{if(pass<1.5)p.y=-p.y;q=project(p);}
 gl_Position=vec4(q,1.);
}`;
const fs=common+`
uniform highp sampler2DShadow shadowTex;
uniform sampler2D mirrorTex;
in float openness;in float weight;in vec3 P,N,C;in vec2 uv;flat in int mat;out vec4 frag;
float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float noise(vec2 p){
 vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);
}
vec3 illuminate(vec3 base,vec3 position){
 float r=length(position-vec3(.25,1.13,-.54));
 float lamp=1./(1.+r*r*2.68);
 if(period==0)return base*vec3(.956,1.,1.027)+vec3(.054,.056,.056);
 if(period==2)return base*vec3(1.12,.837,.675)+vec3(.092,.024,.017)+lamp*vec3(.28,.124,.018);
 if(period==3){
   vec3 moon=base*vec3(.382,.503,.686)+vec3(.012,.031,.078);
   return moon+lamp*(base*vec3(1.68,1.04,.27)+vec3(.264,.112,.009));
 }
 return base;
}
float shade(vec3 p,float nd){
 vec3 q=shadePos(p)*.5+.5;
 if(q.x<.002||q.y<.002||q.x>.998||q.y>.998)return 1.;
 q.z-=.00037+.0007*(1.-abs(nd));
 float r=mat==11?.009:mat==4?.00092:.002;
 if(refined>.5){
   // Keep close contacts sharp, soften foliage projected on the lawn.
   r=mat==11?.013:mat==4?.00115:mat==6?.00185:mix(.0039,.0022,smoothstep(0.,1.5,p.y));
 }
 float a=hash(gl_FragCoord.xy)*6.28,acc=0.;
 vec2 offset=vec2(cos(a),sin(a));
 for(int i=0;i<12;i++){
   acc+=texture(shadowTex,q+vec3(offset*r*sqrt((float(i)+.5)/12.),0));
   offset=mat2(-.7374,.6755,-.6755,-.7374)*offset;
 }
 return acc/12.;
}
float pond(vec2 p){return length((p-vec2(2.395,.34))/vec2(1.452,1.22))+.046*sin(3.*p.x+p.y*2.)+.035*sin(p.y*5.+p.x);}
float wave(vec2 p,vec2 src,float t){
 float r=length(p-src),k=r-t*.59;return sin(k*41.)*exp(-k*k*38.)*smoothstep(0.,.25,t)*(1.-smoothstep(.38,2.55,t));
}
void main(){
 if((pass<1.5&&P.y<-.003)||(mat!=11&&P.y<-.083))discard;
 vec3 n=normalize(N);float nd=dot(n,sunZ),sh=shade(P,nd);
 vec2 xz=P.xz;
 float island=length(xz/vec2(4.82,2.54));
 if(mat==11){
   float ao=1.-smoothstep(.84,1.095,island);
   float alpha=.13*ao+.075*(1.-smoothstep(.75,1.21,island))+.325*(1.-sh)*(1.-smoothstep(1.,1.47,island));
   frag=vec4(period==3?vec3(.03,.05,.092):season==3?vec3(.263,.366,.54):vec3(.32,.285,.125),alpha);return;
 }
 if(mat==10){
   float d=pond(xz);if(d>1.015)discard;
   float t=clock;
   float rings=.44*wave(xz,vec2(2.63,.23),mod(t+.31,3.95))+.28*wave(xz,vec2(1.54,.72),mod(t+2.,4.78));
   for(int i=0;i<5;i++)rings+=wave(xz,ripples[i].xy,t-ripples[i].z);
   float h=noise(xz*vec2(5.,26.)+vec2(-t*.66,t*.95))-.5;
   float h2=noise(xz*vec2(9.,67.)+vec2(t*.86,t*.72))-.5;
   float wav=(.45+.7*wind)*(h*.68+h2*.32+.14*sin(xz.y*29.+xz.x*6.+t*2.7));
   vec2 q=project(P).xy*.5+.5;
   vec3 refl=texture(mirrorTex,q+vec2(.011*wav,.028*wav+.017*rings)).rgb;
   vec3 base=mix(vec3(.34,.43,.315),vec3(.50,.53,.32),smoothstep(.42,1.,d));
   vec3 water=mix(base,refl,clamp(.59+wav*.26+rings*.3,.1,.9));
   water*=.75+.24*sh;
   water+=vec3(.25,.27,.24)*(rings+.12*wav);
   water+=vec3(.77,.73,.53)*smoothstep(.26,.48,wav+rings*.45)*(.22+.8*exp(-pow(abs(xz.x-2.89+.31*xz.y),2.)*4.));
   water*=1.-.3*smoothstep(.88,.995,d);
   if(season==1)water*=vec3(.75,1.046,1.14);
   if(season==3)water=mix(water*vec3(.85,1.,1.12),vec3(.69,.84,.94),.16+.49*smoothstep(.68,.98,d));
   frag=vec4(illuminate(water,P),1);return;
 }
 if(mat==20){frag=vec4(1.,.825+.04*sin(3.4*clock),.382,1.);return;}
 if(mat==17){frag=vec4(.99,.996,1.,.9*smoothstep(.05,.53,P.y)*(1.-smoothstep(3.6,4.39,P.y)));return;}
 if(mat==16){frag=vec4(illuminate(C,P),smoothstep(.13,.4,P.y)*(1.-smoothstep(3.,3.48,P.y)));return;}
 if(mat==12){frag=vec4(1.,.85,.35,.45+.31*sin(clock*2.+P.x*26.));return;}
 vec3 c=C;
 float ambient=.64+.19*n.y;
 float light=max(0.,nd);
 if(mat==1||mat==2){
   vec2 u=xz+vec2(.33,.9)*P.y;
   float g=noise(u*17.)*.22+noise(u*52.)*.22+noise(u*156.)*.18;
   c*=.56+g*1.34+(noise(u*7.)-.5)*.19; if(mat==2)c+=weight*(noise(u*83.)-.5)*vec3(.23,.22,.02);
   if(mat==1)c*=.94+.19*noise(u*5.);
 }
 if(season==1){
    if(mat==4)c=c*vec3(.494,.856,.774)+vec3(.017,.025,.046);
    if(mat==1||mat==3)c*=vec3(.71,.99,1.);
 }
 if(season==2){
    if(mat==4){
      float hue=clamp(C.g*1.34-.4+sin(P.x*2.5+P.y*1.37)*.21+.12*P.z,0.,1.);
      c=mix(vec3(.778,.113,.018),vec3(1.03,.712,.055),hue);
    }
    if(mat==1||mat==3)c*=vec3(1.218,.79,.605);
 }
 if(mat==3){light=.38+.35*abs(nd);ambient=.66;}
 if(mat==4){
   light=.31+.39*abs(nd);ambient=.761+.097*n.y;
   float vein=abs(fract((uv.y-abs(uv.x)*.132)*6.)-.5);
   c+=vec3(.078,.066,.022)*(1.-smoothstep(.0,.086,vein));
   c+=vec3(.16,.12,.07)*smoothstep(.78,1.,abs(uv.x));
   c*=1.03-.104*abs(uv.x);
   c+=vec3(.116,.087,.024)*(1.-smoothstep(.0,.046,abs(uv.x)));
   c+=vec3(.08,.06,.008)*sh*max(0.,-nd);
 }
 if(mat==6||mat==7){
   vec2 st=mat==6?uv*vec2(11.,4.25):uv.yx*vec2(122.,3.5);
   st.x+=2.6*noise(st*.149)+.6*sin(st.y*4.);
   float grain=noise(st)+.5*noise(st*3.1);
   c*= .756+grain*.33;
   if(mat==6&&refined>.5){
     // Broken, offset layers following the cambium instead of parallel stripes.
     vec2 b=uv*vec2(5.4,3.5);
     b.x+=.67*noise(b*1.28)+.16*sin(uv.y*23.+2.*uv.x);
     float plate=noise(b*vec2(3.1,1.8));
     float groove=noise(b*vec2(8.2,2.3)+plate*1.5);
     float crack=(1.-smoothstep(.02,.21,abs(groove-.425)))*smoothstep(.18,.74,plate);
     float glint=(1.-smoothstep(.0,.16,abs(groove-.64)))*plate;
     float lichen=noise(P.xy*vec2(14.,17.)+P.z*6.)*.6+noise(P.yz*61.)*.4;
     c=mix(c,c*vec3(1.17,1.24,1.28)*(.77+.49*plate-.38*crack+.32*glint),smoothstep(.035,.16,weight));
     c=mix(c,vec3(.47,.48,.25),.49*smoothstep(.56,.78,lichen)*(1.-smoothstep(.23,1.93,P.y)));
   }else if(mat==6){
     float ridge=noise(st*vec2(1.8,.57)+noise(st*.73)*1.72);
     float furrow=1.-smoothstep(.04,.35,ridge);
     c*=.88+.26*noise(st*.32)-.34*furrow+.154*(noise(st*4.)-.42);
     c+=.09*noise(st*6.);
   }
 }
 if(mat==8)c*=1.025;
 if(mat==8&&uv.x>.19&&uv.x<.85&&uv.y>.19&&uv.y<.81&&fract(uv.y*18.)<.18)c*=.76;
 if(mat==9||mat==5){ambient=.87;light=.5;}
 float ao=mix(mat==4?.72:.49,1.08,openness);
 vec3 result=c*(ao*ambient*vec3(1.,.99,.986)+vec3(.68,.60,.413)*light*sh);
 result+=.056*sh*light*vec3(1.,.87,.47);
 if(mat==4&&refined>.5){
   float rim=1.-abs(dot(n,eyeZ));
   float back=max(-nd,0.);
   float scatter=sh*(.29+.58*back+.35*rim*rim);
   result*=vec3(.91,.983,.967);
   result+=vec3(.19,.14,.059)*scatter+vec3(.045,.042,.017)*openness;
   result+=vec3(.095,.078,.045)*smoothstep(.75,.99,abs(uv.x))*sh;
   result-=max(result-.83,vec3(0.))*.48;
 }else if(mat==4)result+=vec3(.124,.083,.042)*(.33+.72*sh+.24*openness);
 if(mat==6||mat==7)result+=vec3(.18,.137,.084)*sh*pow(1.-abs(dot(n,eyeZ)),2.);
 if(season==3){
   float snow=0.;
   if(mat==1||mat==18)snow=1.;
   if(mat==2||mat==6||mat==7||mat==19)snow=smoothstep(.13,.72,n.y+.36*(noise(P.xy*21.)-.46));
   if(mat==3)snow=.8;
   result=mix(result,vec3(.79,.869,.96)*(.81+.24*openness+.22*light*sh),snow);
   if(mat==6)result+=vec3(.034,.038,.057);
 }
 if(mat==1||mat==2||mat==3){
    float contact=length((xz-vec2(-1.18,.14))*vec2(.7,1.27));
    result*=.73+.27*smoothstep(.2,1.1,contact);
    if(island>.8 && P.y<.06){frag=vec4(illuminate(result,P),smoothstep(-.082,.067,P.y+.048*(noise(xz*49.)-.5)));return;}
 }
 if(mat==4)result=mix(result,vec3(1.,.947,.76),.035+.08*smoothstep(2.,4.55,P.y));
 if(mat==6)result*=1.105;
 if(refined>.5&&(mat==1||mat==2||mat==3||mat==7||mat==8)){
   result*=mix(vec3(.84,.875,.91),vec3(1.028,1.004,.958),sh);
   if(mat==7)result+=vec3(.065,.051,.036)*openness;
 }
 frag=vec4(illuminate(result,P),1);
}`;
function shader(type,src){
 let sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
 if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))fail(gl.getShaderInfoLog(sh));return sh
}
const vert=shader(gl.VERTEX_SHADER,vs);
function program(f){
 let p=gl.createProgram();gl.attachShader(p,vert);gl.attachShader(p,shader(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))fail(gl.getProgramInfoLog(p));
 let loc={};for(let name of ['season','period','clock','wind','pass','refined','center','eyeX','eyeY','eyeZ','sunX','sunY','sunZ','shadowTex','mirrorTex','ripples[0]'])loc[name]=gl.getUniformLocation(p,name);
 return {p,loc}
}
const scene=program(fs),depth=program('#version 300 es\nprecision highp float; void main(){}');
function target(size,isDepth){
 let t=gl.createTexture(),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);
 const T=gl.TEXTURE_2D;gl.bindTexture(T,t);
 gl.texStorage2D(T,1,isDepth?gl.DEPTH_COMPONENT24:gl.RGBA8,size,size);
 for(let p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(T,p,gl.CLAMP_TO_EDGE);
 for(let p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(T,p,gl.LINEAR);
 if(isDepth){
  gl.texParameteri(T,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,T,t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)
 }else{
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,T,t,0);
  let r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,size,size);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,r)
 }
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)fail('Framebuffer unavailable');
 gl.bindTexture(T,null);return {t,f,size}
}
const mobile=matchMedia('(max-width: 760px)').matches;
const shadow=target(mobile?1024:2048,true),mirror=target(mobile?512:1024,false);
function sunlight(refined){
 const sunZ=norm(period===0?[-.78,1.1,-.45]:period===2?[1.34,.91,-.56]:period===3?[-.56,1.05,-.5]:refined?[.53,1.08,-.36]:[.80,1.03,-.64]),sunX=norm(cross(Y,sunZ)),sunY=cross(sunZ,sunX);
 return {sunX,sunY,sunZ}
}
gl.enable(gl.DEPTH_TEST);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
