/* television: a card for whoever walks in or takes the ball, how a batter got out, and the score after each over. Loaded after play.js, used from game.js */
const tvOn=()=>store.cuts===2&&store.intro!==0&&!!M&&(!!M.overs||!!M.tst)&&M.mode!=="nets";
const careerOf=p=>p.id==="me"?careerSum():addSt(pastOf(p),Object.values(store.rec||{}).find(s=>s.n===p.n));
const seasonOf=p=>{const st=M.mode==="league"?lSt():M.mode==="cup"&&K?fixS(K.st||{}):M.mode==="career"?fixS(C.sst||{}):{},s=Object.values(st).find(x=>x.n===p.n);return s&&s.m?s:null};
const seasonW=()=>M.mode==="cup"?"This tournament":"This season";
const per=(a,b,d=1,k=1)=>b?(a/b*k).toFixed(d):"-";
/* the card: heading, score so far, name, a line about them, up to five numbers, and a last line */
const tvCard=o=>{const I=M.I,t=M.T[M.side];return`<div class="h"><span>${o.k}</span><span class="sc${o.b?" L":""}">${badge(t)}<b>${I.runs}/${I.w}</b><small>${ovT(I.balls)}</small></span></div>${o.n?`<div class="t"><div><b class="n${/\S{12}/.test(o.n)?" ln":""}">${esc(o.n)}</b>${o.s?`<p class="s">${o.s}</p>`:""}</div>${rankTag(o.r)}</div>`:""}${o.v?`<div class="v">${o.v.map(([a,b])=>`<span><b>${b}</b>${a}</span>`).join("")}</div>`:""}${o.x||""}${o.f?`<p class="f">${o.f}</p>`:""}`};
/* the player's place in the rankings, beside the name */
const rankTag=r=>!r?"":r.none?`<span class="rk no">${r.none}</span>`:`<span class="rk"><b><small>No.</small> ${r.n}</b>${r.w} ${r.c==="bat"?"batting":"bowling"}${r.up?`<em class="${r.up>0?"up":"dn_"}">${r.up>0?"Up":"Down"} ${Math.abs(r.up)}</em>`:""}</span>`;
const rankIn=(p,c)=>{const r=placeOf(p,c);return r?{...r,c}:{none:p?.id==="me"?"Not ranked yet":"Unranked"}};
const batNums=s=>[["Matches",num(s.m)],["Runs",num(s.r)],["Average",per(s.r,s.o)],["Strike rate",per(s.r,s.b,0,100)],["Best",s.hs]];
const bowlNums=s=>!s.bb?[["Matches",num(s.m)],["Wickets",0]]:[["Matches",num(s.m)],["Wickets",num(s.w)],["Average",per(s.rc,s.w)],["Economy",per(s.rc,s.bb,1,6)],["Best",s.bw?`${s.bw}/${s.br}`:"-"]];
const needT=()=>{if(M.tst)return esc(tStat());const I=M.I,left=M.overs*6-I.balls,need=M.target-I.runs;return M.target&&need>0&&left>0?`${M.T[M.side].name} need ${need} from ${plur(left,"ball")}`:""};
const said=l=>l.filter(Boolean).map(x=>/[.!?]$/.test(x)?x:x+".").join(" ");
const batCard=(i,nt)=>{const p=bx()[i],s=careerOf(p),q=M.I.bats[i],ss=seasonOf(p),t=traits(p),me=p.id==="me";return tvCard({k:nt&&me?nt[0]:q.b?"In the middle":"New batter",r:rankIn(p,"bat"),n:p.n,s:`${batH(p)<0?`Left-handed ${(ROLE[p.role]||"Batter").toLowerCase()}`:ROLE[p.role]||"Batter"}, ${esc(team_(p))}`,v:batNums(s),
 f:said([nt&&nt[1],q.b&&`Today: ${q.r} from ${plur(q.b,"ball")}`,...moodT(batF(i),!q.b&&foeInn()?.bw[i]?.b?" after bowling":""),ss?`${seasonW()}: ${plur(ss.r,"run")}, best ${ss.hs}`:me&&!s.m?"Playing a first match":"",me||p.bat<35?"":mineBats()?`Strong on ${LENN[t.good]}`:`Weak to ${LENN[t.bad]}`])})};
const pairCard=(l,nt)=>tvCard({k:M.I.balls?"In the middle":M.target?"Starting the chase":"Opening batters",x:`<table><tr><th></th><th>Rank</th><th>Runs</th><th>Average</th><th>Strike rate</th></tr>${l.map(i=>{const p=bx()[i],s=careerOf(p);return`<tr><td>${esc(sn(p.n))}</td><td class="g">${placeOf(p,"bat")?.n||"-"}</td><td>${num(s.r)}</td><td>${per(s.r,s.o)}</td><td>${per(s.r,s.b,0,100)}</td></tr>`}).join("")}</table>`,f:said([nt&&nt[1],needT()||`${esc(M.T[M.side].name)}. ${plur(M.overs,"over")} to bat`])});
const bowlCard=(back,nt)=>{const p=bowler(),I=M.I,f=I.bw[I.cur],s=careerOf(p),ss=seasonOf(p),t=traits(p),on=back&&f&&f.b;return tvCard({k:nt&&p.id==="me"?nt[0]:on?"Back to bowl":"New bowler",r:rankIn(p,"bowl"),n:p.n,s:`${armH(p)<0?kindT(p):cap(p.k)}, ${esc(M.T[1-M.side].name)}`,v:on?[["Overs",ovT(f.b)],["Runs",f.r],["Wickets",f.w],["Economy",per(f.r,f.b,1,6)],["Dot balls",f.d||0]]:bowlNums(s),
 f:said([nt&&nt[1],...moodT(bowF(),faced(I.cur)&&!on?` after batting for ${plur(faced(I.cur),"ball")}`:""),on&&s.bw?`Career: ${plur(s.w,"wicket")}, best ${s.bw}/${s.br}`:ss&&ss.bb?`${seasonW()}: ${plur(ss.w,"wicket")}`:p.id==="me"&&!s.m?"Playing a first match":"",p.id==="me"||!BALLS[p.k]?"":p.bowl<45?"Rarely bowls":`Favourite ball: ${BALLS[p.k][t.fav][0].toLowerCase()}`])})};
const outCard=b=>{const I=M.I,q=I.bats.find(x=>x.n===b.n&&x.o)||{r:b.runs,b:b.balls,f:0,s:0};return tvCard({b:1,k:"Out",r:rankIn(b.p,"bat"),n:b.n,s:q.o?esc(howOut(q,M.T[1-M.side])):"",v:[["Runs",q.r],["Balls",q.b],["Fours",q.f],["Sixes",q.s],["Strike rate",per(q.r,q.b,0,100)]],f:said([needT()||`${esc(M.T[M.side].name)} are ${I.runs}/${I.w} after ${plur(+ovT(I.balls),"over")}`])})};
const overCard=()=>{const I=M.I,o=(I.balls/6|0)-1,f=I.bw[I.last]||{b:0,r:0,w:0},r=I.ov[o]||0,at=[I.a,I.z].map(i=>I.bats[i]);return tvCard({b:1,k:`End of over ${o+1}`,r:rankIn(wx()[I.last],"bowl"),n:wx()[I.last]?.n,s:`<span class="bs">${(I.bl?.[o]||[]).map(x=>`<i class="b${x}">${x}</i>`).join("")}</span> ${r?plur(r,"run"):"No runs"}`,v:[["Overs",ovT(f.b)],["Runs",f.r],["Wickets",f.w],["Economy",per(f.r,f.b,1,6)],["Dot balls",f.d||0]],f:said([at.map(q=>`${esc(sn(q.n))} ${q.r} (${q.b})`).join(", "),drinksAt(I.balls)?"Drinks break. Everyone gets some energy back":"",needT()||ratesT()])})};

/* the camera keeps the player clear of the card: above it on an upright phone, beside it on a wide screen */
const tvCam=(x,z,w,r,h,y,f)=>{const p=portrait(),e=$("lt"),k=Math.tan((p?Math.min(78,f*1.45):f)*Math.PI/360)*r,sx=p?0:Math.min(.5,(e.offsetLeft+e.offsetWidth)/innerWidth)*k*innerWidth/innerHeight,sy=p?Math.min(.4,(e.offsetHeight+20)/innerHeight)*k:0;return[[x+Math.sin(w)*r,h,z+Math.cos(w)*r],[x+Math.cos(w)*sx,y-sy,z-Math.sin(w)*sx],f]};
const tvClear=(...keep)=>{all.forEach(f=>{if(!keep.includes(f))f.g.position.x=400});ball.visible=bsh.visible=tail.visible=mark.visible=false;$("call").classList.remove("on")};
/* one batter, or both openers, walking in from the boundary */
const inScene=(l,nt)=>{const F=l.map(i=>i===M.I.z?non:bat),two_=l.length>1,a=Math.atan2(-15,-24),x0=16,z0=37,v=1.3,at=(i,t)=>{const s=two_?(i?-.62:.62):0;return[x0+Math.sin(a)*t*v+Math.cos(a)*s,z0+Math.cos(a)*t*v-Math.sin(a)*s,a]};return{d:two_?3.6:3.3,lt:()=>two_?pairCard(l,nt):batCard(l[0],nt),
 init(){tvClear(...F);F.forEach((f,i)=>{f.at(...at(i,0));f.set(P0);f.mood=.25});yay(1.1,M.side,1);if(!two_)com(comLine("inb"),0,1)},
 act(t){F.forEach((f,i)=>{f.mood=.25;f.at(...at(i,t));f.loco({bat:1,min:.9,look:two_?(i?1:-1)*.42*Math.max(0,Math.sin(t*1.5)):.3*Math.sin(t*1.3+.4)})})},
 cam(t){const u=t/3.4,x=x0+Math.sin(a)*t*v,z=z0+Math.cos(a)*t*v;return tvCam(x,z,a+.62-u*.5,two_?(portrait()?5.6:4.9)-u*.7:4.1-u*.9,1.05+u*.25,1.12,36)}}};
/* the bowler tosses the ball from hand to hand while the field settles */
const ballScene=(back,nt)=>{const x=5,z=33,a=Math.atan2(-5,-22);return{d:back?2.4:3,lt:()=>bowlCard(back,nt),
 init(){tvClear(bwl);bwl.at(x,z,a);bwl.set(STAND);bwl.mood=.1;if(!back&&M.I.balls&&Math.random()<.6)com(comLine("ink"),0,1)},
 act(t){const c=(t+.25)%1.05,up=c<.6&&t<2.2,s=c/.6,dip=up?0:Math.sin(Math.min(1,(c-.6)/.45)*Math.PI)*7,q=pose({hL:[-.2,1.0,-.03],eL:[-1,0,-.5],hip:[Math.sin(t*1.4)*.015,.93,0],neck:[Math.sin(t*1.4)*.02,1.47,-.01],nod:[up?.12-.3*Math.sin(s*Math.PI):.05,0,0],eR:[.8,-.5,-.4],wr:[1.2,-.9,1],fg:[.6,up?.15:.55,0]});armTo(q,1,62-dip,8,.47);bwl.go("toss",q,13);if(!up)ballIn(bwl);else{const h=bwl.hand(1);ball.visible=true;put(ball,[h[0],h[1]+.05+4*.42*s*(1-s),h[2]]);ball.rotateX(.2);ball.scale.setScalar(.04)}},
 cam(t){const u=t/3;return tvCam(x,z,a-.5+u*.62,3.6-u*.7,1.15+u*.2,1.22,34)}}};
/* the end of an over: the bowler walks off to the applause, or without it */
const overScene=()=>{const x0=-1,z0=16,a=.75,v=1.15,mates=[fld[3],fld[4]],side=[1.25,-1.2];return{d:3.2,lt:overCard,
 init(){const I=M.I,o=(I.balls/6|0)-1;const r=I.ov[o]||0;this.good=r<=7||r<=12&&(I.bl?.[o]||[]).includes("W");tvClear(bwl,...mates);bwl.at(x0,z0,a);bwl.set(STAND);mates.forEach((f,i)=>{const d=1.5-i*1.3;f.at(x0+Math.sin(a)*d+Math.cos(a)*side[i],z0+Math.cos(a)*d-Math.sin(a)*side[i],a-Math.sign(side[i])*1.7);f.set(STAND)})},
 act(t){const x=x0+Math.sin(a)*t*v,z=z0+Math.cos(a)*t*v;bwl.mood=this.good?.7:-.5;bwl.at(x,z,a);bwl.loco({min:.9,look:.25*Math.sin(t*1.6),over:this.good?null:q=>{q.nod=[-.32,0,0]}});mates.forEach((f,i)=>{f.mood=this.good?.8:.1;f.turnTo(x,z,5);this.good?f.go("cl",CLAP(t+i*.4),9):f.go("st",alive(HANDSHIP,clock+i),8)})},
 cam(t){const u=t/3.2,x=x0+Math.sin(a)*t*v,z=z0+Math.cos(a)*t*v;return tvCam(x,z,a-.42+u*.3,4.3-u*.5,1.2,1.15,36)}}};
/* before a ball: anyone we have not met yet? Returns true while the cameras are on them, and play goes on afterwards */
const meet=h=>{const I=M.I,old=!I.iB,nt=M.hero&&!$("cap").hidden?[...$("cap").children].map(enTx):null;if(old){I.iB=[I.a,I.z];I.iW=I.cur==null?[]:[I.cur]}
 let nb=[I.a,I.z].filter(i=>!I.iB.includes(i));I.iB.push(...nb);const k=I.cur==null?null:(I.balls/6|0)+":"+I.cur,nk=k&&k!==I.iK&&!old,back=I.iW.includes(I.cur);if(k){I.iK=k;if(!back)I.iW.push(I.cur)}
 if(!tvOn())return false;const me=bx().findIndex(p=>p.id==="me");if(nb.includes(me))nb=[me];const l=[];if(nb.length)l.push(inScene(nb,nt));if(nk)l.push(ballScene(back,!nb.length&&nt));
 if(!l.length)return false;setUp();hud();cut(l,()=>ready(h));return true};
