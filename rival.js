/* one rival for a whole career: the same age and the same job, in another team until you both play for your country. Loaded after calls.js.
   C.rv = {n name, role, k, ty, o rating, a years older, w and l rounds won and lost this season, hw and hl matches against each other, sw and sl seasons, se season, st stage, t team, all career numbers, last the latest match} */
const rvLive=()=>!!C&&!C.ret&&!C.far&&!C.offers&&!!C.fx;
const rvName=()=>{const l=(C.wm?wTeam(200+C.nat):nat(C.nat)).xi.map(p=>p.n),f=l.map(n=>n.split(" ")[0]).filter(n=>n!==C.name.split(" ")[0]),s=l.map(n=>n.split(" ").slice(1).join(" ")).filter(Boolean),used=new Set([...allNames(),...RESN.flat()]);for(let i=0;i<200;i++){const n=`${pick(f)} ${pick(s)}`;if(n.length<=16&&!used.has(n))return n}return"Rohan Vale"};
const rvC=()=>{if(!rvLive())return null;let v=C.rv;if(!v){const s=careerSum(),k=rnd(.88,1.04),q=x=>Math.round(x*k);v=C.rv={n:rvName(),/* a team has one keeper, so a keeper's rival is a batter */role:C.role==="WK"?"BAT":C.role,ty:typK(),k:/BWL|AR/.test(C.role)?pick(["fast","swing","medium","off spin","leg spin"]):"medium",o:cl(ovr()+2,45,95),a:pick([-1,0,0,1]),hw:0,hl:0,sw:0,sl:0,last:null,
 /* somebody who joins a career that is already going has played as much as you */all:{...blank("",""),m:s.m,r:q(s.r),b:s.b,o:s.o,f:q(s.f),s:q(s.s),hs:q(s.hs),h5:q(s.h5),h1:q(s.h1),w:q(s.w),rc:s.rc,bb:s.bb,bw:s.bw,br:s.bw?s.br+3:0}}}
 if(v.se!==C.season||v.wk!==C.wi||v.st!==C.stage){if(v.se!==C.season)v.w=v.l=0;v.se=C.season;v.wk=C.wi;v.st=C.stage;const l=[...new Set(C.fx.slice(C.ix))];v.t=C.stage>2?-1:l.length?pick(l):C.fx[0];v.last=null}return v};
const rvP=()=>{const v=C.rv,o=v.o,r=v.role;return{id:"rv",rv:1,wm:C.wm?1:0,n:v.n,c:TEAMS[C.nat][1],role:r,k:v.k,bat:Math.round(r==="BWL"?26:r==="AR"?o/1.05:o),bowl:Math.round(r==="BWL"?o:r==="AR"?o/1.05:12)}};
/* the rival takes somebody's place: in the other team one of the best, at your side one of the last */
const rvSwap=(t,last)=>{const p=rvP(),r=p.role,l0=t.xi.map((q,i)=>i).filter(i=>t.xi[i].role===r),l1=/* somebody who also bowls is needed for the overs */r==="BAT"?l0.filter(i=>t.xi[i].bowl<35):l0,l=l1.length?l1:l0,c=(l.length?l:t.xi.map((q,i)=>i).filter(i=>t.xi[i].role==="BAT")).sort((a,b)=>(rate(t.xi[b])-rate(t.xi[a]))*(last?-1:1)),i=c[last?0:Math.min(1,c.length-1)],xi=[...t.xi],was=xi[i];xi[i]=p;if(!last&&r!=="BWL"&&i>3)xi.splice(2,0,...xi.splice(i,1));return{...t,star:t.star===was.id?"rv":t.star,xi}};
const rvIn=(t,i)=>{const v=rvC();return v&&C.stage<3&&i===v.t?rvSwap(t):t},rvMate=t=>C.stage>2&&rvC()?rvSwap(t,1):t,foeC=()=>rvIn(cteam(C.stage,C.fx[C.ix],1),C.fx[C.ix]);

/* at your side: next to you in the order, so that both get a chance */
const rvPos=(o,at)=>{const i=o.findIndex(p=>p.rv);if(i>=0&&o[i].role!=="BWL"&&at<6)o.splice(at?at-1:0,0,...o.splice(i,1))};

/* ---- what the rival did today ---- */
/* the other matches of the day are played too, and the rival may be in one of them */
let rvDay=null;const rvLook=(t,I,J)=>{const k=t.xi.findIndex(p=>p.id==="rv");if(k<0)return null;const q=I.bats[k],f=J.bw[k]||{b:0,r:0,w:0};return{r:q.r,b:q.b,out:!!q.o,f:q.f,s:q.s,w:f.w,rc:f.r,bb:f.b,o:q.o,by:q.by,k,won:I.so||!J.so&&I.runs>J.runs}};
const rvSee=(X,x,Y,y)=>{rvDay=rvLook(X,x,y)||rvLook(Y,y,x)||rvDay};
/* a match somewhere else */
const rvAway=()=>{const p=rvP(),w=[44,50,57,72,76,81][C.lv],e={r:0,b:0,out:false,f:0,s:0,w:0,rc:0,bb:0,won:Math.random()<.5};if(p.bat>35||Math.random()<.5){const mx=Math.max(3,C.ov*6*rnd(.15,.6)|0);while(e.b<mx&&!e.out){const x=simBall(p.bat+4,w,C.ov);e.b++;if(x==="W")e.out=true;else{e.r+=x;if(x===4)e.f++;if(x===6)e.s++}}}
 if(p.bowl>35)for(let i=quota(C.ov)*6;i--;){const x=simBall(w-8,p.bowl,C.ov);e.bb++;x==="W"?e.w++:e.rc+=x}return e};
const rvFig=e=>[e.b||e.out?`${e.r}${e.out?"":"*"} (${e.b})`:"",e.bb?`${e.w}/${e.rc}`:""].filter(Boolean).join(", ")||"Did not bat";
const RVQ={
 hi:["We are the same age and we want the same shirt. Only one of us gets it.","I've heard about you. Fine by me. I like company at the top."],
 meet:["See you in the middle. Bring your best bat.","I've been waiting for this one all season.","My whole family is coming to watch. Don't make it too easy.","I know where you don't like the ball."],
 meetW:["See you in the middle. Bring your best ball.","I've been waiting for this one all season.","My whole family is coming to watch. Don't make it too easy.","I know what you bowl when you're under pressure."],
 up:["Enjoy it. It won't last.","Good match. I'll have a better one.","You were better today. Today.","I'm not angry. I'm practising."],
 down:["Did you see my score? You will hear about it.","That's one more for me. Are you still counting?","Keep at it. Somebody has to finish second.","I had a good day. You will have one too, maybe."],
 even:["Let's call it even. For today.","No winner today. I don't like that at all."],
 got:["All right, that ball was too good.","You got me once. Remember it, because there won't be a second time."],
 by:["I told you I knew how to get you out.","Your wicket goes on my wall."],
 mateU:["You played well. I still want your place in the order.","We won't both be captain, you know."],
 mateD:["I carried you today. You're welcome.","Same shirt, better numbers."],
 wait:["I'm watching your scores. Every one of them.","Train hard. I do.","People ask me about you. I say: who?"]};
const rvSay=(k,n)=>{const l=RVQ[k];return l[n%l.length]};
/* after a match: who had the better day? Returns the panel for the last page. The rival practises too, and never falls far behind or runs away */
const rvDone=(i1,i2,A,B,rt,win)=>{const v=rvC();if(!v||M.far)return"";let e=rvLook(A,i1,i2)||rvLook(B,i2,i1);const both=!!e,mate=both&&M.T[0].xi.some(p=>p.id==="rv"),h=M.T[0].xi.findIndex(p=>p.id==="me"),mb=[...i1.bats,...i2.bats].find(q=>q.id==="me");const o=ovr();v.o=cl(v.o+cl((o+(v.w>v.l?3:1)-v.o)*.12,-.15,o-v.o>8?1.5:.6),40,97);if(!e&&C.stage>2)return rvOut(v);if(!e&&C.po)return"";e=e||rvDay||rvAway();rvDay=null;
 const m=markOf(e.r,e.b,e.w,e.rc,e.bb,C.ov,e.won),got=both&&!mate&&e.out&&e.o!=="run out"&&e.by===h,by=both&&!mate&&!!mb?.o&&mb.o!=="run out"&&mb.by===e.k,d=!e.b&&!e.out&&!e.bb?/* nothing to compare */0:rt>m?1:rt<m?-1:0;if(d>0)v.w++;if(d<0)v.l++;if(both&&!mate&&win!==!!e.won)win?v.hw++:v.hl++;
 const a=v.all;a.m++;a.r+=e.r;a.b+=e.b;a.o+=e.out?1:0;a.f+=e.f;a.s+=e.s;a.hs=Math.max(a.hs,e.r);if(e.r>=100)a.h1++;else if(e.r>=50)a.h5++;if(e.bb&&(e.w>a.bw||e.w===a.bw&&e.rc<(a.br||999))){a.bw=e.w;a.br=e.rc}a.w+=e.w;a.rc+=e.rc;a.bb+=e.bb;v.last={r:e.r,b:e.b,out:e.out,w:e.w,rc:e.rc,bb:e.bb,m};
 let fn=0;if(both&&!mate&&(got||d>0)){fameC();fn=addFans(got&&d>0?.03:.015,FANK[C.lv]*.3)}careerDone.x.rv={n:v.n,m,both,mate,got,by,d,r:e.r,w:e.w};
 return`<div class="panel rvp"><h3>${mate?"Your rival, in your team":"Your rival"}</h3>${rvRow(v,`${rvFig(e)}. Rating ${m}, yours ${rt}`)}<p class="rvr">${d>0?"This round is yours.":d<0?`This round goes to ${esc(v.n)}.`:"Nobody wins this round."}${got?` You got ${esc(v.n)} out.`:""}${by?` ${esc(v.n)} got you out.`:""}${fn>0?` New fans: ${fansT(fn)}.`:""}</p><p class="rvq">${rvSay(got?"got":by?"by":mate&&d?d>0?"mateU":"mateD":d>0?"up":d<0?"down":"even",C.nm||0)}</p></div>`};
const rvOut=v=>`<div class="panel rvp"><h3>Your rival</h3>${rvRow(v,"Left out of the team today")}</div>`;
const rvRow=(v,t)=>{const c=C.stage>2?colorsC():cteam(C.stage,v.t,1);return`<div class="rvh">${portraitOf(rvP(),c.color).replace("<svg",'<svg width="58"')}<span>${pnB(v.n)}<small>${t}</small></span><span class="rvs"><b>${v.w}-${v.l}</b><small>this season</small></span></div>`};
/* the end of a season */
const rvSeason=()=>{const v=C.rv;if(!v||v.se!==C.season||v.w+v.l<2)return"";if(v.w>v.l){v.sw++;C.rep+=2;fameC();addFans(.04);return`You had a better season than ${v.n}, ${v.w} to ${v.l}: 2 more reputation. `}if(v.w<v.l){v.sl++;return`${v.n} had a better season than you, ${v.l} to ${v.w}. `}return`You and ${v.n} finished level this season. `};

/* ---- on the career pages ---- */
const rvV=()=>{const v=rvC();if(!v)return"";const mate=C.stage>2,t=mate?colorsC():cteam(C.stage,v.t,1),next=!mate&&C.fx[C.ix]===v.t,nw=!v.all.m||!v.last&&!v.hi_;return`<div class="panel rvp"><h3>${next?"Next match: against your rival":"Your rival"}</h3>${rvRow(v,`${ROLE[v.role]}, ${esc(t.name)}. Rated ${Math.round(v.o)}${v.last?`. Last match: ${rvFig(v.last)}`:""}`)}<p class="rvq">${rvSay(next?C.role==="BWL"?"meetW":"meet":nw?"hi":"wait",(C.nm||0)+C.season)}</p><p class="note">${mate?"You play for the same country now, and you both want to be the best in the team. ":""}After every match, the one with the better match rating wins the round. Win more rounds in a season and you get 2 more reputation and new fans.</p></div>`};
/* side by side, on the scores page */
const rvCmp=()=>{const v=C.rv;if(!v||!v.all.m)return"";const a=careerSum(),b=v.all,sr=s=>s.b?Math.round(s.r/s.b*100):"-",row=(t,x,y)=>`<tr><td>${t}</td><td><b>${x}</b></td><td><b>${y}</b></td></tr>`;return`<div class="panel rvc"><h3>You and your rival</h3><table><tr><th></th><th>${esc(sn(C.name))}</th><th>${pnS(v.n)}</th></tr>${row("Matches",a.m,b.m)}${C.role==="BWL"?"":row("Runs",num(a.r),num(b.r))+row("Average",avg(a),avg(b))+row("Strike rate",sr(a),sr(b))+row("Best score",a.hs,b.hs)}${/BWL|AR/.test(C.role)?row("Wickets",a.w,b.w)+row("Best bowling",a.bw?`${a.bw}/${a.br}`:"-",b.bw?`${b.bw}/${b.br}`:"-"):""}${row("Matches won against each other",v.hw,v.hl)}${row("Better seasons",v.sw,v.sl)}</table></div>`};
const rvLine=o=>o.mode==="career"&&o.T[1].xi.some(p=>p.id==="rv")?`<p class="dn"><b>Your rival ${esc(C.rv.n)} plays for them.</b></p>`:"";
/* what the reporters ask about it */
{const Q=[
 [x=>x.rv?.got,x=>`You got ${x.rv.n} out yourself. How good did that feel?`,["Really good. I won't pretend.","b"],["A wicket is a wicket. They all count the same.","c"],["I'll send flowers.","j"]],
 [x=>x.rv?.by,x=>`${x.rv.n} got you out today. Is that a problem for you now?`,["It was a good ball. Next question.","c"],["Ask me after the next time we meet.","b"],["I was being polite.","j"]],
 [x=>x.rv?.both&&!x.rv.mate&&!x.rv.got&&!x.rv.by,x=>`Everyone came to watch you and ${x.rv.n}. Who was better today?`,["Look at the scorecard. It is all there.","b"],["We make each other better. That's good for cricket.","c"],["The people who sell the tea. They had a great day.","j"]],
 [x=>x.rv?.mate,x=>`You and ${x.rv.n} wear the same shirt now. Are you friends?`,["In this shirt we are on the same side. Always.","t"],["Friends? We share a dressing room.","b"],["Ask me who took the last sandwich.","j"]],
 [x=>x.rv&&!x.rv.both&&x.rv.d<0,x=>`${x.rv.n} had a great match today. Are you watching those scores?`,["I heard. It makes me want to train tomorrow.","c"],["Good for them. I'm still the better player.","b"],["I only watch my own team.","t"]]];
 Q.forEach(q=>{q.w=4;PRESS.push(q)})}
