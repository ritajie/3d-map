// Run with node test/explore.mjs.
// Uses the production map, Three.js geometry, obstacle and player functions.
// Canvas drawing and the final WebGL renderer are not required for physics.
import fs from 'node:fs';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const lib=createRequire(import.meta.url)(root+'vendor/three.min.js');
const THREE={...lib,WebGLRenderer:class{shadowMap={}}};
const noop=()=>{};
const paint={
 createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),
 getImageData:()=>({data:new Uint8ClampedArray(0)}),
};
for(const k of ['fill','fillRect','strokeRect','stroke','beginPath','lineTo','moveTo','arc','roundRect','save','restore','clip','rotate','translate','scale','closePath','putImageData'])paint[k]=noop;
const canvas=()=>({width:0,height:0,getContext:()=>paint});
const document={getElementById:canvas,createElement:canvas};
const src=f=>fs.readFileSync(root+'src/'+f+'.js','utf8').replace(/^export /gm,'');
const near=(a,b,d=1e-6,reason='')=>assert(Math.abs(a-b)<d,reason+' '+a+' vs '+b);
const ang=(x,z)=>Math.atan2(-x,-z);
function run(map){
 const start=performance.now();
 const files=[map+'/config','shared/obstacles','shared/engine','shared/architecture','shared/vegetation',map+'/layout',map+'/street',map+'/land','shared/character','shared/walk-sky','shared/explorer'];
 const code=['"use strict";',...files.map(src),`
   populate();
   return {controller:createMotion(),W,H,spawn,obstacles,homes,
    walker:createWalker(spawn.unit),sky:createSky(),scene,
    pools:typeof pools==="undefined"?[]:pools};
 `].join('\n');
 const {controller:{p,reset,jump,step},W,H,spawn,obstacles,homes,walker,sky,scene,pools}=Function('THREE','document',code)(THREE,document);
 const U=spawn.unit,R=.305*U,body=1.78*U;
 const check=(ok,msg)=>assert(ok,map+' '+msg+' '+JSON.stringify(p));
 let count=0;
 function one(f=0,r=0,run=false,dt=1/60){
   step(dt,f,r,run);count++;
   check(p.x>=R-1e-6&&p.x<=W-R+1e-6&&p.z>=R-1e-6&&p.z<=H-R+1e-6,'bounds');
   check(p.h>=-1e-6&&p.h<30*U&&Number.isFinite(p.speed)&&Number.isFinite(p.facing),'kinematics');
   check(obstacles.clear(p.x,p.z,p.h,R,body),'penetration');
 }
 function many(n,...args){for(let i=0;i<n;i++)one(...args)}
 const dist=()=>Math.hypot(p.x-spawn.x,p.z-spawn.z)/U;
 const clear=(x,z)=>obstacles.clear(x,z,0,R,body)&&obstacles.floor(x,z,0,R)===0;
 check(scene.children.length>5&&sky.children.length>0,'missing scene geometry');
 check(clear(spawn.x,spawn.z),'obstructed spawn');
 const c=Math.cos(p.yaw),s=Math.sin(p.yaw);
 near(obstacles.ray([p.x,p.z,1.35*U],[p.x+5*s*U,p.z+5*c*U,2.7*U],.16*U),1,1e-6,'spawn camera');
 for(const [f,r] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1]]){
   reset();many(20,f,r);
   const len=Math.hypot(f,r),delta=dist();
   check(delta>.58&&delta<.9,'walking speed');
   near((p.x-spawn.x)/(delta*U),(r*c-f*s)/len,1e-5,'x-axis');
   near((p.z-spawn.z)/(delta*U),(-r*s-f*c)/len,1e-5,'z-axis');
   many(60);near(p.speed,0,1e-6,'braking');
 }
 reset();many(60,1);const walk=dist();
 check(walk>2&&walk<3,'walk');
 reset();many(60,1,0,true);const run=dist();
 check(run>4.7&&run<5.6&&run>walk*1.5,'sprint');
 many(180,1,0,true);check(dist()>20,'main road blocked');
 reset();jump();let peak=0,peakTime=0,landed=0;
 for(let i=1;i<=90;i++){
   if(i===13)jump(); // repeated key presses in mid-air must not add a second impulse
   one(1,0,false);
   if(p.h>peak){peak=p.h;peakTime=i}
   if(!p.air&&!landed)landed=i;
   walker.animate(1/60,p.speed,p.air,p.vy);
   walker.root.updateMatrixWorld(true);
   walker.root.traverse(n=>check(n.matrixWorld.elements.every(Number.isFinite),'invalid character pose'));
 }
 check(peak/U>.85&&peak/U<1.15&&peakTime>=18&&peakTime<=27,'jump');
 check(landed>36&&landed<55&&!p.air&&p.h===0&&p.vy===0,'landing');
 jump();one();check(p.h>0,'jump after landing');reset();
 check(!p.air&&p.h===0&&p.vy===0&&dist()===0,'reset in air');
 // Find open stretches of all four image edges. Test each standing and jumping.
 for(const [xAxis,upper] of [[true,false],[true,true],[false,false],[false,true]]){
   const span=xAxis?W:H,limit=xAxis?H:W,dir=upper?1:-1;
   const xy=(a,t)=>xAxis?[upper?span-a:a,t]:[t,upper?span-a:a];
   let open;
   for(let t=3*U;t<limit-3*U;t+=2*U){
     let ok=true;
     for(let d=R;d<=U*3;d+=U*.08)if(!clear(...xy(d,t))){ok=false;break}
     if(ok){open=t;break}
   }
   check(!!open,'no testable edge');
   for(const leap of [false,true]){
     reset();
     [p.x,p.z]=xy(2*U,open);p.yaw=ang(xAxis?dir:0,xAxis?0:dir);
     if(leap)jump();
     many(60,1,0,true);
     const a=xAxis?p.x:p.z;
     near(a,upper?span-R:R,.001,'air wall '+(xAxis?'x':'z')+(upper?' max':' min'));
     check(p.edge>0&&p.h===0,'edge indicator / grounded');
     many(30,-1,0,false);
     check(Math.abs((xAxis?p.x:p.z)-a)>.45*U,'stuck at boundary');
   }
 }
 // Select a real wall with open ground in front, run into it, jump and retreat.
 let wall;
 findWall: for(const [x,z,w,d,degrees] of homes){
   for(const side of [-1,1]){
     const a=degrees*Math.PI/180,dx=-Math.sin(a)*side,dz=Math.cos(a)*side;
     const offset=d/2+1.6*U,px=x+dx*offset,pz=z+dz*offset;
     if(Math.min(px,pz,W-px,H-pz)<4*U||!clear(px,pz))continue;
     if(!clear(px-.52*U*dx,pz-.52*U*dz)||!clear(px+.72*U*dx,pz+.72*U*dz))continue;
     if(clear(x,z))continue;
     reset();p.x=px;p.z=pz;p.yaw=ang(-dx,-dz);
     const t=obstacles.ray([px,pz,1.4*U],[x,z,1.4*U],.13*U);
     if(!(t>.02&&t<.94))continue;
     const away=()=>(p.x-x)*dx+(p.z-z)*dz;
     many(75,1,0,true);const limit=away();
     check(limit>d/2-.5*U&&limit<offset-.25*U,'house collision');
     jump();many(70,1,0,true);check(away()>d/2-.5*U,'jump through house');
     many(35,-1);check(away()>limit+.5*U,'stuck on house');
     wall=[x,z];break findWall;
   }
 }
 check(!!wall,'no testable house');
 for(const poly of pools){
   const [[x,z],[u,v]]=poly;
   check(!clear((x+u)/2,(z+v)/2),'missing bank');
 }

 // Repeatable changes of direction and jumps near doorways and low sills.
 let seed=624;
 function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed*2**-32}
 for(let i=0;i<100;i++){
   reset();
   for(let j=0;j<32;j++){
     p.yaw=rand()*Math.PI*2;
     if(rand()<.6)jump();
     many(25+Math.floor(rand()*50),1,0,true,1/60);
   }
 }
 console.log(map,JSON.stringify({meshes:scene.children.length,walk1s:walk.toFixed(2),sprint1s:run.toFixed(2),apex:(peak/U).toFixed(2),jumpSeconds:(landed/60).toFixed(2),wall,pools:pools.length,steps:count,seconds:((performance.now()-start)/1000).toFixed(2)}),'PASS');
}
for(const map of process.argv.length>2?process.argv.slice(2):['village','town','fields']){
 try {run(map)}catch(error){console.error(map,error.stack);process.exitCode=1}
}
