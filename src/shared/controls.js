const modes=['three','plan','photoView'];
let mode='three',width=innerWidth,height=innerHeight,ratio=width/height;
const slope=2*Math.tan(camera.fov*rad/2);
const preset=i=>{const [x,z,h,a,e,d]=scenes[i][2]();return{x,z,h,a:a*rad,e:e*rad,d}};
const orthoFit=()=>({x:W/2,z:H/2,a:0,h:0,e:PI/2,d:Math.max(W/ratio,H)*1.013/slope});
let s=preset(0),goal={...s},persp={...s},mapV=orthoFit(),chosen=0,trackInitial=true,trackMap=true;
let raf=0,prev=0,slow=false;
const is3=()=>mode==='three';
function limit(){
 
 goal.d=clamp(goal.d,177,is3()?Math.max(2450,overview()*1.31):orthoFit().d*1.2);
 goal.e=clamp(goal.e,Math.max(12*rad,Math.asin((isTown?112:77)/goal.d)),89.85*rad);
 goal.x=clamp(goal.x,0,W);goal.z=clamp(goal.z,0,H);
 if(!is3()){goal.e=PI/2;goal.a=0}
}
function draw(){
 const {x,z,h,a,e,d}=s;
 const vh=slope*d,vw=vh*ratio;
 if(is3()){
   camera.position.set(x+d*cos(e)*sin(a),h+d*sin(e),z+d*cos(e)*cos(a));
   camera.lookAt(x,h,z);
   scene.fog.near=d+(isTown?Math.min(550,d*.17):225);scene.fog.far=d+(isTown?Math.max(1730,d*.68):1710);
   renderer.render(scene,camera)
 } else {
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
 limit();slow=smooth;if(!raf){prev=performance.now();raf=requestAnimationFrame(update)}
}
function manual(){if(is3())trackInitial=false;else trackMap=false}
function resize(){
 width=innerWidth;height=innerHeight;ratio=width/height;
 camera.aspect=ratio;camera.updateProjectionMatrix();
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2,Math.sqrt(4900000/(width*height))));
 renderer.setSize(width,height,false);
 if(trackInitial)persp=preset(chosen);
 if(trackMap)mapV=orthoFit();
 if(is3()&&trackInitial||!is3()&&trackMap){
  goal={...(is3()?persp:mapV)};s={...goal}
 }
 limit();draw()
}
function setMode(m){
 closeSpots();if(m===mode)return;
 if(is3())persp={...goal};else mapV={...goal};
 mode=m;
 if(m==='photoView'&&!Q('source').getAttribute('src'))Q('source').src=Q('source').dataset.src;
 goal={...(is3()?persp:mapV)};s={...goal};
 for(let name of modes)Q(name).setAttribute('aria-pressed',String(mode===name));
 Q('source').hidden=mode!=='photoView';Q('bounds').hidden=mode!=='plan';
 Q('hint').textContent=is3()?'左键旋转':'拖动平移';
 Q('panHint').hidden=!is3();Q('panHint').nextElementSibling.hidden=!is3();
 Q('touchHint').textContent=is3()?'单指旋转 · 双指平移缩放':'单指平移 · 双指缩放';
 Q('place').textContent=is3()?scenes[chosen][0]:mode==='plan'?'模型俯视':'卫星原图';
 draw()
}
function selectScene(i){
 closeSpots();setMode('three');chosen=i;
 Q('place').textContent=scenes[i][0];trackInitial=true;
 Array.from(Q('spots').children).forEach((b,j)=>b.setAttribute('aria-current',String(i===j)));
 goal=preset(i);s.a=goal.a+Math.atan2(sin(s.a-goal.a),cos(s.a-goal.a));
 request(true)
}
function closeSpots(){Q('spots').hidden=true;Q('choose').setAttribute('aria-expanded','false')}
scenes.forEach(([name,icon],i)=>{
 let b=document.createElement('button');
 b.innerHTML='<svg><use href="#'+icon+'"/></svg>'+name+'<svg class="tick"><use href="#tick"/></svg>';
 b.setAttribute('aria-current',String(!i));b.onclick=()=>selectScene(i);Q('spots').append(b)
});
Q('choose').onclick=()=>{const e=Q('spots').hidden;Q('spots').hidden=!e;Q('choose').setAttribute('aria-expanded',String(e))};
document.addEventListener('pointerdown',e=>{if(!Q('scenes').contains(e.target))closeSpots()});
document.addEventListener('focusin',e=>{if(!Q('scenes').contains(e.target))closeSpots()});
modes.forEach(m=>Q(m).onclick=()=>setMode(m));
function reset(){if(is3())selectScene(0);else{goal=orthoFit();trackMap=true;request(true)}}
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
 if(ptr.size>=2)return;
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
    move(dx/2,dy/2)
 }else if(dragPan||!is3()||e.shiftKey){move(dx,dy)}
 else{
   goal.a-=dx*3.25/Math.max(470,Math.min(width,height*1.66));
   goal.e+=dy*2.14/Math.max(440,height);manual();request()
 }
};
function release(e){ptr.delete(e.pointerId);if(!ptr.size)canvas.classList.remove('drag')}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=release;
canvas.addEventListener('wheel',e=>{
 e.preventDefault();
 let delta=e.deltaY*(e.deltaMode===1?17:e.deltaMode===2?280:1);
 zoom(Math.exp(clamp(delta*(e.ctrlKey?.007:.00155),-.35,.35)),e.clientX,e.clientY)
},{passive:false});
canvas.ondblclick=e=>{
 let [x,z]=point(e.clientX,e.clientY);goal.x=x;goal.z=z;goal.d*=.57;manual();request(true)
};
addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 const key=e.key.toLowerCase();
 const action={arrowup:()=>move(0,46),arrowdown:()=>move(0,-46),arrowleft:()=>move(46,0),arrowright:()=>move(-46,0),'+':()=>zoom(.8),'=':()=>zoom(.8),'-':()=>zoom(1.25),'r':reset,'escape':closeSpots}[key];
 if(action){e.preventDefault();action()}
});
addEventListener('resize',resize);
canvas.addEventListener('webglcontextrestored',()=>{renderer.shadowMap.needsUpdate=true;resize()});
populate();resize();
Q('splash').hidden=true;
