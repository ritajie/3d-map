const W=1802,H=992,isTown=false;
const A=4*Math.PI/180,ground=(u,v)=>[u,v];
const overview=()=>clamp(1660/ratio,715,1220)/slope;
const panorama=()=>({x:844,z:471,h:12,a:11*rad,e:42*rad,d:overview()});
const spawn={x:733,z:376,yaw:-95.37,unit:6.5};
