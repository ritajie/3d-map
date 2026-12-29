// Local u follows the main street. v is its perpendicular.
const A=8.5*rad,uv=at(0,200,A);
const ground=(u,v)=>uv(u,v).slice(0,2);
function rect(u,v,w,d,c){patch(...ground(u,v),w,d,A,c)}
function farmland(){
 g.fillStyle='#96984e';g.fillRect(ox,oz,extent,extent);
 for(let col=-7;col<13;col++){
   let v=-2320+range(0,140);
   while(v<2210){
     let d=range(190,420),u=col*242;
     if(u<0||u>1815||v+d<60||v>540)field(u,v+d/2,235,d-7,pick([0,1,2,2,3,4,4,5,6]),range(4.6,8),false,random()>.72);
     v+=d
   }
 }
 rect(960,46,1584,627,'#b8a271');
 rect(935,213,748,517,'#baab7a');
 rect(1455,212,575,537,'#b29f71');
 rect(1256,-120,191,244,'#7e914a');
 rect(1397,-272,166,166,'#7a894d');
 rect(31,-163,268,284,'#889747');
 rect(642,500,690,320,'#7d8e44');
 rect(225,496,218,340,'#7e9145');
 rect(1328,585,350,265,'#6c8542');
 field(36,168,126,290,1,6.6);
 field(178,168,146,283,3,6.5);
 
 field(297,205,50,42,6,5);
 field(416,258,98,144,4,7.6);
 field(58,525,124,396,2,7);
 field(349,563,89,401,5,6);
 field(1044,378,139,318,2,6.2);
 field(1053,595,119,111,4,6.4);
 field(1022,717,155,113,1,6.4,true,true);
 field(1235,576,98,195,5,7.6);
 field(1423,612,137,259,3,6.3);
 field(1495,716,70,149,6,6.0);
 field(651,772,440,147,4,6.2,false,true);
 field(758,-297,136,135,4,6.2,false);
 field(1361,-314,206,184,3,6.9,false);
 field(147,-393,270,160,1,6.3,false,true);
 field(1520,-489,354,170,1,5.9,false);
 // Small market gardens inside the village
 field(351,-102,56,76,5,6.3);
 field(351,-173,56,55,3,5.6,true,true);
 field(794,87,66,47,5,6);
 field(526,-96,38,49,2,5.8);
 for(let i=0;i<28000;i++){
  const x=range(-500,2190),z=range(-600,1680),r=range(1,7);
  g.fillStyle=pick(['#f5d27218','#f7f6b217','#302f0711','#3e371612']);g.fillRect(x,z,r,r*.56)
 }
}
function roads(){
 g.lineJoin='round';g.lineCap='round';
 function road(pts,w,big=false){
   path(pts,'#85744377',w+5);path(pts,'#ab956c',w+3);path(pts,big?'#cfb38b':'#cbb189',w);
   path(pts,big?'#dbbf97':'#d2bb93',w-4);
   for(let i=1;i<pts.length;i++){
    const [x,z]=pts[i-1],[ex,ez]=pts[i],a=Math.atan2(ez-z,ex-x),L=Math.hypot(ex-x,ez-z),p=at(x,z,a);
    for(let j=0;j<L*.86;j++){
      let y=range(-.45,.45)*w,xx=range(0,L);
      patch(...p(xx,y).slice(0,2),range(.85,4),range(.28,1),a,pick(['#8a713425','#f7e5bc44','#bf995537']))
    }
    if(big)for(let s of [-1,1])for(let j of [3,12])path([p(0,s*j),p(L,s*j)],'#9c784122',1.5)
   }
 }
 for(let [u,lo,hi,w] of [[163,-480,2,13],[289,-377,1,10],[401,-265,3,7],[555,-390,2,7],[690,-590,0,18],[849,-510,489,15],[985,-470,3,16],[1169,-430,4,12],[1465,-638,1,18],[259,2,349,9],[482,-4,324,23],[1304,-3,481,23],[1458,0,391,10]]){
   road([ground(u,lo),ground(u+range(-2,2),(lo+hi)/2),ground(u,hi)],w)
 }
 road([ground(1718,-250),ground(1718,0),ground(1709,300),ground(1698,640),ground(1696,985)],17);
 road([ground(482,302),ground(464,428),ground(463,702)],8);
 road([ground(973,433),ground(974,699)],6);
 road([ground(1119,285),ground(1122,562),ground(1130,764)],6);
 road([ground(1298,449),ground(1321,524),ground(1322,776)],7);
 road([ground(126,310),ground(386,333),ground(468,334)],6);
 road([ground(338,678),ground(803,676),ground(1022,660),ground(1128,658)],5);
 road([ground(1490,403),ground(1715,396)],19);
 road([[-1330,8],[-300,163],[0,207],[408,266],[688,302],[968,342],[1166,369],[1460,418],[1690,454],[1900,485],[3110,672]],36,true);
}
function safeTree(x,z,H,margin=3){
 for(let [cx,cz,w,d,a] of homes){
   let u=(x-cx)*cos(a*rad)+(z-cz)*sin(a*rad),v=(z-cz)*cos(a*rad)-(x-cx)*sin(a*rad);
   if(Math.abs(u)<w/2+margin&&Math.abs(v)<d/2+margin)return false
 }
 const dist=(z-200)*cos(A)-x*sin(A);
 const east=x*cos(A)+(z-200)*sin(A);
 if(Math.abs(dist)<22)return false;
 if(east>497&&east<735&&dist>0&&dist<183)return false;
 if(east>284&&east<364&&dist>220&&dist<348)return false;
 if(dist>0&&dist<475&&[482,849,1304,1715].some(q=>Math.abs(east-q)<10))return false;
 if(dist<0&&[690,849,985,1465].some(q=>Math.abs(east-q)<9))return false;
 tree(x,z,H,true,random()<.13);return true
}
function forest(){
 function grove(u1,v1,u2,v2,gap,lo,hi,full=true,slim=false){
  for(let v=v1;v<=v2;v+=gap){
   for(let u=u1;u<=u2;u+=gap){
    if(random()<.065)continue;
    const [x,z]=ground(u+range(-.37,.37)*gap,v+range(-.36,.36)*gap),H=range(lo,hi);
    if(full)safeTree(x,z,H,8);else if(Math.abs(v)>32)tree(x,z,H,false,slim)
   }
  }
 }
 grove(0,-216,156,-32,35,45,89);
 grove(127,331,290,689,35,47,93);
 grove(403,352,448,672,31,56,87);
 grove(497,349,813,670,35,51,95);
 grove(858,471,954,653,32,46,83);
 grove(877,291,917,359,34,32,66);
 grove(970,147,1166,217,32,52,88);
 grove(1143,208,1173,300,30,48,90);
 grove(1163,482,1202,754,32,48,82);
 grove(1272,518,1329,738,29,44,79);
 grove(1340,485,1487,540,32,50,91);
 grove(1464,524,1514,713,26,43,88);
 grove(1195,-165,1319,-29,31,44,75);
 grove(1398,-311,1442,-218,32,44,76);
 grove(314,-129,379,-52,38,32,52);
 grove(764,69,824,110,30,33,50);
 grove(918,75,959,142,32,29,50);
 for(let [x,z,r] of [[732,137,44],[1072,173,57],[1105,163,67],[1091,126,37],[1189,156,53],[146,204,43],[238,332,48],[556,586,54],[450,610,49],[352,446,45],[999,492,72],[1439,459,47],[1415,535,54],[1440,591,48],[1502,598,43],[1534,784,51],[1622,637,44],[1004,851,68],[1186,666,43],[242,573,46],[1610,100,63],[1546,92,71],[1228,679,47]])safeTree(x,z,r);
 for(let [x,z,w,d,a] of yards){
  const p=at(x,z,a*rad);
  let n=random()<.77?1:0;
  for(let j=0;j<6&&n>0;j++){
   let [xx,zz]=p(w*pick([-.33,.32]),d*range(-.36,.36));
   if(safeTree(xx,zz,range(30,52),11))n--
  }
 }
 // Soft surroundings beyond the crop
 for(let k=0;k<6;k++){
  const v=-385-k*120;
  for(let u=-425;u<2180;u+=range(29,63))if(random()<.65){
    let [x,z]=ground(u+range(-16,16),v+range(-36,36));
    if(v<-490||u<1150||u>1710)tree(x,z,range(39,85),false,random()<.55)
  }
 }
 for(let u of [-445,-210,-28,1845,2090])grove(u,-275,u+9,1050,43,46,93,false,true);
 grove(65,863,1780,957,61,40,85,false);
 // Low hedges, climbing plants and small planted corners
 for(const [x,z,w,d,angle,gate] of yards){
   const p=at(x,z,angle*rad);
   for(let j=0;j<3;j++){
     if(random()<.36)continue;
     let u=pick([1,-1])*range(.25,.39)*w,v=pick([-1,1])*range(.26,.40)*d;
     let [xx,zz]=p(u,v);
     if(homes.some(([cx,cz,w,d,a])=>Math.abs((xx-cx)*cos(rad*a)+(zz-cz)*sin(rad*a))<w/2+10&&Math.abs((zz-cz)*cos(rad*a)-(xx-cx)*sin(rad*a))<d/2+10))continue;
     spot(xx,zz,13,.48);
     const size=range(4,7);
     for(let i=0;i<4;i++){
       const r=size*range(.59,1.05);
       clump(xx+range(-6,6),zz+range(-3,3),r*.74,r,r*.85,r*range(.9,1.5),pick(crowns))
     }
   }
 }
 for(let [u,v,du,dv] of [[-10,36,10,210],[101,273,0,260],[252,156,-5,138],[381,348,45,0],[481,334,-22,264],[966,478,0,185],[1135,274,-3,48],[7,-25,146,0],[1142,471,91,0],[1497,468,0,220],[1032,231,89,-3]]){
   for(let j=0;j<Math.hypot(du,dv)/6;j++){
     const t=random(),[x,z]=ground(u+du*t+range(-6,6),v+dv*t+range(-5,5)),r=range(2.5,7.9);
     clump(x,z,r*.58,1.2*r,r,r*.9,pick(crowns));spot(x,z,r*1.6)
   }
 }
}
function populate(){
 farmland();roads();yards.forEach(courtyard);homes.forEach(home);
 greenhouse();nursery();forest();addStreetDetails();
 for(const m of [...batches.keys()])bake(m);
 finishGround()
}
