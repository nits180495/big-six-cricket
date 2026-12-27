/* before a match: the match page (ground, conditions, jersey, your team), the teams walking out, the toss in the middle, and skipping a match. Loaded after cal.js */
/* ---- skipping: the computer plays the rest for both teams. M.au counts the balls it has played, M.auH those that a career player would have had, M.skp is set when the whole match was handed over ---- */
let skOn=0;const skOk=()=>!!M&&two()&&!isDu()&&!M.fin&&!SHT.test(M.mode);
const skInns=()=>[...new Set([...(M.main?[...M.main.inn,M.main.I]:[]),...M.inn,M.I])],skBalls=()=>skInns().reduce((a,I)=>a+I.balls,0);
/* the balls a career player faced or bowled in an innings */
const skHero=I=>{const b=I.bats.find(q=>q.id==="me");return b?b.b:I.bw[M.T[0].xi.findIndex(p=>p.id==="me")]?.b||0};
/* did the computer play more than half of what was theirs? Then the match gives fewer skill points */
const skHalf=()=>{if(!M?.au)return false;const n=skInns().reduce((a,I)=>a+skHero(I),0);return n?(M.auH||0)>n*.5:M.au>skBalls()*.5};
/* one innings to its end. Everyone gets tired as usual, and a career player bowls their own share */
const skInn=()=>{const I=M.I,n=I.balls,h=skHero(I);if(M.tst)tPlay(1e9);else while(!innDone(I,M.overs,M.target,M.max)){if(I.cur==null)I.cur=M.mode==="career"?heroCur(I):chooseB(I,wx(),M.overs);const x=simBall(fitSim(bx()[I.a].bat,batF()),fitSim(wx()[I.cur].bowl,bowF()),M.overs);score(I,x==="W"?0:x,x==="W"?disOf(wx()[I.cur],1):"",0,M.max)}M.au=(M.au||0)+I.balls-n;M.auH=(M.auH||0)+skHero(I)-h};
const skStop=()=>{scn=afterL=null;scenes=[];O=S=null;skNote=null;for(const k of["cap","rep","lt","tip"])$(k).hidden=true;$("call").classList.remove("on")};
const skAll=()=>{if(!skOk())return;if(M.pre)return skGo(prM.o);skStop();M.auto=M.skp=1;if(M.tst)M.tst.sim=1;skOn=1;try{for(let n=0;n<60&&!M.fin;n++){skInn();M.over_=true;endInn()}}finally{skOn=0}};
/* a match that has not started yet. Another match that is saved stays saved */
const skGo=o=>{const sv=store.save;skOn=1;try{newMatch(o,Math.random()<.5?0:1)}finally{skOn=0}skAll();if(sv&&!store.save&&(sv.mode!==M.mode||sv.key!==M.key)){store.save=sv;keep()}};
/* the button on the pause page asks once more */
$("simm").onclick=()=>{const b=$("simm");if(b.dataset.s||M?.pre)return skAll();b.dataset.s=1;b.innerHTML="Tap again to skip<small>You can't come back to this match</small>"};
const skUi=()=>{const b=$("simm"),p=!!M?.pre;b.hidden=!skOk();delete b.dataset.s;b.innerHTML=`Skip this match<small>The computer plays ${p?"it":"the rest"} for both teams</small>`;if(p)for(const k of["simi","pscore","pfield","pdec"])$(k).hidden=true;else $("pscore").hidden=false;if(p)$("quit").lastElementChild.textContent=""};

/* ---- a captain in career mode picks the eleven and the batting order. C.xi keeps the names, "me" for the player ---- */
let cq={out:"",msg:""};
const capWrong=l=>!l.some(p=>p.role==="WK")?"You need a wicketkeeper.":l.filter(p=>/BWL|AR/.test(p.role)).length<5?"You need at least five players who can bowl.":"";
const capXI=(all,h)=>{if(!isCap()||!C.xi)return null;const x=C.xi.map(n=>n==="me"?h:all.find(p=>p.id!=="me"&&p.n===n)).filter(Boolean);return x.length===11&&new Set(x).size===11&&x.includes(h)&&!capWrong(x)?x:null};
const capV=()=>{const q=squadC(),row=(p,k)=>{const me=p.id==="me",f=me?formR():mateF(p.n),i=q.all.indexOf(p),b=(c,t,x="")=>`<button data-cx="${c}:${i}" ${x}>${t}</button>`;return`<div class="pl ${me||cq.out===p.n?"pick":""}"><b>${k>=0?k+1:""}</b><span>${pnB(p.n,me?" (captain)":"")}<small>${me?typN():/BWL|AR/.test(p.role)?`${ROLE[p.role]}, ${kindT(p).toLowerCase()}`:ROLE[p.role]}, rated ${me?ovr():rate(p)}. Form ${f.toFixed(1)}</small></span><span class="bt">${k<0?b("in",cq.out===p.n?"Cancel":"Pick"):cq.out?me?"":b("for","Replace",`class="on"`):b("up","Up",`${k?"":"disabled"} aria-label="Move ${esc(p.n)} up the order"`)}</span></div>`};
 return`<p class="dn cxm" aria-live="polite">${cq.out?`Tap Replace next to the player who makes way for ${esc(cq.out)}.`:cq.msg||"Tap Pick to bring a player in. Tap Up to change the batting order."}</p><div class="cols"><div class="panel"><h3>Playing eleven</h3>${q.xi.map(row).join("")}</div><div><div class="panel"><h3>Left out</h3>${q.out.map(p=>row(p,-1)).join("")}</div><button class="go" data-cx="best:0" ${C.xi||C.pin&&Object.keys(C.pin).length?"":"disabled"}>Let the coach pick</button></div></div>`};
const capTap=v=>{const[k,i]=v.split(":"),q=squadC(),p=q.all[i],l=q.xi.slice(),save=()=>{C.xi=l.map(x=>x.id==="me"?"me":x.n);C.pin=null;saveC()};cq.msg="";
 if(k==="in")cq.out=cq.out===p.n?"":p.n;
 else if(k==="for"){const z=q.all.find(x=>x.id!=="me"&&x.n===cq.out),j=l.indexOf(p);if(z&&j>=0){/* about as good with the bat: the same place. Otherwise where their batting fits */if(Math.abs(z.bat-p.bat)<=15)l[j]=z;else{l.splice(j,1);const at=l.findIndex(x=>x.id!=="me"&&x.bat<z.bat);l.splice(at<0?10:at,0,z)}const w=capWrong(l);if(w)cq.msg=w;else{save();cq.msg=`${esc(z.n)} comes in for ${esc(p.n)}.`}}cq.out=""}
 else if(k==="up"){const j=l.indexOf(p);if(j>0){[l[j-1],l[j]]=[l[j],l[j-1]];save()}}
 else if(k==="best"){C.xi=C.pin=null;saveC();cq.out="";cq.msg="The coach has picked the team."}};

/* ---- the match page ---- */
/* how many people fit, when it opened, and one thing to know */
const GRF=[["24,000",1911,"The clock tower end fills up first"],["98,000",1988,"The loudest crowd of the ten grounds"],["18,000",1974,"Fans watch from the grass, a few steps from the sea"],["26,000",1953,"The highest of the ten grounds"],["62,000",2011,"Famous for its lights and its night matches"],["3,500",1884,"The oldest and smallest of the ten grounds"],["82,000",2024,"Home of the ninja, and the newest of the ten grounds"],["31,000",1926,"People watch from the top of the old walls"],["15,000",1938,"A little train goes round the ground during the match"],["21,000",1902,"Families watch from their roofs and fly kites"]];
/* o the match, re makes your team again after a change, ti the number of the team on the Pick your team page */
let prM={o:null,from:"menu",v:""};
/* look at a match that has not started as if it had, so everyone wears the right kit */
const prAs=f=>{const m=M,w=WHT;M=prM.o;WHT=prM.o.tst?1:0;try{return f()}finally{M=m;WHT=w}};
const prCap=()=>prM.o.mode==="career"&&isCap(),
 /* who leads a side: the career captain, the star, or the best player */
 ledBy=(t,my,o=prM.o)=>my&&o.mode==="career"&&isCap()&&t.xi.find(p=>p.id==="me")||!(my&&o.mode==="career")&&t.star!=null&&t.xi.find(p=>p.id===t.star&&p.id!=="me")||[...t.xi].filter(p=>p.id!=="me").sort((a,b)=>rate(b)-rate(a))[0];
const toss=(o,re,ti)=>{prM={o:{...o,cd:o.cd||cdFor(o)},re,ti,from:/^(club|cup|career|quick)$/.test(scr)?scr:"menu",v:"",hid:null};cq={out:"",msg:""};show("pre");$("prb").scrollTop=0};
const preV=()=>{const o=prM.o;if(prM.re)o.T=[prM.re(),o.T[1]];if(!prM.hid){prM.hid=all.map(f=>f.g.visible);all.forEach(f=>f.g.visible=false);prM.bl=[ball,bsh,tail,mark].map(x=>x.visible);[ball,bsh,tail,mark].forEach(x=>x.visible=false);cdShow(o.cd);camSnap=true}preKit();
 const[a,b]=o.T,c=o.cd,g=GRF[c.s],j=prAs(()=>jHome(a)),own=store.kd?.[a.short+j.k],cp=prCap(),h=$("prh"),y=$("prb").scrollTop,car=o.mode==="career",at=a.xi.findIndex(p=>p.id==="me");$("pre").classList.toggle("prt",prM.v==="team");
 if(prM.v==="team"){h.innerHTML=`<h2>Your team</h2><p>${esc(a.name)}, rated ${tRate(a.xi).all}. ${PIT[c.p][0]} pitch: ${PIT[c.p][1].toLowerCase()}.</p>`;$("prb").innerHTML=capV();$("prf").innerHTML=`<button class="go main" data-pr="page">Done</button>`;$("prb").scrollTop=y;return}
 const tm=t=>`<div><b class="n">${esc(t.name)}</b><span>${badge(t)}<b>${tRate(t.xi).all}</b></span></div>`;
 h.innerHTML=`<p class="prl">${esc(o.label||(o.tst?tName(o.tst.z):"Quick match"))}. ${o.tst?tInfo(o.tst.z):`${o.overs} overs a side`}.</p><div class="prv">${tm(a)}<em>v</em>${tm(b)}</div>`;
 $("prb").innerHTML=`${cp?`<button class="go" data-pr="team">Choose your team<small>You are the captain. Pick the eleven and the batting order</small></button>`:prM.ti!=null?`<button class="go" data-pr="xi">Choose your team<small>Pick the eleven and the batting order</small></button>`:car&&at>=0?`<p class="dn">You bat at number ${at+1}. ${esc(ledBy(a,1).n)} is the captain.</p>`:""}${rvLine(o)}
 <div class="panel"><h3>${j.k==="t"?"Test whites":`${JN[j.k]} jersey`}</h3>${j.k==="t"?`<p class="sub">Tests are played in white, with the team's colour at the neck, on the hem and on the cap.</p>`:`<div class="prj"><button data-pj="-1" aria-label="Design before">‹</button><b aria-live="polite">${own==null?"Team choice":JD[own]}</b><button data-pj="1" aria-label="Next design">›</button></div>`}</div>
 <div class="panel"><h3>${GRD[c.s][0]}</h3><p class="prc"><b>${todN(c)}. ${WTH[c.w][0]}</b>${WTH[c.w][1]||"No help for the bowlers in the air"}</p><p class="prc"><b>${PIT[c.p][0]} pitch</b>${PIT[c.p][1]}</p><p class="prc"><b>${BLN[prAs(ballK)]}</b>${BLW[prAs(ballK)]}</p>
 <p class="sub">${GRD[c.s][1]}. ${g[2]}.</p><div class="prn"><span><b>${g[0]}</b>seats</span><span><b>${g[1]}</b>opened</span></div></div>`;
 $("prf").innerHTML=`<button class="go main" data-pr="go">Start match</button><div class="row"><button class="go" data-pr="back" id="prx">Back</button><button class="go" data-pr="skip">Skip match<small>The computer plays it</small></button></div>`;$("prb").scrollTop=y};
/* the two captains, in what they will wear */
const preKit=()=>prAs(()=>{prM.o.T.forEach((t,i)=>{const f=fld[i],p=ledBy(t,!i);f.g.visible=true;f.kit(t,{...p,bare:1});f.mood=.4})});
const preOff=s=>{if(!prM.hid)return;all.forEach((f,i)=>f.g.visible=prM.hid[i]);[ball,bsh,tail,mark].forEach((x,i)=>x.visible=prM.bl[i]);prM.hid=null;fld.forEach((f,i)=>f.at(FIELDS[1][i][1],FIELDS[1][i][2]));camSnap=true;if(s!==null&&!/teamp|prof/.test(s))cdShow(CDM)};
$("pre").addEventListener("click",e=>{const d=e.target.closest("button")?.dataset;if(!d)return;if(d.cx){capTap(d.cx);return preV()}
 if(d.pj){const a=prM.o.T[0],k=a.short+prAs(()=>jHome(a)).k,n=JD.length+1,was=store.kd?.[k]??-1,v=(was+1+ +d.pj+n)%n-1;store.kd={...store.kd};if(v<0)delete store.kd[k];else store.kd[k]=v;keep();preV();$("prb").querySelector(`[data-pj="${d.pj}"]`).focus({preventScroll:true});return}
 const v=d.pr;if(v==="team"||v==="page"){prM.v=v==="team"?"team":"";cq={out:"",msg:""};preV();$("prb").scrollTop=0}else if(v==="xi")openTeam(prM.ti,"pre");else if(v==="back")show(prM.from);else if(v==="go")startM(prM.o);else if(v==="skip")skGo(prM.o)});
/* the camera keeps both captains in the part of the screen that is free */
const preCam=dt=>{const w=innerWidth,h=innerHeight,r=$("pre").querySelector(".box").getBoundingClientRect(),tall=w<=700&&h>w,fx=tall?0:r.right,fw=Math.max(80,w-fx),fh=tall?Math.max(90,r.top):h,f=24,tn=Math.tan(f*PI/360),z=33,H=1.36,W_=1.8,y=1.31,d=Math.max(H/(2*tn*fh/h),W_/(2*tn*fw/h));
 fld.slice(0,2).forEach((q,i)=>{q.at(i?.46:-.46,z,PI+(i?-.24:.24)+Math.sin(clock*.5+i*2)*.08);q.go(i?"fold":"stand",alive(i?FOLD:STAND,clock+i*3,.8),7)});
 const s=Math.sin(clock*.16)*.12;cam.fov=f;cam.position.set(s*d,y+.1,z-d);cam.lookAt(0,y,z);cam.setViewOffset(w,h,w/2-(fx+fw/2),h/2-fh/2,w,h);cp.copy(cam.position);look.set(0,y,z);cam.updateProjectionMatrix();sun.target.position.set(0,0,z);sun.position.set(-14,20,z-8)};

/* ---- from the page to the first ball ---- */
const opnOn=()=>store.cuts===2&&store.opn!==0;
/* you call the toss, unless somebody else is the captain of your career team */
const iCall=o=>o.mode!=="career"||isCap()||!!o.far;
const startM=o=>{prM.o=o;if(opnOn())return newMatch({...o,pre:1},0);iCall(o)?tossCard(o):newMatch(o,Math.random()<.5?0:1)};
const openCut=()=>{setUp();hud();const o=prM.o=prM.o&&prM.o.label===M.label&&prM.o.T?prM.o:(({pre,I,inn,...x})=>x)(M),st={};cut([...openScenes(),tossScene(st)],()=>{newMatch({...o,op:1},st.side??(Math.random()<.5?0:1))})};
/* ---- the teams come out. One tap skips to the toss ---- */
const openScenes=()=>{const big=M.mode==="cup"||M.mode==="career"&&(C.stage>2||C.po);return[{...introScenes()[0],d:3.2},teamScene(0),teamScene(1),...big?[lineScene()]:[]].map(s=>({...s,grp:"open"}))};
const teamScene=s=>{const t=M.T[s],l=ledBy(t,!s,M),r=tRate(t.xi),F=()=>[...fld,bwl],a=Math.atan2(-15,-24),x0=17,z0=38.6,v=1.35,at=(i,u)=>{const row=i?(i-1)>>1:0,d=i?-1.25-row*1.2:0,q=i?(i%2?.56:-.56):0;return[x0+Math.sin(a)*(u*v+d)+Math.cos(a)*q,z0+Math.cos(a)*(u*v+d)-Math.sin(a)*q,a]},star=[...t.xi].filter(p=>p!==l).sort((p,q)=>rate(q)-rate(p)).slice(0,2);
 return{d:4.3,lt:()=>`<div class="h"><span>${s?"The other team":"Your team"}</span><span class="sc">${badge(t)}<b>${r.all}</b></span></div><b class="n${t.name.length>17?" ln":""}">${esc(t.name)}</b><p class="s">Captain: ${esc(l.n)}</p><div class="v">${[["Batting",r.bat],["Bowling",r.bowl],["Fielding",r.fld]].map(([k,n])=>`<span><b>${n}</b>${k}</span>`).join("")}</div><p class="f">Ones to watch: ${star.map(p=>esc(p.n)).join(", ")}.</p>`,
  init(){tvClear(...F());const o=[l,...t.xi.filter(p=>p!==l)];F().forEach((f,i)=>{f.kit(t,{...o[i],bare:i%3===1?1:0});f.g.visible=true;f.at(...at(i,0));f.set(STAND)});yay(s?1.2:2.6,s,1);if(!s)com(comLine("hello"),0,1)},
  act(u){F().forEach((f,i)=>{f.mood=i?.3:.55;f.at(...at(i,u));f.loco({min:.9,look:.3*Math.sin(u*1.2+i*1.9)})})},
  cam(u){const k=u/4.3,x=x0+Math.sin(a)*(u*v-.9),z=z0+Math.cos(a)*(u*v-.9);return tvCam(x,z,a+(s?-.52+k*.5:.52-k*.5),(portrait()?5.4:5)-k*.9,1.25+k*.2,1.15,36)}}};
/* the big matches: both teams stand in a line, and the camera goes along it */
const lineScene=()=>{const Z=30,L=()=>[...fld,bwl],X=i=>(i-4.5)*.74+(i>4?.35:-.35);return{d:5.2,lt:()=>`<div class="h"><span>${esc(M.label||"")}</span></div><b class="n">The teams line up</b><p class="s">${esc(M.T[0].name)} v ${esc(M.T[1].name)}</p>`,
 init(){tvClear(...L());L().forEach((f,i)=>{const s=i>4?1:0,t=M.T[s],l=ledBy(t,!s,M),o=[l,...t.xi.filter(p=>p!==l)];f.kit(t,{...o[s?i-5:4-i],bare:1});f.g.visible=true;f.at(-X(i),Z,PI);f.set(BEHIND)});yay(3,-1,2);sfx.clap()},
 act(u){L().forEach((f,i)=>{f.mood=.2;f.go("ln",alive({...(i%5===2?HANDSHIP:BEHIND),yaw:[0,0,Math.sin(u*.8+i)*.12]},clock+i*1.3,.7),6)})},
 cam(u){const k=sm01(0,5.2,u),x=mix(3.6,-3.6,k);return tvCam(x,Z,PI+mix(-.5,.5,k),portrait()?3.4:3.1,1.5,1.32,34)}}};

/* ---- the toss ---- */
const coinG=()=>{const f=c=>new THREE.MeshPhongMaterial({map:tex(128,128,(g,w)=>{g.fillStyle="#e9a820";g.fillRect(0,0,w,w);g.strokeStyle="#a86a08";g.lineWidth=7;g.beginPath();g.arc(64,64,54,0,7);g.stroke();g.fillStyle="#7a4a04";g.textAlign="center";g.textBaseline="middle";g.font="800 84px 'Barlow Condensed',Impact,sans-serif";g.fillText(c,64,70)}),specular:srgb("#fff2c0"),shininess:60,emissive:srgb("#3a2200")}),o=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.012,28),[goldM,f("H"),f("T")]);o.castShadow=true;return o};
/* what the other captain, or yours when it is not you, chooses: 0 bat, 1 bowl, and why */
const tossAI=o=>{const c=o.cd,b=o.tst?.22:/^[25]$/.test(c.p)||/^[13]$/.test(c.w)?.7:/^[13]$/.test(c.p)?.25:.5,bowl=Math.random()<b;return[bowl?1:0,bowl?c.p===2?"We'll bowl first. There is some grass on this pitch.":c.p===5?"We'll bowl first. It looks a bit damp out here.":c.w===1||c.w===3?"We'll bowl first. It should swing under these skies.":"We'll bowl first. We like to know what we are chasing.":c.p===3?"We'll bat first. This pitch looks dry.":c.p===1?"We'll bat first. It looks a lovely pitch to bat on.":"We'll bat first and put runs on the board."]};
const tossScene=st=>{const o=M,Z=11,[ta,tb]=o.T,A=ledBy(ta,1,o),B=ledBy(tb,0,o),me=iCall(o),R=NEWS[0],G=GRD[o.cd.s][0],pt=portrait(),wh=sn(A.n),face=Math.random()<.5?"Heads":"Tails",ai=tossAI(o);let a,b,r,s,c,t0=-1,done=0,say=null;
 const rep=(t,x)=>({w:"r",o:R.o,n:R.n,t,...x}),cpt=(i,t,x)=>({w:i?"b":"a",o:`${esc((i?tb:ta).name)} captain`,n:(i?B:A).n,t,...x});
 /* the side that bats first, once somebody has chosen. v 0 bat, 1 bowl; i who chose */
 const set=(i,v)=>{st.side=v?1-i:i},end=()=>[rep(`${esc(o.T[st.side].name)} will bat first. Good luck to both teams.`,{hd:2.8,on(){done=scT}})];
 const flip=(i,call)=>{const won=call===face?i:1-i,T_=won?tb:ta,y=won?1:0;if(!(me&&!y))set(y,ai[0]);const L2=[cpt(i,`${call}!`,{hd:1.1}),{w:"c",o:"The toss",n:"Up it goes",t:"&nbsp;",hd:2.9,on(){t0=scT;sfx.clap()}},rep(`It's ${face.toLowerCase()}. ${me&&!y?"You have":`${esc(T_.name)} have`} won the toss.`,{hd:2.4,k:face,on(){yay(y?.8:2,y,1)}})];
  if(me&&!y)L2.push(rep(`${esc(wh)}, what would you like to do? ${PIT[o.cd.p][0]} pitch: ${PIT[o.cd.p][1].toLowerCase()}.`,{a:[["Bat first",0],["Bowl first",1]],d(x){const v=x?x[1]:ai[0];set(0,v);if(x)L.push([cpt(0,v?"We'll bowl first.":"We'll bat first."),...end()])}}));else L2.push(cpt(y,ai[1]),...end());return L2};
 const w0=Math.random()<.5?0:1,steps=[rep(`Welcome to ${G}. ${esc(A.n)} and ${esc(B.n)} are out in the middle for the toss.`)];
 if(me)steps.push(rep(`${esc(wh)}, it's your call.`,{a:[["Heads"],["Tails"]],d(x){if(x)L.push(flip(0,x[0]))}}));else steps.push(...flip(w0,Math.random()<.5?"Heads":"Tails"));
 const L=talkK(steps,"Skip the toss");
 /* where the coin is, u seconds after the flick */
 const FT=1.75,coin=u=>{const x0=.04,z0=Z+.16,k=cl(u/FT),h=1.12+u*5.65-u*u*3.6;if(u<FT)return[x0-.1*k,Math.max(.02,h),z0-.85*k];const q=u-FT,bn=q<.32?q*(.32-q)*4.2:0;return[x0-.1-Math.min(q,.4)*.1,.014+bn,z0-.85-Math.min(q,.4)*.18]};
 return{d:1e9,toss:1,lt:()=>L.html(),tap:k=>L.tap(k),
 init(){s=showOn();a=fld[0];b=fld[1];r=s.crew[0];c=s.coin=s.coin||coinG();if(!c.parent)W.add(c);c.visible=false;a.kit(ta,{...A,bare:1});b.kit(tb,{...B,bare:1});for(const[f,x]of[[a,.52],[b,-.52]]){f.g.visible=true;f.at(x,Z,PI-Math.sign(x)*.35);f.set(STAND)}ump.g.visible=true;ump.at(.0,Z+.62,PI);ump.set(BEHIND);placeC(r,1.36,Z-.02,PI-.5);r.set(STAND);s.cams.forEach((q,i)=>{placeC(q,i?-(pt?1.5:2.3):pt?1.95:2.9,Z-(i?2.5:2.9),0);q.face(0,Z);q.set(TVMAN)});yay(1.4,-1,2);L.draw()},
 act(t){const w=L.out?"":L.s.w,u=t0<0?-1:t-t0,look_=u>=0&&u<FT+2.2,cn=u>=0?coin(u):null,up=u>=0&&u<FT?cl(Math.sin(cl(u/FT)*PI)*1.2):0,dn=look_&&u>=FT?1:0;
  /* the referee flicks the coin up */const fq=pose({hL:BEHIND.hL,eL:BEHIND.eL,wr:[1.4,.2,1],hR:[.1,1.08+(u>0&&u<.22?.2*Math.sin(u/.22*PI):0),.36],eR:[.9,-.4,-.3],fg:[.6,.35,0],nod:[up*.35-dn*.4,0,0]});ump.go("flip",w==="c"||u>=0&&u<FT+1?fq:alive(BEHIND,clock),10);ump.mood=.2;
  const cap_=(f,i,on)=>{const g=f.g.position,sh=done&&t>done+.2,q=talkHands({...HANDSHIP},t,on?.7:0,1.1,.3);if(sh){f.turnTo(i?.52:-.52,Z,7);const h=f.local([0,1.02+Math.sin(t*11)*.02*(t<done+1.9?1:0),Z-.06]);f.go("shake",alive({...STAND,hR:h,eR:[.7,-.6,-.3],fg:[.3,.45,0]},clock,.4),8);f.mood=.6;return}
   f.turn(PI-Math.sign(g.x)*(on?.2:.42),5);f.go("cp",alive({...q,nod:[q.nod[0]+up*.4-dn*.38,q.nod[1],q.nod[2]]},clock+i*2),7);mouth(f,t,on,.35)};
  cap_(a,0,w==="a");cap_(b,1,w==="b");
  if(cn){c.visible=true;put(c,cn);const k=cl(u/FT);c.rotation.set(face==="Heads"?0:PI,0,0);if(u<FT)c.rotation.x+=(1-k)*PI*22;else if(u<FT+.32)c.rotation.z=Math.sin((u-FT)/.32*PI)*.35;else c.rotation.y=.12}else if(w==="r"||w==="a"||w==="b"){const h=ump.hand(1);c.visible=false}
  r.turn(PI-(w==="r"&&t<4?.3:w==="r"?.6:.95),4);reporterP(r,t,w==="r",w==="b"?b:a);s.cams.forEach(q=>camman(q,t,0,Z));snapF([[-1.3,1.45,Z-2.4],[1.4,1.5,Z-2.2]],w==="c"?2.5:.9);L.tick();if(L.out)scn.d=0},
 cam(t){const w=L.s.w,u=L.t(),f=t0<0?-1:t-t0;if(t<2.6)return tvCam(0,Z,PI+.34-t*.1,(pt?6.4:5.6)-t*.45,1.75,1.15,34);
  if(w==="c"){const p=coin(f),k=sm01(1.25,FT,f);return[[mix(.5,.25,k),mix(1.35,.75,k),Z-mix(4.2,1.75,k)],[p[0],Math.min(2.9,mix(Math.max(1.2,p[1]*.85),p[1],k)),p[2]],mix(pt?40:44,28,k)]}
  if(L.s.k==="Heads"||L.s.k==="Tails"){if(u<1.3){const p=coin(9);return tvCam(p[0],p[2],PI+.1,.5-u*.04,.62,.02,30)}return tvCam(0,Z,PI-.12,3.7,1.5,1.25,34)}
  if(done&&t>done+.2)return tvCam(0,Z,PI-.35+u*.1,3.1-u*.12,1.4,1.12,34);
  return w==="a"?tvCam(.45,Z,PI+.34,2.7-Math.min(1,u*.15)*.3,1.5,1.32,33):w==="b"?tvCam(-.45,Z,PI-.34,2.7-Math.min(1,u*.15)*.3,1.5,1.32,33):tvCam(pt?.98:.92,Z-.2,PI+.1,(pt?4.3:3.5)-Math.min(1,u*.12)*.3,1.5,1.27,34)}}};
/* the back button of the phone */
const preBack=()=>(prM.v==="team"?$("prf").querySelector("button"):$("prx")).click();

/* ---- the rest of a chase when a career player has nothing left to do in it: over by over, instead of only the result ---- */
const noPart=()=>{if(!M||M.mode!=="career"||M.tst||M.so||!M.hero||!M.target||skOn||capOn())return false;const I=M.I;if(innDone(I,M.overs,M.target,M.max))return false;if(mineBats())return!!I.bats.find(b=>b.id==="me")?.o;const p=wx().find(q=>q.id==="me");return!!p&&!/BWL|AR/.test(p.role)};
let wTo=0;const watchI=now=>{const m=M,I=M.I,t=M.T[M.side],me=mineBats(),log=[],over=()=>innDone(I,M.overs,M.target,M.max);clearTimeout(wTo);
 const one=()=>{const r=I.runs,w=I.w,o=I.balls/6|0;do{if(I.cur==null)I.cur=heroCur(I);const x=simBall(fitSim(bx()[I.a].bat,batF()),fitSim(wx()[I.cur].bowl,bowF()),M.overs);score(I,x==="W"?0:x,x==="W"?disOf(wx()[I.cur]):"",0,M.max)}while(I.balls%6&&!over());log.unshift([o+1,I.runs-r,I.w-w])},
 fin=()=>{clearTimeout(wTo);if(M!==m)return;while(!over())one();M.over_=true;M.note="";endInn()},
 draw=()=>{const n=M.target-I.runs,l=M.overs*6-I.balls;card(`<h2>${me?"The rest of the chase":"Your team bowls"}</h2><p>${me?"You are out, so your teammates take it from here.":"You don't bowl, so your teammates take it from here."}</p><div class="wtc"><span>${badge(t)}<b>${I.runs}/${I.w}</b></span><em>${I.balls/6|0}.${I.balls%6}</em></div><i class="wtb"><u style="width:${cl(I.runs/M.target*100,0,100)}%"></u></i><p aria-live="polite">${n>0?over()?`${esc(t.name)} are ${n} short.`:`${esc(t.name)} need ${n} from ${l} ball${l===1?"":"s"}.`:`${esc(t.name)} have done it.`}</p><button class="go main" data-k="end">See the result</button>${log.length?`<div class="panel">${log.map(([o,r,w])=>`<div class="wtl"><span>Over ${o}</span><span>${r} run${r===1?"":"s"}</span><span>${w?`${w} wicket${w>1?"s":""}`:""}</span></div>`).join("")}</div>`:""}`,{end:fin})},
 step=()=>{if(M!==m||scr!=="card")return;one();store.save=M;keep();draw();wTo=setTimeout(over()?fin:step,over()?1900:cl(9000/(M.overs-(I.balls/6|0)),450,1100))};
 if(now)return fin();ph="pick";draw();wTo=setTimeout(step,1100)};

/* ---- deleting career players. Whoever is in the Hall of Fame stays there, unless everything goes ---- */
let delQ="";const dropCar=c=>{const i=cars.indexOf(c);if(i>=0)cars.splice(i,1);if(store.save?.mode==="career"&&store.save.key===c.ms)store.save=null;if(C===c)C=null;store.cid=(C||cars[0])?.id||null},
 dropAll=()=>{cars.length=0;C=null;store.cid=null;store.hof=[];if(store.save?.mode==="career")store.save=null};
const delAsk=(h,t,k)=>`<div class="panel cdq" role="alert"><h3>${h}</h3><p class="sub">${t}</p><div class="row"><button class="go" data-c="keep">Keep</button><button class="go cdy" data-c="${k}">Delete</button></div></div>`;
const binI=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const carRow=(c,open)=>delQ===c.id?delAsk(`Delete ${esc(c.name)}?`,"All matches, scores and upgrades of this player go. You can't get them back.","delyes:"+c.id):`<div class="cdl">${open}<button class="cdb" data-c="del:${c.id}" aria-label="Delete ${esc(c.name)}">${binI}</button></div>`;
const delAllV=()=>!cars.length?"":delQ==="all"?delAsk("Delete all career data?",`This deletes every career player${store.hof?.length?" and the Hall of Fame":""}. Tournaments, seasons and settings stay. You can't get it back.`,"delyes:all"):`<button class="go" data-c="del:all">Delete all career data</button>`;
const delTap=(c,v)=>{if(c==="del")delQ=v;else{if(c==="delyes"){if(v==="all")dropAll();else{const x=cars.find(q=>q.id===v);if(x)dropCar(x)}keep()}delQ=""}const y=$("career").scrollTop;career();$("career").scrollTop=cview==="make"?0:y;$("careerbx").querySelector(".cdq .go")?.focus({preventScroll:true})};
/* a name for a player who starts without one: made from the made-up names of the country, and not one that is in the team already */
const freeName=()=>{const l=(draft.wm?wTeam(200+ +draft.nat):nat(+draft.nat)).xi.map(p=>p.n),f=l.map(n=>n.split(" ")[0]),s=l.map(n=>n.split(" ").slice(1).join(" ")).filter(Boolean),used=n=>l.includes(n)||cars.some(c=>c.name===n);for(let i=0;i<60;i++){const n=`${pick(f)} ${pick(s)}`;if(n.length<=18&&!used(n))return n}return"Player "+(cars.length+1)},
 nextName=n=>{for(let i=2;;i++){const x=`${n.slice(0,18-String(i).length-1).trim()} ${i}`;if(!cars.some(c=>c.name.toLowerCase()===x.toLowerCase()))return x}};
/* the answer to Start career when the name is missing or taken. It is shown at the button, and the keyboard stays closed. Returns the name to use, or nothing */
const newName=(c,b)=>{const e=$("cname"),d=$("cdup"),n=e.value.trim();$("cwarn").textContent="";
 if(!n){draft.name=e.value=freeName();d.innerHTML="";$("cwarn").textContent=`You didn't type a name, so we picked ${draft.name}. Tap Start career to use it, or type your own.`;return}
 draft.name=n;const x=cars.find(q=>q.name.toLowerCase()===n.toLowerCase());if(!x)return n;if(c==="mk2")return nextName(n);
 if(c==="mkr"){if(b.dataset.s){dropCar(x);return n}b.dataset.s=1;b.innerHTML=`Tap again to delete the old ${esc(x.name)}<small>You can't get that career back</small>`;return}
 d.innerHTML=`<div class="panel cdq" role="alert"><h3>You already have a player called ${esc(x.name)}</h3><button class="go main" data-c="mk2">Start as ${esc(nextName(n))}</button><button class="go" data-c="mkr">Delete the old one and start again</button></div>`;d.scrollIntoView({block:"nearest"})};
