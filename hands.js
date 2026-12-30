/* Fielding by hand. The fielders run by themselves; the player takes each catch, and each throw while the batters are running, on a bar in slow motion. Loaded after runs.js.
   O.fm: 2 catch and throw, 1 catch only, 0 the game does it. O.fc is the moment on screen: {k: "c" catch or "t" throw, u: how far along the bar, s: seconds the bar takes, b: the match time it may not pass}
   In a two-player match the batter's phone says when a moment starts, and the bowler's phone answers with what happened. */
const FCN=["automatic","you catch","you catch and throw"],FSW=.8,FEND=["Keeper's end","Bowler's end"];
const fcMode=()=>!M||M.mode==="nets"?M?.gd?gdK("catch","throw")?2:0:M?.tr?.k==="cat"?1:0:!mineBats()?cl(store.fld??2,0,2):isDu()&&du.set&&du.set.n===duN()?cl(du.set.fm|0,0,2):0;
/* how good a player's hands are, 55 to 96 */
const fieldR=(p,k)=>p.id==="me"?cl(skill(k==="t"?"thr":"agi"),50,96):cl(58+hash(p.n+"hands")%27+(p.role==="WK"?11:p.role==="AR"?4:0),55,96);
const fcWho=()=>{if(M.tr)return heroP();const q=posts();return(O.k===9?q.k:O.k===10?q.b:q.rest[O.k])||q.b},/* from Hard up catching and throwing are a real test: a quicker bar, less green, and yellow is less often good. 0 up to Medium, 1 Hard, 2 Expert, 3 Legend. Practice stays as it is */fcHard=()=>M&&!M.tr&&!M.gd&&M.mode!=="nets"?cl(diffNow()-2,0,3):0,fcSure=(p,k)=>.6+.1*cl((fieldR(p,k)-55)/40)-[0,.1,.18,.25][fcHard()];
/* half the width of the green: better hands get more, quick chances, a wet ball and harder matches less */
const fcGreen=()=>(.031+fieldR(fcWho(),O.fc.k)*.00018)*hCatch(fcWho(),O.fc.k)*(O.fc.k==="c"&&O.end*.02<.8?.85:1)*(cdWet()?.88:1)*cl(1.12-.02*M.lv,.82,1.12)*[1,.78,.67,.58][fcHard()]*(.45+.55*stageK())*(1-.16*bowF(wx().indexOf(fcWho())).d);
/* how long the bar takes: about 1.1 seconds for poor hands up to 1.8 for the best, much less from Hard up. A throw gets a moment more, because there is an end to choose */
const fcDur=k=>Math.max(k==="t"?.86:.72,(1.12+.62*cl((fieldR(fcWho(),k)-55)/37)+(k==="t"?.2:0))*cl(1.08-.015*M.lv,.88,1.1)*[1,.74,.62,.53][fcHard()]);
const fcGrade=u=>Math.abs(u-FSW)<=fcGreen()?2:u>=FSW-.22&&u<=FSW+.12?1:0;
const fcOn=()=>stLive()&&!mineBats()&&!paused&&scr===null||!!O&&!!O.fc&&!O.fc.done&&ph==="play"&&!mineBats()&&!paused&&scr===null;

/* ---- running while someone may throw ---- */
/* one of the two batters is a little quicker, so the ends are not the same */
const lead_=w=>Math.min(1,w+.1*Math.min(1,w*6)),fastU=(u,n)=>{const l=Math.min(Math.max(0,u|0),n-1);return l+lead_(cl(u-l))};
const fcRuns=()=>{let n=O.out?O.dr:O.runs;if(O.k>8||!live_()&&!gdK("throw"))return;const rt=2.5*runT(),e=O.pts[O.end],in_=throwAt()+flyT(e,endOf(e))*.92;/* sensible batters often settle for one fewer when it is tight */if(n&&!D.nb&&.62+rt*n-in_>(M.tst?-.1:.15)&&Math.random()<(M.tst?.94:.7))n--;const late=.62+rt*(n+1)-in_,more=O.fm>1&&!O.out&&n<3&&late>-.6&&late<.9&&Math.random()<(late<.45?.2:.07)*(M.tst?.3:1)?1:0;
 if(n+more){O.rn={done:0,u:0,dir:0,want:n+more,rt,from:.62,sl:Math.random()<.62?0:1};if(more&&O.view!==3)O.view=0}};
/* seconds by which each end would be short of home if a good throw went there; below 0 they are in */
const fcShort=()=>{const R=O.rn,e=O.pts[O.end],p=R.done+R.u,th=throwAt();if(R.scr)return[0,1].map(end=>2*R.scr-R.from-th-flyT(e,end)*.92);return[0,1].map(end=>{const at=th+flyT(e,end)*.92,g=Math.min(R.want,p+Math.max(0,at-Math.max(T,R.from))/R.rt),l=Math.min(R.want-1,Math.floor(g)),w=g-l,far=l%2===0?1:0,slow=(far===end)===(R.sl===0);
 if(g<R.want)return(1-(slow?w:lead_(w)))*R.rt;return T+(R.want-p-(slow?0:.1))*R.rt-at})};
const fcSteal=end=>T+(O.rn.want+1-O.rn.done-O.rn.u)*O.rn.rt<=throwAt()+flyT(O.pts[O.end],end)*1.9-.1&&O.rn.want<3;

/* ---- the moment itself ---- */
const fcStart=(k,b)=>{const e=O.pts[O.end];O.fc={k,u:0,s:fcDur(k),b,l:e[0]*LH>0?0:1};if(k==="t")O.fc.sh=fcShort();if(duBats())duSend({t:"fo",n:duN(),k,T:+T.toFixed(3),b:+b.toFixed(3)});tone(300,190,.16,.16,"sine");tone(300,190,.13,.16,"sine",.26)};
const fcOpen=()=>{if(O.fc&&!O.fc.done)return;
 if(duBowls()){const m=du.fo;if(!m||m.n!==duN()||T<m.T-.02)return;du.fo=null;if(m.k==="t"?O.rn:O.out){fcStart(m.k==="t"?"t":"c",+m.b)}return}
 const tE=O.end*.02,th=throwAt();
 if(O.out){if(!O.fcC&&!D.nb&&!M.I.free&&T>=tE-Math.min(.62,tE*.62)){O.fcC=1;fcStart("c",Math.max(.01,tE-.02))}}
 else if(O.fm>1&&!O.fcT&&thrown()&&O.rn&&!O.rn.dead&&T>=th-.4&&T<th-.03){O.fcT=1;/* only when the throw can change something */const s=fcShort();if(gdK("throw")||Math.max(...s)>-.45||!O.rn.man&&!O.rn.scr&&Math.random()<.4&&(fcSteal(0)||fcSteal(1)))fcStart("t",th-.02)}};
/* how far the match moves on in this frame; null at normal speed */
const fcRun=dt=>{if(stLive())return stRun(dt);if(ph!=="play"||!O||!O.fm)return null;fcOpen();const f=O.fc;if(!f||f.done)return null;f.u+=dt/f.s;
 if(duBats()){const m=du.fg;if(m&&m.n===duN()&&m.k===f.k){du.fg=null;fcSet(cl(m.q|0,0,2),!!m.ok,m.e?1:0);return null}if(du.him.pz)f.u=Math.min(f.u,1);if(f.u>7)fcSet(0,false,endOf(O.pts[O.end]))}
 else{if(duBowls())du.held=0;if(f.u>=1)fcDo(-1)}
 return f.done?null:Math.max(1e-4,Math.min(dt*1.2,(f.b-T)*dt/Math.max(dt,f.s*(1-f.u))))};
/* the player's press: e is the end to throw to, -1 when time ran out */
const fcDo=e=>{if(stLive())return stDo();const f=O&&O.fc;if(!f||f.done||mineBats()||e>=0&&(f.u<.12||gdEarly(f.u>=FSW-.08)))return;const q=e<0?0:fcGrade(f.u),ok=q===2||q===1&&Math.random()<fcSure(fcWho(),f.k),to=e<0?endOf(O.pts[O.end]):e;f.late=f.u>FSW;if(isDu())duSend({t:"fd",n:duN(),k:f.k,q,ok,e:to});fcSet(q,ok,to)};
const fcSet=(q,ok,e)=>{const f=O.fc;f.done=1;f.q=q;f.at=clock;tone(...q===2?[720,1080,.14,.14]:q?[560,620,.12,.09]:[250,150,.14,.2]);
 if(f.k==="t"){O.th={ok,e,f:q?.92:1.9};f.hot=f.sh[e]>-.35;if(!q&&!duBowls()&&!O.rn.man&&!O.rn.scr&&fcSteal(e)){O.rn.want++;f.more=1}return}
 if(ok)return;/* put down: the ball is live again */const j=O.jobs&&O.jobs[O.k];O.out=false;O.drop=1;O.runs=O.dr|0;D.ap=undefined;O.dived=!!(j&&j.dive);if(j&&j.up&&O.k<9)O.fum=.6};

/* ---- cameras: behind the hands for a catch, behind the thrower, then across the stumps ---- */
const fcCam=pt=>{const f=O&&O.fm&&/play|done/.test(ph)?O.fc:null,to=v=>{if((O.fcv||"")!==v){O.fcv=v;camSnap=true}};if(!f){return null}
 const e=O.pts[O.end],b=ball.position,dx=e[0],dz=e[2]-9,h=Math.hypot(dx,dz)||1,ux=dx/h,uz=dz/h;
 if(f.k==="c"){if(O.view===3)return null;if(f.done&&!O.out&&T>O.end*.02+.55||ph==="done"&&!O.out){to("");return null}to("c");if(O.k===9)return[[2.6,1.7,e[2]+7],[e[0]*.7,1.25,e[2]],pt?50:30,9,9];return[[e[0]-ux*6.6+uz*2,1.55,e[2]-uz*6.6-ux*2],[e[0],1.35+cl((b.y-1.5)*.22,0,.9),e[2]],pt?56:36,9,9]}
 if(!f.done||T<throwAt()+.12&&ph==="play"){to("t");const d=h+8.5,w=Math.atan(12.5/d),v=2*Math.atan(Math.tan(w)*(Math.abs(ux)*.75+.25)/cam.aspect)*180/PI;/* upright, the buttons take the bottom of the screen, so look lower to lift the thrower above them */if(pt){const g=h+10.5,q=cl(v,38,70),y=6.4,a=Math.atan2(y-.9,10.5)-Math.atan(Math.tan(q*PI/360)*.3),l=y/Math.tan(Math.max(.05,a));return[[ux*g,y,9+uz*g],[ux*(g-l),0,9+uz*(g-l)],q,9,12]}return[[ux*d,4.6,9+uz*d],[0,.4,9],cl(v,22,52),9,12]}
 if(f.hot&&O.th){const z=O.th.e?17.55:0,s=O.th.e?1:-1;to("s");return[[6.4,1.55,z-s*3.4],[-.5,.75,z-s*.5],pt?62:36,9,9]}
 to("");return null};

/* ---- on the screen ---- */
const fcUi=()=>{if(stUi())return;const f=O&&O.fc,on=!!f&&!!M&&scr===null&&(ph==="play"||ph==="done")&&(!f.done||clock-f.at<1.15),el=$("fc");document.body.classList.toggle("fcw",on);if(!on){if(!el.hidden){el.hidden=true;el.dataset.k=""}return}
 const mine=!mineBats(),c=f.k==="c",k=[f.k,f.done?1:0,f.q,f.more?1:0].join();
 if(el.dataset.k!==k){el.dataset.k=k;el.hidden=false;const w=fcWho(),nm=esc(w.n),pc=Math.round(fcSure(w,f.k)*100),fr=fieldR(w,f.k);let t,s="",bt="";
  if(f.done){t=f.q===2?c?"Perfect catch":"Perfect throw":f.q===1?c?"Fingertips":"Good throw":c?f.late?"Too late":"Too early":"Poor throw";if(f.more)s="They run another"}
  else if(!mine)t=c?`${esc(himN())} is going for the catch`:`${esc(himN())} is choosing an end`;
  else if(c){t=O.k===9&&S.edge&&S.edge!=="top"?"Edged! Take the catch":`${nm} is under it`;s=`Fielding ${fr}. Green: caught. Yellow: ${pc}% chance`;bt=`<button data-f="0">Catch</button>`}
  else{t=`${nm} has the ball`;s=Math.max(...f.sh)>-.35?`Fielding ${fr}. Green: on target. Yellow: ${pc}% chance`:"They are home. A poor throw gives away a run";bt=[f.l,1-f.l].map(e=>{const x=f.sh[e],z=x>.11?2:x>-.35?1:0;return`<button data-f="${e}" class="h${z}">${FEND[e]}<small>${["Safe","Close","Run-out chance"][z]}</small></button>`}).join("")}
  const g=fcGreen(),bar_=mine?`<div class="fb"><u style="left:${(FSW-.22)*100}%;width:34%"></u><u style="left:${(FSW-g)*100}%;width:${g*200}%"></u><b></b></div>`:"";el.className=f.done?"q"+f.q:"";el.innerHTML=`<p><b>${t}</b>${s?`<span>${s}</span>`:""}</p>${bar_}${bt?`<div class="fk">${bt}</div>`:""}`}
 const m=el.querySelector(".fb b");if(m)m.style.left=cl(f.u)*100+"%"};
$("fc").addEventListener("pointerdown",e=>{const b=e.target.closest("button");if(!b||!fcOn())return;e.preventDefault();wake();fcDo(+b.dataset.f)});$("fc").addEventListener("click",e=>{const b=e.target.closest("button");if(b&&e.detail===0&&fcOn())fcDo(+b.dataset.f)});
/* keys and gamepad: any of the usual buttons catches, left and right choose the end */
const fcKey=k=>{if(stLive())return k==="other"?0:stDo();const f=O.fc;if(f.k==="c"){if(k!=="other")fcDo(0)}else if(k==="left"||k==="right")fcDo(k==="left"?f.l:1-f.l)};
$("ofc").onclick=()=>{store.fld=((store.fld??2)+2)%3;keep();opt()};
