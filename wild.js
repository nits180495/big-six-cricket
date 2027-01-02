/* stumpings, and throws that miss everybody. Neither happens in a two-player match. Loaded after hands.js.
   D.st is a stumping under way: {tk: when the keeper has the ball, tb: when the bails go, up: how far out the batter went, res: 1 out, 0 safe}. D.stf is the moment on the bar when you keep wicket, like O.fc.
   O.ow is a throw that went past the stumps: {t: when, pts: its way, end, k: who picks it up, rope} */
const wildOn=()=>!!M&&live_()&&!isDu()&&!M.gd,keepP=()=>posts().k,/* who keeps wicket in a team that has no keeper by trade */keepOf=l=>l.find(p=>p.role==="WK")||[...l].sort((x,y)=>x.bowl-y.bowl)[0];
/* the ways to get out when nobody is watching. Against spin some of them are stumpings */
const disOf=(p,ro)=>isSpin(p.k)&&Math.random()<.11?"stumped":pick(["bowled","caught","caught","lbw",...ro?["run out"]:[]]);

/* ---- stumpings ---- */
/* a big shot at a spinner that misses can leave the batter out of the crease */
const stCheck=q=>{if(q.h||!wildOn()||D.nb||M.I.free||!pressed||!isSpin(D.kind)||!/full|good/.test(D.len)||pressed.s===9||!(S&&S.miss))return q;
 const mine=mineBats(),up=pressed.g?.2:mine?cl(.5+lvNow()*.022,.35,.8):.8;return Math.random()<up?{...q,h:"st"}:q};
const stGo=()=>{const a=where(D,D.D*1.04),sc=kp.g.scale.z,y=cl(a[1]*.75+.2,.3,1.25),mine=mineBats(),t0=D.D*1.04,tm=.18;D.how="st";D.kt={t0,a,tm,e:[a[0]*1.1,y,-.52]};const R_=fieldR(keepP(),"c");
 D.st={tk:t0+tm,tb:t0+tm+.3,x0:kp.g.position.x,z0:kp.g.position.z,x1:a[0]*1.1+.16,z1:-.52-.42*sc,b0:bat.g.position.z,res:null};
 if(!mine&&fcMode()>0){D.stf={k:"s",u:0,s:(1.0+.5*cl((R_-55)/37))*cl(1.08-.015*M.lv,.88,1.1),b:D.st.tk+.02};tone(300,190,.16,.16,"sine");tone(300,190,.13,.16,"sine",.26)}
 else D.st.res=Math.random()<(mine?.5+lvNow()*.018:.55)+(R_-55)*.006?1:0;camSnap=true};
const stLive=()=>ph==="miss"&&!!D?.stf&&!D.stf.done,stGreen=()=>(.04+fieldR(keepP(),"c")*.0002)*cl(1.12-.02*M.lv,.82,1.12)*(cdWet()?.88:1);
const stRun=dt=>{const f=D.stf;f.u+=dt/f.s;if(f.u>=1)stDo(1);return f.done?null:Math.max(1e-4,Math.min(dt,(f.b-T)*dt/Math.max(dt,f.s*(1-f.u))))};
const stDo=late=>{const f=D.stf;if(!f||f.done||!late&&f.u<.12)return;const d=Math.abs(f.u-FSW),q=late?0:d<=stGreen()?2:f.u>=FSW-.22&&f.u<=FSW+.12?1:0;f.done=1;f.q=q;f.late=f.u>FSW;f.at=clock;D.st.res=q===2||q===1&&Math.random()<fcSure(keepP(),"c")?1:0;tone(...q===2?[720,1080,.14,.14]:q?[560,620,.12,.09]:[250,150,.14,.2])};
/* the batter reaches back for the crease with the bat */
const REACH=pose({hip:[0,.7,-.16],neck:[.04,1.12,-.36],nod:[-.25,0,0],yaw:[.1,-.5,0],fL:[-.12,0,.36],fR:[.13,0,-.42],hL:[-.34,.86,-.1],eL:[-1,0,-.3],hR:[.16,.62,-.66],eR:[.9,.1,-.2],tip:[.2,.02,-1.3],wr:[0,0,0],heel:[.4,0,0]});
/* everyone at the stumps during it. Returns true until it is over */
const stStep=()=>{const s=D.st,k=D.kt,t=T-s.tk,g=kp.g.position,w=sm01(D.D*.98,s.tk-.02,T);g.x=mix(s.x0,s.x1,w);g.z=mix(s.z0,s.z1,w);kp.turnTo(t>.05?0:k.e[0],t>.05?.2:6,10);
 const out=sm01(D.D-.05,s.tk-.02,T),back=sm01(s.tk+.12,s.tb+(s.res===0?.0:.16),T);bat.g.position.z=s.b0+1.0*out-(s.res===0?.62:.2)*back;
 if(back>0){bat.mood=s.res&&T>s.tb?-1:0;T>s.tb+.7?bat.go("st2",LEANB(clock),5):bat.go("st1",REACH,12)}else swingBat();
 const e=k.e,P=e[1]>.85?HIGH(e[1]):LOW;if(t<0){const q=lerp3(k.a,e,cl((T-k.t0)/k.tm));setBall(T<k.t0?where(D,T):q);kp.cup("tk",P,e,1,0,0,18)}
 else if(s.res===0){/* fumbled, or a moment late */const d=t<.12?0:t-.12,b=[e[0]+.1*d,Math.max(.045,e[1]+d*.7-d*d*5),e[2]+d*.25];if(D.stf&&D.stf.q===0||!D.stf&&s.fm===undefined?(s.fm??=Math.random()<.5):s.fm){setBall(t<.12?kp.grab():b);t<.12?kp.cup("tk",P,e,1,1,0,14):t<1?kp.go("lo",LOW,9):kp.go("ds",DESPAIR(t-1),7)}else stBreak(t,e)}
 else stBreak(t,e);
 const on=T>s.tb+.05,b=s.res===1;if(on&&b){bwl.mood=1;bwl.go("ce",CELEB[1](T-s.tb-.05),10);fld.forEach((f,i)=>{f.mood=1;T>s.tb+.15+i*.03?f.go("ap",CHEER(T+i*.2,i%3),9):f.move("rd",READY_F,8)})}else{T<.95?bwlMove(T,0):bwl.move("rf",READY_F,8);fld.forEach((f,i)=>f.move(on?"hs":"rd",on?alive(i%2?STAND:HANDSHIP,clock+i):READY_F,6))}
 non.seek(-1.75,17,1.2,3);non.move("bk",BACKUP,7,{bat:1});ump.go("id",alive(BEHIND,clock,.7),6);
 if(T>=s.tb&&!s.said&&s.res!==null){s.said=1;if(s.res){sfx.out();yay(1.8,1-M.side,2);say("Stumped!","")}else{sfx.ooh();say("Safe!",s.fm||D.stf&&D.stf.q===0?"The keeper can't hold it":"Back in the crease just in time")}}
 return T<s.tb+(s.res?1.05:.95)};
/* the hands take the ball to the stumps and the bails come off */
const stBreak=(t,e)=>{const s=D.st,u=cl(t/(s.tb-s.tk)),L0=kp.local(e);/* a step in, and both hands to the stumps */kp.g.position.z=mix(s.z1,-.66,sm01(.05,.9,u));const L=u<1?L0:null,to=kp.local([.02,.7,-.05]);if(t<.95||s.res===0){kp.cup("sb",LUNGE,L?mixP(L,to,sm01(.1,.95,u)):to,1,1,1,20)}else{kp.mood=1;kp.go("ce",{...CHEER(T,1),cup:[0,1,0]},9)}setBall(kp.grab(),1);if(u>=1&&!s.brk){s.brk=1;hitI=rec.length;breakAt(0)}};
/* the ball goes in the book once the bails, or the chance, are gone */
const stEnd=()=>{D.st.res?book(0,"stumped","Stumped!",mineBats()?"Down the pitch, and beaten by the turn":"Out of the crease, and the bails are off"):book(0,"","Missed",D.st.fm||D.stf&&D.stf.q===0?"A stumping chance goes down":"Back just in time");wrap()};
const stCam=pt=>D?.st&&/miss|done/.test(ph)&&!O?[[5.6,1.35,-1],[.1,pt?.45:.7,.62],pt?60:34,9,9]:null;
/* the bar for the keeper. It uses the box of the catching bar */
const stUi=()=>{const f=D?.stf,on=!!f&&!!M&&scr===null&&/miss|done/.test(ph)&&!O&&(!f.done||clock-f.at<1.1),el=$("fc");if(!on)return false;document.body.classList.add("fcw");const k="s"+(f.done?1:0)+f.q;
 if(el.dataset.k!==k){el.dataset.k=k;el.hidden=false;const w=keepP(),g=stGreen(),t=f.done?f.q===2?"Perfect hands":f.q===1?"Quick hands":f.late?"Too late":"Too early":`${esc(batter().n)} is out of the crease`,s=f.done?"":`${esc(w.n)}, fielding ${fieldR(w,"c")}. Green: stumped. Yellow: ${Math.round(fcSure(w,"c")*100)}% chance`;el.className=f.done?"q"+f.q:"";
  el.innerHTML=`<p><b>${t}</b>${s?`<span>${s}</span>`:""}</p><div class="fb"><u style="left:${(FSW-.22)*100}%;width:34%"></u><u style="left:${(FSW-g)*100}%;width:${g*200}%"></u><b></b></div>${f.done?"":`<div class="fk"><button data-f="0">Stump</button></div>`}`}
 el.querySelector(".fb b").style.left=cl(f.u)*100+"%";return true};

/* ---- overthrows ---- */
/* now and then a throw is a wild one from the start, for either team */
const owLuck=()=>wildOn()&&!D.nb&&O.runs>0&&O.runs<3&&!O.out&&!O.drop&&O.k<9&&!S.block&&Math.random()<.025;
/* the ball has reached the stumps end, and it may run on */
const owTry=(R,p)=>{const n=R.want;if(!wildOn()||R.dir<0||n<0||n>2||O.runs>=4||O.out||!(R.wild||Math.random()<p))return false;const f=O.from,z=O.te*18,a=Math.atan2(-f[0],z-f[2])+rnd(-.3,.3);let o;
 for(const v of[n===1&&Math.random()<.16?rnd(34,38):rnd(15,24),rnd(12,16),11]){const pts=path([0,.7,z],[Math.sin(a)*v,rnd(.2,1.4),Math.cos(a)*v]),rope=pts.findIndex(q=>Math.hypot(q[0],q[2]-9)>=R_OPE);let hit=null;for(let i=30;i<(rope<0?pts.length:rope)&&!hit;i++){const q=pts[i];if(q[1]>1.2)continue;fld.forEach((m,k)=>{if(!hit&&k!==O.k&&Math.hypot(m.g.position.x-q[0],m.g.position.z-q[2])<.7+Math.max(0,i*.02-.35)*6.2)hit={i,k}})}
  if(!hit&&rope<0){const q=pts.at(-1),k=nearest(q[0],q[2],2).find(k=>k!==O.k),m=fld[k].g.position,i=Math.max(pts.length-1,Math.ceil((.35+Math.hypot(m.x-q[0],m.z-q[2])/6.2)/.02));while(pts.length<=i)pts.push(q.slice());hit={i,k}}
  if(!hit&&n!==1)continue;o={t:T,pts,end:hit?hit.i:rope,k:hit?hit.k:-1,rope:!hit};break}
 if(!o)return false;O.ow=o;if(!o.rope){R.want=n+1;R.rt=Math.min(R.rt,2.3)}sfx.ooh();say("Overthrow!",o.rope?"Nobody is backing up!":"The ball runs on, and they go again");camSnap=true;return true};
const R_OPE=R-.4;
/* where the ball is after that, and whether somebody has it */
const owBall=()=>{const o=O.ow,i=(T-o.t)/.02;if(i>=o.end&&!o.rope){const m=fld[o.k],g=m.grab(),u=(i-o.end)*.02/.1;return[u<1?lerp3(o.pts[o.end],g,u):g,1]}const j=Math.min(i,o.pts.length-1),a=o.pts[j|0],b=o.pts[Math.min(o.pts.length-1,(j|0)+1)];if(o.rope&&i>o.end&&Math.hypot(a[0],a[2]-9)>R+2){o.lp=o.lp||a;return[[o.lp[0],Math.max(.04,o.lp[1]),o.lp[2]],0]}return[lerp3(a,b,j%1),0]};
const owMan=m=>{const o=O.ow,e=o.pts[o.end],t=T-o.t-o.end*.02,g=m.g.position,d=Math.hypot(e[0],e[2]-9)||1,x=e[0]-e[0]/d*-.34,z=e[2]+(e[2]-9)/d*.34;m.mood=0;if(t<0){const l=Math.hypot(x-g.x,z-g.z);m.seek(x,z,cl(l/Math.max(.12,-t),2,8),9);l>1.2?m.turnTo(x,z,9):m.turnTo(0,9,9);if(l<1.6&&t>-.35)m.cup("ct",LOW,e,cl((t+.35)*4),0,0,15);return}m.turnTo(0,9,8);m.cup("ch",HIGH(1.05),mixP(m.local(e),[0,1.05,.3],sm01(.05,.4,t)),1,1,1,9)};
/* when the ball is dead again */
const owFin=R=>{const o=O.ow;return R.dir||R.want>R.done?1e9:Math.max(o.t+o.end*.02+.3,(R.at||0)+.25)},owRuns=()=>O.ow?.rope?4:0;
const owCam=()=>{const o=O?.ow;if(!o||!/play|done/.test(ph))return null;const e=o.pts[o.end],z=O.te*18,dx=e[0],dz=e[2]-z,d=Math.hypot(dx,dz)||1,b=ball.position,k=Math.max(0,Math.hypot(b.x,b.z-z)-15)*.85-11;return[[dx/d*k+dz/d*2.5,5.2,z+dz/d*k-dx/d*2.5],[b.x,Math.max(.6,b.y),b.z],portrait()?58:40,4,8]};
