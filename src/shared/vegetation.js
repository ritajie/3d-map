const beds=[
 ['#858940','#b2ad54','#bdb75e','#b3b561','#aeb052'],
 ['#817f3e','#c8a544','#d7b752','#dabd60','#d6ad4c'],
 ['#6b7639','#7e983a','#8ca940','#9bac4c','#90a843'],
 ['#677342','#539059','#65984a','#5a914f','#7b9b4d'],
 ['#7a753f','#99ae4c','#a8bb52','#b1be5e','#a7b651'],
 ['#656f3b','#487946','#639148','#729245','#548447'],
 ['#967545','#b38b51','#c29a5b','#bf995a','#ad8247']
];
function field(u,v,w,d,type,step,detail=true,horizontal=false,angle=A){
 const c=beds[type],cb=pick(c.slice(1)),yaw=angle+(horizontal?PI/2:0),pt=at(...ground(u,v),yaw);
 if(horizontal)[w,d]=[d,w];
 const n=Math.max(1,Math.floor(w/step));step=w/n;
 patch(...ground(u,v),w+3,d+3,yaw,'#a99a5d');
 patch(...ground(u,v),w,d,yaw,c[0]);
 g.save();g.translate(...ground(u,v));g.rotate(yaw);
 for(let i=0;i<n;i++){
  let x=-w/2+(i+.5)*step,rc=pick(c.slice(1)),y=-d/2;
  g.fillStyle=rc;g.fillRect(x-step*.42,y,step*.84,d);
  g.fillStyle='rgba(230,240,147,.20)';g.fillRect(x-step*.35,y,step*.26,d);
  g.fillStyle='rgba(88,60,22,.12)';g.fillRect(x+step*.25,y,step*.19,d);
  for(let j=0;j<d*.18;j++){
   let xx=x+range(-.4,.4)*step,yy=range(y,-y-3.5);
   g.fillStyle=pick(['#ecdc803f','#202d0828','#3d39091a','#ebebac4f']);
   g.fillRect(xx,yy,range(.8,1.6),range(1.7,5.6))
  }
  if(detail){
   let h=(type===1?3.8:type===6?1.4:3.3)*range(.84,1.1);
   const edge=step*.435;
   let last;
   for(let j=0,k=Math.ceil(d/10);j<=k;j++){
    const z=y+j*d/k,hh=(j===k||!j)?.35:h*range(.72,1.12);
    const now=[pt(x-edge,z,.08),pt(x+range(-.35,.35),z,hh),pt(x+edge,z,.08)];
    if(last)for(let l=0;l<2;l++){
      face([last[l],last[l+1],now[l+1],now[l]],pick([rc,rc,cb]),l===0?[.45,1.05,1,.53]:[1,.57,.43,1],noShadow)
    }
    last=now;
   }
   if(type!==6)for(let j=y+4;j<d/2-3;j+=range(3.6,6.7)){
    const cx=x+range(-.2,.2)*step,ch=h*.78,cw=range(1.3,2.7),up=range(2.2,4.3);
    const clr=pick(c.slice(1));
    face([pt(cx-cw,j,ch-.35),pt(cx+cw,j,ch-.35),pt(cx+range(-1,1),j+1.3,ch+up)],clr,[.5,.76,1.4],noShadow);
    face([pt(cx+cw,j,ch-.35),pt(cx-cw,j,ch-.35),pt(cx+.3,j-1.4,ch+up*.92)],clr,[.6,.5,1.3],noShadow)
   }
  }
 }
 g.restore()
}
const crowns=['#638339','#597c3b','#739441','#92a744','#658837','#789546','#467238','#628b42','#407540','#85a048','#527a3a','#74913c','#44673a','#849836'];
const shapes=[];
for(const n of [0,1]){
 const t=new T.IcosahedronGeometry(1,n).getAttribute('position'),tris=[];
 for(let i=0;i<t.count;i+=3){
   let tri=[];for(let j=i;j<i+3;j++)tri.push([t.getX(j),t.getY(j),t.getZ(j)]);
   tris.push(tri)
 }
 shapes.push(tris)
}
function clump(x,z,h,r,d,H,c,detail=0,m=mat){
 const v=range(3,13),a=range(0,TAU),ca=cos(a),sa=sin(a);
 for(const tri of shapes[detail]){
  const pts=[],sh=[];
  for(const [u,w,y] of tri){
    const noise=1+sin(17*u+29*w+23*y+v)*.105;
    pts.push([x+(u*ca-w*sa)*r*noise,z+(u*sa+w*ca)*d*noise,h+y*H*noise]);
    sh.push((.73+.37*y)*noise)
  }
  face(pts,c,sh,m)
 }
}
function tree(x,z,H,big=true,slim=false){
 const c=pick(crowns),w=H*(slim?range(.15,.23):range(.26,.35)),trunk=pick(['#77573a','#67523b','#675039','#876b4d']);
 const r=H*.029,u=range(-r*1.55,r*1.55),v=range(-r,r);
 obstacles.add(x+u*.25,z+v*.25,H*.36,r*2,r*2,H*.72);
 obstacles.add(x+u,z+v,H*.69,w*1.6,w*1.6,H*.53,0,true);
 spot(x,z,w*1.42);rod([x,z,-.45],[x+u,z+v,H*.72],r,r*.55,trunk,6);
 const ht=H*(slim?.33:.295);
 clump(x+u,z+v,H-ht,w*.94,w*.9,ht,c,big?1:0);
 const count=big?5:3,dir=range(0,TAU);
 for(let j=0;j<count;j++){
  const t=j/count*TAU+dir,hh=H*range(.45,.77),rr=w*range(.43,.74);
  const xx=x+w*.68*cos(t),zz=z+w*.68*sin(t);
  if(big&&j%2===0)rod([x+u*.4,z+v*.4,H*.24],[xx,zz,hh],r*.65,r*.28,trunk,4);
  clump(xx,zz,hh,rr,rr*1.06,rr*(slim?1.92:1.14),tint(c,range(.77,1.24)));
  if(big&&j%2)clump(xx+cos(t)*rr*.62,zz+sin(t)*rr*.66,hh+rr*.58,rr*.53,rr*.58,rr*.67,tint(c,1.08))
 }
}
