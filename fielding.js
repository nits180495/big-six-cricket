/* Everyone except the striker: waiting, bowling, walking in, chasing, diving, catching, throwing and running between the wickets. Loaded after batting.js */
const BX=.46,BZ=17.55,BDIST=[9.7,4.65],RLS=[1.45,1.15],KPE=[.05,-.72];
const bwlMove=(t,over=0)=>{const k=+isSpin(bowler().k),[s,q]=bowlAt(k,t,bwFor(k,RLS[k],BDIST[k]));bwl.at(BX,BZ-over*sm01(-.9,-.1,t)-s,PI);bwl.go("bowl",q,40)};
/* a share of a run covered after a share u of its time: a is spent speeding up, b slowing down */
const glide=(u,a,b)=>{const v=1/(1-a/2-b/2);return u<a?v*u*u/(2*a):u<1-b?v*(u-a/2):1-v*(1-u)**2/(2*Math.max(b,1e-4))};
const dirOf=a=>[Math.sin(a),Math.cos(a)];
/* a ball resting in the bowler's hand */
const ballIn=f=>{const h=f.hand(1);ball.visible=true;bsh.visible=false;put(ball,h);ball.scale.setScalar(.038+Math.max(0,camD(h)-4)*.0014)};

/* ---- between balls ---- */
const IDLES=[HANDSHIP,KNEES,STAND,FOLD,READY_F,BEHIND],idleF=(f,i)=>{const n=(i*5+(clock*.13+i*.37|0)*7)%IDLES.length;f.mood=.15;f.go("id"+n,alive(IDLES[n],clock+i*3),5)};
const waiting=()=>{bat.mood=non.mood=.1;bat.go("wait",batIdle(clock),7);non.go("lean",LEANB(clock),6);fld.forEach(idleF);const c=(clock*.21|0)%4;kp.go("id"+c,c===1?CLAP(clock):alive(c===3?KNEES:HANDSHIP,clock),6);bwl.mood=-.1;bowF().d>.55&&(clock*.19|0)%3?bwl.go("puff",alive(KNEES,clock*1.7),6):bwl.go("hold",{...alive(STAND,clock),cup:[0,1,0]},8);ump.go("id",alive(BEHIND,clock,.7),6);ballIn(bwl)};
/* fielders walk in as the bowler runs up; close catchers and the keeper get down */
const walkIn=u=>{fld.forEach((f,i)=>{const h=field[i],d=Math.hypot(h[1],h[2])||1,k=d<16?0:1.7;f.mood=0;f.seek(h[1]-h[1]/d*k,h[2]-h[2]/d*k,u<.12?.1:1.9,4);f.turnTo(0,1,6);f.move("rd",READY_F,7)});kp.mood=0;kp.go("kp",KEEP,8);non.seek(-1.75,u>.45?16.1:17.1,1.6,4);u>.45?non.move("bk",BACKUP,8,{bat:1}):non.go("lean",LEANB(clock),6);ump.go("id",alive(BEHIND,clock,.7),6)};

/* ---- the keeper taking a ball the batter has missed or left ---- */
const kpPlan=()=>{if(D.kt)return D.kt;const t0=D.D*1.04,a=where(D,t0),z=kp.g.position.z,y=cl(a[1]*.55+(z<-6?.55:.35),.3,1.6);return D.kt={t0,a,tm:Math.max(.16,(a[2]-z-.4)/25),e:[a[0]*1.2,y,z+.42*kp.g.scale.z]}};
const kpReady=()=>{const k=kpPlan();if(T>D.D*.35){kp.seek(k.e[0],kp.g.position.z,3.2,14);kp.turnTo(0,6,8)}};
const kpTake=()=>{const k=kpPlan(),u=(T-k.t0)/k.tm,e=k.e,y=e[1];kpReady();if(u<=0){setBall(where(D,T));kp.move("kp",KEEP,8,{low:.3,arms:KEEP});return}
 const q=lerp3(k.a,e,Math.min(1,u));q[1]+=Math.sin(cl(u)*PI)*.12;const P=y>.85?HIGH(y):LOW;
 if(u<1){setBall(q);u>.3?kp.cup("tk",P,mixP(e,q,cl((u-.8)*5)),1,0,0,15):kp.move("kp",KEEP,8,{low:.3,arms:KEEP})}
 else{const t=T-k.t0-k.tm,s=sm01(.05,.45,t),L=kp.local(e);kp.cup("tk2",HIGH(1.05),mixP(L,[0,1.05,.32],s),1,1,1,9);const g=kp.grab();setBall(t<.05?lerp3(q,g,t/.05):g,1)}};

/* ---- the ball is hit: each player gets a job ---- */
const planJob=(m,n,e,tE,old)=>{const g=m.g.position,k=m.g.scale.x,dx=e[0]-g.x,dz=e[2]-g.z,d=Math.hypot(dx,dz)||.01,ux=dx/d,uz=dz/d,t0=n===9?.08:n===10?.1:.24,av=Math.max(.12,tE-t0),up=(O.out||O.drop)&&e[1]>(/* both phones must agree */isDu()?.3:.1);
 const b=O.pts[Math.max(0,O.end-14)];let fx=b[0]-e[0],fz=b[2]-e[2],l=Math.hypot(fx,fz);if(l<.4){fx=-e[0];fz=9-e[2];l=Math.hypot(fx,fz)||1}fx/=l;fz/=l;
 const j={t0,sx:g.x,sz:g.z,style:e[1]>1?"high":"low",k,up},quick=av<.95||n===9&&(old||/* a ball further away: turn round and run after it */d<2.8),long=!old&&d>2.6,to=(x,z,ry)=>{j.tx=x;j.tz=z;j.ry=ry},ry=Math.atan2(fx,fz),lx=dx*fz-dz*fx;
 if(quick&&!long&&Math.abs(lx)>.85&&e[1]<1.15){const s=Math.sign(lx);j.style="side";j.s=s*m.mx;to(e[0]-k*(s*1.36*fz+.25*fx),e[2]-k*(-s*1.36*fx+.25*fz),ry)}
 else if((!quick||long)&&(d-.42)/av>(up?6.4:5.9)&&d>3&&e[1]<1.2){j.style="fwd";to(e[0]-ux*1.06*k,e[2]-uz*1.06*k,Math.atan2(ux,uz))}
 else if(up||quick||d<1.5)to(e[0]-fx*.36*k,e[2]-fz*.36*k,ry);
 else to(e[0]-ux*.43*k,e[2]-uz*.43*k,Math.atan2(ux,uz));
 j.d=Math.hypot(j.tx-j.sx,j.tz-j.sz);j.dive=j.style==="fwd"||j.style==="side";j.t1=j.dive?tE:Math.min(tE-.06,t0+Math.max(.22,j.d/5.4+.42));j.t1=Math.max(j.t1,t0+.05);return j};
const planField=()=>{const tE=O.end*.02,e=O.pts[O.end].slice(0,3);O.jobs=[];O.fum=0;O.dived=false;O.e=e;O.cr=pick([0,1,2,3]);[...fld,kp,bwl].forEach((m,n)=>{if(n===O.ch){const r=Math.hypot(e[0],e[2]-9),k=Math.min(1,(R-1.4)/r);O.jobs[n]={ch:1,tx:e[0]*k,tz:9+(e[2]-9)*k}}else if(n===O.k&&O.runs<4&&!S.block){const j=O.jobs[n]=planJob(m,n,e,tE,/* in a two-player match both phones must agree on the throw, whatever their version */n<9&&isDu());O.dived=!O.out&&(n===9&&isDu()?planJob(m,n,e,tE,1).dive:j.dive);if(O.drop&&j.up&&n<9)O.fum=.6}})};
/* the throw leaves the hand this long after the ball was hit */
const throwAt=()=>O.end*.02+(O.dived?.35:0)+(O.fum||0)+(O.bt!=null?.3:.44);
const midH=q=>[(q.hL[0]+q.hR[0])/2,(q.hL[1]+q.hR[1])/2,(q.hL[2]+q.hR[2])/2];
const doJob=(m,n,j,p,tE)=>{const e=O.e,t=T-tE,k=j.k,g=m.g.position;
 if(T<j.t1){const D_=j.t1-j.t0,u=cl((T-j.t0)/D_),w=glide(u,Math.min(.5,.5/D_),j.dive?.02:Math.min(.45,.38/D_));g.x=mix(j.sx,j.tx,w);g.z=mix(j.sz,j.tz,w);m.vv=j.d/D_}
 else{const s=j.style==="fwd"?.45*(1-Math.exp(-Math.max(0,t)*8)):0,f=dirOf(j.ry);g.x=j.tx+f[0]*s;g.z=j.tz+f[1]*s}
 const far=j.d>1.3&&j.style!=="side"&&j.t1-T>.22;if(t<0||O.out||j.dive&&t<.35)far?m.turnTo(j.tx,j.tz,9):T>j.t0&&m.turn(j.ry,j.style==="side"?16:j.d>1.3?14:11);
 m.mood=t<0?0:m.mood;
 if(t<0){const hold=mixP(e,p,cl((t+.14)/.12)),lead=j.style==="high"?-.5:j.dive?-.36:-.34;
  if(t<lead||T<j.t0*.6)return m.move("rf",READY_F,11,j.d<1.6?{low:.2,arms:READY_F}:{});
  if(j.dive){const q=clip(DVS[j.style==="fwd"?0:j.s],t);return t>-.24?m.cup("dv",q,hold,sm01(-.26,-.1,t),0,0,18):m.go("dv0",q,17)}
  const P=j.style==="high"?HIGH(Math.min(2,e[1]/k+.02)):LOW,w=sm01(lead,lead+.2,t),v=Math.hypot(g.x-(j.px??g.x),g.z-(j.pz??g.z))/Math.max(DT,1e-4);j.px=g.x;j.pz=g.z;
  if(v>1.1&&t<-.05){const c=m.local(hold);return m.loco({k:"c",low:j.style==="high"?0:.24,w:15,over:q=>{q.cup=[w,0,j.style==="high"?1:0];q.cc=c;q.hL=mixP(q.hL,P.hL,w);q.hR=mixP(q.hR,P.hR,w);q.nod=mixP(q.nod,P.nod,w)}})}
  return m.cup("ct",P,hold,w,0,0,15)}
 const L=m.local(e);
 /* a dropped catch pops out and falls */
 if(O.drop&&j.up&&(n>8||t<O.fum)){m.mood=-1;if(t<.12)return m.cup("ct",j.dive?clip(DVS[j.style==="fwd"?0:j.s],t):j.style==="high"?HIGH(e[1]):LOW,e,1,0,0,15);return j.dive?m.go("dr",clip(DVS[j.style==="fwd"?0:j.s],t),14):n>8&&t>.7?m.go("ds",DESPAIR(t-.7),8):m.go("lo",LOW,9)}
 if(O.out||n>8&&O.bt==null){if(O.out)O.held=n;const end=j.dive?1.02:.66;
  if(O.out&&t>end){m.mood=1;return m.go("ce"+O.cr,{...CELEB[O.cr](t-end),cup:[0,1,0]},9)}m.mood=O.out?.8:.1;
  if(j.dive){const q=clip(DVS[j.style==="fwd"?0:j.s],t);return m.cup("dh",q,mixP(L,midH(q),sm01(.06,.3,t)),1,1,1,18)}
  const s=sm01(.04,.46,t),to=[.02,1.16,.31];return m.cup("ch",j.style==="high"?HIGH(mix(e[1]/k,1.16,s)):HIGH(1.1),mixP(L,to,s),1,1,1,j.style==="high"?14:8)}
 /* gather it and throw, from one knee after a dive */
 const c=(t-(O.dived?.35:0)-O.fum)*(O.bt!=null?1.47:1),has=T<throwAt()?1:0,te=O.th?O.th.e:O.bt!=null?O.bt:O.rn?endOf(e):0;if(c<0){const q=clip(DVS[j.style==="fwd"?0:j.s],t);return m.cup("dh",q,mixP(L,midH(q),sm01(.05,.25,t)),1,1,1,18)}
 if(c>1.0)return m.move("rf",READY_F,7);m.turnTo(te?.75:.05,te?18.1:-.4,13);const q=throwK(c,O.dived);m.cup("th",q,O.dived||O.fum?midH(q):mixP(L,midH(q),sm01(0,.09,c)),1-sm01(.09,.2,c),has,1,has?20:12)};
const doChase=(m,j,tE)=>{const t=T-tE,g=m.g.position,e=O.e;m.mood=t>0?-.8:0;if(j.dv){const f=dirOf(m.g.rotation.y),s=1.7*(1-Math.exp(-(t+.36)*4.5));g.x=j.dx+f[0]*s;g.z=j.dz+f[1]*s;return t<1.12?m.go("dv",clip(DVS[0],t),16):m.go("ds",DESPAIR(t-1.12),6)}
 if(T>.3&&t<.1){m.seek(j.tx,j.tz,7.2,8);m.turnTo(j.tx,j.tz,8)}else if(t>=.1){const s=m.S_||{x:0,z:0};m.seek(g.x+s.x*.25,g.z+s.z*.25,4,9)}
 if(t>-.36&&t<-.2&&O.runs===4&&Math.hypot(e[0]-g.x,e[2]-g.z)<3.6){j.dv=1;j.dx=g.x;j.dz=g.z}t>.5?m.move("ds",DESPAIR(t-.5),5):m.move("rf",READY_F,9)};
/* taking a throw at the stumps. Whoever takes it stands on the far side of the stumps from the thrower, so that the ball, the stumps and the hands are all in front of the body; never in the lane where the batters run in */
const TKR=.74,takeAt=(end,e)=>{const z=end*18,o=end?1:-1,l=Math.hypot(e[0],e[2]-z);let x=l<2?0:-e[0]/l*TKR,s=l<2||Math.abs(e[2]-z)<l*.45?o:Math.sign(z-e[2]);if(x<-.2){x=-.2;s=o}return[x,z+s*Math.sqrt(TKR*TKR-x*x)]};
/* where the hands meet the ball: just in front of the stumps */
const takeH=(end,e)=>{const q=takeAt(end,e),z=end*18;return[q[0]*.34,.86,z+(q[1]-z)*.34]};
/* leaning in with both hands to break the stumps */
const LUNGE=pose({hip:[0,.78,.1],neck:[0,1.2,.44],nod:[-.3,0,0],fL:[-.16,0,.36],fR:[.17,0,-.28],hL:[-.06,.72,.76],hR:[.06,.72,.76],heel:[0,.35,0],cup:[1,0,0],cc:[0,.72,.74]});
/* every fielder during the ball in play */
const fieldAnim=(e,tE)=>{const p=[ball.position.x,ball.position.y,ball.position.z],t=T-tE,live=O.runs<4&&!O.out;if(!O.jobs)planField();
 [...fld,kp,bwl].forEach((m,n)=>{const j=O.jobs[n],g=m.g.position;if(O.ow&&n===O.ow.k)return owMan(m);if(j)return j.ch?doChase(m,j,tE):doJob(m,n,j,p,tE);
  /* a wicket: everyone close by runs to the catcher, the rest cheer where they are */
  if(O.out&&t>.12+n*.03){m.mood=1;const c=O.held===undefined?null:(O.held===9?kp:O.held===10?bwl:fld[O.held]).g.position,d=c?Math.hypot(c.x-g.x,c.z-g.z):99;if(d<26&&d>2.3){const a=Math.atan2(g.x-c.x,g.z-c.z);m.seek(c.x+Math.sin(a)*2,c.z+Math.cos(a)*2,5.6,8);m.turnTo(c.x,c.z,9)}m.move("cz",CHEER(clock+n*.21,n%3),9,{over:q=>{armTo(q,0,150,50,.6);armTo(q,1,150,50,.6)}});return}
  if(n>8){const kpr=n===9,zs=kpr?0:18,tk=live&&!O.ow&&(O.k<9||O.bt!=null&&!btHit()),at=tk?takeAt(+!kpr,e):kpr?KPE:[.9,18.2],T0=S.edge?.9:tk?.2:.32,off=Math.hypot(at[0]-g.x,at[1]-g.z);m.mood=O.runs>=4&&t>0?-.5:0;
   if(live&&T>T0)m.seek(at[0],at[1],off>3?7.4:kpr?6.4:4.6,8);else if(!kpr&&T<.6)m.seek(g.x,g.z-.3,1.2,6);const mineT=tk&&!O.dh&&T>=throwAt()&&(kpr?!O.te:O.te),near=Math.hypot(p[0]-g.x,p[2]-g.z);/* in place: look at the thrower, and turn the whole body to the stumps as the ball comes into the hands */if(tk&&off<.9&&T>.3){const b=mineT&&(O.kc||near<8);m.turnTo(b?0:e[0],b?zs:e[2],b?15:9)}else if(T>.12&&near>1.5)live&&T>T0?m.runFace(at[0],at[1],p[0],p[2],7,.35):m.turnTo(p[0],p[2],7,.35);
   if(mineT&&O.kc&&off<.9&&O.rn&&(O.rn.out||O.rn.close)){const q=T-O.kc;if(q<.42){m.cup("sb",LUNGE,[at[0]*.06,.7,zs+(at[1]-zs)*.06],1,1,0,24);return}if(O.rn.out){m.mood=1;m.go("ce",{...CHEER(q,1),cup:[0,1,0]},9);return}}
   /* the hands wait in front of the stumps, where the ball will be. They never go after it */
   if(mineT&&!O.kc&&off<.9&&near<9){m.cup("ca0",READY_F,near>5?[0,1,.42]:takeH(+!kpr,e),1,0,+(near>5),14);return}
   if(mineT&&(O.kc||near<9)&&Math.hypot(m.S_?m.S_.x:0,m.S_?m.S_.z:0)<1){m.cup("ca"+(O.kc?1:0),O.kc?HIGH(1.05):READY_F,O.kc||near>2.2?[0,1.02,.42]:p,1,+!!O.kc,+(!!O.kc||near>2.2),O.kc?9:13);return}
   return O.runs>=4&&t>.1?m.move("ds",kpr?alive(HANDSHIP,clock):DESPAIR(t),5):m.move("rf",READY_F,8,{arms:kpr&&near<9?READY_F:undefined})}
  /* the others move towards the ball to back up */
  const dx=e[0]-g.x,dz=e[2]-g.z,d=Math.hypot(dx,dz)||1;const bk=live&&T>.5&&d<24&&!S.block;if(bk){if(!m.bk||m.bk.o!==O)m.bk={o:O,x:g.x+dx*.32,z:g.z+dz*.32};m.seek(m.bk.x,m.bk.z,3.6,5)}m.mood=O.runs>=4&&t>0?-.5:0;bk?m.runFace(m.bk.x,m.bk.z,p[0],p[2],5,.5):m.turnTo(p[0],p[2],5,.5);m.move(O.runs>=4&&t>.3?"hs":T<.9?"rf":"st",O.runs>=4&&t>.3?alive(n%2?HANDSHIP:FOLD,clock+n):T<.9?READY_F:alive(STAND,clock+n),6)})};
const nearest=(x,z,n)=>fld.map((f,i)=>[Math.hypot(f.g.position.x-x,f.g.position.z-z),i]).sort((a,b)=>a[0]-b[0]).slice(0,n).map(a=>a[1]);

/* ---- running between the wickets ---- */
/* u counts runs: 1.5 is halfway through the second. n is how many they are going for.
   The batting line is LINE in front of the stumps. A run is timed so that the bat comes down over the line just before u reaches the end: INZ is where the body is then, and they jog on from there */
/* between two movements the bat must not go into the ground */
const batUp=f=>{const t=f.p&&f.p.tip;if(!t)return;f.g.updateMatrixWorld();const y=f.g.localToWorld(V(t[0],t[1],t[2])).y;if(y<.02){t[1]+=(.03-y)/f.g.scale.y;f.draw()}};
const LINE=1.25,INZ=2.35;
/* metres by which the foremost foot or grounded bat of this batter is over the line at that end. Below 0 they are short */
const overLine=(f,end)=>{const g=f.g;g.updateMatrixWorld();let b=-99;for(const k of["fL","fR","tip"]){const v=f.p&&f.p[k];if(!v)continue;const w=g.localToWorld(V(v[0],v[1],v[2]));if(w.y<.45)b=Math.max(b,end?w.z-(18-LINE):LINE-w.z)}return b};
const runMan=(f,x,far,u,n,rev)=>{const g=f.g.position,l=Math.min(Math.max(0,u|0),n-1),w=cl(u-l),up=(l%2===0)!==!!far,last=l===n-1,A=up?1.95:15.95,B=up?15.95:1.95;
 if(f.r0===undefined||f.rO!==O){f.r0=g.z;f.rO=O}const a=l===0?rev?up?LINE:18-LINE:f.r0:A,b=last?(up?18-INZ:INZ):B,z=mix(a,b,glide(cl(w+(rev?-.03:.03)),.17,last?.05:.13)),done=u>=n-1e-4;
 const oz=g.z;if(done){const tz=(up?17.35:.55)+(up?.75:-.75);f.seek(x*1.12,tz,Math.abs(tz-g.z)>1.4?4.6:2.6,6);/* the way they are really moving, also when they pull up and go back */if(Math.abs(f.S_.z)>.8)f.turn(f.S_.z>0?0:PI,11)}else{const dz=z-g.z,h=Math.max(DT,1e-4),v0=f.S_&&f.S_.c>clock-.2?f.S_.z:0,vt=Math.sign(dz)*Math.min(Math.abs(dz)*(1-Math.exp(-h*11))/h,8.8),m=(v0+cl(vt-v0,-34*h,34*h))*h;g.z+=m;g.x+=(x-g.x)*Math.min(1,DT*4);f.S_={x:0,z:m/Math.max(DT,1e-4),c:clock}}
 const v=(g.z-oz)/Math.max(DT,1e-4);if(Math.abs(v)>1&&!done)f.turn(v>0?0:PI,11);
 const turning=!last&&(up?g.z>14.9:g.z<3)&&w>.5||l>0&&w<.05,tight=last&&T>=throwAt()&&O.runs<4&&(rev?O.bt!=null&&w<.16&&w>.002:w>.8&&w<.999)||last&&done&&!rev&&O.runs<4&&!(O.rn?.want>O.rn?.done)&&(up?g.z<18.1-LINE:g.z>LINE-.1);
 turning||tight?Math.abs(v)>1.3?f.loco({bat:1,k:"s",low:.2,w:16,over:STRETCH}):f.go("sl",SLIDE,17):f.move(done?"wait2":"rn",done?LEANB(clock):BACKUP,7,{bat:1})};
/* the last strides with the bat reaching out along the ground */
const STRETCH=q=>{q.neck=[.04,q.neck[1]-.12,q.neck[2]+.16];q.nod=[.1,0,0];q.hR=[.17,.6,.74];q.tip=RIG.add(q.hR,RIG.nm([.06,-.62,.78]),.9);q.wr=[0,0,0];q.yaw=[q.yaw[0],-.25,0]};
const runMen=(u,n,rev)=>{const s=O&&O.rn?O.rn.sl:undefined,f=s===undefined||rev?u:fastU(u,n);runMan(bat,-1,0,s?f:u,n,rev);runMan(non,-1.95,1,s?u:f,n,rev);batUp(bat);batUp(non)};
