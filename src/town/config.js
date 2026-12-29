// Locations use the coordinate system of the downsampled map preview.
const W=4449,H=2240,isTown=true;
const A=-4.4*Math.PI/180,ground=(u,v)=>[u,v];
const overview=()=>clamp(3480/ratio,1520,2400)/slope;
const scenes=[
 ['集镇全景','cube',()=>[2054,1003,22,-10,43,overview()]],
 ['沿街集市','house',()=>[1128,900,17,-29,26,925]],
 ['塘边人家','field',()=>[2534,1435,24,32,28,1180]],
 ['校园操场','top',()=>[378,411,18,-34,38,765]],
 ['田间公路','field',()=>[904,1998,18,-54,24,1260]],
 ['北侧住宅','house',()=>[1841,270,39,26,33,1120]]
];
