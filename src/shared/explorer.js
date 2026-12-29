// Horizontal positions and foot height use the source image's pixel grid.
// The input axes, velocities and gait are independent of map scale.
function createMotion(){
 const U=spawn.unit,r=.305*U,body=1.78*U;
 const p={};
 let queued=0,grace=0;
 function reset(origin=spawn){
   const h=obstacles.floor(origin.x,origin.z,0,r);
   Object.assign(p,{x:origin.x,z:origin.z,h,yaw:origin.yaw*rad,facing:origin.yaw*rad,
     vx:0,vz:0,vy:0,air:false,speed:0,floor:h,edge:0});
   queued=0;grace=.09;
 }
 function jump(){queued=.13}
 function step(dt,forward,right,run){
   const len=Math.max(1,Math.hypot(forward,right)),speed=(run?5.5:2.55)/len;
   const c=cos(p.yaw),s=sin(p.yaw);
   const response=1-Math.exp(-dt*(p.air?6:19));
   p.vx+=((right*c-forward*s)*speed-p.vx)*response;
   p.vz+=((-right*s-forward*c)*speed-p.vz)*response;
   if(Math.abs(p.vx)+Math.abs(p.vz)<.005)p.vx=p.vz=0;
   if(right||forward){
     const d=p.yaw-Math.atan2(right,forward)-p.facing;
     p.facing+=Math.atan2(sin(d),cos(d))*(1-Math.exp(-dt*18));
   }
   if(!p.air)grace=.09;
   if(queued>0&&grace>0){
     p.vy=5.45;p.air=true;queued=grace=0;
   }
   grace-=dt;queued-=dt;
   let [x,z]=obstacles.move(p.x,p.z,p.vx*U*dt,p.vz*U*dt,p.h,r,body);
   // Decorative fields continue past the photo. The character never does.
   p.edge=Math.max(0,p.edge-dt);
   if(x<r||z<r||x>W-r||z>H-r){
     p.edge=.8;
     x=clamp(x,r,W-r);z=clamp(z,r,H-r);
     if(!obstacles.clear(x,z,p.h,r,body)){x=p.x;z=p.z}
   }
   // Stepping up onto a sill must leave enough room underneath the eaves.
   let ground=obstacles.floor(x,z,p.h,r);
   if(ground>p.h&&!obstacles.clear(x,z,ground,r,body)){
     x=p.x;z=p.z;ground=obstacles.floor(x,z,p.h,r);
   }
   p.speed=Math.min(5.5,Math.hypot(x-p.x,z-p.z)/(dt*U));
   p.x=x;p.z=z;
   p.vy-=14*dt;
   let h=p.h+p.vy*U*dt;
   if(p.vy>0){
     const cap=obstacles.ceiling(x,z,p.h+body,r)-body;
     if(h>=cap){h=cap;p.vy=0}
   }
   if(h<=ground){h=ground;p.vy=0}
   p.floor=ground;p.h=h;p.air=h>ground;
 }
 reset();
 return {p,step,reset,jump};
}

// Cache one overhead render. The small compass only copies the nearby crop.
function createRadar(){
 const hud=Q('radar'),ctx=hud.getContext('2d');
 const sheet=document.createElement('canvas'),map=sheet.getContext('2d');
 const margin=spawn.unit*41;
 const w=W+margin*2,d=H+margin*2;
 const cam=new T.OrthographicCamera(-w/2,w/2,d/2,-d/2,1,9000);
 cam.up.set(0,0,-1);cam.position.set(W/2,3900,H/2);cam.lookAt(W/2,0,H/2);
 scene.fog.near=6200;scene.fog.far=8300;
 renderer.render(scene,cam);
 sheet.width=Math.min(2048,w);sheet.height=sheet.width*d/w;
 map.drawImage(canvas,0,0,sheet.width,sheet.height);
 const scale=sheet.width/w;
 map.lineWidth=2;map.strokeStyle='white';
 map.beginPath();map.rect(margin*scale,margin*scale,W*scale,H*scale);
 map.stroke();map.rect(0,0,sheet.width,sheet.height);map.fillStyle='#182e29b0';map.fill('evenodd');
 let prevX,prevZ,prevAngle;
 return p=>{
   if(p.x===prevX&&p.z===prevZ&&p.yaw===prevAngle)return;
   prevX=p.x;prevZ=p.z;prevAngle=p.yaw;
   const r=margin*scale;
   ctx.drawImage(sheet,p.x*scale,p.z*scale,r*2,r*2,0,0,300,300);
   ctx.save();ctx.translate(150,150);ctx.rotate(-p.yaw);
   ctx.fillStyle='#faffef65';ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,104,-2.21,-.93);ctx.fill();
   ctx.beginPath();ctx.moveTo(0,-27);ctx.lineTo(21,21);ctx.lineTo(0,13);ctx.lineTo(-21,21);ctx.closePath();
   ctx.lineJoin='round';ctx.strokeStyle='#ffffff';ctx.lineWidth=6;ctx.stroke();ctx.fillStyle='#136656';ctx.fill();
   ctx.restore();
   ctx.beginPath();ctx.arc(150,25,21,0,TAU);ctx.fillStyle='#19372ecf';ctx.fill();
   ctx.fillStyle='white';ctx.font='bold 25px sans-serif';ctx.textAlign='center';ctx.fillText('N',150,34);
 };
}
function contactShadow(){
 const sheet=document.createElement('canvas');sheet.width=sheet.height=96;
 const ctx=sheet.getContext('2d'),grad=ctx.createRadialGradient(48,48,0,48,48,47);
 grad.addColorStop(0,'#23160af5');grad.addColorStop(.48,'#23170d8f');grad.addColorStop(1,'#23170d00');
 ctx.fillStyle=grad;ctx.fillRect(0,0,96,96);
 const tex=new T.CanvasTexture(sheet);tex.encoding=T.sRGBEncoding;
 const mesh=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));
 mesh.rotation.x=-PI/2;
 return mesh;
}

// Project only the moving character. The terrain's 4096px shadow map stays
// cached. A stencil keeps overlapping limbs from darkening the same pixel.
function createSunShadow(parent,model){
 const paint=new T.MeshBasicMaterial({color:rgb('#312811'),transparent:true,depthWrite:false,
   stencilWrite:true,stencilFunc:T.EqualStencilFunc,stencilRef:0,stencilZPass:T.IncrementStencilOp});
 const parts=[];
 model.traverse(node=>{
   if(!node.isMesh)return;
   const silhouette=new T.Mesh(node.geometry,paint);
   silhouette.matrixAutoUpdate=false;silhouette.frustumCulled=false;
   parts.push([node,silhouette]);parent.add(silhouette);
 });
 const projection=new T.Matrix4(),dir=sun.position.clone().sub(sun.target.position);
 const u=dir.x/dir.y,v=dir.z/dir.y;
 return p=>{
   const h=p.floor+.085;
   projection.set(1,-u,0,h*u, 0,0,0,h, 0,-v,1,h*v, 0,0,0,1);
   const from=[p.x,p.z,p.h+spawn.unit];
   const to=[p.x+dir.x*.1,p.z+dir.z*.1,from[2]+dir.y*.1];
   paint.opacity=obstacles.ray(from,to)<1 ? .08 : .32;
   model.updateMatrixWorld(true);
   for(const [node,mesh] of parts){
     mesh.matrix.multiplyMatrices(projection,node.matrixWorld);
     mesh.matrixWorldNeedsUpdate=true;
   }
 };
}

// Start selection and the running game use the same camera clearance test.
const initialPitch=13*rad,initialZoom=4.15;
function cameraReach(x,z,h,pivot,vx,vz,vy,zoom){
 const U=spawn.unit,d=zoom*U;
 const destination=[x+vx*d,z+vz*d,pivot+vy*d];
 const upper=obstacles.ray([x,z,pivot],destination,U*.14);
 const lower=obstacles.ray([x,z,h+U*.26],destination,U*.08);
 return zoom*Math.min(upper,lower);
}

// Return image coordinates so previews and actual drops use the same location.
function findStart(x,z,preferred=0){
 if(!Number.isFinite(x)||!Number.isFinite(z)||x<0||z<0||x>W||z>H)return null;
 const U=spawn.unit,r=.305*U,body=1.78*U;
 const inBounds=(a,b)=>a>=r&&a<=W-r&&b>=r&&b<=H-r;
 function walkable(a,b){
   if(!inBounds(a,b)||!obstacles.clear(a,b,0,r,body))return false;
   const h=obstacles.floor(a,b,0,r);
   if(h&&!obstacles.clear(a,b,h,r,body))return false;
   // Avoid tiny gaps between a wall, a parked car or a row of trees.
   for(let i=0;i<8;i++){
     const angle=i*TAU/8,dx=U*cos(angle),dz=U*sin(angle);
     if(!inBounds(a+dx,b+dz))continue;
     const [u,v]=obstacles.move(a,b,dx,dz,h,r,body);
     if(inBounds(u,v)&&(u-a)**2+(v-b)**2>=(.8*U)**2){
       return startHeading({x:a,z:b},preferred,true)!==null;
     }
   }
   return false;
 }
 if(walkable(x,z))return {x,z};
 // Deterministic half-metre rings, with roughly equal spacing around each.
 // Refine the first walkable ring inward to avoid snapping by a full step.
 for(let i=1;i<=22;i++){
   let nearest=null,dist=i*.5;
   const count=8*i;
   for(let j=0;j<count;j++){
     const a=j*TAU/count,dx=cos(a)*U,dz=sin(a)*U;
     if(!walkable(x+dx*dist,z+dz*dist))continue;
     for(let step=.25;step>=.03125;step/=2){
       if(dist>=step&&walkable(x+dx*(dist-step),z+dz*(dist-step)))dist-=step;
     }
     nearest={x:x+dx*dist,z:z+dz*dist};
   }
   if(nearest)return nearest;
 }
 return null;
}

// Prefer the viewing direction of the map, but leave room for the chase
// camera behind the walker and a clear path in front when near a wall.
function startHeading({x,z},preferred,checkOnly=false){
 const U=spawn.unit,h=obstacles.floor(x,z,0,.305*U),c=cos(initialPitch);
 let best=-Infinity,yaw=null;
 for(let i=0;i<24;i++){
   const a=preferred+i*TAU/24,dx=sin(a),dz=cos(a);
   const behind=cameraReach(x,z,h,h+1.42*U,dx*c,dz*c,sin(initialPitch),initialZoom);
   if(behind<1.2)continue;
   if(checkOnly)return a/rad;
   const ahead=obstacles.ray([x,z,h+U],[x-dx*5*U,z-dz*5*U,h+U],.3*U);
   const score=behind/initialZoom*2+ahead+.4*cos(a-preferred);
   if(score>best){best=score;yaw=a/rad}
   if(i===0&&behind===initialZoom&&ahead===1)break;
 }
 return yaw;
}

function createExplorer(){
 const U=spawn.unit,sim=createMotion(),p=sim.p,keys=new Set();
 const cam=new T.PerspectiveCamera(55,1,.035*U,12000);
 const group=new T.Group();
 const limitZoom=d=>clamp(d,2.8,6.6);
 let hero,sky,shadow,project,radar,playing=false,active=false,origin=spawn;
 let pitch,zoom,boom,lift,frame=0,previous=0,stickId=null,stickX=0,stickY=0;
 const stick=Q('stick'),jump=Q('jump');
 Q('lockHint').hidden=!canvas.requestPointerLock;
 const down=code=>keys.has(code)?1:0;
 function reset(){
   sim.reset(origin);stopInput();
   pitch=initialPitch;zoom=initialZoom;boom=zoom;lift=p.floor;
 }
 function stopInput(){
   keys.clear();stickId=null;stickX=stickY=0;
   stick.firstElementChild.style.transform='';
   p.vx=p.vz=p.speed=0;
 }
 function initialise(){
   if(hero)return;
   radar=createRadar();
   hero=createWalker(U);sky=createSky();shadow=contactShadow();
   project=createSunShadow(group,hero.root);
   group.add(hero.root,sky,shadow);group.visible=false;scene.add(group);
 }
 function start(location){
   origin=location||spawn;
   initialise();active=true;reset();
 }
 function end(){active=false;origin=spawn}
 function locate(px,py,scale){
   const mark=Q('location');
   mark.hidden=!active||playing;
   if(!mark.hidden){
     mark.style.left=(px+p.x*scale)+'px';mark.style.top=(py+p.z*scale)+'px';
     mark.firstElementChild.style.transform='rotate('+(-p.yaw)+'rad)';
   }
 }
 function show(on){
   playing=on;
   group.visible=on;
   stopInput();
   if(!on&&document.pointerLockElement===canvas)document.exitPointerLock();
   cancelAnimationFrame(frame);frame=0;previous=0;
   document.body.classList.toggle('walking',on);
   for(const id of ['walkHelp','radar','touchPlay'])Q(id).hidden=!on;
   Q('help').hidden=on;
   Q('edgeMessage').hidden=true;Q('location').hidden=true;
   Q('explore').setAttribute('aria-pressed',String(active));
   Q('exploreLabel').textContent=active?'退出探索':'步行探索';
   Q('explore').title=active?'退出探索 (E)':'拖到地图上选择起点，或点击从主路出发 (E)';
   const label=on?'回到步行起点':'恢复初始视角';
   Q('reset').title=label+' (R)';Q('reset').setAttribute('aria-label',label);
   canvas.setAttribute('aria-label',on?'第三人称探索，WASD 移动，Shift 奔跑，空格跳跃，拖动转向，E 退出。':'三维地图，拖动旋转，右键拖动平移，滚轮缩放，双击靠近。方向键可平移。');
   if(on)canvas.focus({preventScroll:true});
 }
 function look(dx,dy,touch=false){
   const k=touch?3.1/Math.min(width,height):.005;
   p.yaw-=dx*k;pitch=clamp(pitch+dy*k*.75,-18*rad,68*rad);
 }
 function distance(factor){
   zoom=limitZoom(zoom*factor);
   Q('plus').disabled=zoom<=2.8;Q('minus').disabled=zoom>=6.6;
 }
 function follow(dt){
   const ax=sin(p.yaw),az=cos(p.yaw);
   // A higher pivot keeps the face clear of the camera in tight alleys.
   lift+=(p.floor+.4*(p.h-p.floor)-lift)*(1-Math.exp(-dt*17));
   const pivot=lift+U*1.42,tilt=Math.max(pitch,Math.asin(clamp((.18*U-pivot)/(zoom*U),-1,0)));
   const vx=ax*cos(tilt),vz=az*cos(tilt),vy=sin(tilt);
   const max=cameraReach(p.x,p.z,p.h,pivot,vx,vz,vy,zoom);
   // Pull in immediately at a wall. Ease back out to avoid abrupt jumps.
   boom=Math.min(max,boom+(zoom-boom)*(1-Math.exp(-dt*8)));
   hero.root.visible=boom>.94;
   cam.position.set(p.x+vx*boom*U,pivot+vy*boom*U,p.z+vz*boom*U);
   cam.rotation.set(-tilt,p.yaw,0,'YXZ');
   cam.fov=55+clamp(3.5-boom,0,2.3)*9;
   cam.aspect=ratio;cam.updateProjectionMatrix();
   sky.position.copy(cam.position);
 }
 function draw(dt=0){
   hero.root.position.set(p.x,p.h,p.z);hero.root.rotation.y=p.facing;
   hero.animate(dt,p.speed,p.air,p.vy);
   const altitude=(p.h-p.floor)/U;
   shadow.position.set(p.x,p.floor+.075,p.z);
   shadow.scale.set(U*(1.14+altitude*.34),U*(.85+altitude*.34),1);
   shadow.material.opacity=.47/(1+altitude);
   project(p);
   follow(dt);
   scene.fog.near=U*41;scene.fog.far=U*197;
   renderer.render(scene,cam);
   radar(p);Q('edgeMessage').hidden=p.edge<=0;
   if(!frame)frame=requestAnimationFrame(tick);
 }
 function tick(now){
   frame=0;
   if(!playing||document.hidden)return;
   const dt=clamp((now-(previous||now-16))*.001,.001,.08);previous=now;
   const forward=down('KeyW')-down('KeyS')+down('ArrowUp')-down('ArrowDown')-stickY;
   const right=down('KeyD')-down('KeyA')+stickX;
   const run=keys.has('ShiftLeft')||keys.has('ShiftRight')||Math.hypot(stickX,stickY)>.91;
   p.yaw+=(down('ArrowLeft')-down('ArrowRight'))*dt*2.4;
   const n=Math.ceil(dt*90);
   for(let i=0;i<n;i++)sim.step(dt/n,forward,right,run);
   draw(dt);
 }
 function key(e){
   if(e.code==='Space'){
     if(!e.repeat)sim.jump();
   }else if(e.code==='KeyF'&&canvas.requestPointerLock){
     if(!e.repeat){
       if(document.pointerLockElement===canvas)document.exitPointerLock();
       else try{canvas.requestPointerLock()?.catch(()=>{})}catch{}
     }
   }else if(['KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight','ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.code)){
     keys.add(e.code);
   }else return false;
   return true;
 }
 addEventListener('keyup',e=>keys.delete(e.code));
 addEventListener('blur',stopInput);
 document.addEventListener('visibilitychange',()=>{
   stopInput();
   if(playing&&!document.hidden){previous=0;draw()}
 });
 document.addEventListener('pointerlockchange',()=>{
   const locked=document.pointerLockElement===canvas;
   if(locked&&!playing)document.exitPointerLock();
   Q('lookHint').textContent=locked?'移动鼠标转向':'拖动转向';
   Q('lockKey').textContent=locked?'Esc':'F';
   Q('lockLabel').textContent=locked?'释放鼠标':'锁定鼠标';
 });
 document.addEventListener('mousemove',e=>{
   if(playing&&document.pointerLockElement===canvas)look(e.movementX,e.movementY);
 });
 function joystick(e){
   if(e.pointerId!==stickId)return;
   const b=stick.getBoundingClientRect(),r=b.width*.34;
   const x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2;
   const len=Math.max(r,Math.hypot(x,y));
   stickX=x/len;stickY=y/len;
   if(Math.hypot(x,y)<r*.1)stickX=stickY=0;
   stick.firstElementChild.style.transform='translate('+stickX*r+'px,'+stickY*r+'px)';
 }
 stick.onpointerdown=e=>{
   if(stickId!==null)return;
   stickId=e.pointerId;stick.setPointerCapture(stickId);joystick(e);
 };
 stick.onpointermove=joystick;
 stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{
   if(e.pointerId!==stickId)return;
   stickId=null;stickX=stickY=0;stick.firstElementChild.style.transform='';
 };
 jump.onpointerdown=e=>{e.preventDefault();sim.jump()};
 jump.onclick=e=>{if(!e.detail)sim.jump()};
 return {start,end,show,locate,reset,look,distance,key,draw,
   get active(){return active},get playing(){return playing}};
}
