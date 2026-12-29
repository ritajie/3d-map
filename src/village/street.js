function addStreetDetails() {
  const line = [[-300,163],[0,207],[408,266],[688,302],[968,342],[1166,369],[1460,418],[1690,454],[1900,485]];
  // Local coordinates along and across the road. Positive side is image-down.
  function along(x, offset, reverse = false) {
    const i = line.findIndex(p => p[0] > x);
    const [ax, az] = line[i-1], [bx, bz] = line[i];
    const t = (bz - az) / (bx - ax), theta = Math.atan(t);
    const z = az + (x-ax)*t + offset/Math.cos(theta);
    const a = reverse ? theta + Math.PI : theta;
    const c = Math.cos(a), s = Math.sin(a);
    const point = (u,v,h) => [x + u*c - v*s, z + u*s + v*c, h];
    const block = (u,v,h,w,d,l,color) => box(...point(u,v,h),w,d,l,color,a);
    return {point, block};
  }

  let prev;
  [146, 384, 640, 885, 1114, 1344, 1594].forEach((x,i) => {
    const {point:p, block:b} = along(x,-16.8);
    const H = 58 + (i%3);
    rod(p(0,0,0), p(0,0,H), 1.3,.81,'#b6afa0',8);
    rod(p(0,0,0), p(0,0,9), 1.44,1.32,'#544f45',8);
    for (const h of [2.3,6.4]) rod(p(0,0,h),p(0,0,h+1.9),1.46,1.39,'#e7ae4e',8);
    b(0,1,H-1.4,1.1,11,.9,'#60645f');
    const tips = [-3.4,5.4].map((v,j) => {
      b(0,v,H,.99,1.2,2.1,'#565e58');
      b(0,v,H+.7,1.55,1.55,.7,'#c2cdc1');
      const end = p(0,v,H+1.1);
      if (prev) {
        const start = prev[j];
        let from = start;
        for (let k=1; k<=8; k++) {
          const t = k/8;
          const to = end.map((n,idx) => start[idx] + t*(n-start[idx]));
          to[2] -= 4*t*(1-t)*(6.3+j*.65);
          rod(from,to,.185,.185,'#414645',4);
          from = to;
        }
      }
      return end;
    });
    prev = tips;
    if (i%2 === 1) {
      rod(p(0,0,41),p(0,9,45),.52,.39,'#7c8584');
      b(0,10,45,2.4,4.7,1.05,'#798687');
      b(0,10.1,44.37,2,4,.4,'#f9eac2');
    }
  });

  // Vehicles are built nose-forward, then placed in the correct lane.
  function vehicle(x,kind) {
    const truck = kind === 'truck', van = kind === 'van';
    const {point:p,block:b} = along(x,truck ? 7.6 : -7.9,!truck);
    const paint = truck ? '#5288a3' : van ? '#f6f1df' : '#e5e7dd';
    const glass = '#3a535c', trim = '#404849', metal = '#aaaead';
    const L = truck ? 20 : van ? 18.6 : 17.6;
    const cx = truck ? 10 : van ? -1 : -.6;
    const cw = truck ? 14 : van ? 30 : 19;
    const roof = truck ? 16.4 : van ? 15.4 : 11.4;
    const top = truck ? 8.4 : 7.5;
    b(0,0,3,L*2-3,11,1.9,trim);
    b(0,0,(top+3)/2,L*2,13.8,top-3,paint);
    b(cx,0,(roof+top)/2,cw,13,roof-top,glass);
    b(cx,0,roof,cw+.3,13.45,1.25,paint);
    for (const side of [-1,1]) {
      b(L*side,0,3.6,1,13.8,1.55,trim);
      b(L*side,0,4.65,.4,3.35,1.3,'#58869d');
      b(L,5*side,6.12,.7,3,1.85,'#ffeab2');
      b(-L,5.2*side,5.85,.55,2.5,2,'#ba4e39');
      for (const axle of [-1,1]) {
        const u = axle*(L-6.25);
        rod(p(u,side*5.1,2.6),p(u,side*7.5,2.6),2.6,2.6,'#282f31',10);
        rod(p(u,side*7.48,2.6),p(u,side*7.6,2.6),1.34,1.34,metal,8);
        b(cx+axle*(cw/2-.4),6.3*side,(roof+top)/2,1.05,.85,roof-top,paint);
      }
      b(cx+cw/2-2,side*7.32,top+2,1.4,1.8,1.12,trim);
      b(cx+cw/2-8.5,side*6.56,(roof+top)/2,1,.55,roof-top,paint);
      if (van) {
        b(-6,side*6.56,(roof+top)/2,1,.55,roof-top,paint);
        b(-1,side*6.56,8.65,cw,.59,2.45,paint);
      }
      if (truck) b(-8.5,side*6.45,9.8,22.6,1,3.4,paint);
    }
    b(L,0,6,.55,6.3,1.65,trim);
    if (truck) {
      b(-8.5,0,8.55,21,11.95,.4,'#736d60');
      b(-19.6,0,9.8,.85,13.2,3.4,paint);
      b(-5,2,10.35,6,5,3.4,'#b78b58');
      b(-12,2,10.35,6,5,3.4,'#c8a06c');
    }
  }
  vehicle(557,'truck');
  vehicle(1157,'van');
  vehicle(1543,'sedan');
}
