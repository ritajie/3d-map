const modes=['three','plan','photoView'];
let mode='three',width=innerWidth,height=innerHeight,ratio=width/height;
const slope=2*Math.tan(camera.fov*rad/2);
const explorer=createExplorer();
const orthoFit=()=>({x:W/2,z:H/2,a:0,h:0,e:PI/2,d:Math.max(W/ratio,H)*1.013/slope});
let s=panorama(),goal={...s},persp={...s},mapV=orthoFit(),trackInitial=true,trackMap=true;
let raf=0,prev=0,slow=false;
const is3=()=>mode==='three';
function limit(){
 
 goal.d=clamp(goal.d,177,is3()?Math.max(2450,overview()*1.31):orthoFit().d*1.2);
 goal.e=clamp(goal.e,Math.max(12*rad,Math.asin((isTown?112:77)/goal.d)),89.85*rad);
 goal.x=clamp(goal.x,0,W);goal.z=clamp(goal.z,0,H);
 if(!is3()){goal.e=PI/2;goal.a=0}
}
function draw(){
 if(explorer.playing){explorer.draw();return}
 const {x,z,h,a,e,d}=s;
 const vh=slope*d,vw=vh*ratio;
 if(is3()){
   camera.position.set(x+d*cos(e)*sin(a),h+d*sin(e),z+d*cos(e)*cos(a));
   camera.lookAt(x,h,z);
   scene.fog.near=d+(isTown?Math.min(550,d*.17):225);scene.fog.far=d+(isTown?Math.max(1730,d*.68):1710);
   renderer.render(scene,camera)
 } else {
   explorer.locate(width/2-x*height/vh,height/2-z*height/vh,height/vh);
   const plane=mode==='plan'?Q('bounds'):Q('source');
   Object.assign(plane.style,{width:W*height/vh+'px',height:H*height/vh+'px',left:width/2-x*height/vh+'px',top:height/2-z*height/vh+'px'});
   if(mode==='plan'){
    Object.assign(topCam,{left:-vw/2,right:vw/2,top:vh/2,bottom:-vh/2});
    topCam.position.set(x,3900,z);topCam.lookAt(x,0,z);topCam.updateProjectionMatrix();
    scene.fog.near=6400;scene.fog.far=8000;
    renderer.render(scene,topCam)
   }
 }
 Q('plus').disabled=goal.d<=177.1;
 Q('minus').disabled=goal.d>=(is3()?Math.max(2450,overview()*1.31):orthoFit().d*1.2)-.1
}
function update(now){
 raf=0;
 const dt=clamp((now-prev)||16,7,60);prev=now;
 let k=1-Math.exp(-dt/(slow?162:53)),keep=false;
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)k=1;
 for(let key in goal){
  const delta=goal[key]-s[key];
  if(Math.abs(delta)>((key==='a'||key==='e') ? .00008 : .032)){s[key]+=delta*k;keep=true}
  else s[key]=goal[key]
 }
 draw();
 if(keep)raf=requestAnimationFrame(update);else slow=false
}
function request(smooth=false){
 if(explorer.playing)return;
 limit();slow=smooth;if(!raf){prev=performance.now();raf=requestAnimationFrame(update)}
}
function manual(){if(is3())trackInitial=false;else trackMap=false}
function resize(){
 cancelPlacement();
 width=innerWidth;height=innerHeight;ratio=width/height;
 camera.aspect=ratio;camera.updateProjectionMatrix();
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2,Math.sqrt((explorer.playing?2300000:4900000)/(width*height))));
 renderer.setSize(width,height,false);
 if(trackInitial)persp=panorama();
 if(trackMap)mapV=orthoFit();
 if(is3()&&trackInitial||!is3()&&trackMap){
  goal={...(is3()?persp:mapV)};s={...goal}
 }
 limit();draw()
}
function setMode(m){
 cancelPlacement();
 if(is3())persp={...goal};else mapV={...goal};
 cancelAnimationFrame(raf);raf=0;slow=false;ptr.clear();canvas.classList.remove('drag');
 mode=m;
 if(m==='photoView'&&!Q('source').getAttribute('src'))Q('source').src=Q('source').dataset.src;
 goal={...(is3()?persp:mapV)};s={...goal};
 for(let name of modes)Q(name).setAttribute('aria-pressed',String(mode===name));
 Q('source').hidden=mode!=='photoView';Q('bounds').hidden=mode!=='plan';
 Q('hint').textContent=is3()?'左键旋转':'拖动平移';
 Q('panHint').hidden=!is3();Q('panHint').nextElementSibling.hidden=!is3();
 Q('touchHint').textContent=is3()?'单指旋转 · 双指平移缩放':'单指平移 · 双指缩放';
 explorer.show(explorer.active&&is3());
 if(explorer.playing)explorer.distance(1);
 resize();
}
function toggleExplore(){
 if(explorer.active)explorer.end();else explorer.start();
 setMode('three');
}
// Use the *rendered* camera, even halfway through a pan or zoom. In a tilted
// view, the ground directly under a roof is closer than the far side of it.
const picker=new T.Raycaster(),groundPlane=new T.Plane(new T.Vector3(0,1,0),0);
function pickStart(px,py){
 const scale=slope*s.d/height;
 let x,z;
 if(is3()){
   camera.updateMatrixWorld();
   picker.setFromCamera(new T.Vector2(px*2/width-1,1-py*2/height),camera);
   const ray=picker.ray,hit=ray.intersectPlane(groundPlane,new T.Vector3());
   if(!hit||hit.x<0||hit.x>W||hit.z<0||hit.z>H)return null;
   const high=ray.at(Math.max(0,(160-camera.position.y)/ray.direction.y),new T.Vector3());
   const t=obstacles.ray([high.x,high.z,high.y],[hit.x,hit.z,0]);
   high.lerp(hit,t);x=high.x;z=high.z;
 }else{
   x=s.x+(px-width/2)*scale;z=s.z+(py-height/2)*scale;
 }
 const spot=findStart(x,z,s.a);
 if(!spot)return null;
 let left,top;
 if(is3()){
   const v=new T.Vector3(spot.x,0,spot.z).project(camera);
   left=(1+v.x)*width/2;top=(1-v.y)*height/2;
 }else{
   left=width/2+(spot.x-s.x)/scale;top=height/2+(spot.z-s.z)/scale;
 }
 if(left<0||left>width||top<0||top>height)return null;
 return {...spot,left,top,adjusted:Math.hypot(left-px,top-py)>3};
}
const exploreButton=Q('explore'),pin=Q('dropPin'),hint=Q('dropHint');
let placement=null,skipClick=false;
function previewPlacement(e){
 const x=e.clientX,y=e.clientY;
 const target=document.elementFromPoint(x,y);
 const spot=target===canvas?pickStart(x,y):null;
 const left=spot?.left??x,top=spot?.top??y;
 pin.hidden=hint.hidden=target!==canvas;
 pin.classList.toggle('invalid',!spot);
 pin.style.left=left+'px';pin.style.top=top+'px';
 hint.style.left=clamp(left,86,width-86)+'px';
 hint.style.top=(top<95?top+31:top-66)+'px';
 hint.textContent=!spot?'这里无法落脚':spot.adjusted?'松开从附近空地出发':'松开从这里出发';
 return spot;
}
function cancelPlacement(){
 if(!placement)return;
 const {id}=placement;
 placement=null;
 document.body.classList.remove('placing');
 pin.hidden=hint.hidden=true;
 if(exploreButton.hasPointerCapture(id))exploreButton.releasePointerCapture(id);
}
exploreButton.onpointerdown=e=>{
 if(e.button!==0||e.isPrimary===false||placement)return;
 skipClick=false;
 if(explorer.active||ptr.size)return;
 placement={id:e.pointerId,x:e.clientX,y:e.clientY,drag:false};
 exploreButton.setPointerCapture(e.pointerId);
};
exploreButton.onpointermove=e=>{
 if(!placement||placement.id!==e.pointerId)return;
 if(!placement.drag){
   if(Math.hypot(e.clientX-placement.x,e.clientY-placement.y)<6)return;
   placement.drag=skipClick=true;
   document.body.classList.add('placing');
   if(raf){cancelAnimationFrame(raf);raf=0;goal={...s};slow=false}
 }
 previewPlacement(e);
};
exploreButton.onpointerup=e=>{
 if(!placement||placement.id!==e.pointerId)return;
 const spot=placement.drag?previewPlacement(e):null;
 cancelPlacement();
 if(spot){
   explorer.start({x:spot.x,z:spot.z,yaw:startHeading(spot,s.a)});
   setMode('three');
 }
};
exploreButton.onpointercancel=exploreButton.onlostpointercapture=e=>{
 if(placement?.id===e.pointerId)cancelPlacement();
};
addEventListener('blur',cancelPlacement);
exploreButton.onclick=e=>{
 // A captured pointer can still synthesize a click after a drop.
 if(skipClick&&e.detail){skipClick=false;return}
 toggleExplore();
};
modes.forEach(m=>Q(m).onclick=()=>{if(mode!==m)setMode(m)});
function reset(){
 if(explorer.playing){explorer.reset();explorer.distance(1);return}
 if(is3()){
   trackInitial=true;goal=panorama();s.a=goal.a+Math.atan2(sin(s.a-goal.a),cos(s.a-goal.a));
 }else{goal=orthoFit();trackMap=true}
 request(true)
}
function point(x,y){
 let {x:cx,z:cz,a,e,d}=goal,dx=(x-width/2)/height*slope,dy=(y-height/2)/height*slope;
 const f=is3()?d/Math.max(.21,sin(e)+dy*cos(e)):d;
 const right=dx*f*(is3()?sin(e):1),forward=dy*f;
 return [cx+right*cos(a)+forward*sin(a),cz-right*sin(a)+forward*cos(a)]
}
function move(dx,dy){
 const {a,e,d}=goal,k=slope*d/height;
 goal.x-=k*(cos(a)*dx+sin(a)*dy/sin(e));
 goal.z-=k*(-sin(a)*dx+cos(a)*dy/sin(e));manual();request()
}
function zoom(factor,x=width/2,y=height/2){
 if(explorer.playing){explorer.distance(factor);return}
 let p=point(x,y);
 goal.d*=factor;limit();
 let q=point(x,y);
 goal.x+=p[0]-q[0];goal.z+=p[1]-q[1];manual();request()
}
Q('plus').onclick=()=>zoom(.74);Q('minus').onclick=()=>zoom(1/.74);Q('reset').onclick=reset;
const full=Q('full'),root=document.documentElement;
if(!root.requestFullscreen&&!root.webkitRequestFullscreen){full.hidden=true;full.previousElementSibling.hidden=true}
full.onclick=async()=>{
 try{
 if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
 else await (root.requestFullscreen||root.webkitRequestFullscreen).call(root);
 }catch{full.hidden=true;full.previousElementSibling.hidden=true}
};
function fullscreenChanged(){
 const expanded=document.fullscreenElement||document.webkitFullscreenElement;
 Q('expand').setAttribute('d',expanded?'M4 9h5V4m6 0v5h5M9 20v-5H4m11 5v-5h5':'M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5');
 full.title=expanded?'退出全屏':'全屏';full.setAttribute('aria-label',full.title)
}
for(let e of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(e,fullscreenChanged);
const ptr=new Map();let dragPan=false;
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onpointerdown=e=>{
 if(placement||ptr.size>=2||document.pointerLockElement===canvas)return;
 canvas.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);
 dragPan=e.button!==0||e.shiftKey||e.ctrlKey||e.metaKey;
 canvas.classList.add('drag');
 if(slow){goal={...s};slow=false}
};
canvas.onpointermove=e=>{
 const old=ptr.get(e.pointerId);if(!old)return;
 const x=e.clientX,y=e.clientY,dx=x-old[0],dy=y-old[1];
 ptr.set(e.pointerId,[x,y]);
 if(ptr.size===2){
    const [x2,y2]=[...ptr.entries()].find(([id])=>id!==e.pointerId)[1];
    const d0=Math.hypot(old[0]-x2,old[1]-y2),d1=Math.hypot(x-x2,y-y2);
    if(d0>4&&d1>4)zoom(d0/d1,(x+x2)/2,(y+y2)/2);
    if(!explorer.playing)move(dx/2,dy/2)
 }else if(explorer.playing){explorer.look(dx,dy,e.pointerType==='touch')}
 else if(dragPan||!is3()||e.shiftKey){move(dx,dy)}
 else{
   goal.a-=dx*3.25/Math.max(470,Math.min(width,height*1.66));
   goal.e+=dy*2.14/Math.max(440,height);manual();request()
 }
};
function release(e){ptr.delete(e.pointerId);if(!ptr.size)canvas.classList.remove('drag')}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=release;
canvas.addEventListener('wheel',e=>{
 e.preventDefault();
 if(placement)return;
 let delta=e.deltaY*(e.deltaMode===1?17:e.deltaMode===2?280:1);
 zoom(Math.exp(clamp(delta*(e.ctrlKey?.007:.00155),-.35,.35)),e.clientX,e.clientY)
},{passive:false});
canvas.ondblclick=e=>{
 if(explorer.playing)return;
 let [x,z]=point(e.clientX,e.clientY);goal.x=x;goal.z=z;goal.d*=.57;manual();request(true)
};
addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 if(placement){
   if(e.key==='Escape'){skipClick=true;cancelPlacement();e.preventDefault()}
   return;
 }
 if(e.code==='KeyE'||(e.key==='Escape'&&explorer.active&&!document.pointerLockElement)){
   e.preventDefault();if(!e.repeat)toggleExplore();return;
 }
 if(explorer.playing&&explorer.key(e)){e.preventDefault();return}
 const key=e.key.toLowerCase();
 const action={arrowup:()=>move(0,46),arrowdown:()=>move(0,-46),arrowleft:()=>move(46,0),arrowright:()=>move(-46,0),'+':()=>zoom(.8),'=':()=>zoom(.8),'-':()=>zoom(1.25),'r':reset}[key];
 if(action){e.preventDefault();action()}
});
addEventListener('resize',resize);
canvas.addEventListener('webglcontextrestored',()=>{renderer.shadowMap.needsUpdate=true;resize()});
populate();resize();
Q('splash').hidden=true;
