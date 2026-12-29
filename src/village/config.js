const W=1690,H=1059,isTown=false;
const overview=()=>clamp(1535/ratio,690,1220)/slope;
const panorama=()=>({x:817,z:436,h:12,a:14*rad,e:42*rad,d:overview()});
const spawn={x:837,z:322,yaw:81.49,unit:8};
