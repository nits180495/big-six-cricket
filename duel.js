/* two players, each on their own phone. The bowler's phone sends the ball. The batter's phone plays it with no delay and decides what happens; the bowler's phone shows the same ball a moment later, never getting ahead of what it has been told. Loaded before game.js */
/* every edition has the same players in the same places, whatever its teams are called, so all of them can meet */
const DUV=3,DUK="MI";let du=null;
const isDu=()=>!!(du&&du.on&&M&&M.mode==="duel"),duBowls=()=>isDu()&&!mineBats(),duBats=()=>isDu()&&mineBats();
const lanApp=window.PhoneLan||null,lanGuest=/^http:/.test(location.href)&&/[?&]join=1/.test(location.search);
let lanFound=[],duRoom=null,duErr="",duGo="";
const duName=s=>String(s??"").replace(/[^\p{L}\p{M}\p{N} .'-]/gu,"").trim().slice(0,16),himN=()=>du&&du.him.n||"Your friend";
/* nothing from the other phone can carry markup */
const duSafe=v=>typeof v==="string"?v.replace(/[<>&"`]/g,"").slice(0,120):typeof v==="number"?(isFinite(v)?v:0):Array.isArray(v)?v.slice(0,700).map(duSafe):v&&typeof v==="object"?Object.fromEntries(Object.entries(v).slice(0,80).filter(([k])=>/^\w{1,20}$/.test(k)&&k!=="__proto__").map(([k,x])=>[k,duSafe(x)])):v===true||v===false?v:null;
const duSend=o=>{if(du&&du.up)du.tx.send(JSON.stringify(o))};
/* every ball of the match has its own number, the same on both phones */
const duN=()=>!M?-1:M.inn.length*1000+(M.I.bl||[]).reduce((a,l)=>a+(l?l.length:0),0),duSum=()=>{const I=M.I;return[I.runs,I.w,I.balls,I.a,I.z].join()};
const duNew=(host,kind)=>{const id=store.dsid=store.dsid||Math.random().toString(36).slice(2,10);keep();du={host,kind,id,st:"wait",up:false,on:false,me:{n:duName(store.dn)||(host?"Player 1":"Player 2"),t:store.dt??(host?100:101),ok:0},him:{n:"",t:0,in:0,ok:0,pz:0,id:null},o:{ov:store.dov||5,lv:store.dlv??4,g:""},rtt:.05,last:performance.now(),b:{p:1,T:0,rn:[]}};return du};

/* ---- ways to reach the other phone. Each has send(text), tick(object) for news that is only worth having fresh, and close() ---- */
const wsLink=url=>{let w;try{w=new WebSocket(url)}catch(e){return duFail()}const me=du;let was=0;w.onopen=()=>{if(du!==me)return w.close();was=1;me.tx={send:s=>w.readyState===1&&w.send(s),tick:o=>w.readyState===1&&w.send(JSON.stringify(o)),close:()=>{w.onclose=null;w.close()}};duUp()};w.onmessage=e=>du===me&&duHear(e.data);w.onclose=()=>{if(du!==me)return;was?duDown():duFail()}};
const appTx=id=>({send:s=>lanApp.send(id,s),tick:o=>lanApp.send(id,JSON.stringify(o)),close:()=>lanApp.drop(id),id});
window.lanIn=(id,type,x)=>{if(type==="found"){const[at,n]=x.split("|"),q=lanFound.find(f=>f.at===at);if(du&&du.back&&!du.up&&!du.host&&duName(n)===du.him.n)du.at=at;if(q){q.t=performance.now();if(q.n===n)return;q.n=n}else lanFound.push({at,n:duName(n)||"A friend",t:performance.now()});if(scr==="duelp"&&duGo==="find")duelV();return}
 if(type==="door"){const[p,a]=x.split("|");if(!du||!du.host)return;const k=du.port+(du.at_||[]).join();du.port=+p;du.at_=(a||"").split(",").filter(Boolean);if(!du.port){duErr="This device could not open a match. Close other games and try again.";duQuit(1)}if(scr==="duelp"&&(!du||du.port+du.at_.join()!==k))duelV();return}
 if(!du||du.kind!=="lan")return id&&lanApp.drop(id);if(type==="fail")return du.host?0:duFail();
 if(type==="open"){if(!du.host){du.tx=appTx(id);duUp()}return}
 if(type==="close"){if(du.tx?.id===id)duDown();return}
 if(type!=="msg")return;if(du.tx?.id===id)return duHear(x);
 /* a phone we are not talking to yet: it has to say hello, and only one can play */
 if(du.host){let m;try{m=duSafe(JSON.parse(x))}catch(e){return lanApp.drop(id)}if(m?.t!=="hi")return;if(du.up&&m.id!==du.him.id){lanApp.send(id,JSON.stringify({t:"full"}));return}if(du.up)du.tx.close();du.tx=appTx(id);duUp();duHear(x)}};
/* online: the platform's room carries small pieces of state, so messages go as numbered pieces that stay up until the other side has them */
const bytes=o=>new TextEncoder().encode(JSON.stringify(o)).length;
const roomLink=async code=>{const me=du,host=du.host,again=()=>setTimeout(()=>{if(du===me&&!me.up)roomLink(code)},3000);let g;try{const R=await useRoom();if(!R||du!==me)throw 0;g=await R.join("bigsix-"+code.toLowerCase())}catch(e){return du!==me?0:me.on?again():duFail()}if(du!==me)return g.leave();
 let peer=null,pt="",out=[],next=1,exp=1,buf="",up=0,kk="";const put=o=>g.presence(o).catch(()=>{}),pump=()=>{const w=[];let n=0;for(const c of out){if((n+=bytes(c)+1)>3400)break;w.push(c)}put({o:w,a:exp-1,pt})};
 me.tx={send:s=>{for(let i=0;i<s.length||!i;i+=600)out.push([next++,s.slice(i,i+600),i+600>=s.length?1:0]);pump()},tick:o=>put({k:o}),close(){}};me.leave=()=>setTimeout(()=>g.leave().catch(()=>{}),500);const tx=me.tx;
 g.onPeers(({peers})=>{if(du!==me)return;const l=peers.filter(p=>!p.sameTab&&p.kind==="viewer"&&p.presence.r===(host?"g":"h")),p=l.find(x=>x.peer===peer)||l[0];
  if(!p){if(up){up=0;duDown()}return}const mine=peers.find(x=>x.sameTab);if(!mine)return;const tok=host?mine.peer+"-"+p.peer:p.peer+"-"+mine.peer;
  if(tok!==pt){peer=p.peer;pt=tok;out=[];next=exp=1;buf="";put({pt,o:[],a:0});if(up){up=0;duDown()}}
  if(p.presence.pt!==pt)return;if(!up||!me.up){up=1;me.tx=tx;duUp()}
  const q=p.presence,a=+q.a||0;let ch=out.length&&out[0][0]<=a;out=out.filter(c=>c[0]>a);for(const c of Array.isArray(q.o)?q.o:[])if(du===me&&Array.isArray(c)&&c[0]===exp){exp++;buf+=String(c[1]).slice(0,700);ch=1;if(buf.length>60000)buf="";if(c[2]){const s=buf;buf="";duHear(s)}}if(ch&&du===me)pump();
  if(q.k&&du===me){const s=JSON.stringify(q.k);if(s!==kk){kk=s;duHear(s)}}},e=>{clearInterval(me.hb);if(du!==me)return;if(up){up=0;duDown()}if(du===me&&/limit_reached|upstream_error/.test(e?.code))again()});
 /* after a break in the connection nobody has news to send, so both keep saying they are here */
 let hb=0;clearInterval(me.hb);me.hb=setInterval(()=>{if(du!==me)return clearInterval(me.hb);if(!me.up)put({h:++hb%1000})},1500);
 put({r:host?"h":"g",o:[],a:0,pt:""});if(!host)setTimeout(()=>{if(du===me&&!me.up&&!me.on)duFail()},9000)};

/* ---- connection ---- */
const duHi=()=>duSend({t:"hi",v:DUV,c:DUK,id:du.id,n:du.me.n,on:du.on?1:0,gr:GRD.length});/* grounds the other phone knows: versions before 5.5 have six and don't say so */const duGr=s=>s===""||+s<(du.him.gr||6);
const duUp=()=>{du.up=true;du.last=performance.now();duErr="";du.him.pz=0;duHi();if(!du.on){du.st="lobby";duLobby()}};
const duDown=()=>{if(!du)return;du.up=false;du.him.in=du.him.ok=0;du.tx?.close?.();du.tx=null;if(du.on)return duLost();if(scr==="end")return;du.st="wait";if(!du.host){duErr="The connection was lost.";duQuit(1)}if(scr==="duelp"||scr==="card"){show("duelp");duelV()}};
const duOnl=d=>d.kind==="room"||d.kind==="net";
const duFail=()=>{if(!du)return;if(du.on||du.back)return;duErr=du.kind==="net"&&!du.net?"This device could not get online. Check the internet connection and try again.":du.kind==="net"?"No match was found with that code. Check the letters, and that the match is still open on the other device.":du.kind==="room"?"No match was found with that code. Check the letters, and that both devices are online.":"Nobody answered there. Check that both phones are on the same Wi-Fi or hotspot, and that the match is open on the other phone.";duQuit(1);duelV()};
const duQuit=quiet=>{if(!du)return;const d=du;clearInterval(d.hb);if(d.up)try{d.tx.send(JSON.stringify({t:"bye"}))}catch(e){}du=null;clearInterval(d.iv);if(d.kind==="lan"&&lanApp)setTimeout(()=>{if(!du)lanApp.stop()},300);else{lanApp?.fast?.(false);setTimeout(()=>d.tx?.close?.(),200)}d.leave?.();if(!quiet)duGo=""};
/* the line went quiet in the middle of a match: keep trying, and offer to carry on without them */
const duHold=()=>{ph=ph==="off"?"off":"wait";scn=null;scenes=[];O=S=null;$("cap").hidden=$("rep").hidden=$("lt").hidden=true};
const duLost=()=>{if(paused&&scr==="card"&&du.back)return;du.back=1;duHold();du.him.pz=0;const n=esc(himN());card(`<h2>Connection lost</h2><p>Trying to find ${n} again. The match carries on from the last ball when both of you are connected.${du.code&&du.host?` They can join again with the code <b>${du.code}</b>.`:""}</p><button class="go" data-k="ai">Play on without ${n}<small>The computer takes over their team</small></button><button class="go" data-k="q">Leave the match</button>`,{ai:duAlone,q:()=>idle()});duRetry()};
const duRetry=()=>{const d=du;if(d.host||duOnl(d))return;clearInterval(d.iv);if(lanApp)lanApp.find(true);d.iv=setInterval(()=>{if(du!==d||d.up){if(lanApp)lanApp.find(false);return clearInterval(d.iv)}d.kind==="lan"?lanApp.join(d.at):wsLink(d.at)},2500)};
const duAlone=()=>{M.mode="quick";M.lv=du?du.o.lv:M.lv;duQuit(1);O=S=null;scn=null;scenes=[];if(M.over_){show(null);paused=false;return endInn()}show(null);paused=false;camSnap=true;if(M.I.cur==null&&mineBats()&&M.I.balls%6)M.I.cur=M.I.last;ready(.6)};
/* the whole match in one message, for a phone that has missed something */
const duState=()=>({t:"st",n:du.on?duN():-1,b:du.on?mineBats()===du.host?"h":"g":"",o:M&&du.on?{overs:M.overs,lv:M.lv,cd:M.cd}:0,h:du.host?du.me.t:du.him.t,g:du.host?du.him.t:du.me.t,I:du.on?M.I:0,inn:du.on?M.inn:0,tg:du.on?M.target:0,ov:du.on&&M.over_?1:0});
const duTake=s=>{const my=+(du.host?s.h:s.g),his=+(du.host?s.g:s.h),bat=(s.b==="h")===du.host,own=du.on&&M?[M.starUsed,M.starLeft]:[0,0];if(!s.o||!s.I||!Array.isArray(s.I.bats))return;du.me.t=my;du.him.t=his;du.on=true;du.st="play";
 M={mode:"duel",label:"Two players",T:duTeams(),overs:+s.o.overs,lv:+s.o.lv,cd:s.o.cd,venue:0,side:bat?0:1,target:+s.tg||0,inn:Array.isArray(s.inn)?s.inn:[],starUsed:own[0],starLeft:own[1],ground:0,max:10,over_:!!s.ov,I:s.I};[[M.I,M.side],...M.inn.map(i=>[i,1-M.side])].forEach(([I,k])=>{I.side=M.T[k].club??k;I.bats.forEach((q,i)=>{const p=M.T[k].xi[i];q.n=p.n;q.id=p.id})})};
const duEnter=()=>{du.back=0;du.set=du.run=du.rel=du.rdy=du.drs=null;du.b={p:1,T:0,rn:[]};ap_=null;mem=[];duHold();load(M)};

/* a phone call or another app: tell the other phone, so it waits longer */
document.addEventListener("visibilitychange",()=>{if(!du)return;du.last=performance.now();duSend({t:"pz",v:document.hidden?2:0});du.pzs=0});

/* ---- the lobby, the toss ---- */
const nat_=t=>t>=0&&t<TEAMS.length||t>=100&&t<100+CLUBS.length?t|0:100,duTeams=()=>[nat(nat_(+du.me.t)),nat(nat_(+du.him.t),1)];
const duLobby=()=>{du.st="lobby";if(scr!=="duelp")show("duelp");duelV();duTell()},duTell=()=>duSend({t:"lb",n:du.me.n,tm:+du.me.t,ok:du.me.ok,o:du.host?duGr(du.o.g)?du.o:{...du.o,g:""}:undefined});
const duStart=()=>{if(!du.host||!du.him.in||!du.him.ok)return;if(+du.me.t===+du.him.t){duErr=`You have both picked the same team.`;return duelV()}const cd=cdFor({mode:"duel",key:Math.random().toString(36)});if(du.o.g!==""&&duGr(du.o.g))cd.s=+du.o.g;if(!duGr(cd.s))cd.s%=6;const m={t:"ts",w:Math.random()<.5?"h":"g",f:Math.random()<.5?"Heads":"Tails",o:{ov:du.o.ov,lv:du.o.lv},cd,h:du.me.t,g:du.him.t};duSend(m);duToss(m)};
const duToss=m=>{du.st="toss";du.o.ov=+m.o.ov;du.o.lv=+m.o.lv;du.cd=m.cd;du.me.t=+(du.host?m.h:m.g);du.him.t=+(du.host?m.g:m.h);duErr="";const won=(m.w==="h")===du.host,[a,b]=duTeams(),top=`<div class="coin up" aria-hidden="true"></div><h2>${m.f==="Tails"?"Tails":"Heads"}. ${won?"You":esc(himN())} won the toss</h2><p>${a.name} v ${b.name}, ${plur(du.o.ov,"over")} a side.</p>${cdCard(du.cd)}`;
 won?card(top+`<div class="row"><button class="go main" data-k="go:1">Bat first</button><button class="go main" data-k="go:0">Bowl first</button></div>`,{go:v=>{const g={t:"go",b:(v==="1")===du.host?"h":"g"};duSend(g);duPlay(g)}}):card(top+`<p>${esc(himN())} is choosing whether to bat or bowl.</p>`,{})};
const duPlay=g=>{du.on=true;du.st="play";du.back=0;du.set=du.run=du.rel=du.rdy=du.drs=null;du.b={p:1,T:0,rn:[]};du.kp="";lanApp?.fast?.(true);newMatch({mode:"duel",T:duTeams(),lv:du.o.lv,overs:du.o.ov,venue:0,cd:du.cd,label:"Two players"},(g.b==="h")===du.host?0:1)};
const duAgain=()=>{du.on=false;du.me.ok=0;M=null;ph="off";cdShow(CDM);paused=true;camSnap=true;if(!du.up){if(du.host){du.st="wait";show("duelp");duelV();return}duErr="The connection was lost.";duQuit(1);show("duelp");return}duLobby()};
/* how you have done against each other */
const duTally=win=>{const k=himN(),v=store.vs=store.vs||{},r=v[k]=v[k]||[0,0,0];r[win===null?2:win?0:1]++;keep();return` You and ${k}: ${r[0]} win${r[0]===1?"":"s"} to ${r[1]}${r[2]?`, ${r[2]} tied`:""}.`};

/* ---- what the other phone says ---- */
const duHear=x=>{let m;try{m=duSafe(JSON.parse(x))}catch(e){return}if(!m||!du)return;du.last=performance.now();try{duGot(m)}catch(e){console.warn("duel",m.t,e)}};
const duGot=m=>{const now=performance.now(),b=du.b;switch(m.t){
 case"pg":return duSend({t:"po",s:m.s});
 case"po":du.rtt=mix(du.rtt,cl((now-m.s)/1000,.002,1),.35);return;
 case"full":if(du.host)return;duErr="Someone else is already playing that match.";duQuit(1);show("duelp");return duelV();
 case"hi":if(m.v!==DUV||m.c!==DUK){duErr="The two phones have different versions of the game. Put the same version on both.";const on=du.on;duQuit(1);if(on)idle();show("duelp");return duelV()}du.him.n=duName(m.n);du.him.id=m.id;du.him.gr=+m.gr||6;if(du.on){if(!M.over_&&!du.back){duHold();du.back=1;duHi()}duSend(duState())}else if(m.on)duSend(duState());else if(scr==="duelp")duelV();return;
 case"lb":du.him.n=duName(m.n);du.him.t=nat_(+m.tm);du.him.ok=m.ok?1:0;du.him.in=1;if(!du.host&&m.o){du.o.ov=+m.o.ov;du.o.lv=+m.o.lv;du.o.g=m.o.g}if(scr==="duelp")duelV();return;
 case"ts":if(!du.on&&!du.host)duToss(m);return;
 case"go":if(!du.on)duPlay(m);return;
 case"st":{const mine=du.on?duN():-1,his=+m.n;if(m.fx){if(duBowls()){duTake(m);duEnter()}return}if(mine<0&&his<0||mine>=0&&!du.back&&his<=mine)return;if(his>mine||his===mine&&!du.host)duTake(m);if(du.on&&M)duEnter();return}
 case"bye":{const n=esc(himN());if(!du.on||scr==="end"){if(scr==="end"){du.up=false;du.gone=1;return}duErr=`${himN()} left.`;if(du.host){du.up=false;du.tx?.close?.();du.tx=null;du.him.in=du.him.ok=0;du.st="wait"}else duQuit(1);show("duelp");return duelV()}
  du.up=false;clearInterval(du.iv);du.back=1;duHold();return card(`<h2>${n} left the match</h2><button class="go main" data-k="ai">Play on<small>The computer takes over their team</small></button><button class="go" data-k="q">Main menu</button>`,{ai:duAlone,q:()=>idle()})}
 case"pz":du.him.pz=m.v|0;return;
 /* to the batter's phone */
 case"set":du.set=m;if(duBats()&&m.n===duN()){if(M.I.cur==null&&ph==="idle"&&du.wait){du.wait=0;duCur();ready(.2)}else if(ph==="idle"){duField();setUp()}}return;
 case"run":du.run=m;return;
 case"rel":du.rel=m;return;
 case"fix":if(duBats())duSend({...duState(),fx:1});return;
 /* to the bowler's phone */
 case"rdy":du.rdy=m;if(duBowls()&&ph==="aim")ui();return;
 case"sw":b.sw=m;return;
 case"tk":if(m.n!==b.n)return;if(m.p>b.p||m.p===b.p&&m.T>b.T){b.p=m.p;b.T=m.T}return;
 case"hit":b.hit=m;b.p=2;b.T=0;return;
 case"past":b.past=m;b.p=3;return;
 /* fielding by hand: when it starts, and what came of it */
 case"fo":du.fo=m;return;
 case"fd":du.fg=m;return;
 case"rn":b.rn.push(m);b.p=2;b.T=Math.max(b.p===2?b.T:0,m.T);return;
 case"bk":b.bk=m;b.p=3;return;
 case"drs":du.drs=m;duDrs()}};

/* ---- during the match ---- */
const duField=()=>{const f=du.set&&du.set.n===duN()&&du.set.f;if(Array.isArray(f)&&f.length===9)du.fd=f.map(q=>[String(q[0]),+q[1]||0,+q[2]||0])};
/* the bowler the other player picked, if we have been told */
const duCur=()=>{const s=du.set;if(!s||s.n!==duN()||!wx()[s.c])return false;M.I.cur=+s.c;duField();return true};
const duWait=()=>{ph="idle";holdT=1e9;du.wait=1;setUp();hud();ui()};
const duSet=()=>{const fm=fcMode(),k=[duN(),M.I.cur,fm,JSON.stringify(fieldOf(aim.f))].join("|");if(k===du.setK)return;du.setK=k;duSend({t:"set",n:duN(),c:M.I.cur,fm,f:fieldOf(aim.f)})};
const duReady=()=>{du.fr=0;if(mineBats()){du.wait=0;duSend({t:"rdy",n:duN(),s:duSum()})}else du.t0=performance.now()};
const duOk=()=>!isDu()||!!(du.up&&du.rdy&&du.rdy.n===duN()&&!du.him.pz);
/* the bowler's phone starts its run-up a little late, so that news of the shot arrives before it is needed */
const duRun=()=>{duSet();du.lag=cl(du.rtt*1.15+(duOnl(du)?.08:.03),.045,.45);du.rel=null;du.b={n:duN(),p:1,T:0,rn:[]};du.held=0;du.fo=null;duSend({t:"run",n:duN()})},duRel=()=>{if(du.rel)return;const d=release();du.rel={n:duN(),D:d};duSend({t:"rel",n:duN(),D:d})};
const duGoRun=()=>du.run&&du.run.n===duN()&&du.up,duD=()=>du.rel&&du.rel.n===duN()&&du.rel.D?du.rel.D:null;
const duBall=()=>{const k=bowler().k;D=aimed(k,BALLS[k][0],0,6,70);ph="run";T=0};
/* how far the bowler's phone may move on: never past the moment the batter's phone last reported, and a little faster when this phone has fallen behind */
const duPace=dt=>{const b=du.b,p=ph==="fly"?1:ph==="play"?2:3;if(ph==="miss"||b.p>p){du.held=0;return ph==="miss"?dt:dt*1.3}const room=b.p<p?0:Math.max(0,b.T-T);if(room<.004)du.held+=dt;else du.held=0;return Math.min(room,dt*(cl(room/cl(du.lag*.5,.015,.06),.12,1)+cl((room-du.lag-.04)*3,0,.35)))};
const duTick=()=>{if(!duBats()||!/fly|play/.test(ph))return;const p=ph==="fly"?1:2,t=performance.now();if(du.tp===p&&t-du.tt<(duOnl(du)?40:15))return;du.tp=p;du.tt=t;if(du.up)du.tx.tick({t:"tk",n:duN(),p,T:+T.toFixed(3)})};
const duSw=()=>{const{s,g,e,at,a,sp,arm}=pressed;duSend({t:"sw",n:duN(),p:{s,g,e,at,a,sp:sp?sp.id:0},S})};
const duSwung=()=>{const w=du.b.sw;if(!w||pressed||T<w.p.at)return;pressed={...w.p,sp:w.p.sp?XS.find(x=>x.id===w.p.sp)||null:null};S=w.S};
const rnOf=R=>R?{done:R.done,u:R.u,dir:R.dir,want:R.want,rt:R.rt,from:R.from,dead:R.dead||0,at:R.at||0,miss:R.miss||0,close:R.close||0,out:R.out||0,sl:R.sl??-1}:0,rnKey=R=>[R.done,R.dir,R.want,!!R.dead,!!R.miss,!!R.close,!!R.out].join();
const duHit=p=>{const{end,k,by,out,drop,runs,slow,dr,fm}=O;du.fg=null;du.rk=O.rn?rnKey(O.rn):"";duSend({t:"hit",n:duN(),p,O:{end,k,by,out,drop,runs,slow,dr,fm},ap:D.ap||0,rn:rnOf(O.rn)})};
const duO=()=>{const h=du.b.hit,o=h.O,pts=path(h.p,S.v);while(pts.length<=o.end)pts.push(pts[pts.length-1].slice());return{pts,end:o.end,k:o.k??undefined,by:o.by??undefined,out:!!o.out,drop:o.drop||undefined,runs:o.runs,dr:o.dr|0,fm:cl(o.fm|0,0,2)}};
/* running between the wickets: every change is sent with its time, and happens at that time on the other phone */
const duRuns=()=>{const R=O&&O.rn;if(!R||!duBats())return;const k=rnKey(R);if(k===du.rk)return;du.rk=k;duSend({t:"rn",n:duN(),T,R:rnOf(R)})};
const duRn=()=>{const q=du.b.rn;while(q.length&&q[0].T<=T+1e-3){const r=q.shift().R,w=O.rn||{};O.rn={...r,man:0,sl:r.sl<0?undefined:r.sl};if(r.out&&!w.out){O.te=r.out.end;breakAt(r.out.end);yay(2,1-M.side,2);hitI=rec.length;say("Run out!","")}else if(r.miss&&!w.miss){say("Missed!","The throw misses the stumps");sfx.ooh()}}const R=O.rn;if(R&&R.dir&&!R.out)R.u=cl(R.u+R.dir*DT/R.rt)};
const duPast=()=>{const p=du.b.past;return{h:p.h,ap:p.ap||0,hs:p.hs}};
/* the result: the batter's phone decides it, the bowler's phone writes down the same */
const duBook=(r,out,head,text,extra)=>{const n=duN();if(mineBats()){duSend({t:"bk",n,a:[r,out,head,text,extra||0],ro:out==="run out"?O.rn.out:0});return[r,out,head,text,extra]}
 const b=du.b.bk;if(!b||b.n!==n)return[r,out,head,text,extra];const a=b.a;if(b.ro){O.rn=O.rn||{done:+a[0]};O.rn.out=b.ro}return[cl(a[0]|0,0,7),/^(bowled|lbw|caught|caught behind|run out)$/.test(a[1])?a[1]:"",a[2]||"",a[3]||"",/^(wd|nb)$/.test(a[4])?a[4]:undefined]};
/* a review belongs to one of the two players; the other phone waits for the answer */
const duDrs=()=>{const a=ap_,m=du.drs;if(ph!=="review"||!a||a.ask!==3||a.rev||!m||m.n!==duN())return;du.drs=null;m.y?reviewGo():apEnd(a.given,"")};
let duW="";
const duFrame=()=>{if(!du)return;const now=performance.now();/* if this phone itself froze for a moment, that is not the other one going quiet */if(now-du.ft>400)du.last+=now-du.ft;du.ft=now;if(du.host&&du.kind==="lan"&&!du.up&&now-(du.dt||0)>2500){du.dt=now;lanApp.host(du.me.n)}if(du.up){if(!(now-du.pt<1000)){du.pt=now;duSend({t:"pg",s:now})}if(now-du.last>(du.him.pz===2?9e4:7000))duDown()}
 if(!isDu()){if(duW){duW="";$("dwait").hidden=true}return}
 const pz=paused&&scr!=="card"&&scr!=="end"&&scr!==null?1:0;if(pz!==du.pzs){du.pzs=pz;duSend({t:"pz",v:pz})}
 if(ph==="aim"&&!paused){if((du.fr=(du.fr||0)+1)%12===1)duSet();const ok=duOk();if(ok!==du.ok){du.ok=ok;ui()}if(du.rdy&&du.up&&(du.rdy.n===duN()?du.rdy.s!==duSum():du.rdy.n>duN())&&now-(du.fxt||0)>2500){du.fxt=now;duSend({t:"fix"})}}
 const n=himN(),w=paused||ph==="show"||ph==="review"?"":du.him.pz&&!/fly|play|miss|done/.test(ph)?`${n} has paused`:ph==="idle"?M.I.cur==null?`${n} is choosing a bowler`:T>1&&!duGoRun()?`${n} is choosing a ball`:"":ph==="aim"&&!duOk()&&now-du.t0>700?`Waiting for ${n}`:ph==="run"&&duBats()&&du.stall>.25||duBowls()&&du.held>.8?`Waiting for ${n}`:"";if(w!==duW){duW=w;$("dwait").textContent=w;$("dwait").hidden=!w}};

/* ---- a square code that a phone camera can open: 29 by 29, up to 53 letters ---- */
const qrOf=text=>{const N=29,E=[],L_=[];let v=1;for(let i=0;i<255;i++){E[i]=v;L_[v]=i;v=v<<1^(v>127?285:0)}const mul=(a,b)=>a&&b?E[(L_[a]+L_[b])%255]:0,by=[...new TextEncoder().encode(text)].slice(0,53);
 let bits="0100"+by.length.toString(2).padStart(8,"0")+by.map(b=>b.toString(2).padStart(8,"0")).join("")+"0000";const d=[];bits=bits.slice(0,440);while(bits.length%8)bits+="0";for(let i=0;i<bits.length;i+=8)d.push(parseInt(bits.slice(i,i+8),2));for(let i=0;d.length<55;i++)d.push(i%2?17:236);
 let g=[1];for(let i=0;i<15;i++){const h=[...g,0];for(let j=0;j<g.length;j++)h[j+1]^=mul(g[j],E[i]);g=h}const r=[...d,...Array(15).fill(0)];for(let i=0;i<55;i++){const c=r[i];if(c)for(let j=0;j<g.length;j++)r[i+j]^=mul(g[j],c)}const all_=[...d,...r.slice(55)].map(b=>b.toString(2).padStart(8,"0")).join("");
 const m=Array.from({length:N},()=>Array(N).fill(null)),sq=(x,y,s,f)=>{for(let i=-1;i<=s;i++)for(let j=-1;j<=s;j++)if(m[y+i]&&m[y+i][x+j]!==undefined)m[y+i][x+j]=f(j,i)};for(const[x,y]of[[0,0],[N-7,0],[0,N-7]])sq(x,y,7,(a,b)=>+(a>=0&&a<7&&b>=0&&b<7&&(Math.max(Math.abs(a-3),Math.abs(b-3))!==2)));
 for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)m[22+i][22+j]=+(Math.max(Math.abs(i),Math.abs(j))!==1);for(let i=8;i<N-8;i++)m[6][i]=m[i][6]=+(i%2===0);
 const fmt=k=>{const q=8|k;let e=q<<10;for(let i=4;i>=0;i--)if(e>>(i+10)&1)e^=1335<<i;const f=(q<<10|e)^21522;for(let i=0;i<15;i++){const b=f>>i&1;if(i<6)m[i][8]=b;else if(i<8)m[i+1][8]=b;else m[N-15+i][8]=b;if(i<8)m[8][N-1-i]=b;else if(i<9)m[8][7]=b;else m[8][14-i]=b}m[N-8][8]=1};fmt(0);
 const MK=[(i,j)=>(i+j)%2===0,i=>i%2===0,(i,j)=>j%3===0,(i,j)=>(i+j)%3===0,(i,j)=>((i>>1)+(j/3|0))%2===0,(i,j)=>i*j%2+i*j%3===0,(i,j)=>(i*j%2+i*j%3)%2===0,(i,j)=>((i+j)%2+i*j%3)%2===0],free=[];let n=0;for(let x=N-1,u=1;x>0;x-=2){if(x===6)x--;for(let k=0;k<N;k++){const y=u?N-1-k:k;for(const c of[x,x-1])if(m[y][c]===null)free.push([y,c,+(all_[n++]||0)])}u=!u}
 let best=null;for(let k=0;k<8;k++){fmt(k);for(const[y,x,b]of free)m[y][x]=b^+MK[k](y,x);let p=0;for(let a=0;a<N;a++)for(const f of[i=>m[a][i],i=>m[i][a]]){let c=1;for(let i=1;i<=N;i++)if(i<N&&f(i)===f(i-1))c++;else{if(c>4)p+=c-2;c=1}}for(let y=1;y<N;y++)for(let x=1;x<N;x++)if(m[y][x]===m[y-1][x]&&m[y][x]===m[y][x-1]&&m[y][x]===m[y-1][x-1])p+=3;/* shapes that look like the corner squares, and too much dark or light, both slow a camera down */for(let a=0;a<N;a++)for(const t of[m[a].join(""),m.map(l=>l[a]).join("")])for(let i=0;i<=N-11;i++){const q=t.slice(i,i+11);if(q==="10111010000"||q==="00001011101")p+=40}p+=10*Math.floor(Math.abs(m.flat().reduce((a,b)=>a+b)/N/N-.5)*20);if(!best||p<best[0])best=[p,m.map(l=>[...l])]}return best[1]};
const qrSvg=t=>`<svg class="qr" viewBox="-4 -4 37 37" role="img" aria-label="Code to scan with the other phone's camera"><path d="M-4-4h37v37h-37z" fill="#fff"/><path d="${qrOf(t).map((l,y)=>l.map((v,x)=>v?`M${x} ${y}h1v1h-1z`:"").join("")).join("")}" fill="#1b0a0e"/></svg>`;

/* ---- the page ---- */
/* online codes in the app and the offline file. The web page has its own, four letters long, and the two kinds cannot reach each other */
const netOn=()=>NET.length>0&&!lanGuest&&!!(window.NetTest||lanApp||!/^http/.test(location.protocol)||/^https:/.test(location.href)&&!inPage()),
 cdLetters=n=>Array.from(crypto.getRandomValues(new Uint32Array(n)),x=>"ABCDEFGHJKMNPQRSTUVWXYZ"[x%23]).join("");
const duHost=net=>{duErr="";duNew(true,net?"net":duRoom?"room":"lan");if(net){du.code=cdLetters(NETL);netLink(du.code)}else if(duRoom){du.code=Array.from({length:4},()=>pick([..."ABCDEFGHJKMNPQRSTUVWXYZ"])).join("");roomLink(du.code)}else{lanApp.find(false);du.at_=null;lanApp.host(du.me.n)}duelV()};
const duCode=x=>{const c=String(x).toUpperCase().replace(/[^A-Z]/g,"");if(!duRoom){if(c.length!==NETL){duErr=c.length===4?"That is a code from the web page, and it only works there. Ask your friend to start the match in the app.":"The code is six letters.";return duelV()}duErr="";duGo="";duNew(false,"net");du.code=c;netLink(c);return duelV()}if(c.length!==4){duErr=c.length===6?"That is a code from the app, and it only works there. Open the app on this device, or ask your friend to start the match on this page.":"The code is four letters.";return duelV()}duErr="";duGo="";duNew(false,"room");du.code=c;roomLink(c);duelV()};
const duJoin=at=>{duErr="";at=String(at).trim().replace(/^\w+:\/\//,"").replace(/\/.*$/,"");if(!at)return;if(!/:\d+$/.test(at))at+=":8460";if(!/^[\w.-]+:\d+$/.test(at)){duErr="Type the address the other device shows, such as 192.168.1.5";return duelV()}duGo="";if(lanApp){lanApp.find(false);duNew(false,"lan");du.at=at;lanApp.join(at)}else{duNew(false,"ws");du.at=`ws://${at}/play`;wsLink(du.at)}duelV()};
const duFind=()=>{duErr="";duGo="find";lanFound=[];if(lanApp)lanApp.find(true);duelV()};
/* sending the code to a friend. The website and the app share their codes, so the link always opens the website, which joins at once. A match nearby has an address instead */
const SITE="https://nits180495.github.io/big-six-cricket/",duUrl=()=>du.kind==="net"?`${/^https:/.test(location.href)&&!inPage()&&!lanApp?location.origin+location.pathname:SITE}?code=${du.code}`:du.kind==="lan"&&du.at_?.length?`http://${du.at_[0]}:${du.port}`:"";
const duAsk=()=>du.kind==="net"?`Play Big Six Cricket with me! Open this link to join my match. If it asks for a code, type ${du.code}.`:du.kind==="lan"?"Play Big Six Cricket with me! Join the same Wi-Fi or hotspot as my phone, then open this link.":`Play Big Six Cricket with me! Open the game page, choose Two players, then Join an online match, and type ${du.code}.`;
const cpText=async t=>{if(window.PhoneFile?.copy){window.PhoneFile.copy(t);return true}try{await navigator.clipboard.writeText(t);return true}catch(x){const a=document.createElement("textarea");a.value=t;a.style.cssText="position:fixed;top:0;opacity:0";document.body.append(a);a.select();a.setSelectionRange(0,t.length);let ok=false;try{ok=document.execCommand("copy")}catch(y){}a.remove();return ok}};
const duSend_=()=>!!(window.PhoneFile?.text||navigator.share&&!inPage()),duShB=()=>{const l=du.kind==="lan";return`<div class="row dsh"><button class="go main" data-d="share">${duSend_()?"Share":"Copy invite"}</button><button class="go" data-d="copy">${l?"Copy link":"Copy code"}</button></div>`};
/* the button says for a moment what happened */
const duSaid=(b,t)=>{if(!b.isConnected)return;b.dataset.t=b.dataset.t||b.textContent;b.textContent=t;clearTimeout(b.tm);b.tm=setTimeout(()=>{b.textContent=b.dataset.t},1800)};
const duShare=async b=>{const u=duUrl(),t=duAsk(),all=u?`${t}\n${u}`:t;if(window.PhoneFile?.text)return window.PhoneFile.text(all);if(duSend_())try{return await navigator.share(u?{title:"Big Six Cricket",text:t,url:u}:{title:"Big Six Cricket",text:t})}catch(x){if(x.name==="AbortError")return}duSaid(b,await cpText(all)?"Copied":"Copying is not allowed here")};
/* a link with a code was opened. In the browser of an Android phone: is the app on this phone too? Then the player chooses where to play. Chrome can tell, because the app names this website and the website names the app (manifest.json).
   A browser that can't tell asks as well, and comes back here if there is no app. Everywhere else the match opens at once */
const APPID="com.bigsix.cricket";let inv=null;
const joinHere=c=>{inv=null;duGo="";duOpen();duCode(c)};
const appHere=()=>navigator.getInstalledRelatedApps?Promise.race([navigator.getInstalledRelatedApps().then(l=>l.some(a=>a.id===APPID)?1:0),new Promise(r=>setTimeout(r,1500,0))]).catch(()=>0):Promise.resolve(2);
const linkIn=async(c,here)=>{if(here||lanApp||!/Android/.test(navigator.userAgent)||inPage())return joinHere(c);const has=await appHere();if(!has)return joinHere(c);inv={c,has};duErr="";duGo="ask";duOpen()};
/* Android opens the app with the code. Without the app it opens the second address, which joins in the browser */
const appUrl=c=>`intent://join?code=${c}#Intent;scheme=bigsixcricket;package=${APPID};S.browser_fallback_url=${encodeURIComponent(`${location.origin+location.pathname}?code=${c}&here=1`)};end`;
const askV=()=>`<div class="panel dc"><h3>Join your friend's match</h3><b class="code">${inv.c.slice(0,3)} ${inv.c.slice(3)}</b>${inv.gone?`<p>The match opens in the app. You can close this page.</p><button class="go" data-d="inweb">Play in the browser instead</button>`:`<p>${inv.has===1?"You have the Big Six Cricket app on this phone. Where do you want to play?":"Where do you want to play?"}</p><button class="go main" data-d="inapp">Open in the app</button><button class="go" data-d="inweb">Play in the browser</button>`}</div><button class="go" data-d="home">Back</button>`;
/* the app calls this when a link is opened while it is running. A match against the computer stays saved, a match against a friend is not left */
window.joinCode=c=>{if(!/^[A-Z]{6}$/i.test(c)||!netOn()||du?.on)return;if(du)duQuit(1);if(M)idle();joinHere(c.toUpperCase())};
const nearN=w=>`${w} a ${NET.length?"nearby ":""}match`;
const duelV=()=>{const el=$("dub"),err=duErr?`<p class="derr" role="alert">${esc(duErr)}</p>`:"",name=`<label for="dname">Your name<input id="dname" maxlength="16" autocomplete="off" value="${esc(du?du.me.n:store.dn||"")}" placeholder="Player"></label>`,wifi=`<li>Put both devices on the same Wi-Fi. No Wi-Fi? Turn on the hotspot on one and connect the other to it. It works without internet.</li>`;let h;
 if(!du&&duGo==="ask"&&inv)h=askV();
 else if(!du&&duRoom)h=duGo==="find"?`${err}<label for="dat">Code on the other device<input id="dat" maxlength="6" autocomplete="off" autocapitalize="characters" placeholder="ABCD"></label><button class="go main" data-d="code">Join</button><button class="go" data-d="home">Back</button>`
  :`${err}<p>Play a friend. One of you bats while the other bowls, each on your own phone, tablet or computer.</p>${name}<h3>Online</h3><button class="go main" data-d="host">Start an online match<small>You get a code to give your friend</small></button><button class="go main" data-d="find">Join an online match<small>Type the code from your friend</small></button><p class="dn">Both of you need this page open. Share the page with your friend first. They have to be signed in too. A code from this page does not work in the app, so if your friend has the app, use the app too.</p><h3>Same Wi-Fi or hotspot</h3><div class="panel"><ul><li>This works without internet. One device needs the Big Six Cricket app, on Android, iPhone or iPad.</li><li>In the app, open Two players and choose ${nearN("Start")}.</li><li>Point this device's camera at the square code it shows, and open the link.</li></ul></div>`;
 else if(!du){const net=netOn(),typed=(l,b)=>`<label for="dat">${l}<input id="dat" inputmode="decimal" autocomplete="off" placeholder="192.168.1.5"></label><button class="go main" data-d="join">${b}</button>`;
  if(duGo==="code")h=`${err}<label for="dat">Code on the other device<input id="dat" maxlength="9" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABC DEF"></label><button class="go main" data-d="code">Join</button><button class="go" data-d="home">Back</button>`;
  else if(lanApp&&duGo==="find")h=`${err}<div class="panel"><h3>Matches nearby</h3>${lanFound.length?lanFound.map(f=>`<button class="go main" data-at="${esc(f.at)}">${esc(f.n)}<small>Tap to join</small></button>`).join(""):`<p class="look">Looking for a match</p>`}<ul>${wifi}<li>On the other device, open Two players and choose ${nearN("Start")}.</li></ul></div>${typed("Not in the list? Type the address on the other device","Join by address")}<button class="go" data-d="home">Back</button>`;
  else h=`${err}<p>Play a friend${net?"":" on the same Wi-Fi or hotspot"}. One of you bats while the other bowls, each on your own phone or tablet.</p>`+(net?`${name}<h3>Online</h3><button class="go main" data-d="nhost">Start an online match<small>You get a code to give your friend</small></button><button class="go main" data-d="ncode">Join an online match<small>Type the code from your friend</small></button><p class="dn">Works anywhere, on different internet connections. Your friend can open this page too, or use the Big Six Cricket app.</p><h3>Same Wi-Fi or hotspot</h3>`:"")+(lanApp?`${net?"":name}<button class="go main" data-d="host">${nearN("Start")}<small>Open a lobby for your friend to join</small></button><button class="go main" data-d="find">${nearN("Join")}<small>Find a lobby on the same Wi-Fi or hotspot</small></button>`
   :`<div class="panel"><ul>${wifi}<li>One device needs the Big Six Cricket app. On it, open Two players and choose ${nearN("Start")}.</li><li>${/^https:/.test(location.href)?"Then point this device's camera at the square code it shows, and open the link.":"Then point this device's camera at the square code it shows, or type the address below."}</li></ul></div>${/^https:/.test(location.href)?"":(net?"":name)+typed("Address on the other device","Join")}`)}
 else if(du.st==="wait"){const a=du.at_||[],on_=du.net?"":du.slow?"No internet yet. Still trying":"Getting online";h=err+(!du.host?`<div class="panel dc"><p class="look">${du.kind==="net"&&on_||"Joining"}</p></div>`:du.kind==="net"?`<div class="panel dc"><h3>Your code</h3><b class="code">${du.code.slice(0,3)} ${du.code.slice(3)}</b>${duShB()}<p>Send it to your friend. The link in the message opens the game and joins your match. Or on the other device, open Two players, choose Join an online match, and type the code. Keep this screen open.</p><p class="look">${on_||"Waiting for your friend"}</p></div>`:du.kind==="room"?`<div class="panel dc"><h3>Your code</h3><b class="code">${du.code}</b>${duShB()}<p>On the other device, open this page, choose Two players, then Join an online match, and type the code.</p><p class="look">Waiting for your friend</p></div>`:a.length?`<div class="panel dc qp"><div><p class="look">Waiting for your friend</p>${qrSvg(`http://${a[0]}:${du.port}`)}<b class="ad">${a[0]}${du.port===8460?"":":"+du.port}</b>${duShB()}</div><div><ul>${wifi}<li>If the other device has the app, open Two players there, choose ${nearN("Join")} and tap your name.</li><li>If it does not, point its camera at this square and open the link. The game loads from this device.</li></ul>${a.length>1?`<p class="dn">Not working? Try ${a.slice(1).join(" or ")}.</p>`:""}</div></div>`:`<div class="panel dc"><h3>${du.at_?"No Wi-Fi":"Opening the lobby"}</h3>${du.at_?"<p>Connect this device to Wi-Fi, or turn on its hotspot and connect the other one to it.</p>":""}</div>`)+`<button class="go" data-d="stop">Cancel</button>`}
 else{const sel=(id,l,o,v)=>`<label for="${id}">${l}<select id="${id}">${o.map(([k,n])=>`<option value="${k}" ${String(k)===String(v)?"selected":""}>${n}</option>`).join("")}</select></label>`,[a,b]=duTeams(),side=(t,n,x)=>`<div class="dt" style="--t:${t.color};--a:${t.accent};color:${onC(t.color)}"><i data-ic="shirt"></i><b>${t.short}</b><span>${esc(n)}</span><small>${x}</small></div>`,same=+du.me.t===+du.him.t&&du.him.in,lv=DIFFS.find(x=>x[0]===+du.o.lv)||DIFFS[2];
  h=`${err}<div class="dvs">${side(a,du.me.n,du.host?"Host":du.me.ok?"Ready":"Not ready")}<em>v</em>${side(b,du.him.n||"Your friend",!du.him.in?"Choosing":du.host?du.him.ok?"Ready":"Not ready":"Host")}</div>${name}<label for="dteam">Your team<select id="dteam">${io}</select></label>`+(du.host?`<div class="row">${sel("dov","Overs",[1,2,5,10,20].map(x=>[x,x]),du.o.ov)}${sel("dg","Ground",[["","Surprise me"],...GRD.map((g,i)=>[i,g[0]])],du.o.g)}</div>${sel("dlv","Batting",DIFFS.map(x=>[x[0],x[1]]),du.o.lv)}<p class="dn">${lv[2]}. The same for both of you.</p>${same?`<p class="derr">You have both picked ${a.name}. One of you needs another team.</p>`:""}<button class="go main" data-d="start" ${du.him.in&&du.him.ok&&!same?"":"disabled"}>${du.him.in&&du.him.ok?"Toss the coin":`Waiting for ${esc(himN())}`}</button>`
   :`<div class="panel"><p>${plur(du.o.ov,"over")} a side. Batting: ${lv[1].toLowerCase()}. ${esc(himN())} chooses these.</p></div>${same?`<p class="derr">You have both picked ${a.name}. One of you needs another team.</p>`:""}<button class="go main" data-d="ok">${du.me.ok?`Waiting for ${esc(himN())} to start`:"I'm ready"}</button>`)+`<button class="go" data-d="stop">Leave</button>`}
 const k=document.activeElement?.id,at=k==="dname"||k==="dat"?[k,$(k).value,$(k).selectionStart]:null;el.innerHTML=h;if($("dteam"))$("dteam").value=du.me.t;if(at&&$(at[0])){const e=$(at[0]);e.value=at[1];e.focus({preventScroll:true});e.setSelectionRange(at[2],at[2])}};
$("dub").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.at)return duJoin(b.dataset.at);const d=b.dataset.d;if(d==="host")duHost();else if(d==="nhost")duHost(1);else if(d==="ncode"){duErr="";duGo="code";duelV()}else if(d==="find")duFind();else if(d==="join")duJoin($("dat").value);else if(d==="code")duCode($("dat").value);else if(d==="home"){duGo="";duErr="";lanApp?.find(false);duelV()}else if(d==="stop"){duQuit();duErr="";duelV()}else if(d==="share")duShare(b);else if(d==="inweb")joinHere(inv.c);else if(d==="inapp"){location.href=appUrl(inv.c);inv.gone=1;setTimeout(()=>{if(inv&&scr==="duelp")duelV()},600)}else if(d==="copy")cpText(du.kind==="lan"?duUrl():du.code).then(ok=>duSaid(b,ok?"Copied":"Copying is not allowed here"));else if(d==="start")duStart();else if(d==="ok"){du.me.ok=du.me.ok?0:1;duTell();duelV()}});
$("dub").addEventListener("input",e=>{if(e.target.id!=="dname")return;const n=duName(e.target.value);store.dn=n;keep();if(du){du.me.n=n||"Player";duTell();const s=el_=>el_&&(el_.textContent=du.me.n);s($("dub").querySelector(".dt span"))}});
$("dub").addEventListener("change",e=>{const v=e.target.value,i=e.target.id;if(!du)return;if(i==="dteam"){store.dt=du.me.t=+v}else if(i==="dov"){store.dov=du.o.ov=+v}else if(i==="dlv"){store.dlv=du.o.lv=+v}else if(i==="dg")du.o.g=v;else return;duErr="";keep();duTell();duelV()});
$("dub").addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.id==="dat"){e.preventDefault();duRoom||duGo==="code"?duCode(e.target.value):duJoin(e.target.value)}});
/* the arrow at the top and the phone's back key go back one step: out of the lobby or the join page first, then to the menu */
$("dback").onclick=()=>{duErr="";lanApp?.find(false);if(du){duQuit();return duelV()}if(duGo){duGo="";return duelV()}show("menu")};
const duOpen=()=>{if(!lanApp&&/^https:/.test(location.href)&&duRoom===null){duRoom=false;useRoom().then(r=>{duRoom=!!r;if(r&&scr==="duelp"&&!du)duelV()},()=>{})}show("duelp");duelV()};
/* pasting the whole message is fine too: only the code in it counts */
$("dub").addEventListener("paste",e=>{if(e.target.id!=="dat")return;const t=e.clipboardData?.getData("text")||"",m=/[?&]code=([a-z]{6})\b/i.exec(t);if(m){e.preventDefault();e.target.value=m[1].toUpperCase()}});
/* a phone that opened the game from the other phone goes straight in, and so does one that opened a link with a code */
addEventListener("load",()=>{const q=/[?&]code=([a-z]{6})\b/i.exec(location.search),here=/[?&]here=1/.test(location.search);if(q&&!lanGuest&&/^https:/.test(location.href)){history.replaceState(null,"",location.pathname);if(netOn())linkIn(q[1].toUpperCase(),here)}if(lanGuest){show("duelp");duNew(false,"ws");du.at=`ws://${location.host}/play`;wsLink(du.at);duelV()}});
