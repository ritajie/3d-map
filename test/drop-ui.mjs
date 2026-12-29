// Run with node test/drop-ui.mjs. The DOM and frame clock are in memory.
// Scene geometry, projection, picking, collisions and event handlers are real.
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=new URL('../',import.meta.url);
const Three=createRequire(import.meta.url)(fileURLToPath(new URL('vendor/three.min.js',root)));
const read=f=>fs.readFileSync(new URL(f,root),'utf8');
const width=1280,height=720,noop=()=>{};
const ctx={getImageData:()=>({data:[]}),createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop})};
for(const k of 'beginPath closePath fill fillRect strokeRect stroke lineTo moveTo arc roundRect rect save restore clip rotate translate scale putImageData drawImage fillText'.split(' '))ctx[k]=noop;
function element(id){
 const callbacks={},attrs={},classes=new Set(),captured=new Set();
 return {
   id,style:{},firstElementChild:{style:{}},nextElementSibling:{},previousElementSibling:{},dataset:{src:'photo.webp'},
   classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,v)=>v?classes.add(k):classes.delete(k)},
   setAttribute:(k,v)=>attrs[k]=v,getAttribute:k=>attrs[k],addEventListener:(t,fn)=>(callbacks[t]??=[]).push(fn),
   emit(t,e={}){Object.assign(e,{target:this,currentTarget:this,preventDefault:noop,stopPropagation:noop});
     for(const fn of callbacks[t]??[])fn(e);this['on'+t]?.(e)},
   setPointerCapture:i=>captured.add(i),hasPointerCapture:i=>captured.has(i),releasePointerCapture:i=>captured.delete(i),
   focus:noop,getContext:()=>ctx,getBoundingClientRect(){
     const s=this.style;
     return {left:parseFloat(s.left)||0,top:parseFloat(s.top)||0,width:parseFloat(s.width)||width,height:parseFloat(s.height)||height};
   }
 };
}
function run(name,left,right,building){
 const els=Object.fromEntries([...read('src/shared/template.html').matchAll(/\bid="([^"]+)"/g)].map(([,id])=>[id,element(id)]));
 const doc=Object.assign(element(),{body:element(),documentElement:element(),createElement:element,
   getElementById:id=>els[id],elementFromPoint(x,y){
     if(x<0||y<0||x>=width||y>=height)return null;
     if(y<76)return els.nav;
     if(y>=650&&Math.abs(x-640)<78)return els.explore;
     return els.stage;
   }});
 const win=Object.assign(element(),{matchMedia:()=>({matches:false}),devicePixelRatio:1});
 const frames=new Map();
 let frame=0,now=0,hero,model;
 function tick(n=2){
   while(n-->0){now+=1000/60;const q=[...frames.values()];frames.clear();for(const fn of q)fn(now)}
 }
 class Renderer{
   shadowMap={};
   setPixelRatio(){}setSize(){}
   render(scene,cam){scene.updateMatrixWorld();cam.updateMatrixWorld();
     model=scene.children.find(o=>o.isGroup&&o.visible)?.children.find(o=>o.isGroup);
     hero=model?.position;
   }
 }
 const files=[name+'/config','shared/obstacles','shared/engine','shared/architecture','shared/vegetation',
    name+'/layout',name+'/street',name+'/land','shared/character','shared/walk-sky','shared/explorer','shared/controls'];
 const code=['"use strict";',...files.map(f=>read('src/'+f+'.js').replace(/^export /gm,'')),
   'return {camera,spawn,W,H,obstacles,explorer};'].join('\n');
 const scope={THREE:{...Three,WebGLRenderer:Renderer},document:doc,window:win,innerWidth:width,innerHeight:height,
   addEventListener:win.addEventListener,requestAnimationFrame:fn=>{frames.set(++frame,fn);return frame},
   cancelAnimationFrame:n=>frames.delete(n),performance:{now:()=>now}};
 const {camera,spawn,W,H,obstacles,explorer}=Function(...Object.keys(scope),code)(...Object.values(scope));
 const key=code=>{win.emit('keydown',{code,key:code.replace(/^Key/,'')});tick();win.emit('keyup',{code})};
 const click=id=>{els[id].emit('click',{detail:1});tick()};
 function check(p){
   assert(explorer.playing&&hero,name+' did not enter exploration');
   assert(model.visible,name+' camera too close at spawn');
   assert(Math.hypot(hero.x-p.x,hero.z-p.z)<.01,name+' wrong drop '+JSON.stringify({hero,p}));
   assert(obstacles.clear(hero.x,hero.z,hero.y,.305*spawn.unit,1.78*spawn.unit),name+' unsafe spawn');
 }
 function gesture([x,y],end='up',pointerType='mouse'){
   const b=els.explore;
   function event(type,clientX,clientY){b.emit(type,{pointerId:1,isPrimary:true,pointerType,clientX,clientY,button:0,detail:1})}
   event('pointerdown',640,674);event('pointermove',x,y);tick();
   const preview=els.dropPin.getBoundingClientRect();
   if(doc.body.classList.contains('placing')&&doc.elementFromPoint(x,y)===els.stage){
     assert(!els.dropPin.hidden&&!els.dropHint.hidden,'missing preview');
   }
   if(end==='escape'){key('Escape');end='up'}
   if(end==='blur'){win.emit('blur');end='up'}
   if(end==='return'){x=640;y=674;event('pointermove',x,y);end='up'}
   event('pointer'+end,x,y);b.releasePointerCapture(1);event('lostpointercapture',x,y);
   // A captured drag can deliver a click after pointerup on the very same button.
   if(end==='up')event('click',x,y);
   tick();assert(els.dropPin.hidden&&els.dropHint.hidden,name+' stale drag preview');
   return preview;
 }
 const perspective=({x,z})=>{
   const pt=new Three.Vector3(x,0,z).project(camera);
   return [(1+pt.x)*width/2,(1-pt.y)*height/2];
 };
 const overhead=({x,z})=>{
   const r=els.bounds.getBoundingClientRect();
   return [r.left+r.width*x/W,r.top+r.height*z/H];
 };
 const leave=()=>{key('KeyE');assert(!explorer.active&&!frames.size)};
 const defaults={...spawn};
 click('explore');check(defaults);leave();
 for(const p of [left,right]){
   const xy=perspective(p);
   const preview=gesture(xy);check(p);
   assert(Math.hypot(preview.left-xy[0],preview.top-xy[1])<.01,'preview mismatch');
   win.emit('keydown',{code:'KeyW',key:'w'});tick(26);win.emit('keyup',{code:'KeyW'});
   assert(Math.hypot(hero.x-p.x,hero.z-p.z)>1,'walking after drop failed');
   key('KeyR');check(p);leave();
 }
 for(const type of ['cancel','escape','return','blur']){
   gesture(perspective(left),type);assert(!explorer.active,type+' spawned a player');
 }
 gesture([1130,46]);assert(!explorer.active,'toolbar drop spawned a player');
 click('plan');
 const dest=overhead(right);
 gesture(dest);check(right);click('plan');
 assert(!els.location.hidden);
 const pin=els.location.getBoundingClientRect();
 assert(Math.hypot(pin.left-dest[0],pin.top-dest[1])<.01,'incorrect player marker');
 leave();click('photoView');gesture(dest,'up','touch');check(right);leave();
 click('plan');gesture([5,360]);assert(!explorer.active,'outside map');
 if(name==='town'){
   gesture(overhead({x:1691,z:1480}));assert(!explorer.active,'dropped in deep water');
 }
 const snapped=gesture(overhead(building));
 assert(explorer.playing,'no nearby ground');
 assert(Math.hypot(hero.x-building.x,hero.z-building.z)<=11*spawn.unit,'snapped too far');
 const [x,y]=overhead(hero);
 assert(Math.hypot(x-snapped.left,y-snapped.top)<.01,'snapped pin differs from final position');
 check({...hero});leave();
 gesture([641,674]);check(defaults);leave();
 key('KeyE');check(defaults);leave();
 // Drag after an orbit. A narrow alley may require a different initial heading.
 els.stage.emit('pointerdown',{pointerId:2,button:0,clientX:540,clientY:400});
 els.stage.emit('pointermove',{pointerId:2,button:0,clientX:790,clientY:435});
 els.stage.emit('pointerup',{pointerId:2,button:0});tick(40);
 const startView=camera.position.clone();
 for(const xy of [[470,260],[580,400],[800,470]]){
   const pin=gesture(xy);
   check({...hero});
   const [x,y]=perspective(hero);
   assert(Math.hypot(pin.left-x,pin.top-y)<.01,'rotated preview mismatch');
   leave();assert(camera.position.distanceTo(startView)<.01,'view changed after exit');
 }
 console.log(name,'PASS default click/E, 3D drops, walk/reset, cancel, toolbar, plan/photo, touch, boundaries, obstacles');
}
run('village',{x:185,z:233},{x:1282,z:389},{x:531,z:509});
run('town',{x:1100,z:569},{x:3160,z:1671},{x:1370,z:1252});
run('fields',{x:282,z:520},{x:1340,z:422},{x:616,z:526});
