// All positions use map pixels. A box is centred at [x,z,h], just like box().
function createObstacles(unit){
 const cells=new Map(),water=[],near=[],size=5*unit,step=.25*unit,skin=.00001*unit;
 const cell=x=>Math.floor(x/size);
 let stamp=0;
 function add(x,z,h,w,d,height,a=0,cameraOnly=false,playerOnly=false){
   const c=Math.cos(a),s=Math.sin(a),u=w/2,v=d/2;
   const rx=Math.abs(c)*u+Math.abs(s)*v,rz=Math.abs(s)*u+Math.abs(c)*v;
   const b={x,z,c,s,u,v,bottom:h-height/2,top:h+height/2,cameraOnly,playerOnly,stamp:0};
   for(let i=cell(x-rx);i<=cell(x+rx);i++)for(let j=cell(z-rz);j<=cell(z+rz);j++){
     const id=i+','+j;
     if(!cells.has(id))cells.set(id,[]);
     cells.get(id).push(b);
   }
 }
 // Stop the player at the bank without pushing the camera away from the water.
 function shore(poly){
   water.push(poly);
   for(let i=0;i<poly.length;i++){
     const [x,z]=poly[i],[u,v]=poly[(i+1)%poly.length];
     add((x+u)/2,(z+v)/2,0,Math.hypot(u-x,v-z),.02*unit,1000*unit,Math.atan2(v-z,u-x),false,true);
   }
 }
 function query(x,z,r,u=x,v=z){
   near.length=0;stamp++;
   const right=cell(Math.max(x,u)+r),bottom=cell(Math.max(z,v)+r);
   for(let i=cell(Math.min(x,u)-r);i<=right;i++)for(let j=cell(Math.min(z,v)-r);j<=bottom;j++){
     const list=cells.get(i+','+j);
     if(list)for(const b of list)if(b.stamp!==stamp){b.stamp=stamp;near.push(b)}
   }
   return near;
 }
 function overlaps(b,x,z,r){
   const dx=x-b.x,dz=z-b.z;
   const u=Math.max(0,Math.abs(dx*b.c+dz*b.s)-b.u),v=Math.max(0,Math.abs(dz*b.c-dx*b.s)-b.v);
   return u*u+v*v<r*r;
 }
 function blocks(b,feet,head){
   return !b.cameraOnly&&b.top>feet+step&&b.bottom<head-skin;
 }
 function clear(x,z,feet,radius,bodyHeight){
   for(const b of query(x,z,radius))if(blocks(b,feet,feet+bodyHeight)&&overlaps(b,x,z,radius))return false;
   for(const poly of water){
     let inside=false;
     for(let i=0,j=poly.length-1;i<poly.length;j=i++){
       const [u,v]=poly[i],[a,b]=poly[j];
       if((v>z)!==(b>z)&&x<u+(a-u)*(z-v)/(b-v))inside=!inside;
     }
     if(inside)return false;
   }
   return true;
 }
 // Query before applying gravity, so falling through a thin ledge cannot miss it.
 function floor(x,z,feet,radius){
   let y=0;
   for(const b of query(x,z,radius)){
     if(!b.cameraOnly&&b.top>y&&b.top<=feet+step&&overlaps(b,x,z,radius))y=b.top;
   }
   return y;
 }
 function ceiling(x,z,head,radius){
   let y=Infinity;
   for(const b of query(x,z,radius)){
     if(!b.cameraOnly&&b.bottom<y&&b.bottom>=head-skin&&overlaps(b,x,z,radius))y=b.bottom;
   }
   return y;
 }
 function move(x,z,dx,dz,feet,radius,bodyHeight){
   const head=feet+bodyHeight;
   // Small substeps prevent crossing even a paper-thin wall on a long frame.
   const count=Math.max(1,Math.ceil(Math.hypot(dx,dz)/(.5*radius)));
   for(let n=0;n<count;n++){
     let nx=x+dx/count,nz=z+dz/count;
     const list=query(nx,nz,2*radius);
     for(let pass=0;pass<6;pass++){
       let hit=false;
       for(const b of list){
         if(!blocks(b,feet,head))continue;
         const px=nx-b.x,pz=nz-b.z,u=px*b.c+pz*b.s,v=pz*b.c-px*b.s;
         if(Math.abs(u)>=b.u+radius||Math.abs(v)>=b.v+radius)continue;
         // Project out along the local contact normal, keeping tangent motion.
         let du=u-Math.max(-b.u,Math.min(b.u,u)),dv=v-Math.max(-b.v,Math.min(b.v,v));
         const q=du*du+dv*dv;
         if(q>=radius*radius)continue;
         if(q>0){
           const k=(radius+skin)/Math.sqrt(q)-1;
           du*=k;dv*=k;
         }else if(b.u-Math.abs(u)<b.v-Math.abs(v)){
           du=(u<0?-1:1)*(b.u+radius+skin)-u;
         }else{
           dv=(v<0?-1:1)*(b.v+radius+skin)-v;
         }
         nx+=du*b.c-dv*b.s;nz+=du*b.s+dv*b.c;hit=true;
       }
       if(!hit){x=nx;z=nz;break}
     }
   }
   return [x,z];
 }
 // Intersect the padded camera segment with each box in the box's local frame.
 function ray([x,z,h],[u,v,y],padding=0){
   const dx=u-x,dz=v-z,dh=y-h;
   let nearest=1;
   for(const b of query(x,z,padding,u,v)){
     if(b.playerOnly||Math.min(h,y)>b.top+padding||Math.max(h,y)<b.bottom-padding)continue;
     const px=x-b.x,pz=z-b.z;
     let lo=0,hi=nearest;
     function slab(p,d,min,max){
       if(Math.abs(d)<1e-10)return p>=min&&p<=max;
       const a=(min-p)/d,b=(max-p)/d;
       lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));
       return hi>=lo;
     }
     if(slab(px*b.c+pz*b.s,dx*b.c+dz*b.s,-b.u-padding,b.u+padding)
       &&slab(pz*b.c-px*b.s,dz*b.c-dx*b.s,-b.v-padding,b.v+padding)
       &&slab(h,dh,b.bottom-padding,b.top+padding))nearest=lo;
   }
   return nearest;
 }
 return {add,shore,clear,move,floor,ceiling,ray};
}
