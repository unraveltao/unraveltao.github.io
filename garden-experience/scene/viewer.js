
let yaw=.025,pitch=.355,zoom=1,dirX,dirY,eyeZ,hw,hh,center;
let t=0,rate=1,drag=null,rippleIndex=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;
let ripples=new Float32Array(20).fill(-90);
let season=0,period=1,refined=true;
function render(){
 const {sunX,sunY,sunZ}=sunlight(refined);
 const tilt=max(0,pitch-.355),diagonal=abs(yaw)*tilt;
 hw=max(5.41,(3.12+diagonal*3.4+tilt*.51)*canvas.width/canvas.height)/zoom;hh=hw*canvas.height/canvas.width;
 dirX=[cos(yaw),0,-sin(yaw)];eyeZ=[sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)];dirY=cross(eyeZ,dirX);center=[-.09,1.96-.72*(zoom-1)-tilt*.94,0];
 function draw(mode,fb){
  let {p,loc:u}=mode===0?depth:scene;gl.useProgram(p);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb?fb.f:null);
  gl.viewport(0,0,fb?fb.size:canvas.width,fb?fb.size:canvas.height);
  if(mode===1)gl.clearColor(.94,.953,.92,1);else gl.clearColor(0,0,0,0);
  gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
  gl.uniform1i(u.season,season);gl.uniform1i(u.period,period);gl.uniform1f(u.refined,refined?1:0);gl.uniform1f(u.pass,mode);gl.uniform1f(u.clock,t);gl.uniform1f(u.wind,rate);
  gl.uniform3fv(u.sunX,sunX);gl.uniform3fv(u.sunY,sunY);gl.uniform3fv(u.sunZ,sunZ);
  if(mode){
   gl.uniform3fv(u.center,center);gl.uniform3fv(u.eyeX,mul(dirX,1/hw));gl.uniform3fv(u.eyeY,mul(dirY,1/hh));gl.uniform3fv(u.eyeZ,eyeZ);
   gl.uniform4fv(u['ripples[0]'],ripples);
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,shadow.t);gl.uniform1i(u.shadowTex,0);
   gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,mode===2?mirror.t:null);gl.uniform1i(u.mirrorTex,1);
  }
  if(mode===2)gl.enable(gl.BLEND);else gl.disable(gl.BLEND);
  if(mode===2){
   gl.drawElements(gl.TRIANGLES,6,gl.UNSIGNED_INT,4*floorIndex);
   gl.drawElements(gl.TRIANGLES,floorIndex,gl.UNSIGNED_INT,0);
   gl.drawElements(gl.TRIANGLES,ic-floorIndex-6,gl.UNSIGNED_INT,4*(floorIndex+6));
  }else gl.drawElements(gl.TRIANGLES,solidEnd,gl.UNSIGNED_INT,0);
 }
 draw(0,shadow);draw(1,mirror);draw(2,null)
}
let visible=true;
let raf=0,prior=0;
function request(){if(visible&&!raf&&!document.hidden)raf=requestAnimationFrame(frame)}
function frame(now){
 raf=0;if(playing&&prior)t+=min(.1,(now-prior)*.001);prior=now;render();if(playing)request()
}
function resize(){
 let ratio=min(max(devicePixelRatio,1.35),2,2100/canvas.clientWidth);
 canvas.width=Math.round(canvas.clientWidth*ratio);canvas.height=Math.round(canvas.clientHeight*ratio);request()
}
const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(canvas);
function orbit(a,b){let free=el("stage").classList.contains("focus"),off=free?.48:.24;yaw=clamp(a,-off,off);pitch=clamp(b,free?.15:.26,free?.59:.45);request()}
function magnify(factor){zoom=clamp(zoom*factor,.85,1.65);request()}
function spot(x,y){
 if(!dirX)return;
 let box=canvas.getBoundingClientRect(),keys=[
   ['resume',[-.91,.72,.55],.135,.168],
   ['writing',[-1.16,.85,.19],.52,.134],
   ['personal-os',[-2.82,1.08,-.32],.323,.698],
   ['personal-os',[-1.58,3.28,0],1.75,.8],
   ['personal-os',[.87,2.98,0],1.33,.61]
 ];
 let X=((x-box.left)/box.width*2-1)*hw,V=(1-(y-box.top)/box.height*2)*hh;
 function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]}
 for(let [name,p,w,h] of keys){
   let v=sub(p,center);
   if(abs(dot(v,dirX)-X)<w&&abs(dot(v,dirY)-V)<h)return name
 }
 let q=add(center,add(mul(dirX,X),mul(dirY,V))),[u,,z]=sub(q,mul(eyeZ,q[1]/eyeZ[1]));
 if(pond(u,z)<.99)return [u,z]
}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,yaw,pitch,id:e.pointerId}};
canvas.onpointermove=e=>{
 if(!drag){
   let k=spot(e.clientX,e.clientY);
   canvas.style.cursor=k?'pointer':'grab';
   canvas.title=k?typeof k==='string'?({writing:'Browse writing',resume:'Continue reading', 'personal-os':'Personal OS'})[k]:'Tap the pond':'Drag to look around';return
 }
 if(drag.id!==e.pointerId)return;
 orbit(drag.yaw-(e.clientX-drag.x)*1.65/canvas.clientWidth,drag.pitch+(e.clientY-drag.y)*.68/canvas.clientHeight)
};
canvas.onpointerup=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 if(hypot(e.clientX-drag.x,e.clientY-drag.y)<6&&dirX){
   let k=spot(e.clientX,e.clientY);
   if(typeof k==='string')options.onLink(k);
   else if(k&&playing){ripples.set([...k,t,0],(rippleIndex++%5)*4);options.ripple()}
 }drag=null
};
canvas.onlostpointercapture=canvas.onpointercancel=()=>drag=null;
canvas.onwheel=e=>{if(e.ctrlKey||!el("stage").classList.contains('focus'))return;e.preventDefault();magnify(exp(-.001*e.deltaY))};
canvas.onkeydown=e=>{
 let a={ArrowLeft:[-.056,0],ArrowRight:[.056,0],ArrowUp:[0,.036],ArrowDown:[0,-.036]}[e.key];
 if(a){e.preventDefault();orbit(yaw+a[0],pitch+a[1])}
 if(e.key===' '){e.preventDefault();options.toggle()}
};

function update(state){
  season=['spring','summer','autumn','winter'].indexOf(state.theme);
  period=['morning','day','sunset','night'].indexOf(state.time);
  playing=state.playing;rate=state.wind;prior=0;request()
}
update(options);resize();
return {update,reset(){zoom=1;orbit(.025,.355)},zoom:magnify,destroy(){
 visible=false;resizeObserver.disconnect();cancelAnimationFrame(raf);
 gl.getExtension('WEBGL_lose_context')?.loseContext()
}}
