const walls=['#efe0c8','#e6d4bc','#f3e9d6','#e6c9ac','#d9b393','#ede2cc','#dac0a3','#e3c6a7'];
const tiles=['#c06443','#b95538','#c57252','#aa5140','#cf7554','#b6573e','#a34d36','#bd6347'];
const trims=['#a69883','#8c776d','#857067','#968675','#88776a'];
function roof(x,z,a,w,d,h,rise,col,type,wall,frontColor=col){
 obstacles.add(x,z,h+rise*.5,w,d,rise,a,true);
 const p=at(x,z,a),metal=type==='blue'||type==='gray';
 const W=w/2,D=d/2,hip=type==='hip'||type==='slate',R=hip?Math.max(2,W-D*.77):W;
 const A=p(-W,-D,h),B=p(W,-D,h),C=p(W,D,h),E=p(-W,D,h),L=p(-R,0,h+rise),F=p(R,0,h+rise);
 const m=metal?metalMat:tileMat,us=metal?26:18,vs=metal?28:21;
 const l=Math.sqrt(rise*rise+D*D)/vs;
 for(const s of [-1,1]){
  const quad=s===-1?[A,B,F,L]:[C,E,L,F];
  const slopeColor=s===1?frontColor:col;
  face(quad,slopeColor,null,m,[[0,0],[w/us,0],[(W+R)/us,l],[(W-R)/us,l]]);
  if(hip){
   face(s===-1?[E,A,L]:[B,C,F],col,null,m,[[0,0],[d/us,0],[D/us,l]]);
   for(const t of [-1,1])rod(p(s*W,t*D,h+.14),p(s*R,0,h+rise+.18),.95,1.2,tint(col,.94))
  }else{
   let side=s*W, triangle=[p(side,-D,h-.35),p(side,D,h-.35),p(side,0,h+rise-.34)];
   if(s<0)triangle.reverse();
   face(triangle,wall,[.86,.86,.77]);
   for(const t of [-1,1])rod(p(side,t*D,h-.02),p(side,0,h+rise),metal?.5:.75,metal?.46:.68,tint(col,.86),5)
  }
  box(...p(0,s*(D-.42),h-.68),w+.2,1.5,1.42,tint(slopeColor,.50),a);
  if(!metal)box(...p(0,s*(D-.1),h-.15),w+.2,1,1,tint(slopeColor,1.07),a)
 }
 rod(p(-R-.55,0,h+rise+.22),p(R+.55,0,h+rise+.22),metal?.67:1.26,metal?.67:1.26,tint(col,1.04),8);
 if(type==='solar'){
  const panel=(u,v,dy)=>p(u,v,h+rise*(1-v/D)+dy);
  const n=Math.max(2,Math.floor((w-5)/9.5)),ww=(w-6)/n;
  for(let i=0;i<n;i++)for(let j=0;j<2;j++){
    let x0=-W+3+i*ww,x1=x0+ww-.48,y0=2+(D-4)*j/2,y1=y0+(D-4)/2-.5;
    face([panel(x0,y0,.84),panel(x1,y0,.84),panel(x1,y1,.84),panel(x0,y1,.84)],pick(['#34495d','#374d65','#304456']),[1,1,.88,.88])
  }
 }
}
function home([x,z,w,d,ang,kind,frontColor]){
 const a=ang*rad,p=at(x,z,a),small=w<60||d<32,metal=['gray','blue'].includes(kind),flat=kind==='flat',hip=kind==='hip'||kind==='slate';
 const h=(small?range(19,24):metal?range(24,28):hip?36:range(28,34));
 const rise=Math.min(d*.24,metal?6:hip?20:15)*(metal?.78:1);
 const wall=pick(walls),color=kind==='slate'?'#515359':kind==='blue'?pick(['#466b9c','#517ea9','#34649e','#42668e']):kind==='gray'?pick(['#9fa6a4','#91a1a6','#9b9fa4','#84939c']):pick(tiles);
 const trim=pick(trims),step=small?1.4:2.2;
 const W=w-(small?2.5:4.6),D=d-(small?3:5),b=(u,v,y,wx,dz,dy,c)=>box(...p(u,v,y),wx,dz,dy,c,a);
 occlude(x,z,W,D,a,.86,9);
 box(x,z,h/2,W,D,h,wall,a,.59);
 b(0,0,2.1,W+.9,D+.8,4.3,trim);
 b(0,0,h-1.45,W+1,D+1,2.3,tint(wall,.60));
 if(flat) {
   b(0,0,h,w,d,1.85,'#b4aba0');
   for(let s of [-1,1]){
    b(0,s*(d/2-.6),h+1.8,w,1.3,3.3,wall);b(s*(w/2-.55),0,h+1.8,1.3,d,3.3,wall);
   }
 }else roof(x,z,a,w,d,h,rise,color,kind,wall,frontColor);
 const count=small?Math.max(1,Math.floor(W/16)):Math.max(3,Math.round(W/20)),space=W/count,door=small?0:Math.floor(count/2);
 const doorColor=pick(['#73402d','#53403a','#934033','#75513d','#3b544e','#613e31']),glass=pick(['#3d5256','#52676a','#3d5158','#415d66']);
 for(let s of [1,-1]){
  for(let i=0;i<count;i++){
   const u=-W/2+space*(i+.5),v=s*D/2;
   const entrance=s===1&&i===door;
   if(s<0&&(i%2===1||small))continue;
   if(entrance){
    const ww=Math.min(12,space*.69),H=small?14:18;
    b(u,v+.2,H/2+step,ww+1.8,1.6,H+1.3,trim);
    b(u,v+.62,H/2+step,ww,1.3,H,doorColor);
    b(u,v+1.33,H/2+step,.48,.45,H,tint(doorColor,.55));
    b(u,v+.86,H+step+1,ww+3.2,2.5,1.35,tint(wall,1.08));
    b(u,v+2.2,step/2,ww+4,5,step,'#c6b9a7');
    b(u,v+4.85,step/4,ww+4,1.5,step/2,'#ab9a83');
    if(!small){
     for(const side of [-1,1])b(u+side*(ww/2+.42),v+1.08,H/2+step,.87,.32,H,'#ac3424');
     b(u,v+1.08,H+step-.3,ww+1.7,.55,1.32,'#b73929');
     b(u,v+1.38,H-2.5,ww-.75,.35,3.7,glass)
    }
   }else{
    const ww=Math.min(12,space*.62),H=small||s<0?7.8:11.5,Y=small?12.6:s<0?h*.58:14.5;
    b(u,v+s*.32,Y,ww+1.5,1,H+1.35,trim);b(u,v+s*.71,Y,ww,.85,H,glass);
    b(u,v+s*1.2,Y+H*.2,ww,.26,.56,'#cabda7');
    b(u,v+s*1.2,Y,.58,.24,H,'#c6bba9');
    b(u,v+s*.86,Y-H/2-.5,ww+2.6,2.5,1,tint(wall,.9))
   }
  }
  if(!small){
    for(let i of [-1,1]){
      b(s*(W/2+.28),D*.25*i,15,.83,7.5,10,trim);
      b(s*(W/2+.61),D*.25*i,15,.61,6.2,8.7,glass);
      b(s*(W/2+.87),D*.25*i,15,.32,.6,8.7,'#cdc3ad');
      b(s*(W/2+.78),D*.25*i,10.3,2.1,8.1,.82,wall);
    }
    b(s*(W/2-.82),D/2+.26,h*.5,1.95,1,h-1,trim);
  }
 }
 if(!small&&!flat&&!metal&&random()<.39){
    const u=pick([-1,1])*(hip?Math.max(0,w/2-d*.385-3):W/2-8),v=-D*.19,Y=h+rise-.9;
    b(u,v,Y,4.5,4.6,13.5,'#98614c');b(u,v,Y+6.7,5.7,5.8,1.2,'#775a4c');b(u,v,Y+7.4,3.7,3.5,.37,'#493e35')
 }
}
function courtyard([x,z,w,d,angle,gate]){
 const a=angle*rad,p=at(x,z,a);
 patch(x,z,w,d,a,pick(['#c5ac89','#c7b596','#d1bc98','#c9ad86','#c5b08e','#c4b69d']));
 if(gate==='-')return;
 const col=pick(['#dabd99','#d6c4aa','#deceb4','#d5b594','#c6ac92']),cap=pick(['#928176','#826456','#987460','#82675e']);
 const H=range(10,13.6);
 for(const [side,u,v,len,rot] of [['S',0,d/2,w,0],['N',0,-d/2,w,PI],['W',-w/2,0,d,PI/2],['E',w/2,0,d,-PI/2]]){
   const b=at(...p(u,v).slice(0,2),a+rot),A=a+rot;
   const gap=side===gate?Math.min(len*.48,24):0;
   for(let r of gap?[-1,1]:[0]){
    const L=gap?(len-gap)*.5:len,shift=r*(gap*.5+L*.5);
    box(...b(shift,0,H/2),L,2.3,H,col,A,.62);
    box(...b(shift,0,H),L+.5,3,1.1,cap,A);
    occlude(...b(shift,0).slice(0,2),L,3,A,.55,4.8);
    if(L>63)for(let i=1;i<Math.ceil(L/47);i++){
     let offset=shift-L/2+i*L/Math.ceil(L/47);
     box(...b(offset,0,H/2),3.1,3.3,H+.94,tint(col,.87),A)
    }
   }
   if(gap){
    const doorPaint=pick(['#784339','#974535','#6a5141','#6d5345']);
    for(let s of [-1,1]){
      box(...b(s*(gap*.5-.65),0,9.4),3.2,4.6,18.8,tint(col,.9),A,.68);
      box(...b(s*gap*.5,0,18.8),4.4,6.4,1.55,cap,A);
      if(random()>.15)box(...b(s*gap*.24,0,7.35),gap*.47,1,14.7,doorPaint,A)
    }
    box(...b(0,0,16.8),gap,3.4,2.2,cap,A);
    roof(...b(0,0).slice(0,2),A,gap+5,10.5,18.4,3.4,pick(tiles),'tile',cap)
   }
 }
}
function greenhouse(x=278,z=530,a=.15){
 const p=at(x,z,a);
 const w=63,d=116,hh=10;
 obstacles.add(x,z,13,w,d,26,a);
 patch(x,z,w,d,a,'#8c9365');
 for(let i=0;i<8;i++){
  const ang=t=>PI*(t/8),point=(i,z)=>p(-w*.5*cos(ang(i)),z,hh+sin(ang(i))*16);
  face([point(i,-d/2),point(i+1,-d/2),point(i+1,d/2),point(i,d/2)],'#c0d2cc',[.87,.93,.95,.90]);
  for(let z=-d/2;z<d/2+.4;z+=d/7)rod(point(i,z),point(i+1,z),.57,.57,'#8b8e81',5);
  for(let r of [-1,1]){
   const z=r*d*.5;
   const side=[point(i,z),point(i+1,z),p(0,z,hh)];
   if(r<0)side.reverse();face(side,'#b5c7be');
  }
 }
 for(let r of [-1,1]){
   box(...p(0,r*d/2,hh/2),w,.8,hh,'#b5c8c3',a);
   box(...p(r*w/2,0,hh/2),.8,d,hh,'#b5c8c3',a);
   box(...p(0,r*(d/2+.54),7),14,.58,14,'#7e8f88',a);
   for(let z=-d/2;z<d/2+.4;z+=d/7)rod(p(r*w*.5,z,0),p(r*w*.5,z,hh),.65,.65,'#8b8e81',5)
 }
 occlude(x,z,w,d,a,.6,6)
}
function nursery(){
 const a=8.5*rad,p=at(592,391,a);
 patch(592,391,217,177,a,'#a99775');
 home([606,325,213,32,8.5,'blue']);
 for(let i=-5;i<6;i++) {
   let u=i*18.4;
   for(let s of [-1,1]){
     box(...p(u,s*32+14,2.6),15.7,57,5.2,s===1?'#526c37':'#688945',a,.57);
     for(let k=0;k<6;k++){
       const v=s*32+14-24+k*9;
       box(...p(u,v,5.2),15.3,5.3,2,pick(['#69914a','#83a054','#789942']),a)
     }
   }
 }
 for(let i=-3;i<=3;i++){
  const u=i*33.5;
  for(let j=-1;j<=1;j++)rod(p(u,14+j*64,0),p(u,14+j*64,25),.97,.83,'#8c8c79',5);
  rod(p(u,-51,25),p(u,79,25),.77,.77,'#a3a593',5);
 }
 for(let j=0;j<=12;j++)rod(p(-101,-50+j*10.65,24.9),p(101,-50+j*10.65,24.9),.46,.46,'#b8b6a3',4);
 for(let i=-9;i<=9;i++)rod(p(i*10.1,-50,25),p(i*10.1,78,25),.37,.37,'#969687',4);
}
