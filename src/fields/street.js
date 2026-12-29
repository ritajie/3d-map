// Centre lines in the source image. The first one is the through road.
const paths = [
  [23,[[-1080,97],[-400,222],[-121,278],[0,304],[83,317],[138,327],
    [203,343],[238,350],[355,354],[462,363],[543,363],[730,374],
    [810,378],[897,388],[1028,395],[1167,405],[1238,414],[1370,426],
    [1462,440],[1542,453],[1680,476],[1802,491],[2024,527],[2870,668]]],
  // Northern fork and farm access.
  [17,[[151,-840],[206,-176],[218,0],[224,72],[244,154],[258,216],[269,286],[269,351]]],
  [9,[[244,159],[278,149],[325,146],[376,134],[424,129]]],
  [10,[[1231,412],[1239,298],[1244,230],[1254,168],[1255,124],[1249,65],[1250,-93],[1281,-702]]],
  // Two southbound lanes and the courtyards between them.
  [20,[[285,352],[282,428],[282,576],[274,636],[273,705],[268,785],
    [266,879],[265,992],[263,1175],[236,1852]]],
  [15,[[918,390],[907,462],[897,585],[889,703],[883,787],[875,876],
    [870,992],[843,1347],[823,1830]]],
  [13,[[228,347],[218,403],[215,466]]],
  [11,[[-920,545],[-118,607],[0,619],[147,631],[239,636],[275,637]]],
  [10,[[93,860],[180,870],[238,877],[266,882]]],
  [10,[[546,363],[542,406],[536,503]]],
  [9,[[692,372],[682,461],[673,567],[664,632],[654,738],[642,888]]],
  [12,[[410,1330],[425,990],[424,901],[433,769],[441,748],[468,740],[589,744]]],
  [8,[[1049,396],[1045,472],[1031,566]]],
  [8,[[1204,409],[1194,474],[1191,591],[1181,740]]],
  [10,[[1347,424],[1342,500],[1338,563],[1334,640]]],
  [12,[[1340,502],[1358,539],[1354,591],[1335,619]]],
  [14,[[266,960],[296,959]]],
];

function roads(){
  g.save();g.lineJoin='round';g.lineCap='round';
  // Paint all shoulders first so side-road mouths stay open.
  for(const [w,p] of paths)path(p,'#77643361',w+4.4);
  for(const [w,p] of paths)path(p,'#af976b',w+2.3);
  for(const [w,p] of paths)path(p,'#c9ae84',w);
  for(const [w,p] of paths)path(p,w>=15?'#d8bd94':'#d1b88f',w-2.8);
  for(const [w,points] of paths){
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[ex,ez]=points[i];
      const a=Math.atan2(ez-z,ex-x),l=Math.hypot(ex-x,ez-z),p=at(x,z,a);
      for(let k=0;k<l*w*.043;k++){
        const [u,v]=p(range(0,l),range(-.47,.47)*w);
        patch(u,v,range(.65,3.5),range(.32,1.16),a,pick(['#8a713428','#f7e5bc4a','#bf995538']));
      }
      if(w>=15)for(const s of [-1,1]){
        const r=s*w*.22;
        path([p(0,r),p(l,r)],'#9874451f',1.77);
      }
    }
  }
  g.restore();
}

function addStreetDetails(){
  const street=paths[0][1];
  function along(x,offset,reverse=false){
    const i=street.findIndex(p=>p[0]>x);
    const [ax,az]=street[i-1],[bx,bz]=street[i];
    const t=(bz-az)/(bx-ax),a=Math.atan(t);
    return [x,az+(x-ax)*t+offset/Math.cos(a),a+(reverse?Math.PI:0)];
  }
  // Crossarms and a pair of slightly sagging wires beside the main road.
  let last;
  [-152,44,211,412,617,826,1018,1209,1407,1606,1812,2015].forEach((x,i)=>{
    const [xx,z,a]=along(x,-10.7),p=at(xx,z,a),height=49+i%3;
    const b=(u,v,y,w,d,h,c)=>box(...p(u,v,y),w,d,h,c,a);
    spot(xx,z,4,.43);
    rod(p(0,0,0),p(0,0,height),1.07,.66,'#b6afa0',7);
    rod(p(0,0,0),p(0,0,7),1.19,1.08,'#575345',7);
    for(const y of [1.7,5.2])rod(p(0,0,y),p(0,0,y+1.24),1.21,1.17,'#dfaa4c',7);
    b(0,.5,height-1.2,1,9,.86,'#60645f');
    const next=[-2.96,3.96].map((v,j)=>{
      b(0,v,height,.91,1.1,1.62,'#535e5a');
      b(0,v,height+.55,1.25,1.25,.53,'#c4cdc0');
      const end=p(0,v,height+.9);
      if(last){
        const start=last[j];
        let q=start;
        for(let k=1;k<=8;k++){
          const t=k/8,r=end.map((v,index)=>start[index]+t*(v-start[index]));
          r[2]-=4*t*(1-t)*(5.2+j*.7);
          rod(q,r,.165,.165,'#414645',4);
          q=r;
        }
      }
      return end;
    });
    last=next;
    if(i%2 && x>0 && x<1460){
      rod(p(0,0,34),p(0,7.5,37.4),.48,.36,'#7c8584');
      b(0,8.35,37.44,2.05,4,.9,'#798687');
      b(0,8.45,36.88,1.6,3.4,.4,'#f9eac2');
    }
  });

  // Narrow village lanes: short pickups and small vans, dimensions in pixels.
  function car([x,z,a],kind,paint){
    const p=at(x,z,a),b=(u,v,y,w,d,h,c)=>box(...p(u,v,y),w,d,h,c,a);
    const pickup=kind==='pickup',van=kind==='van';
    const L=pickup?13.5:van?12.7:11.35,D=4.6,h=5.28;
    const back=pickup?1.8:van?-11.5:-7.4,front=pickup?10.9:van?10.7:7;
    const top=pickup?10.5:van?10.1:7.74,taper=pickup?1.1:van?.94:2.84;
    const glass='#3a535c',trim='#404849';
    occlude(x,z,L*2-1,D*2-1,a,.64,3.2);
    b(0,0,2,L*2-2,7.5,1.4,trim);
    b(0,0,(h+2)/2,L*2,D*2,h-2,paint);
    const ring=(u,v,d,y)=>[p(u,-d,y),p(v,-d,y),p(v,d,y),p(u,d,y)];
    const lower=ring(back,front,D-.12,h),upper=ring(back+taper*.64,front-taper,D-.56,top);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      face([lower[i],lower[j],upper[j],upper[i]],glass);
    }
    const w=front-back-taper*1.64;
    b(front-taper-w/2,0,top,w+.36,D*2-.74,.88,paint);
    for(const s of [-1,1]){
      b(L*s,0,2.39,.66,9.2,.92,trim);
      b(L*s,0,3.15,.38,2.43,.88,'#58869d');
      b(L,3.37*s,4.06,.46,1.96,1.27,'#ffeab2');
      b(-L,3.49*s,3.86,.44,1.63,1.32,'#ba4e39');
      for(const side of [-1,1]){
        const u=side*(L-4.25);
        rod(p(u,s*3.38,1.81),p(u,s*5.05,1.81),1.81,1.81,'#282f31',10);
        rod(p(u,s*5,1.81),p(u,s*5.14,1.81),.89,.89,'#aaaead',8);
      }
      if(!pickup)b(van?3.5:-.8,4.26*s,(h+top)/2,.72,.5,top-h,paint);
      if(van){
        b(-4.1,4.26*s,(h+top)/2,.72,.5,top-h,paint);
        b(-.4,4.3*s,5.97,21.4,.5,1.45,paint);
      }
      if(pickup)b(-5.97,s*4.28,6.35,14.98,.68,2.48,paint);
    }
    if(pickup){
      b(-5.84,0,5.4,13.65,7.93,.36,'#736d60');
      b(-13.13,0,6.36,.74,9.16,2.54,paint);
      b(-2.05,1,6.74,4.4,3.6,2.34,'#b78b58');
      b(-6.87,1,6.74,4.4,3.6,2.34,'#c8a06c');
    }
  }
  car([244.6,173,1.34],'car','#e4e7dd');
  car(along(503,3.9),'pickup','#54839b');
  car(along(973,-3.6,true),'van','#efeadd');
  car([1356.5,548,1.65],'car','#eeeee4');
}
