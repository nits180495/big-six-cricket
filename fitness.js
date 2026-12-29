/* Stamina, tiredness and confidence. Loaded after league.js.
   Each innings I keeps: bats[i].t and bats[i].c for the batting side, I.bt[i] and I.bc[i] for the bowling side.
   t is how tired a player is, 0 fresh to .85 worn out (the bars show 1 - t as energy). c is confidence, 0 to 1, with .5 as normal.
   Both phones in a two-player match work these out from the same results, so nothing here may be random. */
const TIRE={fast:.028,swing:.024,medium:.02,"off spin":.014,"leg spin":.014};
/* the skill: 50 to 96. Better stamina means tiring more slowly */
const staR=p=>p.id==="me"?skill("sta"):cl(56+hash(p.n+"lungs")%30+(p.role==="AR"?8:p.role==="BWL"?5:0),50,96),staM=(p,bw)=>(1+(75-staR(p))*.0125)*(bw&&p.id==="me"&&has("lung")?.7:1);
/* short matches are played flat out, so they tire people faster ball for ball. Hot afternoons are harder work than cool nights */
const legK=()=>(M.tst?tLen().k:M.overs?cl(Math.sqrt(20/M.overs),1,2.2):.8)*(!M.cd?1:M.cd.t===2?.92:M.cd.t===0&&M.cd.w===0?1.12:1);
/* the first bit of tiredness costs nothing. After that it goes from 0 to 1 */
const drain=t=>cl(((t||0)-.12)/.65);
const NOFIT={t:0,c:.5,d:0},fitI=(t,c)=>({t:t||0,c:c??.5,d:drain(t)});
const batF=(i=M.I.a)=>{const q=M.I.bats[i];return M.mode==="nets"||!q||!M.I.bt?NOFIT:fitI(q.t,q.c)},bowF=(i=M.I.cur)=>M.mode==="nets"||!M.I.bt||i==null?NOFIT:fitI(M.I.bt[i],M.I.bc[i]);
/* easier levels are kinder to the player */
const mercy=()=>cl(.55+.11*M.lv,.5,1.15);

/* how sure of themselves a player is before the first ball: how the last few matches went */
const formMe=()=>{const l=C?(C.log||[]).slice(0,3):[];return(C?.cf||0)*.04+(l.length?cl(.5+(l.reduce((a,x)=>a+x.rt,0)/l.length-5.5)*.05,.3,.75):.5)};
const form=(p,bowl)=>{if(isDu())return .5;if(p.id==="me")return cl(formMe()+(!bowl&&has("start")?.15:0),.3,.85);
 const s=M.overs&&/league|cup|career/.test(M.mode)?seasonOf(p):null;if(!s||bowl&&p.bowl<45||!bowl&&p.bat<45)return .5;const x=bowl?s.w/s.m/(.07*M.overs):s.r/s.m/(1.3*M.overs*p.bat/85);return cl(.5+(cl(x,.3,2)-1)*.14,.35,.68)};
/* the start of an innings. Whoever batted has tired legs when it is time to bowl, and the bowlers have when they bat */
/* the last innings of the other side: in a Test there can be two */const foeInn=()=>M.tst?M.inn.filter(I=>I.tm!==M.side).at(-1):M.inn[0];
const fresh=()=>{const I=M.I,p=foeInn(),w=wx();if(M.mode==="nets")return;const l0=p?0:legs0(),me=x=>x.id==="me"?l0:0;I.bats.forEach((q,i)=>{q.t=p?.bt?(p.bt[i]||0)*.75:me(bx()[i]);q.c=form(bx()[i],0)});I.bt=w.map((x,i)=>p?(p.bats[i]?.t||0)*.75:me(x));I.bc=w.map(x=>form(x,1))};
/* what one ball takes out of everybody, and what it does for their confidence. Called with the result, before the ends change */
const work=(I,r,out,extra,ro,how)=>{if(!M||I!==M.I||M.mode==="nets")return;const w=wx(),b=bx(),j=I.cur;if(!I.bt){I.bt=w.map(()=>0);I.bc=w.map(()=>.5);I.bats.forEach(q=>{q.t=q.t||0;q.c=q.c||.5})}
 const k=legK(),A=I.bats[I.a],Z=I.bats[I.z],ran=extra==="wd"?0:extra==="nb"?r-1:r,bd=ran===4||ran===6,legs=bd?0:ran,tired=(q,p,x)=>{q.t=cl(q.t+x*k*staM(p),0,.85)},/* the nearer to either end, the less it moves */go=(c,x)=>cl(c+x*2*(x>0?1-c:c),.05,1),/* temperament: a bad ball knocks a calm player less */sure=(q,x)=>{q.c=go(q.c,x<0&&q.id==="me"?x*cl(1-(skill("tem")-56)*.014,.45,1.15):x)},ball=x=>{I.bc[j]=go(I.bc[j],x)};
 /* the big hits take the most, a six more than a four. Running takes less, and least from the partner, who only runs */tired(A,b[I.a],(extra?0:.0055)+(ran===6?.02:ran===4?.0115:0)+legs*.0075);if(Z)legs?tired(Z,b[I.z],legs*.005):Z.t=Math.max(0,Z.t-.004*k);/* the partner gets their breath back while nobody runs */
 I.bt=I.bt.map((t,i)=>i===j?cl(t+TIRE[w[i].k]*k*staM(w[i],1),0,.85):Math.max(0,t-.002*k));I.bats.forEach((q,i)=>{if(i!==I.a&&i!==I.z)q.t=Math.max(0,q.t-.002*k)});
 if(!extra&&(I.balls+1)%6===0){[A,Z].forEach(q=>{if(q)q.t=Math.max(0,q.t-.014*k)});const o=(I.ov[I.balls/6|0]||0)+r;ball(o<=4?.05:o>=12?-.06:0);if(drinksAt(I.balls+1)){I.bt=I.bt.map(t=>Math.max(0,t-.1));I.bats.forEach(q=>{q.t=Math.max(0,q.t-.1)})}}
 sure(A,ran===6?.13:ran===4?.09:ran>0?.03:extra?0:-.03);if([50,100].some(x=>A.r<x&&A.r+ran>=x))sure(A,.15);if(how==="Missed")sure(A,-.04);if(how==="Dropped!")sure(A,-.07);
 ball(extra?-.05:ran===6?-.11:ran===4?-.07:ran?0:.03);if(how==="Missed")ball(.03);if(how==="Dropped!")ball(-.03);if(out){ball(out==="run out"?.04:.17);const s=ro&&!ro.st?A:Z;if(s)sure(s,-.05)}};
const drinksAt=n=>M.overs>=10&&n===M.overs*3;

/* ---- what it does to the cricket ---- */
/* batters: room for a mistimed shot, power, and legs between the wickets */
/* a tired bowler is easier to time, and one full of confidence is harder */const foe=()=>{const f=bowF();return(1+f.d*.2-(f.c-.5)*.17)*hFoe()},fitWin=()=>{const f=batF();return(1+(f.c-.5)*.24)*(1-.22*f.d*mercy())*foe()},fitPow=()=>{const f=batF(),p=bx()[M.I.a].pow??67;return p+hPow()+(f.c-.5)*24-f.d*75*(mineBats()?mercy():1)},/* a career player's own speed counts whichever end they are at */runT=()=>{const I=M.I,me=M.mode==="career"&&[I.a,I.z].some(i=>bx()[i]?.id==="me");return(1+.07*(batF().d+batF(I.z).d))*(me?cl(1-(skill("spd")-55)*.0035,.85,1.06)*hRun():1)};
/* tired arms: what a good hit keeps of its speed. A worn-out batter rarely clears the rope, though now and then one comes off all the same. Kinder on the easy levels, and to the computer's batters */
const tireK=()=>{const d=batF().d;return d<=0?1:1-.185*d**1.05*(mineBats()?[.72,.82,1,1.08,1.12,1.15][diffNow()]??1:.6)*(Math.random()<.14?rnd(0,.45):rnd(.8,1.2))},tireHit=S=>{if(!S||!S.v||S.edge||S.block||S.miss)return S;let k=tireK();/* along the ground it costs less */if(S.v[1]<4.5)k=1-(1-k)*.55;if(k<1)S.v=S.v.map(v=>v*k);if(k<.91&&S.q>=.55)S.tir=1;return S};
/* told once when the batter gets tired, and once more when they are worn out */
const tireSay=()=>{if(!M||!mineBats()||isDu()||M.gd||M.tr||M.mode==="nets"||!M.I.bt)return false;const q=M.I.bats[M.I.a],d=batF().d,k=d>.8?2:d>.45?1:0;if(!q||!k||(q.ty||0)>=k)return false;q.ty=k;holdT=Math.max(holdT,1.9);say(k===2?"Worn out":"Tired",k===2?"Sixes are hard now. Take ones and twos":"Shots lose power. Standing at the other end gives energy back");return true};
/* bowlers: pace, movement and control */
const fitGreen=()=>{const f=bowF();return(1+(f.c-.5)*.3)*(1-.36*f.d*mercy())},fitBowl=()=>{const f=bowF();return(f.c-.5)*14-f.d*26*mercy()},fitLoose=()=>bowF().d*.16*mercy(),fitLv=()=>{const f=bowF();return(f.c-.5)*2.4-f.d*3.2};
const fitSim=(p,f)=>p+(f.c-.5)*16-f.d*14;

/* ---- on the screen ---- */
const pc=x=>Math.round(x*100),fitC=(x,k)=>k?x<.35?"r":x<.6?"y":"g":x<.3?"r":x<.62?"y":"g";
const fitBar=(n,x,k)=>`<span>${n}<i class="${fitC(x,k)}" role="img" aria-label="${pc(x)} percent"><b style="width:${pc(x)}%"></b></i></span>`;
const fitRow=f=>M.mode==="nets"||!M.I.bt?"":fitBar("Energy",1-f.t,1)+fitBar("Confidence",f.c,0),tiredTag=f=>f.d>.45?` <em class="tg">${f.d>.8?"Worn out":"Tired"}</em>`:"";
/* balls this bowler faced when their side batted */
const faced=i=>foeInn()?.bats[i]?.b||0;
const moodT=(f,why)=>[f.d>.8?`Worn out${why}`:f.d>.45?`Tired${why}`:f.d>.2?`Getting tired${why}`:"",f.c>=.75?"Full of confidence":f.c<=.3?"Low on confidence":""];
/* the panel on a player's page during a match */
const nowV=p=>{if(!M||ph==="off"||M.mode==="nets"||!M.I.bt)return"";let i=bx().findIndex(q=>q.n===p.n),b=1;if(i<0){i=wx().findIndex(q=>q.n===p.n);b=0}if(i<0||b&&M.I.bats[i]?.o)return"";const f=b?batF(i):bowF(i),was=!b&&faced(i)&&f.t>.1?" after batting":b&&(foeInn()?.bw[i]?.b)&&f.t>.1?" after bowling":"",m=moodT(f,was).filter(Boolean);
 return`<div class="panel now_"><h3>Right now</h3>${bar("Energy",pc(1-f.t))}${bar("Confidence",pc(f.c))}<p class="sub">${m.length?m.join(". "):"Fresh and settled"}.${f.d>.2?b?" Shots have less power and are harder to time.":" The ball comes out slower and is harder to control.":""}</p></div>`};
