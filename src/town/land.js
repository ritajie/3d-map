// Multi-storey residences and the shops facing the paved high street.
function townHouse(spec){
 let [x,z,w,d,angle,kind]=spec;
 let commercial=kind==='shop',apartment=kind==='block';
 if(!commercial&&!apartment)return home(spec);
 const floors=apartment?(w<150?3:4):2;
 if(commercial&&Math.abs(angle)<45&&d>w*.85){
   [w,d]=[d,w];angle+=x<1100?-90:90
 }
 const a=angle*rad,p=at(x,z,a),b=(u,v,h,w,d,t,c)=>box(...p(u,v,h),w,d,t,c,a);
 const wall=pick(['#ebd8bc','#e6d8c6','#e8e3d7','#efdbbf']),trim=pick(['#ab7960','#917c71','#877268']),glass=pick(['#4b656b','#334c59','#556e72']);
 const h=floors*24+3;
 occlude(x,z,w-2,d-2,a,.8,10);
 box(x,z,h/2,w-4,d-4,h,wall,a,.65);
 b(0,0,2,w-3,d-3,4.1,trim);
 const n=Math.max(2,Math.round((w-5)/20)),unit=(w-5)/n;
 for(let j=0;j<floors;j++){
  b(0,0,j*24+24,w-2,d-2,1.25,j===floors-1?trim:'#b7a798');
  for(let side of [1,-1]){
   const v=side*(d*.5-1.86);
   for(let i=0;i<n;i++){
    const u=(i-(n-1)/2)*unit,Y=j*24+13;
    if(commercial&&!j&&side===1){
      b(u,v,10,unit-1.6,1,18,'#385057');
      b(u,v+.69,10,.85,1,18,wall);
      const shopColor=pick(['#c74d2c','#b64531','#486b7e','#297d6a','#c38a3c']);
      b(u,v+.55,21,unit-.25,1.7,5.7,shopColor);
      b(u,v+3,18.3,unit,6.4,1.1,shopColor);
      for(let k=0;k<4;k++)b(u+unit*(k-1.5)*.21,v+3.55,18.94,unit*.1,5.5,.29,'#f4dcc2');
      continue
    }
    if(!j&&side===1&&i%4===1){
      b(u,v,10.3,unit*.69,1.6,19,'#674334');b(u,v+1,11,.7,1,17,'#c8af82');
      b(u,v+3,1,unit*.94,6,2,'#aba195');b(u,v+2,20,unit*.92,6,1.6,trim);
    }else{
      b(u,v,Y,unit*.64,1.5,12.1,glass);
      b(u,v+side*.88,Y,.8,.5,12,wall);
      b(u,v+side*.77,Y-6,unit*.76,1.5,1,'#a59987');
      if(j>0&&side===1&&i%3===1){
       b(u,v+2.15,Y-6.4,unit*.91,5.6,1.55,'#c5b7a5');
       b(u,v+4.55,Y-4.1,unit*.91,.8,4.1,trim)
      }
    }
   }
  }
  for(let sign of [-1,1])for(let off of [-1,1])b(sign*(w/2-1.9),d*.21*off,j*24+13,1.05,8,11,glass)
 }
 if(apartment){
   roof(x,z,a,w,d,h,Math.min(d*.19,13),pick(['#525662','#525b61','#495360','#5d6065']),'hip',wall);
   for(let i=-w*.34;i<w*.4;i+=49)b(i,-d*.18,h+10,8,6,6,'#c5b5a5')
 }else{
   b(0,0,h,w,d,2,'#ada89c');
   for(let r of [-1,1]){b(0,r*(d*.5-.5),h+2,w,1.5,3,wall);b(r*(w*.5-.5),0,h+2,1.5,d,3,wall)}
   if(w>60)b(w*.29,-d*.2,h+3.2,11,7,5,'#917e6a')
 }
}
function fields(){
 g.fillStyle='#8f9852';g.fillRect(ox,oz,extent,extent);
 // The reference ends in agricultural land. Continue it to the horizon.
 for(let x=-1310;x<5900;x+=265){
   for(let z=-2470;z<4700;){
    const d=range(246,520);
    if(x<975||x>3270||z<-d||z>1710)field(x,z+d/2,253,d-10,pick([0,1,2,2,3,4,5,6]),8.6,false,random()<.34);
    z+=d
   }
 }
 polygon([[830,-78],[3470,-125],[3548,370],[3180,599],[3232,1487],[3022,1558],[2715,1320],[2373,1530],[2300,1740],[1540,1730],[1528,2034],[1094,2190],[928,1480],[618,1480],[546,476],[857,449]],'#baa77d');
 polygon([[1547,1508],[2400,1580],[2330,1762],[2210,1923],[2112,2084],[1674,2092],[1536,1895]],'#c9ae7c');
 polygon([[265,232],[564,212],[566,596],[262,607]],'#bca87a');
 polygon([[1210,1932],[1550,1821],[1553,2009],[1392,2087],[1375,2268],[1258,2270]],'#baa579');
 polygon([[3531,173],[3750,103],[4077,135],[4133,283],[3951,630],[3561,405]],'#bfaa84');
 for(let [x,z,w,d,t,detail=0,h=0] of [
   [45,258,122,675,5],[184,268,93,676,2],[519,74,584,237,3],[689,329,267,306,4,1],
   [167,870,132,421,6,1],[324,858,89,438,3,1],[444,868,111,463,0,1],[534,960,50,270,5],
   [224,1264,183,343,2,1],[404,1270,162,327,6,1],[544,1277,95,337,3,1],
   [239,1666,151,434,1,1],[385,1675,93,424,6],[539,1657,171,394,4,1],
   [763,1285,132,126,3],[782,924,186,95,2],[364,1934,515,73,5],
   [3633,811,303,428,4,1],[3900,848,198,650,3],[4208,803,356,721,6,0,1],
   [4260,1384,433,385,1,1,1],[3892,1466,277,248,0,1,1],[3635,1394,205,419,3,1],
   [3662,1854,304,435,2],[3946,1929,186,573,5,1],[4296,1923,235,690,6,0,1],
   [3192,1898,422,365,3],[2790,1961,249,328,2],[2540,1956,210,397,5,0,1],
   [1710,2221,432,194,3,1,1],[2058,2195,252,236,5],[2864,2200,406,225,1,0,1]
 ])field(x,z,w,d,t,detail?7.8:8.6,!!detail,!!h);
 field(1646,1952,165,154,3,8,false);
 field(1969,1858,180,93,4,8,false,true);
 // Four narrow poly tunnels in the farm plots
 for(let [x,z,L] of [[139,252,623],[257,856,426],[40,181,283],[156,192,602]]){
  let p=at(x,z,A);
  box(...p(0,0,3.2),12,L,6.4,'#b9c6b0',A,.63);
  for(let u=-L/2;u<L/2;u+=20)box(...p(0,u,6.6),12.4,1.3,.94,'#8d9889',A)
 }
 for(let i=0;i<16500;i++)patch(range(160,3980),range(-20,2100),range(1,7),range(.8,3),A,pick(['#f4dbab30','#91681f21','#78802a29']))
}
const lanes=[
 [22,[[1190,553],[1470,479],[1640,435],[1850,368],[2010,347],[2350,341],[2550,313],[2725,281],[2900,235],[3020,193],[3270,83],[3536,-36]]],
 [19,[[1762,396],[1780,510],[1803,685],[1801,910],[1825,1120]]],
 [17,[[2060,355],[2130,660],[2264,1280]]],
 [16,[[2347,338],[2380,500],[2415,632],[2456,778]]],
 [14,[[2304,650],[2324,822],[2353,973],[2404,1205],[2420,1372],[2535,1390]]],
 [21,[[2676,-112],[2735,288],[2890,910],[3080,1670]]],
 [13,[[2031,346],[1993,70],[1969,-202]]],
 [14,[[1555,438],[1531,194],[1517,87],[1517,-108]]],
 [17,[[1997,162],[2574,114],[2722,99]]],
 [19,[[1240,1846],[1372,1829],[1847,1787],[2011,1787],[2193,1737],[2651,1711],[3073,1675],[3617,1637],[4140,1598],[4782,1540]]],
 [18,[[3259,208],[3450,53],[3737,-86]]],
 [20,[[3612,146],[3786,248],[3891,352],[3981,401],[4051,320],[3960,228],[3865,113],[3807,-99]]],
 [18,[[3530,223],[3590,260],[3769,351],[3933,444]]],
 [16,[[-480,665],[258,614],[559,597],[862,589],[1031,579]]],
 [10,[[515,592],[538,793],[580,1239],[645,1887]]],
 [17,[[-410,1956],[617,1882],[1183,1844]]],
 [11,[[701,1652],[979,1644],[980,1860]]]
];
function streetGrid(){
 g.lineCap='round';g.lineJoin='round';
 for(const [size,p] of lanes){
  path(p,'#86704777',size+6);path(p,'#bd9c71',size+3);path(p,'#d9c096',size);
  if(size>13)path(p,'#e4cfa9',size*.66)
 }
 // Rail corridor at the northeast corner
 const rail=[[3620,-194],[4038,55],[4315,223],[4640,404]];
 path(rail,'#766447',38);path(rail,'#a38a6b',32);
 for(let i=1;i<rail.length;i++){
  let [x,z]=rail[i-1],[u,v]=rail[i],a=Math.atan2(v-z,u-x),pt=at(x,z,a),L=Math.hypot(u-x,v-z);
  for(let t=0;t<L;t+=9)box(...pt(t,0,1),2.8,19,2,'#6f5540',a);
  for(let r of [-1,1])box(...pt(L/2,r*5.5,2.5),L,1.6,1.6,'#958a79',a)
 }
}
function school(){
 g.save();g.translate(359,413);g.rotate(-3*rad);
 const oval=(w,d,c)=>{g.beginPath();g.roundRect(-w/2,-d/2,w,d,w/2);g.fillStyle=c;g.fill()};
 oval(77,164,'#983f28');for(let k=0;k<4;k++){oval(74-k*5,161-k*5,'#f4e4c3');oval(73-k*5,160-k*5,'#b95939')}
 oval(54,141,'#528052');g.strokeStyle='#f3f1cb';g.lineWidth=1;g.strokeRect(-21,-44,42,88);
 path([[-21,0],[21,0]],'#f6edce',1);g.beginPath();g.arc(0,0,10,0,TAU);g.stroke();
 for(let s of [-1,1])g.strokeRect(-10,s*44,20,-s*10);
 g.restore();
 const p=at(359,413,-3*rad);
 for(let s of [-1,1]){
   for(let r of [-1,1])rod(p(r*6,s*44,0),p(r*6,s*44,6),.6,.6,'#fffce8');
   rod(p(-6,s*44,6),p(6,s*44,6),.6,.6,'#fffce8')
 }
}
const pools=[
 [[1659,682],[1700,661],[1764,670],[1801,688],[1811,738],[1801,846],[1758,865],[1700,876],[1681,835],[1678,770]],
 [[1635,1220],[1702,1177],[1763,1156],[1818,1178],[1795,1226],[1739,1242],[1663,1269],[1624,1262]],
 [[1602,1325],[1637,1297],[1688,1344],[1741,1370],[1748,1430],[1798,1466],[1812,1528],[1819,1603],[1777,1634],[1680,1662],[1654,1609],[1627,1537],[1580,1491],[1563,1469],[1512,1446],[1529,1394],[1587,1348]],
 [[2534,836],[2563,858],[2607,902],[2655,915],[2701,932],[2706,955],[2666,972],[2607,974],[2541,1002],[2513,970],[2509,916]],
 [[2383,1656],[2420,1574],[2469,1516],[2509,1478],[2545,1493],[2617,1483],[2656,1445],[2712,1463],[2808,1442],[2858,1390],[2896,1444],[2910,1518],[2934,1651],[2862,1668],[2796,1666],[2697,1643],[2648,1612],[2578,1632],[2492,1624]],
 [[3085,302],[3127,295],[3158,334],[3201,364],[3271,410],[3306,438],[3346,504],[3382,588],[3368,647],[3311,646],[3258,626],[3200,627],[3187,582],[3171,498],[3150,460],[3111,407]],
 [[2490,577],[2492,555],[2521,542],[2535,553],[2525,565],[2501,580]]
];
function within(x,z,poly){
 let inside=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const [u,v]=poly[i],[a,b]=poly[j];
  if((v>z)!==(b>z)&&x<(a-u)*(z-v)/(b-v)+u)inside=!inside
 }
 return inside
}
function pond(poly){
 obstacles.shore(poly);
 const line=[...poly,poly[0]];
 const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]),left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
 const depth=g.createLinearGradient(left,top,right,bottom);depth.addColorStop(0,'#71ad86');depth.addColorStop(.49,'#449582');depth.addColorStop(1,'#367982');
 path(line,'#819047',31);path(line,'#9d9d61',19);path(line,'#b9b076',10);
 polygon(poly,depth);
 g.save();g.clip();path(line,'#a6bd7955',48);path(line,'#90b77588',19);
 for(let i=0;i<(bottom-top)*(right-left)/290;i++){
  const x=range(left,right),z=range(top,bottom);
  patch(x,z,range(2,22),range(.5,1.6),-.08,pick(['#d2ebbd62','#367f7d70','#daf7e084','#c4e5d466']));
  if(i%5===0&&within(x,z,poly)){
    const r=range(2,8);
    face([[x-r,z,.65],[x+.4*r,z-.72,.65],[x+r,z,.65],[x,z+.69,.65]],'#93ccbc',null,noShadow)
  }
 }
 g.restore();
}
const footprints=homes.map(([x,z,w,d,a])=>[x,z,w/2,d/2,cos(a*rad),sin(a*rad)]);
function plantable(x,z,r){
 if(Math.abs(x-1056-.0773*z)<71||x<1240&&z>1897)return false;
 if(x>300&&x<407&&z>318&&z<511)return false;
 for(const [cx,cz,w,d,c,s] of footprints){
  const dx=x-cx,dz=z-cz;
  if(Math.abs(dx*c+dz*s)<w+r&&Math.abs(dz*c-dx*s)<d+r)return false
 }
 for(const [w,line] of lanes)for(let i=1;i<line.length;i++){
  const [u,v]=line[i-1],dx=line[i][0]-u,dz=line[i][1]-v,t=clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz),0,1);
  if((x-u-t*dx)**2+(z-v-t*dz)**2<(w*.5+r*.56)**2)return false
 }
 return !pools.some(p=>within(x,z,p))
}
function plant(x,z,h,full=true,slim=false){
 if(plantable(x,z,h*.22))tree(x,z,h,full,slim)
}
function greening(){
 // Natural banks and small clusters of reeds.
 for(let poly of pools){
  for(let i=0;i<poly.length;i++){
   const [x,z]=poly[i],[u,v]=poly[(i+1)%poly.length],L=Math.hypot(u-x,v-z);
   const s=within(x+(u-x)*.5+(v-z)/L,z+(v-z)*.5-(u-x)/L,poly)?-1:1;
   for(let j=0;j<L;j+=range(19,39)){
    let p=(t,r)=>[x+(u-x)*t/L+(v-z)*r*s/L,z+(v-z)*t/L-(u-x)*r*s/L];
    const [a,b]=p(j,range(13,34));
    if(random()<.84)plant(a,b,range(34,72),true,random()<.18);
    let [xx,zz]=p(j,5);
    const h=range(3.8,9.2);
    if(plantable(xx,zz,5)){
      spot(xx,zz,11);clump(xx,zz,h*.6,h,h,h*.87,pick(crowns));
      for(let k=0;k<4;k++){
       const [m,n]=p(j+k*2,range(-3,3));
       rod([m,n,0],[m+1,n,range(4,10)],.77,.3,pick(['#829340','#90a450','#bcc052']),3,noShadow)
      }
    }
   }
  }
 }
 function grove(x,z,w,d,gap,min,max,full=true){
  for(let i=0;i<w;i+=gap)for(let j=0;j<d;j+=gap){
   if(random()<.11)continue;
   const xx=x+i+range(-.43,.43)*gap,zz=z+j+range(-.44,.44)*gap;
   plant(xx,zz,range(min,max),full,random()<.19)
  }
 }
 for(let group of [
  [1450,1260,205,248,29,48,83],[1480,1480,118,172,36,49,84],[1650,1170,277,65,30,41,74],
  [1871,1222,147,241,31,47,82],[2088,1258,204,117,34,42,76],[1569,569,191,112,33,47,75],
  [1457,544,84,324,38,45,75],[1723,886,174,281,34,32,73],[1816,425,209,296,37,30,65],
  [2002,764,114,231,32,40,64],[2142,1003,83,180,35,43,60],[1976,137,67,144,33,51,81],
  [1983,927,216,137,41,41,74],[2371,415,190,151,31,40,76],[2468,806,141,177,32,44,57],
  [2510,1288,210,95,38,42,80],[2602,1019,128,241,32,45,74],[2584,593,95,95,34,45,66],
  [2351,1468,135,151,31,38,74],[3003,357,120,171,36,42,74],[3053,593,149,142,29,41,70],
  [3174,791,216,134,35,39,81],[3225,1164,85,149,29,47,69],[3374,265,157,346,33,45,91],
  [3485,85,373,132,34,45,91],[3539,210,90,159,38,50,81],[3855,80,86,159,31,42,80],
  [3554,333,81,185,36,32,79],[4065,29,136,151,36,48,70],[3970,415,110,212,35,31,60],
  [2240,1795,198,292,44,49,79,false],[2600,1900,543,120,41,44,72,false],[3270,1875,195,106,35,45,80,false],
  [1526,2026,719,52,33,41,71,false],[3050,1646,267,52,36,40,80,false],[700,1393,200,112,35,31,68],
  [681,1196,174,47,40,42,70],[761,699,125,43,37,38,57],[721,1644,237,52,35,39,62],
  [312,484,83,45,31,30,51],[501,552,42,82,24,28,43],[453,311,57,182,38,28,41],
  [1615,-72,463,88,28,35,61,false],[1223,79,763,46,41,36,62],[2088,94,560,47,41,41,68],[1947,99,180,78,36,33,51],[1511,222,415,60,39,38,64],[2171,289,548,55,38,41,60],[1785,1885,215,116,60,21,42],[1448,1836,115,166,38,29,52],[1587,1920,117,115,40,32,60],[2107,1781,122,191,52,27,48],[2845,-82,370,48,39,43,68,false]
 ])grove(...group);
 for(let [x,z,w,d,a] of yards){
   const p=at(x,z,a*rad);
   for(let j=0;j<3;j++){
    const [u,v]=p(range(-.42,.42)*w,range(-.35,.35)*d);
    plant(u,v,range(28,56))
   }
 }
 for(let [x,z,w,d,a,kind] of homes){
  if(x<1270||x>3310||kind==='block')continue;
  const p=at(x,z,a*rad),sign=pick([-1,1]);
  const [u,v]=p(sign*w*.42,d/2+range(14,26));
  if(random()<.72)plant(u,v,range(27,56));
  const [b,c]=p(-sign*w*.46,d/2+range(8,18));
  if(plantable(b,c,6)){
   spot(b,c,11);for(let i=0;i<3;i++)clump(b+i*4,c+range(-2,2),4,5,6,range(3,6),pick(crowns))
  }
 }
 for(let [x,z,dx,dz,spacing] of [[85,550,-42,-730,30],[181,541,-44,-749,37],[256,596,202,-10,32],[578,474,-41,-780,44],[232,622,98,1283,54],[557,629,107,1215,39],[3540,625,-87,438,41],[3510,868,37,751,49],[3778,575,43,588,39],[4079,192,518,303,37],[1590,1735,1412,-68,42],[2021,0,619,-53,34],[4120,57,449,272,32],[3185,-130,-2000,155,39]]){
   for(let i=0;i<Math.hypot(dx,dz);i+=spacing){
    const f=i/Math.hypot(dx,dz);
    plant(x+f*dx+range(-6,6),z+f*dz+range(-5,5),range(34,60),false,true)
   }
 }
 for(let i=0;i<680;i++){
   const x=range(-650,5020),z=pick([range(-844,-175),range(2445,3190)]);
   tree(x,z,range(41,85),false,random()<.57)
 }
}
function populate(){
 fields();streetGrid();townRoads();yards.forEach(courtyard);
 school();pools.forEach(pond);homes.forEach(townHouse);greening();townTraffic();
 for(const m of [...batches.keys()])bake(m);
 finishGround()
}
