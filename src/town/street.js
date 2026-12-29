// Plan in source pixels. The market street leans slightly east going south.
function townRoads() {
  const x = z => 1056 + z*.0773;
  const a = Math.atan2(1,.0773);
  const line = (d,start,end) => [[x(start)+d,start],[x(end)+d,end]];
  const concrete='#cdbda2', stone='#c1b194', edge='#aaa087', asphalt='#8c8c86';
  const white='rgba(253,244,214,.79)', yellow='#e8c26e';
  g.save();g.lineJoin='round';g.lineCap='butt';

  // Broad shop forecourts, narrower at the apartment blocks and the T junction.
  const west = [[908,-120],[921,160],[950,550],[962,795],[992,1012],[1005,1360],
    [1037,1600],[1058,1832],[1132,1862],[1152,1956],[1191,1981]];
  const east = [[1187,-120],[1209,176],[1190,208],[1216,440],[1224,546],[1264,940],
    [1270,1264],[1298,1570],[1328,1845],[1366,1979],[1388,2230],[1394,2330]];
  polygon([...west,[1228,2330],...east.reverse()],concrete);
  path(line(-6,-805,1830),stone,124);
  path(line(0,-805,1830),'#b5ac98',97);
  path(line(0,1780,2050),stone,107);
  path(line(0,1870,3050),stone,112);
  // Leave the entrances from the lanes open between the tree beds.
  for(const [s,start,end] of [[-1,-515,523],[1,-515,524],[-1,604,1144],[1,607,1132],
    [-1,1198,1502],[1,1195,1494],[-1,1544,1798],[1,1542,1804]]) {
    const p = line(s*37.6,start,end);
    path(p,'#9a927f',14);path(p,'#ded2b9',12);path(p,'#a6a268',10);
    for(let z=start+14;z<end-7;z+=39) {
      const xx=x(z)+s*37.6;
      patch(xx,z,8,10,a,'#8e884d');
      patch(xx,z,2.5,10,a,'#ccc4a8');
    }
  }
  // Separating the sidewalk and the carriageway also leaves a bicycle shoulder.
  path(line(0,-805,1842),edge,64);
  path(line(0,-805,1842),'#d4c8b0',61);
  path(line(0,-805,1842),'#aba699',57);
  path(line(0,-805,2040),'#8e908c',46);
  path(line(0,-805,2040),asphalt,41);
  polygon([[x(1804)-23,1804],[x(1804)+23,1804],[x(2022)+38,2022],
    [x(3050)+38,3050],[x(3050)-38,3050],[x(2022)-38,2022]],asphalt);

  // The highway has two distinct carriageways and a tapered, planted median.
  const top=[[-810,1996],[445,1996],[648,1998],[944,1990],[1080,1984],[1126,1981],
    [1149,1972],[1165,1954],[1174,1921]];
  const bottom=[[-810,2168],[881,2168],[937,2172],[992,2187],[1044,2209],[1090,2237],
    [1131,2271],[1171,2317],[1200,2375]];
  const tarmac='#787c7c';
  for(const pts of [top,bottom])path(pts,'#b5ad97',10);
  polygon([...top,[x(2025)-7,2025],[x(2310)-7,2310],...bottom.slice().reverse()],tarmac);
  polygon([[-810,2082],[628,2082],[969,2060],[1114,2063],[1196,2139],[1211,2314],...bottom.slice().reverse()],'#808280');
  // A gentle merge between the two asphalt tones.
  polygon([[1062,1988],[1154,1971],[1174,1921],[1209,2012],[1221,2240],[1200,2375],
    [1152,2294],[1092,2164],[1054,2122]],'#828482');
  for(const pts of [top,bottom])path(pts,white,1.7);
  const island = [[1056,2155],[1153,2150],[1160,2155],[1168,2276],[1144,2239],
    [1114,2204],[1083,2180],[1055,2164],[1056,2155]];
  polygon(island,'#bcb6a0');path(island,'#e0d8c3',3.8);
  const median=[[-810,2069],[646,2069],[870,2056],[914,2056],[920,2060],[916,2065],
    [658,2093],[-810,2093]];
  polygon(median,'#79874c');path(median,'#d3c8aa',3.1);
  for (const d of [-36,-9,22,51]){
    for(let u=-805;u<(d<0?1052:942);u+=35){
      const dz=d<0 ? -.025*Math.max(0,u-645):0;
      patch(u,2082+d+dz,16,1.55,dz<0?-.025:0,white);
    }
  }
  for (const d of [-19,19])path(line(d,-805,1805),white,1.45);
  path(line(0,-805,1933),yellow,1.35);
  path(line(0,2164,3050),yellow,1.65);
  path([[x(1805)+19,1805],[x(2030)+34,2030],[x(3050)+34,3050]],white,1.65);
  path([[x(1805)-19,1805],[1174,1921]],white,1.65);
  path([[1168,2276],[1200,2375],[x(3050)-34,3050]],white,1.6);
  for(let z=2216;z<3050;z+=33)patch(x(z)+17,z,14,1.4,a,white);
  for(let z=2392;z<3050;z+=33)patch(x(z)-17,z,14,1.4,a,white);
  // Flecks in the paving and the tire tracks sit on the ground texture only.
  for(const d of [-14,-5,5,14])path(line(d,-805,1788),'#52524f14',2.6);
  for(let i=0;i<2200;i++){
    const z=range(-400,1900);
    patch(x(z)+range(-60,57),z,range(.8,3.8),range(.5,1.75),a,pick(['#4b453823','#fff4ca26']));
  }
  g.restore();
}

function townTraffic() {
  const X = z => 1056+.0773*z, A = Math.atan2(1,.0773);
  const paints=['#e8e6da','#eceee7','#fcf6e8','#e4e3dc','#aaaead','#3a515d','#47555e','#ad4935'];
  const tire='#333634', glass='#415863', iron='#707977';
  function lamp(x,z,a,s,h=52){
    const p=at(x,z,a);
    spot(x,z,5,.34);
    rod(p(0,0),p(0,0,h),1,.56,'#9fa9a8',6);
    rod(p(0,0),p(0,0,6),1.52,1.27,'#587177',6);
    for (const sign of s?[s]:[-1,1]){
      rod(p(0,0,h-.6),p(0,sign*10,h+2.8),.54,.43,iron,5);
      box(...p(0,sign*11.6,h+2.8),2.6,5.6,1.1,iron,a);
      box(...p(0,sign*11.6,h+2.05),2.2,5,.54,'#fff4cb',a);
    }
  }
  // The two rows have gaps at entrances, with bigger trees near the north end.
  for (const [s,zs] of [
    [-1,[-260,-164,-83,3,68,112,172,211,259,310,352,405,466,506,620,692,761,
      835,896,979,1025,1090,1120,1210,1265,1309,1362,1413,1466,1556,1598,1660,1707,1758]],
    [1,[-243,-114,-28,47,92,184,245,299,376,438,483,624,691,744,781,874,948,1006,
      1061,1114,1216,1307,1361,1427,1472,1558,1594,1670,1718,1785]]
  ])for(const z of zs){
    const large=(s===-1&&((z>150&&z<510)||(z>1200&&z<1500)))||(s===1&&z===1216);
    tree(X(z)+s*37.6,z,large?range(50,67):range(27,44),large,!large&&random()<.43);
  }
  for(const [z,s] of [[-86,1],[139,-1],[333,1],[493,-1],[654,1],[798,-1],[920,1],
    [1050,-1],[1248,1],[1396,-1],[1628,1],[1793,-1],[1954,1],[2210,1]]){
    lamp(X(z)+s*(z>1900?45:33),z,A,s);
  }
  for(let x=-460;x<1143;x+=range(28,38)){
    const z=1960-.061*Math.max(x,0);
    tree(x,z+range(-7,7),range(33,52),false,true);
    if(random()<.72)tree(x+8,z+29+range(-5,6),range(28,47),false,false);
  }
  const medianLamps = [-395,-151,93,337,581,825];
  for(let x=-502;x<822;x+=17) {
    const z=2081-Math.max(0,x-637)*.076;
    if(medianLamps.some(l=>Math.abs(l-x)<8))continue;
    if(x<636||random()<.53)tree(x,z,range(16,27),false,true);
  }
  for(const x of medianLamps)lamp(x,2081-Math.max(0,x-637)*.076,0,0,64);

  // Fabric roofs, slender legs and a counter with three produce trays.
  function stand(x,z,east,col) {
    const a=A+(east?0:Math.PI), p=at(x,z,a);
    obstacles.add(x,z,18,22,18,5,a,true);
    const b=(u,v,y,w,d,h,c)=>box(...p(u,v,y),w,d,h,c,a);
    occlude(x,z,19,14,a,.52,6);
    for(const side of [-1,1]){
      for(const end of [-1,1])b(side*9.4,end*7.7,7.75,.63,.63,15.5,'#97744c');
      const u=side*11;
      face([p(-u,-side*9,15.5),p(u,-side*9,15.5),p(0,0,20.4)],col);
      face([p(u,-side*9,15.5),p(u,side*9,15.5),p(0,0,20.4)],col);
      b(side*10.6,0,14.95,.8,17.9,1.42,col);
      b(0,side*8.6,14.95,22,.8,1.42,col);
    }
    b(0,5,2.85,16.7,6,5.7,'#b3834c');
    b(0,5,5.7,17.6,6.8,.87,'#e7c28a');
    for(let i=-1;i<=1;i++)b(i*5.5,5,6.45,5.2,5.7,.98,pick(['#ce6a40','#829f4a','#eac265']));
  }
  for(const [x,z,n,s] of [[1162,480,2,1],[1175,818,2,1],[1057,850,4,0],[1031,896,2,0],
    [1037,1143,1,0],[1108,1615,1,0],[1236,1636,1,1],[1247,1860,2,1],[1293,1975,4,1],[1311,2087,2,1]]){
    for(let i=0;i<n;i++)stand(x+i*1.84,z+i*24,s,pick(['#d65032','#dd7533','#c8442d','#dfa347','#db633e','#bb4740']));
  }

  // Each axle is one dark cylinder through the body. The window band has a
  // sloping windscreen but needs only four side faces.
  function vehicle(x,z,a,kind='car',color=pick(paints)){
    const p=at(x,z,a), b=(u,v,y,w,d,h,c)=>box(...p(u,v,y),w,d,h,c,a);
    const truck=kind==='truck', van=kind==='van';
    const L=truck?36:van?15.1:13.7, D=truck?7.85:5.56, wheel=truck?3.1:2.05;
    const axles=truck?[-28,-20,12,27.5]:[-L+4.9,L-4.9];
    occlude(x,z,2*L-3,2*D-1,a,.63,4);
    for(const u of axles)rod(p(u,-D-.32,wheel),p(u,D+.32,wheel),wheel,wheel,tire,8);
    const h=truck?9.2:van?6.8:6.1, top=truck?16.8:van?12:9.45;
    const front=truck?33.8:van?12.7:8,back=truck?17.4:van?-14:-9.5;
    const offset=van?.85:truck?1.2:3.5;
    if(truck){
      b(0,0,5.4,70,14,3.3,'#4d5050');
      b(26,0,6.8,19,15.4,5.4,color);
      const load=pick(['#a9593e','#a3584a','#637f8b','#ba7154','#c5bdab','#8e5f48']);
      b(-10,0,12.5,50.5,15.6,12.4,load);
      b(-10,0,18.7,50.7,15.75,1.1,tint(load,1.12));
      for(const s of [-1,1])for(const u of [-34,-10,14])b(u,s*7.86,12.4,.72,.36,12.1,tint(load,.75));
    }else b(0,0,(h+2.27)/2,2*L,D*2,h-2.27,color);
    const ring=(lo,hi,v,y)=>[p(lo,-v,y),p(hi,-v,y),p(hi,v,y),p(lo,v,y)];
    const bottom=ring(back,front,D-.13,h),roof=ring(back+offset*.67,front-offset,D-.72,top);
    for(let i=0;i<4;i++)face([bottom[i],bottom[(i+1)%4],roof[(i+1)%4],roof[i]],glass);
    const w=front-back-offset*1.67;
    b(front-offset-w/2,0,top,w+.38,D*2-1.05,1.08,color);
    b(L-.06,0,wheel+1.2,.6,D*2,.86,iron);
    for(let sign of [-1,1]){
      b(L-.19,sign*(D-1.54),h-1.36,.62,2.4,1.23,'#f4e3a2');
      b(-L+.26,sign*(D-1.5),truck?5.5:h-1.31,.86,2.1,1.08,'#b4492e');
      if(!truck)b(van?3:-1.8,sign*(D-.42),(h+top)/2,.83,.57,top-h,color);
    }
  }
  for(const [z,s,kind] of [[-187,1],[33,-1],[91,1],[315,1],[407,1,'van'],[536,-1],[613,-1],
    [712,1],[801,1],[884,-1],[971,1],[1066,-1],[1131,1],[1264,-1,'van'],[1366,1],[1485,1],
    [1606,-1],[1715,-1],[1825,1],[1898,1],[2064,-1,'van'],[2175,1],[2325,1],[2426,-1,'van']]){
    vehicle(X(z)+s*(z>1950?13:9.5),z,A+(s>0?Math.PI:0),kind);
  }
  // Nose-in parking, on the shop side of the tree strips.
  for(const [z,s,n] of [[57,1,2],[88,-1,1],[205,1,2],[371,-1,3],[495,-1,2],[618,-1,4],[630,1,1],
    [710,-1,3],[959,-1,2],[1008,1,2],[1107,-1,2],[1221,-1,3],[1330,-1,2],[1435,1,3],
    [1490,-1,1],[1562,1,2],[1706,-1,3],[1748,1,2]]) {
    for(let i=0;i<n;i++){
      const zz=z+i*15;
      vehicle(X(zz)+s*57,zz,A-Math.PI/2+(s>0?Math.PI:0)+range(-.08,.08));
    }
  }
  for(const [x,z,truck] of [[-151,2008,1],[87,2012,1],[228,2009],[467,2009,1],[554,2010,1],
    [693,2006],[815,2003,1],[965,1999],[1040,2024],[441,2034],[666,2034],[267,2060],[610,2053],
    [76,2054,1],[709,2051,1],[803,2046,1],[913,2041,1],[1001,2042],[376,2107,1],[548,2108,1],
    [845,2088,1],[963,2080],[1062,2084],[480,2120],[610,2134],[220,2155,1],[618,2156],[781,2155,1],[874,2155]]){
    const westbound=z<2070;
    const heading=westbound?Math.PI-(x>630?.026:0):z<2100?-.082:0;
    vehicle(x,z,heading,truck?'truck':'car',truck?pick(['#a84a39','#c76646','#e5dec7','#567787']):pick(paints));
  }
}
