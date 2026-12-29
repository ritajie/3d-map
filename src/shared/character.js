// The rig uses metres, +Y up, -Z forwards. One vertex-coloured mesh per joint.
function createWalker(unit){
 const root=new T.Group(),paint=new T.MeshLambertMaterial({vertexColors:true});
 root.scale.setScalar(unit);
 function joint(parent,x,y,z){
   const node=new T.Group();
   node.position.set(x,y,z);parent.add(node);
   return node;
 }
 // Build faceted, tapered clothing from bevelled rectangular cross sections.
 // Each section is [height, width, depth, optional fore/aft offset].
 function dress(node,build){
   const positions=[],colors=[];
   function tri(a,b,c,color){
     positions.push(...a,...b,...c);
     const {r,g,b:blue}=rgb(color);
     colors.push(r,g,blue,r,g,blue,r,g,blue);
   }
   function shape(color,x,z,sections,cut=.27){
     const rings=sections.map(([y,w,d,offset=0])=>{
       const r=Math.min(w,d)*cut,l=x-w*.5,h=x+w*.5,f=z+offset-d*.5,b=z+offset+d*.5;
       return [[l+r,y,f],[h-r,y,f],[h,y,f+r],[h,y,b-r],[h-r,y,b],[l+r,y,b],[l,y,b-r],[l,y,f+r]];
     });
     for(let i=1;i<rings.length;i++){
       const a=rings[i-1],b=rings[i];
       for(let j=0;j<8;j++){
         const k=(j+1)%8;
         tri(a[j],b[j],b[k],color);tri(a[j],b[k],a[k],color);
       }
     }
     const a=rings[0],b=rings[rings.length-1];
     for(let i=1;i<7;i++){
       tri(a[0],a[i],a[i+1],color);tri(b[0],b[i+1],b[i],color);
     }
   }
   function block(color,x,y,z,w,h,d,cut=.15){
     shape(color,x,z,[[y-h/2,w,d],[y+h/2,w,d]],cut);
   }
   build(shape,block,tri);
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   geo.computeVertexNormals();
   const part=new T.Mesh(geo,paint);
   part.receiveShadow=true;
   node.add(part);
 }
 const orange='#e96b27',apricot='#ff9138',hem='#973c26',cream='#ffe4ae',gold='#f5b746';
 const navy='#26374b',pant='#394c60',boot='#854a2f',sole='#2f2c2b',skin='#e7a574';
 const hair='#382b2a',pine='#184649',lake='#267471',mint='#83c0a0',strap='#403637';
 const pelvis=joint(root,0,0,0),chest=joint(pelvis,0,.045,0),head=joint(chest,0,.49,-.014);
 dress(pelvis,(shape,block)=>{
   shape(pant,0,0,[[-.076,.266,.164],[-.016,.338,.218],[.082,.325,.203]]);
   block(navy,0,.045,0,.34,.05,.229);
 });
 dress(chest,(shape,block)=>{
   shape(orange,0,0,[[.024,.346,.238],[.086,.377,.252],[.187,.346,.226],
     [.32,.404,.251],[.408,.431,.243],[.46,.331,.205],[.476,.208,.177]]);
   block(hem,0,.039,0,.36,.038,.253,.26);
   block(strap,0,.24,-.125,.013,.401,.016);
   block(gold,0,.391,-.136,.02,.035,.009);
   shape(hem,0,.014,[[.422,.3,.23],[.475,.29,.25],[.513,.254,.228]]);
   shape(apricot,0,.035,[[.434,.316,.242],[.478,.307,.257],[.503,.273,.246]]);
   // Backpack yoke and shoulder harness.
   for(const side of [-1,1]){
     shape(pine,side*.138,0,[[.085,.037,.221],[.255,.05,.257],[.425,.058,.259],[.468,.054,.193]],.1);
     block(strap,side*.138,.278,-.135,.057,.051,.013);
     block(gold,side*.138,.281,-.145,.041,.022,.008);
     block(strap,side*.102,.153,-.114,.071,.019,.018);
   }
 });
 const pack=joint(chest,0,.045,.114);
 dress(pack,(shape,block,tri)=>{
   shape(pine,0,.076,[[.016,.249,.125],[.052,.297,.169],[.351,.301,.17],[.392,.256,.13]]);
   shape(lake,0,.116,[[.061,.273,.102],[.103,.292,.118],[.319,.288,.113],[.363,.272,.089]]);
   // Pocket, contrast zip, straps and two brass buckles.
   block(strap,0,.126,.181,.226,.133,.048,.23);
   block(lake,0,.121,.186,.216,.117,.051,.23);
   block(mint,0,.16,.213,.183,.009,.006);
   block(gold,.061,.146,.217,.011,.028,.009);
   for(const side of [-1,1]){
     block(strap,side*.099,.302,.175,.029,.143,.018);
     block(gold,side*.099,.25,.187,.042,.033,.014);
     block(strap,side*.099,.25,.195,.024,.014,.005);
     block(pine,side*.152,.125,.098,.075,.146,.103,.26);
   }
   // A tiny mountain patch and a water bottle.
   tri([-.063,.257,.179],[.021,.257,.179],[-.021,.32,.179],cream);
   tri([-.018,.257,.18],[.063,.257,.18],[.024,.301,.18],mint);
   block('#80c4cc',.157,.212,.093,.056,.093,.063,.35);
   block(cream,.157,.263,.093,.041,.018,.044,.35);
 });
 const roll=joint(pack,0,.389,.114);
 roll.rotation.z=PI/2;
 dress(roll,(shape,block)=>{
   block('#b3c791',0,0,0,.103,.373,.104,.31);
   for(const side of [-1,1]){
     block(strap,0,side*.099,0,.111,.028,.112,.31);
     block('#789774',0,side*.188,0,.077,.009,.078,.31);
     block('#a9bf8b',0,side*.194,0,.043,.007,.041,.31);
   }
 });
 dress(head,(shape,block)=>{
   block(skin,0,.022,0,.13,.123,.128,.28);
   shape(skin,0,-.016,[[.036,.119,.131,-.024],[.084,.18,.187,-.015],
     [.164,.215,.214],[.241,.205,.197],[.272,.162,.17]]);
   shape(hair,0,.048,[[.065,.172,.106],[.149,.224,.143],[.203,.217,.151],[.241,.192,.13]]);
   block(hair,0,.19,-.096,.19,.03,.057,.2);
   for(const side of [-1,1]){
     block(skin,side*.107,.121,-.003,.036,.06,.04,.29);
     block(hair,side*.099,.163,-.042,.024,.067,.046);
     block(hair,side*.047,.137,-.126,.016,.027,.01);
     block(hair,side*.047,.163,-.125,.032,.009,.009);
   }
   block('#cd815f',0,.112,-.13,.029,.029,.023,.24);
   block('#9e5540',0,.077,-.128,.041,.007,.008);
   // A low, rounded trail cap with a curved visor and an adjuster at the back.
   shape(pine,0,0,[[.183,.241,.263],[.216,.249,.27],[.278,.215,.221],[.309,.127,.136],[.318,.062,.068]]);
   block(lake,0,.201,0,.25,.032,.275,.27);
   shape(pine,0,-.138,[[.178,.225,.158,-.006],[.199,.231,.157]],.24);
   block(gold,0,.321,0,.032,.012,.031,.29);
   block(gold,0,.244,-.127,.061,.043,.012,.2);
   block(strap,0,.198,.139,.099,.023,.012);
   block(gold,.025,.198,.147,.025,.02,.006);
 });
 const limbs=[];
 const thigh=.403,shin=.414,ankle=.105;
 for(const side of [-1,1]){
   const hip=joint(pelvis,side*.089,0,0),knee=joint(hip,0,-thigh,0),foot=joint(knee,0,-shin,0);
   const arm=joint(chest,side*.231,.39,0),elbow=joint(arm,0,-.284,0);
   dress(hip,(shape,block)=>{
     shape(pant,0,0,[[ -thigh-.023,.129,.141],[-.315,.133,.151],[-.116,.167,.19],[.023,.159,.173]]);
     block(navy,side*.074,-.2,.004,.044,.152,.119);
     block('#526376',side*.079,-.15,.004,.046,.044,.126);
   });
   dress(knee,(shape,block)=>{
     shape(navy,0,0,[[-shin+.045,.105,.11],[-.24,.122,.136,.014],[-.106,.133,.147,.01],[.025,.126,.131]]);
     block(pant,0,-.018,-.05,.119,.116,.061,.25);
     block(pant,0,-.328,0,.132,.045,.142,.26);
     block(cream,0,-.358,0,.109,.039,.113,.29);
   });
   dress(foot,(shape,block)=>{
     block(sole,0,-ankle+.019,-.049,.14,.038,.279,.23);
     shape(boot,0,0,[[-.071,.135,.273,-.048],[-.025,.135,.257,-.043],[.013,.129,.161,-.003],[.048,.128,.147]]);
     block(sole,0,.038,0,.138,.041,.154,.29);
     block(gold,0,.03,.078,.027,.066,.012);
     block(sole,0,-.042,-.151,.13,.057,.078,.23);
     for(let i=0;i<3;i++)block(cream,0,.018-.012*i,-.079-.022*i,.081,.009,.014);
   });
   dress(arm,(shape,block)=>{
     shape(orange,0,0,[[-.303,.117,.121],[-.178,.137,.147],[-.042,.153,.169],[.032,.15,.152],[.067,.1,.105]]);
     block(apricot,0,-.016,0,.157,.062,.174,.25);
     block(cream,0,-.076,0,.154,.025,.171,.25);
     block(hem,0,-.099,0,.152,.018,.167,.25);
   });
   dress(elbow,(shape,block)=>{
     shape(orange,0,0,[[-.248,.101,.107],[-.147,.12,.129],[-.054,.131,.135],[.026,.116,.121]]);
     block(hem,0,-.231,0,.114,.059,.116,.23);
     block(navy,0,-.262,0,.096,.034,.101,.23);
     block(skin,0,-.286,0,.076,.048,.082,.27);
     block(strap,0,-.334,0,.092,.092,.111,.25);
     block(skin,-side*.03,-.327,-.046,.051,.061,.049,.25);
     for(let i=0;i<4;i++)block(skin,-side*.01,-.377,-.034+i*.023,.061,.029,.022,.28);
   });
   limbs.push({side,hip,knee,foot,arm,elbow});
 }

 let phase=0,clock=0,pace=0,air=0,impact=0,wasFlying=false;
 function animate(dt,speed,airborne,verticalSpeed){
   clock+=dt;
   pace+=(speed-pace)*(1-Math.exp(-dt*13));
   air+=((airborne?1:0)-air)*(1-Math.exp(-dt*(airborne?15:24)));
   if(wasFlying&&!airborne)impact=1;
   wasFlying=airborne;
   impact*=Math.exp(-dt*12);
   const gait=clamp(pace/.85,0,1),run=clamp((pace-1.7)/2.6,0,1);
   const hz=clamp(.55+.43*pace,.79,1.88),stance=.58-.31*run;
   const stride=Math.min(.401,.5*pace*stance/hz);
   phase=(phase+dt*hz*gait*(1-air))%1;
   const swing=cos(TAU*(phase+(.5-stance)*.5))*gait;
   const rise=clamp(verticalSpeed/5,-1,1);
   // The grounded ankle follows the road at the player's speed. During the
   // recovery stroke a Hermite curve preserves that velocity at both ends.
   let height=.913-gait*(.046+.021*run+(.033+.035*run)*cos(TAU*2*(phase-.13*run)))*(1-air)-.094*impact;
   for(const leg of limbs){
     const t=(phase+(leg.side===1?0:.5))%1;
     const u=clamp((t-stance)/(1-stance),0,1);
     const step=u*u*(3-2*u);
     const z=t<stance?stride*(2*t/stance-1):
       stride*(1-2*step+2*(1-stance)/stance*u*(1-u)*(1-2*u));
     const rollIn=clamp(1-t/(stance*.32),0,1),rollOut=clamp((t/stance-.6)/.4,0,1);
     const toeUp=.17+.08*run,toeDown=.45+.57*run;
     const pitch=gait*(t<stance?toeUp*rollIn*rollIn-toeDown*rollOut*rollOut:
       -toeDown+(toeUp+toeDown)*step-.26*sin(PI*u));
     const lift=(.105+.19*run)*sin(PI*u)*gait;
     const y=ankle*cos(pitch)+Math.abs(sin(pitch))*(pitch>0?.091:.19)+lift;
     leg.z=z*(1-air)+(leg.side===1?-.24:.28)*air;
     leg.y=y*(1-air)+air*(leg.side===1?.37+.076*rise:.315);
     leg.pitch=pitch*(1-air)-air*(leg.side===1?.17:.73);
     height=Math.min(height,leg.y+Math.sqrt((thigh+shin-.002)**2-leg.z**2));
   }
   pelvis.position.y=height;
   chest.rotation.set(-.026-.17*run-.044*gait-.075*air-.14*impact,
     -.134*swing*(1-air),.029*swing*(1-air)+.007*sin(clock*2));
   chest.position.y=.045+.005*sin(clock*2.6)*(1-gait);
   head.rotation.set(-chest.rotation.x*.8+.018*sin(clock*2.6)-air*rise*.1,-chest.rotation.y*.82,-chest.rotation.z*.7);
   pack.position.y=.045+.008*gait*sin(phase*2*TAU);
   for(const leg of limbs){
     const {hip,knee,foot,arm,elbow,side,z,y,pitch}=leg;
     // Two-link inverse kinematics: keep the planted boot on the ground.
     const down=height-y,d=Math.hypot(down,z);
     hip.rotation.x=Math.atan2(-z,down)+Math.acos(clamp((thigh**2+d**2-shin**2)/(2*thigh*d),-1,1));
     knee.rotation.x=-Math.acos(clamp((d**2-thigh**2-shin**2)/(2*thigh*shin),-1,1));
     foot.rotation.x=pitch-hip.rotation.x-knee.rotation.x;
     arm.rotation.x=(-.1-.32*run-side*swing*(.47+.3*run))*(1-air)+air*(-.26-side*.71);
     arm.rotation.z=side*(.085+.026*gait+.43*air+.015*sin(clock*2.6));
     elbow.rotation.x=.21+(.29*gait+.67*run)*(1-air)+.58*air;
   }
 }
 animate(0,0,false,0);
 return {root,animate};
}
