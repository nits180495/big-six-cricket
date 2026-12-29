/* Test matches: two innings each, five days, white clothes. Loaded after extras.js.
   M.tst={z length, s sessions finished, p0 the pitch on the first day}. Every innings I has I.tm, the side that bats, and I.dec when it was declared.
   M.overs stays 0, because what runs out is the time and not the overs of one innings */
/* name, overs in a day, wickets that end an innings, lead that lets you ask for the follow-on, chance of a wicket, how hard it is on the legs */
const TLN=[{n:"Short",d:6,w:4,f:30,pw:.082,k:1.4},{n:"Medium",d:12,w:7,f:50,pw:.072,k:1.05},{n:"Long",d:18,w:10,f:75,pw:.068,k:.85}];
const tstO=z=>({overs:0,tst:{z,s:0},mw:TLN[z].w}),tName=z=>`${TLN[z].n} Test`,tInfo=z=>`${TLN[z].d*5} overs in all, ${TLN[z].w} wickets an innings`;
const tLen=()=>TLN[M.tst.z],tAll=()=>tLen().d*30,tInns=()=>[...M.inn,M.I],tUsed=()=>tInns().reduce((a,I)=>a+I.balls,0),tLeft=()=>Math.max(0,tAll()-tUsed());
const tSum=s=>tInns().reduce((a,I)=>a+(I.tm===s?I.runs:0),0),tLead=()=>tSum(M.side)-tSum(1-M.side);
const tDay=(u=tUsed())=>Math.min(5,(u/(tLen().d*6)|0)+1),SESN=["morning","afternoon","evening"],tSes=(u=tUsed())=>Math.min(2,u%(tLen().d*6)/(tLen().d*2)|0),/* a day-night Test starts after lunch */sesN=()=>(M.cd?.dn?["afternoon","evening","night"]:SESN)[tSes()];
/* balls left in this innings, or in the whole match */
const bLeft=()=>M.tst?tLeft():M.overs*6-M.I.balls;
const tBoss=()=>M.mode!=="career"||isCap(),tOvs=b=>plur(+ovT(b),"over");
/* where the match stands */
const tLd=x=>x>0?`lead by ${x}`:x<0?`trail by ${-x}`:"are level";
const tStat=()=>{const n=M.T[M.side].name;if(M.target){const d=M.target-M.I.runs;return d>0?`${n} need ${d} to win with ${tOvs(tLeft())} left`:`${n} have won`}return M.inn.length?`${n} ${tLd(tLead())}`:`${n} are ${M.I.runs}/${M.I.w}`};
const tNeed=()=>{if(M.target){const d=M.target-M.I.runs;return d>0?`Day ${tDay()}. ${mineBats()?"Need":"Defend"} ${d}, ${ovT(tLeft())} overs left`:"Target reached"}const x=tLead();return`Day ${tDay()}, ${sesN()}${M.inn.length?`. ${x>0?`Lead by ${x}`:x<0?`Trail by ${-x}`:"Scores level"}`:""}`};
const inTx=I=>`${I.runs}/${I.w}${I.dec?" dec":""}`,tNth=I=>tInns().filter(x=>x.tm===I.tm).indexOf(I),tInN=I=>["1st innings","2nd innings"][tNth(I)]||"";
/* how the match ended, or null if it goes on */
const tRes=()=>{const I=M.I,n=M.inn.length+1,s=M.side,o=1-s,T=M.T,all=I.w>=M.max||I.dec;
 if(M.target&&I.runs>=M.target)return{w:s,t:`${T[s].name} won by ${plur(M.max-I.w,"wicket")}.`};
 if(n===4&&all)return I.runs===M.target-1?{w:-1,tie:1,t:"The scores finished level."}:{w:o,t:`${T[o].name} won by ${plur(M.target-1-I.runs,"run")}.`};
 if(n===3&&all&&tLead()<0)return{w:o,inns:1,t:`${T[o].name} won by an innings and ${plur(-tLead(),"run")}.`};
 return tLeft()<=0?{w:-1,t:"Five days were not enough. The match is a draw."}:null};
/* both innings of a side as one, for the records and the awards. bats[i].l and bw[i].l keep them apart */
const tMerge=s=>{const R=tRes(),l=tInns().filter(I=>I.tm===s),m={side:M.T[s].club??s,tm:s,runs:0,w:0,balls:0,x:0,nx:11,bats:M.T[s].xi.map(p=>({n:p.n,id:p.id,r:0,b:0,f:0,s:0,o:"",c:0,l:[],os:0})),bw:{},l,tx:l.map(inTx).join(" & ")||"did not bat",dr:R&&R.w<0?1:0,so:R&&R.w===s?1:0};
 for(const I of l){m.runs+=I.runs;m.w+=I.w;m.balls+=I.balls;m.x+=I.x;I.bats.forEach((q,i)=>{if(!q.b&&!q.o)return;const t=m.bats[i];for(const k of["r","b","f","s"])t[k]+=q[k];t.l.push([q.r,q.b,q.o]);if(q.o){t.os++;t.o=q.o}});for(const k in I.bw){const f=I.bw[k],t=m.bw[k]=m.bw[k]||{b:0,r:0,w:0,m:0,d:0,l:[]};for(const j of["b","r","w","m","d"])t[j]+=f[j]||0;if(f.b)t.l.push([f.w,f.r])}}
 /* a not out in either innings leaves the last one standing */for(const t of m.bats)if(t.l.length&&!t.l.at(-1)[2])t.o="";return m};
/* ---- the computer's plans ---- */
/* how hard to go, 0 to 1 */
const tAgg=()=>{const I=M.I,left=tLeft(),wk=M.max-I.w,n=M.inn.length;
 if(M.target){const rr=(M.target-I.runs)/Math.max(1,left)*6;return rr>12||rr>7.5&&wk<=M.max*.3?.06:rr>7?.55+(rr-7)*.07:cl(.26+(rr-2)*.05,.22,.52)}
 const l=tLead();return n===2&&l>0&&left<tAll()*.45?.62:n===2&&l<0?.3:.4};
/* batters in a Test defend more, and take more care with their timing */
const TDEF={yorker:.5,full:.2,good:.5,short:.35,sd:.7,up:.55};
/* asked at the end of an over: has the side that bats got enough? */
const tPlenty=()=>{const I=M.I,n=M.inn.length,left=tLeft(),all=tAll(),par=all*.26,l=tLead();
 return n===0?I.runs>=par*1.45||left<all*.6&&I.runs>=par*.95:n===1?l>=tLen().f*1.1||left<all*.4&&l>0:l>0&&(l>=par*1.75||left>=M.max*5&&l>=left*1.05+8)},tEnough=()=>!M.I.balls||M.I.balls%6||M.target?false:tPlenty();
const tRuns=()=>M.tst.sim||M.side===1||!tBoss();
const tStop=()=>{if(!M.tst)return false;if(!M.I.dec&&tRuns()&&tEnough())M.I.dec=1;return!!M.I.dec||tLeft()<=0};
const tBall=(b,w,g=tAgg())=>{const e=(b-w)/100,r=Math.random(),pw=tLen().pw*(1-e*.9)*(.55+g*1.1),six=.036*g/.4*(1+e*1.5),four=.1*(.6+g)*(1+e);return r<pw?"W":r<pw+six?6:r<pw+six+four?4:r<pw+six+four+.34?1:r<pw+six+four+.4?2:0};
/* play balls without anybody watching until this many are used up, or the innings ends (then it returns true) */
const tPlay=to=>{const I=M.I;for(;;){if(innDone(I,0,M.target,M.max)||tStop()){M.over_=true;return true}if(I.balls%6===0&&tUsed()>=to)return false;if(I.cur==null)I.cur=M.mode==="career"?heroCur(I):chooseB(I,wx(),0);
 const x=tBall(fitSim(bx()[I.a].bat,batF()),fitSim(wx()[I.cur].bowl,bowF()));score(I,x==="W"?0:x,x==="W"?disOf(wx()[I.cur],1):"",0,M.max)}};
/* the next innings. The side that batted before can be sent in again */
const tTurn=s=>{M.inn.push(M.I);M.side=s;M.I=newInn(M.T[s].club??s,bx());M.I.tm=s;M.target=M.inn.length===3?tSum(1-s)-tSum(s)+1:0;M.starUsed=M.starLeft=0;M.over_=false;fresh();tDue()&&tRest()};
/* the follow-on: 1 they may, 2 the computer does */
const tFol=()=>{if(M.inn.length!==1)return 0;const l=-tLead(),o=1-M.side;if(l<tLen().f||tLeft()<=0)return 0;return o===0&&tBoss()&&!M.tst.sim?1:l>=tLen().f*1.35||tLeft()<tAll()*.52?2:0};
/* a whole Test nobody watches */
const tSimAll=(A,B,z)=>{const was=M;M={mode:"sim",T:[A,B],side:Math.random()<.5?0:1,inn:[],overs:0,target:0,lv:5,cd:{...CD0},max:TLN[z].w,tst:{z,s:0,sim:1}};M.I=newInn(M.T[M.side].club??M.side,bx());M.I.tm=M.side;fresh();for(;;){tPlay(1e9);if(tRes())break;tTurn(tFol()===2?M.side:1-M.side)}const r=[tMerge(0),tMerge(1)];M=was;return r};
/* ---- lunch, tea and stumps ---- */
const tDue=()=>(tUsed()/(tLen().d*2)|0)>M.tst.s;
/* a rest, and the light and the pitch move on */
const tRest=()=>{const s=Math.min(15,tUsed()/(tLen().d*2)|0),nt=(s/3|0)>(M.tst.s/3|0),I=M.I;M.tst.s=s;if(I.bt)I.bt=I.bt.map(t=>t*(nt?.35:.8));I.bats.forEach(q=>{q.t=(q.t||0)*(nt?.45:.85)});if(!M.tst.sim)tSky(nt);return nt};
const tSky=nt=>{const c=M.cd;if(!c)return;const s=M.tst.s,d=Math.min(5,(s/3|0)+1);if(M.tst.p0===undefined)M.tst.p0=c.p;const p=M.tst.p0;c.t=c.dn?s%3:s%3===2?1:0;c.p=d<3?p:d===3?(p===2||p===5?0:p):3;if(nt&&Math.random()<.45){c.w=pick([0,0,1,3]);c.f=0}cdShow(c,0)};
const tPitT=()=>{const s=M.tst.s,p=M.tst.p0;return s===9&&p!==3?"The pitch has dried out. Spinners will turn it more now.":s===6&&(p===2||p===5)?"The pitch has settled down.":""};
/* innings so far, one line each */
const tLines=()=>`<div class="tst">${tInns().filter(I=>I.balls||I.runs||I.dec).map(I=>`<p><span>${match_(M.T[I.tm].color)}${esc(M.T[I.tm].name)}<small>${tInN(I)}</small></span><b>${inTx(I)}</b></p>`).join("")}</div>`;
const tDecl=()=>!!M&&!!M.tst&&!M.fin&&!M.over_&&mineBats()&&tBoss()&&!M.target&&M.I.balls>0&&(M.inn.length<2||tLead()>0);
const tDeclare=()=>{M.I.dec=1;M.over_=true;M.fin=0;scn=null;scenes=[];O=S=null;endInn()};
/* the button on the batting screen. It lights up, with a word once an innings, when there are enough runs */
const tdUi=()=>{const b=$("tdec"),on=scr===null&&tDecl()&&/idle|run|fly/.test(ph);if(b.hidden===on){b.hidden=!on;document.body.classList.toggle("tdc",on)}if(!on)return;const h=tPlenty();b.classList.toggle("hot",h);if(h&&!M.I.dh&&ph==="idle"&&!skNote&&$("skn").hidden){M.I.dh=1;skNote=["Enough runs?","You can declare now"];skNote.I=M.I;skShow()}};
const tAsk=()=>{if(!tDecl())return;const n=esc(M.T[1].name),h=tPlenty(),l=tLead();card(`<h2>Declare?</h2><p>${M.inn.length?`You ${tLd(l)}.`:`You are ${M.I.runs}/${M.I.w}.`} ${tOvs(tLeft())} left in the match.</p><div class="panel"><b>${h?"This is a good time to declare":"It is early to declare"}</b><p class="note">${h?`You have plenty of runs, and you need time to get ${n} out.`:M.inn.length?"A bigger lead would be safer.":"A few more runs would be safer."}</p></div>${tLines()}<button class="go ${h?"main":""}" data-k="dec">Declare<small>Stop batting and send ${n} in</small></button><button class="go ${h?"":"main"}" data-k="no">Keep batting</button>`,{dec:tDeclare,no:()=>{show(null);paused=false}})};
$("tdec").onclick=()=>tapSheet("dec");
/* called before each ball. Lunch and tea are only a few words, the end of the day is a page. Returns true if the page is up */
const tBreak=()=>{if(!M.tst||M.I.balls%6||!tDue())return false;const nt=tRest();if(!nt){M.tst.say=1;return false}const d=M.tst.s/3|0;ph="pick";setUp();hud();store.save=M;keep();sfx.clap();
 card(`<h2>End of day ${d}</h2><p>${esc(tStat())}.${tPitT()?` ${tPitT()}`:""}</p>${tLines()}<button class="go main" data-k="go">Start day ${d+1}${d===4?", the last one":""}</button>${tDecl()?`<button class="go" data-k="dec">Declare<small>Stop batting and send ${esc(M.T[1].name)} in</small></button>`:""}<button class="go" data-k="skip">Skip day ${d+1}<small>The computer plays it for both teams</small></button>`,{go:()=>{show(null);paused=false;camSnap=true;ready(.6)},dec:tDeclare,skip:tSkip});return true};
const tSay=()=>{if(!M.tst||!M.tst.say)return false;M.tst.say=0;holdT=Math.max(holdT,1.7);say((M.cd?.dn?["Tea","Dinner"]:["Lunch","Tea"])[M.tst.s%3===1?0:1],`${tStat()}`);return true};
/* play the rest of the day for both teams */
const tSkip=()=>{const b=tLen().d*6,u=tUsed(),I0=M.I,h0=skHero(I0);M.auto=1;skStop();const f=tPlay(((u/b|0)+1)*b);M.au=(M.au||0)+tUsed()-u;M.auH=(M.auH||0)+skHero(I0)-h0;if(f)return endInn();show(null);paused=false;camSnap=true;ready(0)};
/* the end of an innings */
const tEnd=()=>{if(tRes())return finish();const f=tFol(),o=1-M.side;if(f===1){ph="pick";paused=true;const l=-tLead();store.save=M;keep();return card(`<h2>Follow-on?</h2><p>${esc(M.T[1].name)} are ${plur(l,"run")} behind. You can make them bat again straight away, or bat yourself.</p>${tLines()}<p>${tOvs(tLeft())} left in the match.</p><button class="go main" data-k="on">Make them bat again</button><button class="go main" data-k="off">Bat again ourselves</button>`,{on:()=>tNext(M.side,1),off:()=>tNext(o)})}tNext(f===2?M.side:o,f===2)};
const tNext=(s,fo)=>{const a=M.T[M.side],I=M.I;tTurn(s);mem=[];ph="pick";store.save=M;keep();const me=mineBats(),l=tLead(),t=M.T[s].name;
 card(`<h2>${fo?"Follow-on":M.target?"Last innings":"Innings break"}</h2><p>${esc(a.name)} ${I.dec?"declared at":"made"} ${I.runs}/${I.w}. ${fo?`${me?"You have":`${esc(t)} have`} to bat again, ${plur(-l,"run")} behind.`:M.target?`${me?"You need":`${esc(t)} need`} ${M.target} to win, with ${tOvs(tLeft())} left. ${me?"Bat out the time and it's a draw.":"If you don't get them all out in time, it's a draw."}`:M.inn.length>1?`${me?"You":esc(t)} ${me?tLd(l).replace("are","are"):tLd(l)}.`:""}</p>${tLines()}<p>Day ${tDay()}, ${sesN()}. ${tOvs(tLeft())} left in the match.</p><button class="go main" data-k="go">${me?"Start batting":"Start bowling"}</button><button class="go" data-k="skip">Skip to the end of day ${tDay()}<small>The computer plays it for both teams</small></button>`,{go:begin,skip:()=>{M.cd=M.cd||cdFor(M);tSkip()}})};
/* ---- records of their own ---- */
const tstT=ok=>[store.recT=store.recT||{},e=>e.n,ok];
/* ---- a Test in a career: one a season for your country, on top of the other matches ---- */
const tOpp=()=>{const l=TEAMS.map((_,i)=>i).filter(i=>i!==C.nat);return l[(C.season*7+C.nat)%l.length]},tGoals=z=>[...C.role!=="BWL"?[{t:"runs",v:[25,45,70][z],x:"Score"}]:[],...C.role==="BWL"||C.role==="AR"?[{t:"w",v:[2,3,5][z],x:"Wickets"}]:[]];
const tCarV=()=>{if(C.lv!==5||C.offers||C.inj)return"";const z=C.tz??0;if(C.td===C.season)return`<div class="panel"><h3>Test match</h3><p class="note">You have played this season's Test. The next one comes next season.</p></div>`;const inn=squadC().inn,o=cteam(C.stage,tOpp(),1);
 return`<div class="panel"><h3>Test match</h3><div class="ctr"><span>${match_(o.color)}${o.name}</span></div><p class="note">Two innings each over five days, in white. One Test a season, and it does not change your place in the ${esc(compC())}. ${inn?`Goals: ${tGoals(z).map(goalT).join(". ")}.`:"You need your place in the team back first."}</p><label for="ctz">Length<select id="ctz">${TLN.map((t,i)=>`<option value="${i}" ${i===z?"selected":""}>${t.n}, ${t.d*5} overs in all</option>`).join("")}</select></label><button class="go" data-c="test" ${inn?"":"disabled"}>Play the Test</button><button class="go" data-c="skipt" ${inn?"":"disabled"}>Skip the Test<small>The computer plays it, and you see the scorecard</small></button></div>`};
const playT=sk=>{if(C.tb)C.tb.on=1;const mk=()=>{const{all:_a,out:_o,inn:_i,rs:_r,...m}=squadC();return m},mine=mk();if(!squadC().inn)return career();cview="player";C.ms=["T",C.season,C.id].join();saveC();const o={mode:"career",hero:1,T:[mine,cteam(C.stage,tOpp(),1)],lv:LV[5].lv+DIFFS[C.df??2][3],venue:C.season%3,label:`Test match, season ${C.season}`,key:C.ms,...tstO(C.tz??0)};(sk?skGo:toss)(o,mk)};
const careerTest=(i1,i2,win)=>{const R=tRes(),[me,op]=i1.tm===0?[i1,i2]:[i2,i1],z=M.tst.z,h=M.T[0].xi.findIndex(p=>p.id==="me"),b=me.bats[h],f=op.bw[h]||{b:0,r:0,w:0,l:[]},hi=Math.max(0,...b.l.map(x=>x[0]));
 const a=bookMatch(i1,i2,M.T[1-M.side],M.T[M.side],[tstT(e=>e.id==="me")]),pm=a.pom.id==="me",s=C.st.t||(C.st.t={m:0,r:0,b:0,o:0,hs:0,f:0,h:0,w:0,rc:0,bb:0,bw:0});pomFit();if(pm)C.pom=(C.pom||0)+1,s.pm=(s.pm||0)+1;else s.pm=s.pm||0;
 s.m++;s.r+=b.r;s.b+=b.b;s.o+=b.os;s.hs=Math.max(s.hs,hi);s.fo=(s.fo||0)+b.f;s.si=(s.si||0)+b.s;b.l.forEach(x=>{if(x[0]>=100)s.h++;else if(x[0]>=50)s.f++});f.l.forEach(([w,r])=>{if(w>s.bw||w===s.bw&&r<(s.br??999)){s.bw=w;s.br=r}});s.w+=f.w;s.rc+=f.r;s.bb+=f.b;
 const k=[1,.75,.6][z],rt=markOf(b.r*k,b.b,f.w*k,f.r,f.b,20,win),gl=tGoals(z).map(g=>[goalT(g),g.t==="runs"?b.r>=g.v:f.w>=g.v]),met=gl.filter(g=>g[1]).length,rep_=(rt-4)*3+met*3+(win?5:R.w<0?1:0),rep=Math.round(rep_*(rep_>0?1+Math.max(0,(C.df??2)-2)*.1:1)),P_=sPt(),bon=skHalf()?1:TBON,sp=P_.play+met*P_.goal+(pm?P_.pom:0)+bon,fee=LV[5].fee*1.5;
 C.rep=Math.max(0,C.rep+rep);C.pts+=sp;C.cash+=fee;C.td=C.season;if(win)C.tw=(C.tw||0)+1;calRec("t",{w:win?1:R.w<0?2:0,x:me.tx,y:op.tx,me:`You made ${b.l.map(x=>x[0]).join(" and ")||"no runs"}${f.b?`, and took ${f.w} for ${f.r}`:""}.`,o:M.T[1].name,c:M.T[1].color});careerDone.v=earnV(gl,pm,sp,["Test match",bon]);
 careerDone.x={tst:1,dr:R.w<0,win,r:hi,b:b.b,out:!!b.o,w:f.w,rc:f.r,bb:f.b,rt,pm,met,stage:C.stage,lv:C.lv,cap:isCap(),opp:M.T[1].name,team:M.T[0].name,nat:TEAMS[C.nat][0],so:false,fin:false,close:false,avg:formR(),brand:C.deals?.length?BRANDS[C.deals[0].b][0]:"",ms:0};careerDone.x.ms=C.nm=(C.nm||0)+1;careerDone.v+=fameDone(careerDone.x);
 C.log.unshift({o:`${M.T[1].name}, Test`,r:b.r,b:b.b,out:!!b.o,w:f.w,rc:f.r,win,dr:R.w<0?1:0,rt});C.log.length=Math.min(C.log.length,12);C.sn=(C.sn??9)+1;ctab="next";cmsg="";const mv=earnMoves()+unEarn();careerDone.v=bodyDone(i1,i2,1.6)+careerDone.v;C.tb=null;saveC();
 return` You made ${b.l.map(x=>x[0]).join(" and ")||"no runs"}${f.b?`, and took ${f.w} for ${f.r}`:""}. Match rating ${rt}. Match fee ${lakh(fee)}.${mv}`};
const TBON=4;
