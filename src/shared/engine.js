// Plan coordinates are image pixels. Points are [image x, image y, elevation].
const T=THREE, PI=Math.PI, TAU=PI*2, rad=PI/180, cos=Math.cos,sin=Math.sin;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let seed=7913;
function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
function range(a,b){return a+(b-a)*random()}
function pick(a){return a[(a.length*random())|0]}
const Q=(id)=>document.getElementById(id);
const obstacles=createObstacles(spawn.unit);
const canvas=Q('stage');
const renderer=new T.WebGLRenderer({canvas,antialias:true,stencil:true,powerPreference:'high-performance',alpha:false});
renderer.outputEncoding=T.sRGBEncoding;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate=false;
renderer.shadowMap.needsUpdate=true;
const scene=new T.Scene();
const camera=new T.PerspectiveCamera(32,1,2,18000);
const topCam=new T.OrthographicCamera(-1,1,1,-1,1,10000);
topCam.up.set(0,0,-1);
scene.background=new T.Color('#e3ede8').convertSRGBToLinear();
scene.fog=new T.Fog(scene.background,1850,3700);
const sun=new T.DirectionalLight(0xffefd3,1.37);
const radius=isTown?2720:1320;
sun.target.position.set(W/2,0,H/2);
sun.position.copy(sun.target.position).addScaledVector(new T.Vector3(-1171,1560,751),radius/1320);
scene.add(sun,sun.target);
sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);
Object.assign(sun.shadow.camera,{left:-radius,right:radius,top:radius*.955,bottom:-radius*.955,near:100,far:radius*3.56});
sun.shadow.bias=-0.00017;
sun.shadow.normalBias=isTown?1.15:.58;
scene.add(new T.HemisphereLight(0xe3efff,0xf2dbca,.62));
const mat=new T.MeshLambertMaterial({vertexColors:true});
const noShadow=new T.MeshLambertMaterial({vertexColors:true});
function patternTexture(type){
 const s=document.createElement('canvas'); s.width=s.height=256; const g=s.getContext('2d');
 const tile=type==='tile', n=tile?8:12;
 g.fillStyle='#ddd';g.fillRect(0,0,256,256);
 for(let i=0;i<n;i++){
   const w=256/n,u=i*w;
   const grad=g.createLinearGradient(u,0,u+w,0);
   for(const [p,c] of (tile?[[0,'#a7a7a7'],[.10,'#fdfdfd'],[.26,'#fff'],[.44,'#bbb'],[.75,'#dbdbdb'],[.95,'#e8e8e8'],[1,'#aaa']]:[[0,'#b9b9b9'],[.14,'#fff'],[.19,'#bbb'],[.27,'#dedede'],[1,'#f4f4f4']]))grad.addColorStop(p,c);
   g.fillStyle=grad;g.fillRect(u,0,w+.4,256);
   if(tile) for(let j=0;j<8;j++){
      g.fillStyle='rgba(67,47,39,'+range(0,.14)+')';g.fillRect(u,j*32,w,32);
      g.fillStyle='rgba(60,30,10,.25)';g.fillRect(u,j*32,w,3);
      g.fillStyle='rgba(255,250,240,.26)';g.fillRect(u,j*32+29,w,3);
   }
 }
 let t=new T.CanvasTexture(s);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t
}
const tileMat=new T.MeshLambertMaterial({map:patternTexture('tile'),vertexColors:true});
const metalMat=new T.MeshLambertMaterial({map:patternTexture('metal'),vertexColors:true});
const batches=new Map(),colors=new Map();
function rgb(c){if(typeof c!=='string')return c;if(!colors.has(c))colors.set(c,new T.Color(c).convertSRGBToLinear());return colors.get(c)}
function tint(c,s){return rgb(c).clone().multiplyScalar(s)}
function bake(m){
 const b=batches.get(m);
 if(!b||!b.p.length)return;
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(b.c,3));
 if(b.uv.length)geo.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
 geo.setIndex(b.index);geo.computeVertexNormals();geo.computeBoundingSphere();
 const mesh=new T.Mesh(geo,m);mesh.receiveShadow=true;mesh.castShadow=m!==noShadow;
 scene.add(mesh);batches.delete(m)
}
function face(points,c,shades=null,m=mat,uv=null){
 if(!batches.has(m))batches.set(m,{p:[],c:[],index:[],uv:[]});
 let b=batches.get(m),base=b.p.length/3,co=rgb(c);
 for(let i=0;i<points.length;i++){
  const p=points[i],shade=shades?shades[i]:1;
  b.p.push(p[0],p[2],p[1]);b.c.push(co.r*shade,co.g*shade,co.b*shade);
  if(uv)b.uv.push(uv[i][0],uv[i][1]);
  if(i>1)b.index.push(base,base+i,base+i-1);
 }
 if(b.p.length>180000)bake(m);
}
function at(x,z,a=0){const ca=cos(a),sa=sin(a);return (u,v,h=0)=>[x+ca*u-sa*v,z+sa*u+ca*v,h]}
function box(x,z,h,w,d,height,c,a=0,shade=1,m=mat){
 if(h-height/2<spawn.unit*8)obstacles.add(x,z,h,w,d,height,a);
 const p=at(x,z,a),l=-w/2,r=w/2,f=-d/2,b=d/2,y=h-height/2,t=h+height/2;
 const bottom=[p(l,f,y),p(r,f,y),p(r,b,y),p(l,b,y)],top=[p(l,f,t),p(r,f,t),p(r,b,t),p(l,b,t)];
 face(top,c,null,m);
 for(let i=0;i<4;i++){let j=(i+1)%4;face([bottom[i],bottom[j],top[j],top[i]],c,shade===1?null:[shade,shade,1,1],m)}
 if(y>1.2)face(bottom.reverse(),c,[.66,.66,.66,.66],m);
}
function rod(a,b,r,s,c,n=6,m=mat){
 if(Math.min(a[2],b[2])<=0&&Math.abs(b[2]-a[2])>=5&&Math.hypot(b[0]-a[0],b[1]-a[1])<.2){
   obstacles.add(a[0],a[1],(a[2]+b[2])/2,2*r,2*r,Math.abs(b[2]-a[2]));
 }
 const v=b.map((x,i)=>x-a[i]),len=Math.hypot(...v);
 if(len<.001)return;
 const [dx,dz,dh]=v.map(x=>x/len),u=Math.hypot(dx,dz);
 const e=u>1e-6?[-dz/u,dx/u,0]:[1,0,0],f=[-dh*e[1],dh*e[0],dx*e[1]-dz*e[0]];
 const ring=(p,r)=>Array.from({length:n},(_,i)=>{
  const a=i*TAU/n;return p.map((v,k)=>v+r*(e[k]*cos(a)+f[k]*sin(a)))});
 const lo=ring(a,r),hi=ring(b,s);
 for(let i=0;i<n;i++){let j=(i+1)%n;face([lo[i],lo[j],hi[j],hi[i]],c,null,m)}
 face(hi,c,null,m);if(a[2]>.8)face(lo.reverse(),c,null,m)
}
const extent=isTown?6960:3840, ox=W/2-extent/2,oz=H/2-extent/2;
const land=document.createElement('canvas');
land.width=land.height=4096;
const g=land.getContext('2d',{willReadFrequently:true});
g.scale(land.width/extent,land.width/extent);g.translate(-ox,-oz);
function polygon(pts,color){
 g.beginPath();for(let p of pts)g.lineTo(p[0],p[1]);g.closePath();g.fillStyle=color;g.fill()
}
function path(pts,col,w){
 g.strokeStyle=col;g.lineWidth=w;g.beginPath();for(const p of pts)g.lineTo(...p.slice(0,2));g.stroke()
}
function patch(x,z,w,d,a,c){
 g.save();g.translate(x,z);g.rotate(a);g.fillStyle=c;g.fillRect(-w/2,-d/2,w,d);g.restore()
}
function occlude(x,z,w,d,a=0,dark=.54,fade=8){
 g.save();g.translate(x,z);g.rotate(a);
 g.fillStyle='rgba(45,31,21,'+dark/5+')';
 for(let i=0;i<6;i++){const r=i*fade/5;g.fillRect(-w/2-r,-d/2-r,w+2*r,d+2*r)}
 g.restore();
}
function spot(x,z,r,alpha=.53){
 g.save();g.translate(x,z);g.scale(r,r);
 const gr=g.createRadialGradient(0,0,0,0,0,1);gr.addColorStop(0,'rgba(27,34,12,'+alpha+')');gr.addColorStop(.6,'rgba(27,34,12,'+alpha*.5+')');gr.addColorStop(1,'rgba(27,34,12,0)');g.fillStyle=gr;g.fillRect(-1,-1,2,2);g.restore();
}
// Fine sand and pebbles for the walking camera. The mipmaps average to
// neutral from above, so distant fields keep their original colours.
function groundDetail(){
 const n=512,px=new Uint8Array(n*n*4);
 for(let i=0;i<px.length;i+=4)px[i]=range(92,164);
 for(let i=0;i<590;i++){
   const x=Math.floor(random()*n),y=Math.floor(random()*n),r=range(.9,4.2);
   const shade=range(-65,43);
   for(let u=-4;u<=4;u++)for(let v=-3;v<=3;v++){
     if(u*u+v*v*2>r*r)continue;
     const k=4*(((y+v+n)%n)*n+(x+u+n)%n);
     px[k]=clamp(px[k]+shade+(v<0?22:-9),0,255);
   }
 }
 const tex=new T.DataTexture(px,n,n);
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true;
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
 tex.anisotropy=4;tex.needsUpdate=true;
 return tex;
}
function finishGround(){
 const px=g.getImageData(0,0,4096,4096),data=px.data;
 for(let i=0;i<data.length;i+=4){let v=(random()-.5)*15;data[i]+=v;data[i+1]+=v;data[i+2]+=v}
 g.putImageData(px,0,0);
 const tex=new T.CanvasTexture(land);tex.encoding=T.sRGBEncoding;tex.anisotropy=8;
 const soil=new T.Mesh(new T.PlaneGeometry(extent,extent),new T.MeshLambertMaterial({map:tex}));
 const detail=groundDetail();
 soil.material.onBeforeCompile=shader=>{
   shader.uniforms.grit={value:detail};
   shader.uniforms.tilesPerEdge={value:extent/(spawn.unit*5.6)};
   shader.fragmentShader='uniform sampler2D grit;\nuniform float tilesPerEdge;\n'+
     shader.fragmentShader.replace('#include <map_fragment>',
       '#include <map_fragment>\ndiffuseColor.rgb *= 0.56 + 0.88 * texture2D(grit, vUv*tilesPerEdge).r;');
 };
 soil.rotation.x=-PI/2;soil.position.set(W/2,0,H/2);soil.receiveShadow=true;scene.add(soil);
 const apron=new T.Mesh(new T.PlaneGeometry(38000,38000),new T.MeshLambertMaterial({color:rgb('#96a45f')}));
 apron.position.set(W/2,-1,H/2);apron.rotation.x=-PI/2;scene.add(apron)
}
