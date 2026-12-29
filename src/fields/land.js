// The original pixels are the ground coordinates for the houses and fields.
const tunnel=[1561,281,-84];
function farmland(){
 g.fillStyle='#999a56';g.fillRect(ox,oz,extent,extent);
 const grid=at(891,515,A);
 for(let i=-10;i<=10;i++){
   for(let v=-2240;v<2210;){
     const d=range(180,396),[x,z]=grid(i*218,v+d/2);
     if(x<130||x>1700||z-d/2<0||z+d/2>990){
       field(x,z,212,d-7,pick([0,1,2,2,3,4,4,5,6]),range(5.5,8),false,random()<.3);
     }
     v+=d;
   }
 }
 // Warm soil in the village, greener verges and shelter belts at its edge.
 polygon([[-23,-80],[604,-80],[628,146],[1071,176],[1256,189],[1233,385],
          [1550,438],[1540,508],[1468,528],[1451,663],[1286,807],[1180,834],
          [1172,574],[1042,559],[1008,1035],[-60,1044]],'#bba574');
 polygon([[623,-82],[1303,-52],[1273,198],[615,156]],'#849647');
 polygon([[1269,-43],[1900,-17],[1884,535],[1224,419]],'#758943');
 polygon([[1021,559],[1190,573],[1174,826],[1282,820],[1283,647],[1459,648],
          [1493,443],[1869,504],[1835,1183],[981,1081]],'#7d9045');
 patch(1417,560,105,212,5*rad,'#b29b74');
 patch(1485,329,42,215,6*rad,'#b49a62');
 patch(1561,284,137,85,6*rad,'#b5a473');
 for(const [x,z,w,d,a] of [
   [52,137,52,301,2],[339,181,157,58,-9],[209,554,114,136,4],
   [77,692,137,112,4],[232,809,33,94,4],[210,961,71,69,4],
   [550,552,49,110,4],[627,682,51,116,4],[693,962,300,174,5],
   [733,174,589,42,4],[1341,314,199,196,6],[1334,821,116,342,5],
   [1406,705,116,119,6],[1189,963,140,144,6],[1789,370,160,186,8]
 ])patch(x,z,w,d,a*rad,'#758544');
 // Narrow plots north of the houses. Each angle follows its own boundary.
 const plots=[
   [718,59,170,174,5,4],[897,42,160,88,4,3,1],[1104,51,235,89,3,3,1],
   [931,133,209,71,5,3,1],[1139,143,196,70,2,3,1],[1191,205,81,33,6,3,1],
   [1491,45,373,113,6,4,1],[1733,40,91,100,1,6],
   [1378,164,209,91,3,4,1],[1639,184,302,96,5,4,1],[1827,207,66,95,2,4,1],
   [1577,378,181,109,4,8],[1659,278,68,78,2,7],
   // Vegetable patches around the southern courtyards.
   [54,430,59,91,3,6],[230,453,40,60,2,6],[216,957,52,56,5,6,1],
   [627,679,46,104,5,4],[808,872,94,45,2,4],[964,723,85,81,6,5],
   [1109,626,148,104,2,5,1],[1096,793,155,210,5,5],[1054,958,87,102,6,5],
   [1201,904,58,128,3,5],[1318,489,28,62,4,5],
   // Two long eastern strips and the small cross-furrows below them.
   [1607,623,114,249,3,7],[1712,636,87,250,2,7],[1814,655,98,255,5,7],
   [1513,572,45,144,6,7],[1619,832,349,63,5,7,1],[1625,884,364,30,4,7,1],
   [1632,947,378,78,1,7,1],[1763,1028,216,45,6,7,1],[1508,1016,279,47,3,7,1]
 ];
 for(const [x,z,w,d,type,angle,horizontal] of plots){
   field(x,z,w,d,type,range(5.6,7.5),true,!!horizontal,angle*rad);
 }
 // Seedlings planted in parallel lines at the top right.
 const row=at(1491,45,4*rad);
 for(let i=-4;i<=4;i++)for(let j=-16;j<=16;j++){
   if(random()<.045)continue;
   const [x,z]=row(j*11+range(-.8,.8),i*12.3),r=range(2.5,4.4);
   spot(x,z,r*1.34);
   clump(x,z,r*.91,r,r,r*1.25,pick(crowns));
 }
 for(const track of [
   [[1460,442],[1474,409],[1484,309],[1507,280]],
   [[1475,416],[1471,448],[1456,652],[1411,782],[1392,998]],
   [[1452,766],[1619,784],[1843,812]],[[1033,679],[1182,691]],
   [[1249,125],[1306,108],[1458,109],[1794,133]],
   [[612,143],[823,160],[1050,176],[1238,190]]
 ]){
   path(track,'#937f49',8);path(track,'#c3a56e',5.4);
 }
 for(let i=0;i<26000;i++){
   const x=range(-300,2100),z=range(-480,1450),r=range(.9,6.8);
   patch(x,z,r,r*.5,A,pick(['#f5d27219','#f7f6b216','#302f0710','#3e371611']));
 }
}

function forest(){
 const [tx,tz,ta]=tunnel;
 const roofs=[...homes,[tx,tz,63,116,ta]].map(([x,z,w,d,a])=>[x,z,w*.5,d*.5,cos(a*rad),sin(a*rad)]);
 const lanes=[];
 for(const [w,pts] of paths)for(let i=1;i<pts.length;i++){
   const [x,z]=pts[i-1],dx=pts[i][0]-x,dz=pts[i][1]-z;
   lanes.push([x,z,dx,dz,dx*dx+dz*dz,w*.5]);
 }
 function clear(x,z,margin){
   for(const [u,v,w,d,c,s] of roofs){
     const dx=x-u,dz=z-v;
     if(Math.abs(dx*c+dz*s)<w+margin&&Math.abs(dz*c-dx*s)<d+margin)return false;
   }
   for(const [u,v,dx,dz,len2,r] of lanes){
     const t=clamp(((x-u)*dx+(z-v)*dz)/len2,0,1);
     if((x-u-t*dx)**2+(z-v-t*dz)**2<(r+margin*.63)**2)return false;
   }
   return true;
 }
 function plant(x,z,h,slim=false,detail=true){
   if(!clear(x,z,h*(slim?.16:.235)))return false;
   tree(x,z,h,detail,slim);
   return true;
 }
 function grove(x,z,w,d,a,step,lo,hi,slim=false,detail=true){
   const p=at(x,z,a*rad);
   for(let u=0;u<w;u+=step)for(let v=0;v<d;v+=step){
     if(random()<.064)continue;
     const [xx,zz]=p(u+step*range(-.32,.32),v+step*range(-.32,.32));
     plant(xx,zz,range(lo,hi),slim,detail);
   }
 }
 function line(x,z,x1,z1,spacing,lo,hi,slim=true,detail=true){
   const n=Math.max(1,Math.round(Math.hypot(x1-x,z1-z)/spacing));
   for(let i=0;i<=n;i++){
     const t=i/n;
     plant(x+(x1-x)*t+range(-5,5),z+(z1-z)*t+range(-5,5),range(lo,hi),slim,detail);
   }
 }
 // Large stands at the road bend, among the houses and along field margins.
 grove(1285,242,152,164,6,30,54,89);
 grove(1334,247,56,133,6,25,50,80,true);
 grove(1731,268,148,176,7,32,47,86);
 grove(1297,678,83,380,5,26,48,83,true);
 grove(1387,673,70,104,6,28,51,84);
 grove(1128,923,121,146,4,32,56,90);
 grove(1597,950,96,69,7,33,46,71);
 grove(591,914,210,155,5,32,48,91);
 grove(154,506,96,92,4,28,45,70);
 grove(69,660,94,90,3,27,38,73);
 grove(529,529,48,67,4,26,34,64,true);
 grove(628,6,183,71,4,34,40,69);
 grove(895,-17,331,56,4,29,54,79);
 grove(307,170,97,40,-8,29,33,57);
 for(const row of [
   [48,5,62,274,25,45,75],[211,118,218,223,24,42,68],[236,394,249,480,24,34,61],
   [456,163,775,184,31,34,58],[817,174,1027,190,26,28,58],
   [1232,-18,1230,111,23,43,68],[1471,209,1443,396,26,46,75],
   [1468,481,1436,676,26,41,77],[1490,720,1662,776,35,35,64,false],
   [1770,513,1742,768,32,31,48],[1394,788,1365,1060,26,48,88],
   [1182,807,1176,890,24,37,55],[638,640,631,709,26,46,60],
   [225,781,219,849,24,33,53],[396,780,398,845,24,35,47],[758,614,749,676,22,32,58]
 ])line(...row);
 for(const [x,z,h] of [
   [129,251,47],[229,307,35],[355,110,41],[507,105,40],[528,301,44],[650,343,41],
   [825,350,34],[1145,337,49],[253,606,50],[387,703,39],[501,693,45],[508,712,31],
   [751,515,45],[816,517,56],[843,525,38],[810,682,49],[741,803,53],[964,719,30],
   [1154,501,45],[1248,616,38],[1437,442,41],[1538,731,65],[1647,702,31],[1587,783,47],
   [1210,93,52],[1070,51,50],[1693,87,48],[1587,957,59],[481,992,62],[792,988,46]
 ])plant(x,z,h);
 function hedge(x,z,r){
   if(!clear(x,z,r))return;
   spot(x,z,r*1.55);
   clump(x,z,r*.62,r*1.2,r,r*.98,pick(crowns));
 }
 for(const [x,z,w,d,a] of yards){
   const p=at(x,z,a*rad);
   if(random()<.49){
     for(let i=0;i<6;i++){
       const [u,v]=p(w*pick([-.34,.34]),d*range(.02,.36));
       if(plant(u,v,range(28,45)))break;
     }
   }
   for(let k=0;k<2;k++){
     const [u,v]=p(pick([-.35,.35])*w,range(-.27,.38)*d);
     for(let j=0;j<4;j++)hedge(u+range(-6,6),v+range(-5,5),range(3,7));
   }
 }
 for(const [x,z,x1,z1] of [
   [629,157,1017,184],[1260,394,1438,413],[1262,211,1238,386],[1467,234,1710,255],
   [1360,647,1436,660],[1460,625,1443,752],[1509,764,1689,786],
   [1023,578,999,879],[1050,570,1172,576],[1177,689,1162,830],[1283,678,1263,875],
   [558,874,819,903],[40,364,35,476],[239,480,246,617],[441,750,424,856]
 ]){
   const n=Math.ceil(Math.hypot(x1-x,z1-z)/6);
   for(let i=0;i<n;i++)hedge(x+(x1-x)*i/n+range(-4,4),z+(z1-z)*i/n+range(-4,4),range(3.5,8));
 }
 // Low-detail surroundings visible from oblique viewpoints beyond the photo.
 for(let i=0;i<5;i++){
   const z=-175-i*161;
   line(-280,z,2250,z+160,range(33,57),36,81,random()<.6,false);
 }
 for(const x of [-460,-192,-79,1900,2165])line(x,-170,x-45,1260,38,42,87,true,false);
 grove(-96,1097,2010,137,4,54,48,85,false,false);
}
function populate(){
 farmland();roads();
 yards.forEach(courtyard);homes.forEach(home);
 greenhouse(tunnel[0],tunnel[1],tunnel[2]*rad);
 forest();addStreetDetails();
 for(const m of [...batches.keys()])bake(m);
 finishGround();
}
