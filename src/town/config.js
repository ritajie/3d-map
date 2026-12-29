// Locations use the coordinate system of the downsampled map preview.
const W=4449,H=2240,isTown=true;
const A=-4.4*Math.PI/180,ground=(u,v)=>[u,v];
const overview=()=>clamp(3480/ratio,1520,2400)/slope;
const panorama=()=>({x:2054,z:1003,h:22,a:-10*rad,e:43*rad,d:overview()});
const spawn={x:1128,z:931,yaw:4.42,unit:7};
