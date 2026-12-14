function framing(scene,camera,w,h){
 const {yaw,pitch,zoom}=camera;
 const view=axes([sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)]);
 let ax=Infinity,bx=-Infinity,ay=Infinity,by=-Infinity;
 for(const f of scene.faces)for(const p of f.p){
  let x=dot(p,view.x),y=dot(p,view.y);
  ax=min(ax,x);bx=max(bx,x);ay=min(ay,y);by=max(by,y)
 }
 const size=min(w/(bx-ax),h/(by-ay))*.934*zoom;
 const sx=2*size/w,sy=2*size/h;
 const offset=min(.68,max(0,zoom-1)*.62);
 const fit=[sx,sy,-(ax+bx)*sx*.5,(-(by+ay)*.5+offset)*sy+.02];
 return {view,fit}
}
// Solve the pointer's orthographic ray against convex faces. No GPU readbacks.
function hit(frame,scene,u,v){
 const {view:{x,y,z},fit}=frame;
 const origin=add(mul(x,(u*2-1-fit[2])/fit[0]),mul(y,(1-v*2-fit[3])/fit[1]));
 let closest=-Infinity,link=0;
 for(const f of scene.faces){
  const denom=dot(f.n,z);
  if(abs(denom)<.00001)continue;
  const t=dot(f.n,sub(f.p[0],origin))/denom;
  if(t<=closest)continue;
  const p=add(origin,mul(z,t));
  if(f.p.every((a,i)=>dot(cross(sub(f.p[(i+1)%f.p.length],a),sub(p,a)),f.n)>=-.000001)){
   closest=t;link=f.link
  }
 }
 return [null,'projects','memory','keys','signal'][link]
}
window.makeWorkshop=function(canvas,options={}){
 const renderer=gpu(canvas);
 let {theme='geeker',time='day',playing=true,onLink}=options;
 const defaults={yaw:.235,pitch:.482,zoom:1};
 let camera={...defaults},scene,track,frame=null,raf=0,prior=0,scale=1;
 let hoverAt=0,drag=null,dirty=true,visible=true,dead=false,slow=0;
 const previousCursor=canvas.style.cursor;
 function configure(){
  const dark=theme==='hacker';
  scene=build(dark);renderer.setModel(scene,dark);
  track=performanceTrack(scene.keys,dark,(key,pan)=>options.stroke?.(key,pan));
  frame=null;dirty=true;prior=0
 }
 configure();
 function invalidate(){
  if(!dead&&visible&&!raf&&!document.hidden)raf=requestAnimationFrame(paint)
 }
 function paint(now){
  raf=0;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  const dt=prior?(now-prior)*.001:0;
  if(playing&&!dirty&&dt>0&&dt<.015){invalidate();return}
  if(!dirty&&playing&&dt>0){
    slow=max(0,slow+(dt>.047?1:-1));
    if(slow>=12&&scale>.61){scale*=.82;slow=0;dirty=true}
  }
  if(dirty){
   const ratio=min(max(1.5,devicePixelRatio),3,3400/w,2450/h,sqrt(5800000/(w*h)))*scale;
   if(canvas.width!==round(w*ratio))canvas.width=round(w*ratio);
   if(canvas.height!==round(h*ratio))canvas.height=round(h*ratio);
   frame=framing(scene,camera,w,h);dirty=false
  }
  if(playing)track.advance(dt);
  prior=now;
  renderer.draw(frame.view,frame.fit,time,theme==='hacker',track);
  if(playing)invalidate()
 }
 function target(e){
  if(!frame)return;
  const b=canvas.getBoundingClientRect();
  return hit(frame,scene,(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height)
 }
 function activate(action){
  if(action==='signal'||action==='keys'){
   if(!playing){options.paused?.();return}
   track.start(action);invalidate()
  }else if(action)onLink?.(action)
 }
 function redraw(){dirty=true;invalidate()}
 const events=new AbortController();
 const listen=(el,name,fn)=>el.addEventListener(name,fn,{signal:events.signal});
 listen(canvas,'keydown',e=>{
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.key==='Enter'||e.key===' '){e.preventDefault();activate(e.key===' '?'keys':'signal')}
  if(e.key.startsWith('Arrow')){
   e.preventDefault();camera.yaw=clamp(camera.yaw+(e.key==='ArrowLeft'?.1:e.key==='ArrowRight'?-.1:0),-1.32,1.32);
   camera.pitch=clamp(camera.pitch+(e.key==='ArrowUp'?.075:e.key==='ArrowDown'?-.075:0),.18,1.14);redraw()
  }
 });
 listen(canvas,'pointerdown',e=>{
  if(e.button!==0||drag)return;
  canvas.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,...camera}
 });
 listen(canvas,'pointermove',e=>{
  if(!drag){
   if(e.timeStamp-hoverAt>80){hoverAt=e.timeStamp;canvas.style.cursor=target(e)?'pointer':'grab'}
   return
  }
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
  else if(e.type==='pointerup')activate(target(e))
 }
 for(const name of ['pointerup','pointercancel','lostpointercapture'])listen(canvas,name,release);
 listen(document,'visibilitychange',()=>{prior=0;invalidate()});
 const resize=new ResizeObserver(redraw),observer=new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;prior=0;if(visible)invalidate();
 });
 canvas.style.cursor='grab';resize.observe(canvas);observer.observe(canvas);invalidate();
 return {
  update(next={}){
   if(next.theme&&next.theme!==theme){theme=next.theme;configure()}
   if(next.time&&time!==next.time){time=next.time;dirty=true}
   if(next.playing!=null&&next.playing!==playing){playing=next.playing;prior=0}
   invalidate()
  },
  reset(){camera={...defaults};redraw()},
  zoom(factor){camera.zoom=clamp(camera.zoom*factor,.77,2.25);redraw()},
  destroy(){dead=true;events.abort();resize.disconnect();observer.disconnect();cancelAnimationFrame(raf);canvas.style.cursor=previousCursor;renderer.destroy();frame=null;scene=null}
 }
};
