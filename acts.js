/* How players move: walking and running, bowling, fielding, keeping, umpiring and celebrating. Loaded after looks.js and swings.js */
/* an arm by angle: lift 0 hangs down, 90 is level, 180 is straight up. round 0 is in front, 90 out to the side, 180 behind */
const RD=PI/180,armTo=(p,i,lift,round=0,len=.62,B=RIG.body(p))=>{const s=i?1:-1,a=lift*RD,b=round*RD+(s*p.yaw[1]||0)*0;p[i?"hR":"hL"]=RIG.add(B.S0[i],[s*Math.sin(b)*Math.sin(a),-Math.cos(a),Math.cos(b)*Math.sin(a)],len);return p};
/* an arm swinging from the shoulder with a bent elbow, as in walking and running */
/* it also says where the elbow points, so that the arm is drawn just as it swings */
const armSw=(p,i,a,bend,cross,B)=>{const s=i?1:-1,S=B.S0[i],u=LEN.ua,f=LEN.fa+RIG.PALM+.004,c=Math.cos(p.yaw[1]*.6),n=Math.sin(p.yaw[1]*.6),r=v=>[v[0]*c+v[2]*n,v[1],-v[0]*n+v[2]*c],E=RIG.add(S,r([s*.05,-Math.cos(a)*u,Math.sin(a)*u])),k=a+bend,H=RIG.add(E,r([-s*cross*Math.max(0,Math.sin(k)),-Math.cos(k)*f,Math.sin(k)*f*Math.sqrt(1-cross*cross)])),d=RIG.nm(RIG.sub(H,S)),e=RIG.perp(RIG.sub(E,S),d);if(RIG.len(e)>.012)p[i?"eR":"eL"]=RIG.inv(B.Fc,RIG.nm(RIG.add(RIG.nm(e),B.Fc[0],s*.22)));return H};
const mixP=(a,b,w)=>[mix(a[0],b[0],w),mix(a[1],b[1],w),mix(a[2],b[2],w)];

/* ---- standing about ---- */
const STAND=pose({hL:[-.285,.758,.05],hR:[.285,.758,.05],fL:[-.13,0,.03],fR:[.13,0,-.03]}),
 READY_F=pose({hip:[0,.72,-.13],neck:[0,1.17,.17],nod:[-.35,0,0],hL:[-.2,.6,.36],hR:[.2,.6,.36],fL:[-.25,0,.03],fR:[.25,0,-.01],eL:[-.9,-.1,-.5],eR:[.9,-.1,-.5],fy:[-.3,.3,0],heel:[.12,.12,0],fg:[.2,.2,0]}),
 KNEES=pose({hip:[0,.79,-.17],neck:[0,1.21,.12],nod:[-.35,0,0],hL:[-.2,.6,.1],hR:[.2,.6,.1],fL:[-.2,0,.02],fR:[.2,0,0],eL:[-1,.2,-.3],eR:[1,.2,-.3],wr:[-.9,-.9,1],fg:[.55,.55,0]}),
 HANDSHIP=pose({hL:[-.2,1.0,-.03],hR:[.2,1.0,-.03],eL:[-1,0,-.5],eR:[1,0,-.5],wr:[1.2,1.2,1],fg:[.6,.6,0],neck:[0,1.47,-.01]}),
 FOLD=pose({hL:[.08,1.17,.2],hR:[-.08,1.2,.23],eL:[-.9,-.6,.1],eR:[.9,-.6,.1],neck:[0,1.46,-.02],fg:[.4,.4,0]}),
 BEHIND=pose({hL:[-.05,.92,-.2],hR:[.07,.95,-.21],eL:[-.9,-.1,-.5],eR:[.9,-.1,-.5],wr:[1.4,1.4,1],fg:[.6,.6,0]}),
 KEEP=pose({hip:[0,.5,-.17],neck:[0,.94,.13],nod:[-.22,0,0],hL:[-.1,.32,.42],hR:[.1,.32,.42],eL:[-1,0,-.1],eR:[1,0,-.1],fL:[-.25,0,.03],fR:[.25,0,.01],fy:[-.45,.45,0],heel:[.35,.35,0],cup:[1,0,0],cc:[0,.3,.44],fg:[.15,.15,0]});
/* small living movements so nobody freezes */
const alive=(q,t,k=1)=>{const b=Math.sin(t*1.9)*.006*k,w=Math.sin(t*.47)*.022*k;return{...q,hip:[q.hip[0]+w,q.hip[1]+b*.4,q.hip[2]],neck:[q.neck[0]+w*.8,q.neck[1]+b,q.neck[2]],yaw:[q.yaw[0],q.yaw[1]+Math.sin(t*.31)*.05*k,q.yaw[2]+Math.sin(t*.23+1)*.3*k],hL:[q.hL[0]+w*.8,q.hL[1]+b,q.hL[2]],hR:[q.hR[0]+w*.8,q.hR[1]+b,q.hR[2]],cc:[q.cc[0]+w*.8,q.cc[1]+b,q.cc[2]]}};

/* ---- walking and running. The feet are planted on the ground and stay there; only a foot in the air moves ---- */
const GL=v=>.5+.7*v-.033*v*v,/* ground covered in two steps */GD=v=>mix(.64,.34,sm01(1.4,4.2,v))/* share of that a foot is down */;
Object.assign(Fig.prototype,{
 /* o: low = crouch, arms = pose whose arms to keep, bat = carrying a bat, hold = right hand carries the ball */
 loco(o={}){const G=this.g.position,k=this.g.scale.x,dt=Math.max(DT,1e-4),ry=this.g.rotation.y;let L=this.L;
  if(this.tag!=="loco"||!L||Math.hypot(G.x-L.x,G.z-L.z)>1.6){const pw=this.pw,near=pw&&Math.hypot(pw[2]-G.x,pw[3]-G.z)<.5,w=[this.p.fL,this.p.fR].map((q,i)=>near?pw[i]:this.world(q)),r0=near?pw[4]:ry;const mv=this.mv&&this.mv[2]>clock-.05?this.mv:[0,0];this.still=0;L=this.L={x:G.x-mv[0]*dt,z:G.z-mv[1]*dt,vx:mv[0],vz:mv[1],ry,w0:0,ph:-1,f:w.map((q,i)=>({x:q[0],z:q[2],y:Math.max(0,q[1]/k),a:r0+this.p.fy[i]*this.mx,up:0,s:0,h:0}))}}
  const e=1-Math.exp(-dt*16);L.vx+=((G.x-L.x)/dt-L.vx)*e;L.vz+=((G.z-L.z)/dt-L.vz)*e;let dr=ry-L.ry;dr=Math.atan2(Math.sin(dr),Math.cos(dr));L.w0+=(dr/dt-L.w0)*e;L.x=G.x;L.z=G.z;L.ry=ry;
  const sp=Math.hypot(L.vx,L.vz)/k,se=Math.max(sp,Math.abs(L.w0)*.3,o.min||0),v=Math.max(se,.35),d=GD(v),C=GL(v),T_=C/v;
  if(L.ph<0&&se>.12){/* whichever foot trails goes first */const t=L.f.map(q=>(q.x-G.x)*L.vx+(q.z-G.z)*L.vz);L.ph=t[0]<=t[1]?d:(d+.5)%1}
  if(L.ph>=0)L.ph=(L.ph+(se>.12||L.f.some(q=>q.up)?dt/T_:0))%1;
  const c=Math.cos(ry),n=Math.sin(ry),wd=mix(.115,.06,sm01(1.5,5,sp))+(o.low||0)*.45,run=sm01(1.6,4,sp),m_=this.mx,lx=(L.vx*c-L.vz*n)/k*m_,lz=(L.vx*n+L.vz*c)/k;
  L.f.forEach((q,i)=>{const s=(i?1:-1)*m_,f=(L.ph+i*.5)%1;if(L.ph<0)return;if(f>=d&&(se>.12||q.up)){if(!q.up){q.up=1;q.s=f;q.fx=q.x;q.fz=q.z;q.fa=q.a;q.fy=q.y}const w=cl((f-q.s)/Math.max(.05,1-q.s)),left=(1-f)*T_+d*T_*.5,tx=G.x+L.vx*left+c*s*wd*k,tz=G.z+L.vz*left-n*s*wd*k,m=w*w*(3-2*w);q.x=mix(q.fx,tx,m);q.z=mix(q.fz,tz,m);q.y=q.fy*(1-w)+mix(.05+Math.min(.05,se*.04),.3,run)*Math.sin(PI*Math.pow(w,mix(.9,.72,run)))*(1-.35*w*run);q.a=q.fa+Math.atan2(Math.sin(ry+s*.08-q.fa),Math.cos(ry+s*.08-q.fa))*m;q.h=0}else{if(q.up){q.up=0;q.y=0}q.y=Math.max(0,q.y-dt*2);const u=f/d;q.h=f<d&&sp>.3?sm01(.55,1,u)*mix(.35,.75,run)*Math.min(1,sp):q.h*.8}});
  const A=L.ph<0?0:Math.cos(2*PI*(L.ph-.04)),am=Math.min(1,sp/1.3),bob=L.ph<0?0:Math.cos(4*PI*(L.ph-d*.5)),low=o.low||0,lean=(.02+.17*run)*Math.min(1,sp),h=.925-.055*run-low+bob*mix(.012,-.028,run)*am,sl=sp>.01?1/sp:0,ld=[lx*sl*lean,lz*sl*lean];
  const q={...P0,hip:[0,h,-low*.45],neck:[ld[0],h+.54-lean*.25-low*.14,ld[1]+low*.5],yaw:[A*.13*am*(.5+run),-A*.2*am*(.5+run),o.look||0],nod:[-lean*.4-low*.5,0,0],eL:[-.45,-.25,-.9],eR:[.45,-.25,-.9],fg:[mix(.35,.75,run),mix(.35,.75,run),0]};
  if(o.arms){for(const a of["hL","hR","cc"])q[a]=RIG.add(o.arms[a],[ld[0],h-.93+(o.arms.hip?.93-o.arms.hip[1]:0),ld[1]]);for(const a of["cup","eL","eR","wr","fg"])q[a]=o.arms[a]}
  else{/* further back than forward; the hands stay beside the body and come up to the chest, not to the face */const B=RIG.body(q),am_=mix(.36,.78,run)*am,sw=x=>x*am_*(x<0?1:mix(1,.62,run))-run*.12,bn=mix(.17,1.5,run),cr=mix(-.1,.1,run);q.hL=armSw(q,0,sw(-A),bn+run*.16*-A,cr,B);q.hR=armSw(q,1,sw(A),bn+run*.16*A,cr,B);if(o.hold)q.fg[1]=.62}
  if(o.bat){q.wr=[0,0,0];const B=RIG.body(q),a=A*mix(.25,.5,run)*am;q.hR=armSw(q,1,a-.05,mix(.55,1.15,run),.06,B);q.tip=RIG.add(q.hR,RIG.nm([.3,mix(-.5,.02,run)+a*.35,.85]),.9);q.eR=[.7,-.25,-.8]}
  [q.fL,q.fR]=L.f.map(f=>{const l=this.local([f.x,0,f.z]);return[l[0],f.y,l[2]]});q.fy=[L.f[0].a-ry,L.f[1].a-ry,0].map(a=>Math.atan2(Math.sin(a),Math.cos(a))*m_);q.heel=[L.f[0].h,L.f[1].h,0];if(o.over)o.over(q,A,run);this.still=sp<.15&&Math.abs(L.w0)<.25?(this.still||0)+dt:0;/* a different way of running melts in like any other new movement */const lk=[!!o.low,!!o.arms,!!o.bat,!!o.over,o.k||0].join();if(lk!==this.lk_&&this.tag==="loco")this.tag="loco*";this.lk_=lk;this.go("loco",q,o.w||11);return sp},
 /* walk or run if the ground is moving under us, otherwise settle into a pose */
 move(tag,q,w=9,o={}){const G=this.g.position,L=this.M_||{x:G.x,z:G.z,r:this.g.rotation.y},dt=Math.max(DT,1e-4),d=Math.hypot(G.x-L.x,G.z-L.z)/dt,r=Math.abs(Math.atan2(Math.sin(this.g.rotation.y-L.r),Math.cos(this.g.rotation.y-L.r)))/dt;this.M_={x:G.x,z:G.z,r:this.g.rotation.y};this.mv=d<30?[(G.x-L.x)/dt,(G.z-L.z)/dt,clock]:null;if(this.tag==="loco"?!(this.still>.12):d>.3&&d<30||r>.5){this.loco(o);return 1}this.go(tag,q,w);return 0},
 /* move the player's place towards a spot, with natural speeding up and slowing down. Returns the distance left */
 seek(x,z,v=5,a=9){const G=this.g.position,dx=x-G.x,dz=z-G.z,d=Math.hypot(dx,dz);const S=this.S_=this.S_&&this.S_.c>clock-.2?this.S_:{x:0,z:0};S.c=clock;const w=d<.02?0:Math.min(v,Math.sqrt(2*a*.55*d)),tx=d?dx/d*w:0,tz=d?dz/d*w:0,ex=tx-S.x,ez=tz-S.z,el=Math.hypot(ex,ez),st=Math.min(el,a*1.6*DT);if(el>1e-6){S.x+=ex/el*st;S.z+=ez/el*st}const m=Math.hypot(S.x,S.z)*DT;if(d<=m){G.x=x;G.z=z}else{G.x+=S.x*DT;G.z+=S.z*DT}return d},
 turn(a,rate=9){let d=a-this.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));this.g.rotation.y+=d*(1-Math.exp(-DT*rate));return Math.abs(d)},
 /* on the way to (tx,tz), with eyes for (x,z): nobody runs backwards. Turn the way you run, and turn back near the end */
 runFace(tx,tz,x,z,rate=9,dead=0){const G=this.g.position,dx=tx-G.x,dz=tz-G.z,d=Math.hypot(dx,dz),a=Math.atan2(dx,dz),b=Math.atan2(x-G.x,z-G.z),f=Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b))),r=this.rf_&&this.rf_>clock-.2;if(d>(r?.3:1.2)&&f>(r?.9:1.25)){this.rf_=clock;return this.turn(a,12)}return this.turnTo(x,z,r?12:rate,dead)},
 turnTo(x,z,rate=9,dead=0){const a=Math.atan2(x-this.g.position.x,z-this.g.position.z);let d=a-this.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));if(dead&&Math.abs(d)<(this.tag==="loco"?dead*.25:dead))return 0;return this.turn(a,rate)}});

/* ---- bowling. Time is in seconds from letting go of the ball ---- */
/* pace and spin differ in speed, jump and stride. ft = [which foot, when it lands, when it leaves, how far past the body it lands] */
const BWS=[{v:6.9,end:3.7,jump:.15,t:{up:-.43,b:-.225,f:-.085},stride:[.02,.40],step:.235,run:1},{v:4.3,end:2.5,jump:.07,t:{up:-.42,b:-.22,f:-.09},stride:[.0,.36],step:.27,run:.45}];
/* the run-up as a distance still to go: starts from a walk, reaches full speed, and slows as the front leg braces */
const bwPath=(k,dur,dist)=>{const s=BWS[k],N=90,sp=t=>{const u=(t+dur)/dur;return mix(.12,1,sm01(0,.5,u))*mix(1,s.end/s.v,sm01(-.25,0,t))},a=[0];let q=0;for(let i=0;i<N;i++){q+=sp(-dur+(i+.5)/N*dur)*dur/N;a.push(q)}const c=dist/q,ve=c*sp(0),at=t=>{if(t>=0){return ve*.42*(1-Math.exp(-t/.42))}const x=cl((t+dur)/dur)*N,i=Math.min(N-1,x|0);return mix(a[i],a[i+1],x-i)*c-dist};return{at,ve}};
let bwP=[null,null];const bwFor=(k,dur,dist)=>{const p=bwP[k];if(p&&p.dur===dur&&p.dist===dist)return p;return bwP[k]={dur,dist,...bwPath(k,dur,dist)}};
/* right arm angle through the action: 0 down, 90 behind, 180 up, 270 in front */
const curve=(K,t)=>{if(t<=K[0][0])return K[0][1];const n=K.length-1;if(t>=K[n][0])return K[n][1];let i=0;while(t>=K[i+1][0])i++;const[a,x]=K[i],[b,y]=K[i+1],h=b-a,u=(t-a)/h,s=(y-x)/h,s0=i?(x-K[i-1][1])/(a-K[i-1][0]):s,s1=i+2<=n?(K[i+2][1]-y)/(K[i+2][0]-b):s,m0=s*s0<=0?0:Math.sign(s)*Math.min(Math.abs(s+s0)/2,3*Math.abs(s),3*Math.abs(s0)),m1=s*s1<=0?0:Math.sign(s)*Math.min(Math.abs(s+s1)/2,3*Math.abs(s),3*Math.abs(s1)),u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*x+(u3-2*u2+u)*h*m0+(3*u2-2*u3)*y+(u3-u2)*h*m1};
const BWK=[0,1].map(k=>{const G=k?.55:1,Q=(t,o)=>[t,pose({eL:[-.7,-.4,-.4],eR:[.8,-.4,-.5],...o})];return[
 Q(-.62,{hip:[0,.9,0],neck:[0,1.42,.13],yaw:[.05,.1,0],hL:[-.12,1.16,.3],hR:[.12,1.16,.3]}),
 Q(-.43,{hip:[0,.93,0],neck:[0,1.46,.04],yaw:[.35,.45,0],hL:[-.08,1.4,.32],hR:[.12,1.28,.26]}),
 Q(-.32,{hip:[0,1.0,-.04],neck:[-.03,1.54,-.08],yaw:[.75,.95,.05],nod:[-.05,0,0],hL:[-.16,1.9,.34],hR:[.14,1.24,.2],eL:[-1,.1,0]}),
 Q(-.225,{hip:[0,.93,-.05],neck:[-.05,1.46,-.17],yaw:[.85,1.12,.05],nod:[-.05,0,0],hL:[-.12,1.92,.4],hR:[.2,.95,-.1],eL:[-1,0,.2]}),
 Q(-.15,{hip:[0,.86,.02],neck:[-.06,1.4,-.12],yaw:[.75,1.02,.05],nod:[-.05,0,0],hL:[-.18,1.75,.55],eL:[-1,0,.2]}),
 Q(-.085,{hip:[0,.85,.08],neck:[-.08,1.39,-.02],yaw:[.45,.75,.02],nod:[-.08,0,0],hL:[-.27,1.42,.5],eL:[-1,-.2,.1]}),
 Q(-.03,{hip:[0,.86,.11],neck:[-.11,1.4,.2],yaw:[.1,.25,0],nod:[-.12,0,0],hL:[-.27,1.12,.32],eL:[-.9,-.2,-.3]}),
 Q(0,{hip:[0,.87,.12],neck:[-.12,1.39,.3],yaw:[-.05,-.1,0],nod:[-.15,0,0],hL:[-.25,1.02,.2],eL:[-.8,-.2,-.6]}),
 Q(.07,{hip:[0,.86,.16],neck:[-.1,1.29,.52],yaw:[-.3,-.5,0],nod:[-.3,0,0],hL:[-.27,1.06,.06],eL:[-.8,0,-.8]}),
 Q(.17,{hip:[0,.84,.12],neck:[-.05,1.22,.56],yaw:[-.45,-.78,0],nod:[-.35,0,0],hL:[-.3,1.12,-.05],eL:[-.8,0,-.8]}),
 Q(.34,{hip:[0,.87,.05],neck:[-.02,1.33,.38],yaw:[-.3,-.5,0],nod:[-.2,0,0],hL:[-.28,1.0,.12],hR:[-.1,.9,.42],eL:[-.6,-.2,-.8]}),
 Q(.6,{hip:[0,.9,0],neck:[0,1.42,.16],hL:[-.26,1.0,.2],hR:[.24,1.0,.2]})].map(([t,p])=>{if(k){p.neck=p.neck.slice();p.neck[2]*=.8;p.hip=[p.hip[0],p.hip[1]>.95?.96:p.hip[1]+.02,p.hip[2]]}return[t,p]})});
/* bowling arm: a full circle over the top */
const BWA=[[-.225,20],[-.15,72],[-.085,118],[-.045,152],[0,191],[.045,243],[.1,291],[.17,327],[.24,345]];
/* the whole action. Returns how far along the run-up the bowler is, and the pose. past = overstepping */
const bowlAt=(k,t,P)=>{const s=BWS[k],S=P.at(t),q=clip(BWK[k],t),W=s.t;
 /* where and when each foot lands, counting back from the leap */
 const st=s.step,dn=mix(.12,.17,k),F=[{i:1,a:W.b,b:.045,at:P.at(W.b)+s.stride[0]+.06},{i:0,a:W.f,b:.3,at:P.at(0)+s.stride[1]}];for(let n=0;n<14;n++){const b=W.up-n*st,a=b-dn;F.push({i:n%2,a,b,at:P.at((a+b)/2)+.08})}
 F.push({i:1,a:.27,b:.27+.24,at:P.at(.38)+.18},{i:0,a:.52,b:9,at:P.at(.8)+.12},{i:1,a:.76,b:9,at:P.at(1)+.02});
 q.fL=[-.09,0,0];q.fR=[.09,0,0];q.heel=[0,0,0];q.fy=[0,0,0];
 for(const i of[0,1]){const l=F.filter(f=>f.i===i).sort((a,b)=>a.a-b.a),sd=i?.09:-.09,key=i?"fR":"fL",v=q[key];let n=l.findIndex(f=>t<f.b);const c=l[n];if(!c){v[2]=0;continue}if(t>=c.a){v[2]=c.at-S;const u=(t-c.a)/(c.b-c.a);q.heel[i]=c.b<5?sm01(.5,1,u)*.8:0;if(i&&c.a===W.b){q.fy[1]=mix(.95,.35,u);q.heel[1]=sm01(.35,1,u)*1.05}}
  else{const p=l[n-1],u=p?cl((t-p.b)/(c.a-p.b)):1,m=u*u*(3-2*u),from=p?p.at:c.at;v[2]=mix(from,c.at,m)-S;const bk=c.a===W.b,ff=c.a===W.f;v[1]=(ff?.34*(k?.7:1):bk?.2:mix(.13,.27,s.run)*mix(.35,1,sm01(-P.dur,-P.dur*.55,t)))*Math.sin(PI*Math.pow(u,.78));if(c.a>.2&&i)v[1]=.42*Math.sin(PI*Math.pow(u,.8));if(bk)q.fy[1]=.95*m;if(p&&i&&p.a===W.b)q.fy[1]=.35*(1-m)}v[0]=sd*(ffx(t))}
 /* both feet are off the ground in the leap */const u=cl((t-W.up)/(W.b-W.up)),j=s.jump*4*u*(1-u);q.hip=[q.hip[0],q.hip[1]+j*.55,q.hip[2]];q.neck=[q.neck[0],q.neck[1]+j*.55,q.neck[2]];q.hL=[q.hL[0],q.hL[1]+j*.5,q.hL[2]];
 const B=RIG.body(q);if(t<-.43){/* running in, ball in hand */const c=(t-W.up)/(st*2)*2*PI,w=sm01(-.43,-.62,t),A=Math.cos(c+PI*dn/st),r=mix(.25,1,sm01(-P.dur,-P.dur*.5,t))*mix(.6,1,s.run),b=mix(.5,1.55,r);q.yaw=[mix(q.yaw[0],A*.14*r,w),mix(q.yaw[1],-A*.22*r,w),0];const B2=RIG.body(q),e0=q.eL,e1=q.eR;q.hL=mixP(q.hL,armSw(q,0,-A*.85*r,b,.25,B2),w);q.hR=mixP(q.hR,armSw(q,1,A*.85*r,b,.25,B2),w);q.eL=mixP(e0,q.eL,w);q.eR=mixP(e1,q.eR,w);const bb=Math.cos(2*c)*.02*r;q.hip=[0,q.hip[1]-.02*r+bb,0];q.neck=[0,q.neck[1]-.03*r+bb,mix(.05,.16,r)]}
 else if(t>-.225&&t<.3){const a=curve(BWA,t)*RD,x=curve([[-.225,.16],[-.1,.2],[0,.1],[.07,-.32],[.17,-.72],[.24,-.85]],t),n=Math.sqrt(1-x*x*.8),h=RIG.add(B.S0[1],[x,-Math.cos(a)*n,-Math.sin(a)*n],mix(.56,.655,sm01(-.2,-.06,t))*mix(1,.86,sm01(.08,.2,t))),w=t<-.15?sm01(-.225,-.15,t):1-sm01(.17,.3,t);q.hR=mixP(q.hR,h,w);q.eR=[.9,-.1,.25]}
 q.fg=[mix(.3,.6,sm01(-.2,0,t)),t<0?.62:mix(.1,.4,sm01(.05,.3,t)),0];return[S,q]};
const ffx=t=>mix(1,.75,sm01(-.6,-.3,t));

/* ---- fielding. Times are from the ball reaching the hands ---- */
const LOW=pose({hip:[0,.6,-.14],neck:[0,1.02,.2],nod:[-.45,0,0],fL:[-.2,0,.26],fR:[.2,0,-.14],hL:[-.06,.35,.45],hR:[.06,.35,.45],heel:[0,.4,0],cup:[1,0,0],cc:[0,.2,.44]});
const HIGH=y=>{const k=cl((y-1)/.9);return pose({hip:[0,mix(.8,.92,k),-.06],neck:[0,mix(1.3,1.46,k),mix(.06,-.05,k)],nod:[mix(-.1,.55,k),0,0],fL:[-.17,0,.14],fR:[.17,0,-.1],hL:[-.06,y,.36],hR:[.06,y,.36],cup:[1,0,cl((y-1.15)/.2)],cc:[0,y,mix(.42,.26,k)]})};
/* diving forwards, or to the side with side = 1 or -1. y is the height of the ball */
const DV=(side)=>{const q=(t,o)=>[t,pose({fg:[.12,.12,0],...o})],S=side||0;return S?[
 q(-.36,{hip:[S*.05,.62,-.02],neck:[S*.2,1.08,.16],yaw:[0,S*.1,0],fL:[-.24,0,0],fR:[.24,0,0],hL:[S*.3-.08,.7,.4],hR:[S*.3+.08,.7,.4]}),
 q(-.2,{hip:[S*.2,.66,.0],neck:[S*.6,1.0,.12],yaw:[0,S*.15,0],fL:[S>0?-.34:-.3,S>0?0:.16,-.02],fR:[S>0?.3:.34,S>0?.16:0,-.02],hL:[S*.95-.06,.8,.3],hR:[S*.95+.06,.8,.3],heel:[S>0?.8:0,S>0?0:.8,0]}),
 q(-.03,{hip:[S*.35,.5,0],neck:[S*.86,.62,.08],yaw:[0,S*.2,0],fL:[S*-.42-.04,.34,-.06],fR:[S*-.42+.06,.44,-.02],hL:[S*1.4,.5,.25],hR:[S*1.4,.5,.25]}),
 q(.1,{hip:[S*.4,.24,0],neck:[S*.92,.3,.05],yaw:[0,S*.2,0],fL:[S*-.42-.04,.16,-.06],fR:[S*-.42+.06,.3,-.02],hL:[S*1.4,.25,.25],hR:[S*1.4,.25,.25]}),
 q(.4,{hip:[S*.4,.22,0],neck:[S*.9,.34,.06],yaw:[0,S*.1,0],nod:[.2,0,0],fL:[S*-.4-.04,.1,-.1],fR:[S*-.4+.06,.2,-.06],hL:[S*1.1,.4,.35],hR:[S*1.1,.4,.35]}),
 q(.75,{hip:[S*.3,.42,-.06],neck:[S*.4,.94,.1],fL:[S*.3-.16,.05,-.42],fR:[S*.3+.16,0,.26],hL:[S*.3-.06,.85,.4],hR:[S*.3+.06,.85,.4]}),
 q(1.05,{hip:[S*.3,.9,0],neck:[S*.3,1.43,.02],fL:[S*.3-.15,0,.05],fR:[S*.3+.15,0,.0],hL:[S*.3-.1,1.0,.36],hR:[S*.3+.1,1.0,.36]})]:[
 q(-.36,{hip:[0,.76,.02],neck:[0,1.2,.32],nod:[-.1,0,0],fL:[-.1,0,.34],fR:[.1,.1,-.4],hL:[-.14,.85,.5],hR:[.14,.85,.5]}),
 q(-.22,{hip:[0,.66,.1],neck:[0,.95,.55],nod:[.2,0,0],fL:[-.1,0,-.2],fR:[.12,.2,-.5],hL:[-.1,.7,1.0],hR:[.1,.7,1.0],heel:[.9,0,0]}),
 q(-.04,{hip:[0,.42,.02],neck:[0,.5,.55],nod:[.45,0,0],fL:[-.1,.36,-.74],fR:[.12,.46,-.7],hL:[-.06,.4,1.1],hR:[.06,.4,1.1]}),
 q(.09,{hip:[0,.21,0],neck:[0,.3,.52],nod:[.55,0,0],fL:[-.1,.16,-.8],fR:[.13,.3,-.74],hL:[-.06,.15,1.1],hR:[.06,.15,1.1]}),
 q(.24,{hip:[0,.2,0],neck:[0,.33,.51],nod:[.5,0,0],fL:[-.1,.08,-.8],fR:[.13,.12,-.78],hL:[-.06,.15,1.05],hR:[.06,.15,1.05]}),
 q(.48,{hip:[0,.5,-.1],neck:[.02,1.0,.12],nod:[-.05,0,0],yaw:[.2,.3,0],fL:[-.15,0,.28],fR:[.14,.06,-.48],hL:[-.06,.9,.36],hR:[.08,.92,.34]}),
 q(1.1,{hip:[0,.9,0],neck:[0,1.43,.02],fL:[-.15,0,.05],fR:[.15,0,0],hL:[-.1,1.0,.36],hR:[.1,1.0,.36]})]},DVS={0:DV(0),1:DV(1),"-1":DV(-1)};
/* pick up and throw: c is seconds since the ball was gathered, let go at .44. knee = thrown from one knee */
const THK=[[0,pose({hip:[0,.6,-.08],neck:[.03,.99,.26],nod:[-.5,0,0],fL:[-.2,0,.3],fR:[.18,0,-.2],hL:[-.02,.14,.44],hR:[.1,.12,.44],fy:[-.1,.3,0],heel:[0,.4,0]})],
 [.13,pose({hip:[0,.78,-.04],neck:[.05,1.27,.1],yaw:[.35,.5,0],fL:[-.17,0,.26],fR:[.18,0,-.2],hL:[.02,.95,.34],hR:[.1,.95,.32],fy:[0,.6,0]})],
 [.27,pose({hip:[0,.87,-.12],neck:[.05,1.4,-.14],yaw:[.95,1.15,.05],fL:[-.1,.14,.46],fR:[.14,0,-.26],fy:[0,1.1,0],hL:[-.22,1.5,.5],eL:[-1,0,.1]})],
 [.37,pose({hip:[0,.84,.04],neck:[-.02,1.37,.02],yaw:[.6,.85,.02],fL:[-.1,0,.6],fR:[.14,.0,-.28],fy:[0,.9,0],hL:[-.3,1.3,.42],eL:[-1,-.2,0],heel:[0,.4,0]})],
 [.44,pose({hip:[0,.85,.16],neck:[-.07,1.35,.27],yaw:[.0,.05,0],nod:[-.1,0,0],fL:[-.1,0,.6],fR:[.14,.04,-.26],fy:[0,.5,0],hL:[-.28,1.06,.14],eL:[-.9,0,-.5],heel:[0,.9,0]})],
 [.54,pose({hip:[0,.83,.26],neck:[-.05,1.22,.55],yaw:[-.45,-.65,0],nod:[-.25,0,0],fL:[-.1,0,.6],fR:[.13,.26,-.1],fy:[0,.2,0],hL:[-.28,1.06,0],eL:[-.9,0,-.6]})],
 [.72,pose({hip:[0,.86,.3],neck:[-.02,1.32,.5],yaw:[-.3,-.45,0],nod:[-.2,0,0],fL:[-.1,0,.6],fR:[.15,0,.35],hL:[-.27,1.0,.15],hR:[-.1,.85,.6]})],
 [1.05,pose({hip:[0,.92,.42],neck:[0,1.45,.47],fL:[-.14,0,.5],fR:[.14,0,.4],hL:[-.27,.85,.5],hR:[.27,.85,.5]})]];
const THA=[[.2,48],[.27,82],[.37,128],[.44,200],[.5,262],[.58,310],[.68,340]];
const throwK=(c,knee)=>{const q=clip(THK,c);if(knee){const z=q.hip[2]*.5;q.hip=[0,.5,z-.06];const d=RIG.sub(q.neck,clip(THK,c).hip);q.neck=[d[0],.5+d[1],z-.06+d[2]];const dy=.5-clip(THK,c).hip[1];q.hL=[q.hL[0],q.hL[1]+dy,q.hL[2]-.05];q.hR=[q.hR[0],Math.max(.12,q.hR[1]+dy),q.hR[2]];q.fL=[-.15,0,.28];q.fR=[.14,.06,-.48];q.fy=[0,.4,0];q.heel=[0,0,0]}
 if(c>.13&&c<.72){const B=RIG.body(q),a=curve(THA,c)*RD,x=curve([[.2,.35],[.37,.45],[.44,.18],[.54,-.45],[.68,-.75]],c),n=Math.sqrt(1-x*x*.8),l=curve([[.2,.42],[.37,.46],[.44,.63],[.54,.62],[.68,.5]],c),h=RIG.add(B.S0[1],[x,-Math.cos(a)*n,-Math.sin(a)*n],l),w=Math.min(sm01(.13,.24,c),1-sm01(.58,.72,c));q.hR=mixP(q.hR,h,w);q.eR=c<.42?[.9,.05,-.5]:[.9,0,.2]}q.fg=[.3,c<.44?.62:.15,0];return q};

/* ---- celebrating, clapping and signals ---- */
/* hop: how high off the ground, and how bent the knees are, for jumping again and again */
const hopK=(t,T=.62)=>{const u=(t%T)/T,f=.56;return u<f?{y:4*(u/f)*(1-u/f),k:0}:{y:0,k:Math.sin((u-f)/(1-f)*PI)}};
const CHEER=(t,k=0)=>{const j=hopK(t+k*.13,.6+k*.02),y=j.y*.2,c=j.k*.12,w=Math.sin(t*13)*.05,q=pose({hip:[0,.93+y-c,0],neck:[0,1.47+y-c,-.02+c*.6],nod:[.2,0,0],fL:[-.15,y,.03-y*.3],fR:[.15,y,-.03-y*.5],fg:[.9,.9,0],eL:[-1,0,.1],eR:[1,0,.1]});armTo(q,0,158+w*90-c*180,60,.6);armTo(q,1,158-w*90-c*180,60,.6);return q};
/* fist pump, arms wide, roar */
const PUMP=t=>{const u=cl(t/.28),b=Math.sin(cl((t-.2)/.5)*PI),q=pose({hip:[0,.88-.05*b,0],neck:[.02,1.4-.06*b,.07],yaw:[.1,-.25*b,0],nod:[-.05,0,0],fL:[-.18,0,.18],fR:[.18,0,-.14],hL:[-.3,1.0,.22],eR:[1,-.5,0],fg:[.95,.95,0]}),B=RIG.body(q);q.hR=armSw(q,1,mix(1.7,.55,b)*u,mix(.5,1.9,u),.1,B);return q};
const WIDE=t=>{const q=pose({hip:[0,.93,.02],neck:[0,1.46,-.05],nod:[.3,0,0],yaw:[0,Math.sin(t*3)*.12,0],fL:[-.16,0,.1],fR:[.16,0,-.1],fg:[.1,.1,0],eL:[0,-1,-.2],eR:[0,-1,-.2]});armTo(q,0,102+Math.sin(t*4)*6,84,.63);armTo(q,1,102-Math.sin(t*4)*6,84,.63);return q};
const ROAR=t=>{const b=.5+.5*Math.sin(t*9),q=pose({hip:[0,.86,.0],neck:[0,1.36,.1-.05*b],nod:[.15+.1*b,0,0],fL:[-.2,0,.12],fR:[.2,0,-.1],fg:[.95,.95,0],eL:[-1,-.4,-.2],eR:[1,-.4,-.2]}),B=RIG.body(q);q.hL=armSw(q,0,.35,1.7+b*.15,.05,B);q.hR=armSw(q,1,.35,1.7+b*.15,.05,B);return q};
const CELEB=[CHEER,PUMP,WIDE,ROAR];
const CLAP=t=>{const o=Math.max(0,Math.sin(t*13))*.17;return pose({hL:[-.03-o,1.22,.36],hR:[.03+o,1.22,.36],eL:[-.9,-.7,-.2],eR:[.9,-.7,-.2],wr:[.2,.2,1],fg:[.05,.05,0],nod:[.05,0,0]})};
/* umpire: out, six, four, wide, no ball, not out */
const SIGNAL={W:t=>{const q=pose({nod:[-.05,0,0],fg:[.6,1,sm01(.2,.4,t)],hL:BEHIND.hL,eL:BEHIND.eL,wr:[1.4,0,1],eR:[1,.1,-.2]});return armTo(q,1,mix(20,160,sm01(.1,.6,t)),50,mix(.45,.62,sm01(.1,.5,t)))},
 6:t=>{const u=sm01(.08,.55,t),q=pose({nod:[.12,0,0],fg:[1,1,1],eL:[-1,0,-.1],eR:[1,0,-.1]});armTo(q,0,mix(15,172,u),40,.62);return armTo(q,1,mix(15,172,u),40,.62)},
 4:t=>{const u=sm01(0,.25,t),a=Math.sin(Math.max(0,t-.2)*7),q=pose({hL:BEHIND.hL,eL:BEHIND.eL,wr:[1.4,-1.2,1],yaw:[0,a*.14,0],fg:[.6,.05,0],eR:[1,-.1,-.2]});q.hR=mixP([.25,.85,.2],[.12+a*.42,1.24,.5-Math.abs(a)*.06],u);return q},
 wd:t=>{const u=sm01(.05,.45,t),q=pose({eL:[0,-1,-.2],eR:[0,-1,-.2],fg:[.03,.03,0],wr:[-1.2,-1.2,1]});armTo(q,0,mix(12,90,u),84,.64);return armTo(q,1,mix(12,90,u),84,.64)},
 nb:t=>{const u=sm01(.05,.4,t),q=pose({eR:[0,-1,-.2],hL:BEHIND.hL,eL:BEHIND.eL,fg:[.6,.03,0],wr:[1.4,-1.2,1]});return armTo(q,1,mix(12,90,u),84,.64)},
 no:t=>({...BEHIND,yaw:[0,0,Math.sin(t*7)*.42*cl(2-t)],nod:[-.05,0,0]})};
/* a bowler or keeper appealing: arms up, turning to the umpire */
const APPEAL=t=>{const u=sm01(0,.22,t),b=Math.sin(t*10)*.03,q=pose({hip:[0,.8,0],neck:[0,1.3,-.06],nod:[.25,0,0],fL:[-.24,0,.16],fR:[.24,0,-.12],fg:[.2,.2,0],eL:[-1,0,.1],eR:[1,0,.1]});armTo(q,0,mix(60,150,u)+b*90,45,.62);return armTo(q,1,mix(60,150,u)-b*90,45,.62)};
const DESPAIR=t=>pose({hip:[0,.9,-.02],neck:[0,1.42,.0],nod:[mix(.1,-.5,sm01(.4,1.1,t)),0,0],hL:[-.12,1.72,.05],hR:[.12,1.72,.05],eL:[-1,.2,.2],eR:[1,.2,.2],wr:[.9,.9,1],fg:[.3,.3,0]});

/* ---- batters between shots ---- */
const LEANB=t=>{const b=Math.sin(t*1.7)*.006;return pose({hip:[.02,.9,0],neck:[.0,1.43+b,.03],yaw:[.05,.05,0],fL:[-.13,0,.03],fR:[.13,0,-.02],hL:[-.22,1.0,-.02],eL:[-1,0,-.5],hR:[.36,.86+b,.2],tip:[.44,.0,.42],wr:[1.2,0,0],fg:[.6,.5,0]})};
/* backing up: bat held low in one hand, ready to run */
const BACKUP=pose({hip:[0,.84,.04],neck:[0,1.33,.22],nod:[-.1,0,0],fL:[-.12,0,.24],fR:[.13,0,-.18],hL:[-.24,.95,.22],hR:[.3,.86,.2],tip:[.46,.4,.9],wr:[0,0,0],heel:[0,.3,0]});
/* stretching to ground the bat, then turning */
const SLIDE=pose({hip:[0,.66,-.02],neck:[.06,1.05,.38],nod:[-.05,0,0],yaw:[-.15,-.3,0],fL:[-.1,0,.42],fR:[.14,.1,-.46],hL:[-.3,.9,.06],hR:[.16,.56,.8],tip:[.2,-.02,1.48],wr:[0,0,0],heel:[0,.5,0]});
const RAISE=t=>{const u=sm01(0,.4,t),q=pose({nod:[.1,0,0],yaw:[0,Math.sin(t*1.6)*.25,0],hL:[-.27,.86,.08],wr:[0,0,0],eR:[1,0,-.1]});armTo(q,1,mix(30,166,u),40,.55);q.tip=RIG.add(q.hR,RIG.nm([.18,.95,.12+Math.sin(t*5)*.06]),.9);return q};
