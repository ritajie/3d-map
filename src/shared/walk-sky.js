// Camera-centred sky. The lower hemisphere matches the terrain's distance fog.
function createSky(){
 const sky=new T.Group();
 const base={vertexColors:true,fog:false,depthWrite:false,toneMapped:false};
 const haze=rgb('#e3ede8'),blue=rgb('#a9d8ec'),zenith=rgb('#559ed7');
 function skyColor(y){
   if(y<=0)return haze.clone();
   if(y<.26)return haze.clone().lerp(blue,y/.26);
   return blue.clone().lerp(zenith,Math.min(1,(y-.26)/.74));
 }
 const dome=new T.SphereGeometry(5000,48,32),vertices=dome.getAttribute('position');
 const gradient=[];
 for(let i=0;i<vertices.count;i++){
   gradient.push(...skyColor(vertices.getY(i)/5000).toArray());
 }
 dome.setAttribute('color',new T.Float32BufferAttribute(gradient,3));
 const background=new T.Mesh(dome,new T.MeshBasicMaterial({...base,side:T.BackSide}));
 background.renderOrder=-2;
 sky.add(background);

 // The cloud banks are built once, in back-to-front order, as one mesh.
 const puff=new T.DodecahedronGeometry(1,0),points=puff.getAttribute('position');
 const positions=[],colors=[],lit=rgb('#fffdf3'),shadow=rgb('#cfdfeb');
 const banks=[
   [-14,.16,.034],[19,.34,.024],[49,.118,.018],[81,.226,.036],[108,.136,.019],
   [141,.36,.041],[174,.151,.029],[212,.23,.021],[247,.145,.03],[275,.341,.042],
   [298,.115,.02],[321,.252,.027]
 ];
 for(const [angle,elevation,size] of banks){
   const a=angle*rad,c=cos(a),s=sin(a),scale=3900*size;
   const mirror=sin(7*a)<0?-1:1;
   const lobes=[[-1.66,.23,1.19,.42],[1.13,.48,1.41,.72],[-.46,.7,1.2,1+.34*c],
     [.16,.36,1.32,.67],[-.04,.02,3.07,.38],[3.71,.01,.53,.15]];
   for(const [u,v,w,h] of lobes){
     for(let i=0;i<points.count;i++){
       const x=scale*(mirror*u+w*points.getX(i)),y=3900*elevation+scale*(v+h*points.getY(i));
       const z=scale*.65*points.getZ(i)-3900;
       positions.push(x*c-z*s,y,x*s+z*c);
       const side=puff.attributes.normal.getY(i);
       const cloud=shadow.clone().lerp(lit,clamp(.53+.32*side+.24*points.getY(i),0,1));
       colors.push(...skyColor(y/3900).lerp(cloud,clamp(y/1200,.25,.84)).toArray());
     }
   }
 }
 puff.dispose();
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const clouds=new T.Mesh(geo,new T.MeshBasicMaterial(base));
 clouds.renderOrder=-1;
 sky.add(clouds);
 return sky;
}
