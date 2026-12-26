/* what each player is good and bad at (these change how they really play), the player profile, and career mode's world rankings */
const LENS=["yorker","full","good","short"],LENN={yorker:"yorkers",full:"full balls",good:"good-length balls",short:"short balls"};
const traits=p=>{const h=hash(p.n+"!"),a=h%4;return{good:LENS[a],bad:LENS[(a+1+(h>>>3)%3)%4],spin:(h>>>6)%2,fav:(h>>>8)%4,loose:LENS[1+((h>>>11)%2)*2]}};
/* below 1 the batter times it better, above 1 worse */
/* quick feet help a career player against the short ball and the toe-crusher */
const batTrait=(p,d)=>{if(!p)return 1;if(p.id==="me")return/yorker|short/.test(d.len)?cl(1-(skill("agi")-56)*.006,.75,1.1):1;const t=traits(p);return(d.len===t.bad?1.28:d.len===t.good?.8:1)*(isSpin(d.kind)===!!t.spin?.92:1.08)};
const plusMinus=p=>{const g=[],b=[];if(p.id==="me"){const l=skOf().map(([k,n])=>[skill(k),n]).sort((x,y)=>y[0]-x[0]);l.slice(0,2).forEach(x=>g.push(`${x[1]}: ${x[0]}`));l.slice(-2).reverse().forEach(x=>b.push(`${x[1]}: ${x[0]}. Improve it in Train`));return[g,b]}
 const t=traits(p);if(p.bat>=35){g.push(`Plays ${LENN[t.good]} well`,t.spin?"Reads spin well":"Comfortable against pace");b.push(`Struggles with ${LENN[t.bad]}`,t.spin?"Less sure against pace":"Less sure against spin")}else b.push("Not much of a batter");
 if(p.bowl>=45){g.push(`Best ball: ${BALLS[p.k][t.fav][0].toLowerCase()}`);b.push(`Loses control of ${LENN[t.loose]}`)}else if(p.bat>=35)b.push("Rarely bowls");if(p.bat>=88)g.unshift("Top-class timing");if(p.bowl>=88)g.unshift("Top-class bowler");return[g,b]};

/* ---- world rankings: 110 internationals and the career player, 0 to 1000 ---- */
/* the women have their own world list; a woman's career uses it */
const WORLD_=[];const world=(w=cw())=>WORLD_[w=+!!w]||(WORLD_[w]=TEAMS.flatMap((_,i)=>cupT(i,w).xi.map((p,k)=>({...p,i:i*11+k,nat:i,t:TEAMS[i][1]})))),ovN=ov=>Math.pow(20/ov,.55),LVW=[.42,.5,.58,.8,.88,1];
const RK=[["bat","Batting"],["bowl","Bowling"],["ar","All-rounders"],["team","Teams"]];
const baseR=(v,b)=>b?Math.max(60,(v-55)*22+60):(v-20)*11.5+40;
const natForm=[4,4,3,1,2,2,-1,0,-3,-2];
/* rating of player i (110 is you) in one list; 0 means not ranked */
const rating=(R,c,i)=>{if(i===110)return c==="ar"?(C.role==="AR"||R.me[1]>150&&R.me[0]>150?R.me[0]*R.me[1]/1000:0):R.me[c==="bat"?0:1];const p=world()[i],f=R.p[i]||[0,0];return c==="bat"?p.bat<30?0:Math.max(1,baseR(p.bat)+f[0]):c==="bowl"?p.bowl<45?0:Math.max(1,baseR(p.bowl,1)+f[1]):p.bat<45||p.bowl<45?0:(baseR(p.bat)+f[0])*(baseR(p.bowl,1)+f[1])/1000};
const ladder=(R,c)=>c==="team"?R.t.map((v,i)=>[i,v]).sort((a,b)=>b[1]-a[1]):[...Array(111).keys()].map(i=>[i,rating(R,c,i)]).filter(x=>x[1]>=1).map(x=>[x[0],Math.min(999,x[1])]).sort((a,b)=>b[1]-a[1]);
const nameIx=n=>world().findIndex(p=>p.n===n);
const noteWorld=(R,l,ov)=>{const N=ovN(ov);for(const e of l){const i=nameIx(e.n);if(i<0||e.id==="me")continue;const f=R.p[i]=R.p[i]||[0,0,[]],p=world()[i],q=e.q,b=e.f;if(q.b)f[0]=cl(f[0]*.88+cl((q.r*N-4-p.bat*.2)*1.1,-22,55),-110,110);if(b.b)f[1]=cl(f[1]*.88+cl((b.w-.55)*26+(9.5-b.r/b.b*6)*3,-24,55),-110,110);f[2]=[figs(e),...(f[2]||[])].slice(0,5);f[0]=+f[0].toFixed(1);f[1]=+f[1].toFixed(1)}};
const elo=(R,a,b,win)=>{const d=((win===a?1:win===b?0:.5)-1/(1+Math.pow(10,(R.t[b]-R.t[a])/60)))*6;R.t[a]=+(R.t[a]+d).toFixed(1);R.t[b]=+(R.t[b]-d).toFixed(1)};
const worldRound=(R,ov,skip=[])=>{const l=mix_([...Array(10).keys()].filter(i=>!skip.includes(i)));for(let i=0;i+1<l.length;i+=2){const A=cupT(l[i],cw()),B=cupT(l[i+1],cw()),x=simInn(newInn(0,A.xi),A.xi,B.xi,ov,0),y=simInn(newInn(1,B.xi),B.xi,A.xi,ov,x.runs+1),a=bookMatch(x,y,A,B,[[R.st,e=>e.n]]);noteWorld(R,a.l,ov);elo(R,l[i],l[i+1],y.runs>x.runs?l[i+1]:x.runs>y.runs?l[i]:-1)}};
/* your own rating moves a sixth of the way to how good that match was, and lower levels count for less */
const noteMe=(R,b,f,ov,lv)=>{const N=ovN(ov),W=LVW[lv]*1000;if(b.b)R.me[0]=+mix(R.me[0],cl(b.r*N*(.7+.3*(b.r/b.b*100)/140)/42,0,1.15)*W,.17).toFixed(1);if(f.b)R.me[1]=+mix(R.me[1],cl(.22+f.w*.3+cl(9.5-f.r/f.b*6,-4,6)*.045,0,1.15)*W,.17).toFixed(1)};
const places=R=>{const o={};for(const[c]of RK)o[c]=ladder(R,c).map(x=>x[0]);return o};
const rkOf=()=>{if(C.rk)return C.rk;const R=C.rk={p:{},me:[0,0],t:(C.wm?WSG:natForm).map(x=>250+x*7),st:{},prev:null,best:{}};for(let i=0;i<8;i++)worldRound(R,C.ov);[...C.log].reverse().forEach(g=>{const bb=g.w||g.rc?quota(C.ov)*6:0;noteMe(R,{r:g.r,b:g.b},{w:g.w,r:g.rc,b:bb},C.ov,C.lv)});R.prev=places(R);saveC();return R};
const myPlace=(R,c)=>ladder(R,c).findIndex(x=>x[0]===(c==="team"?C.nat:110))+1;
const rankMatch=(a,b,f,win)=>{const R=rkOf(),lv=C.lv;R.prev=places(R);noteMe(R,b,f,C.ov,lv);if(lv===5){const o=C.fx[C.ix];noteWorld(R,a.l,C.ov);for(const e of a.l)if(e.id!=="me"&&nameIx(e.n)>=0)bookOne(R.st,e.n,e);elo(R,C.nat,o,win===null?-1:win?C.nat:o);worldRound(R,C.ov,[C.nat,o])}else worldRound(R,C.ov);
 const out=[];for(const c of["bat","bowl"]){const n=myPlace(R,c),w=R.prev[c].indexOf(110)+1;if(n){R.best[c]=Math.min(R.best[c]||999,n);if(c==="bat"?b.b:f.b)out.push(`${c==="bat"?"batting":"bowling"} ${n}${w?n<w?` (up ${w-n})`:n>w?` (down ${n-w})`:"":" (new)"}`)}}return out.length?` World ranking: ${out.join(", ")}.`:""};
/* a player's place in the batting ("bat") or bowling ("bowl") list. Career mode has its own world rankings. Everywhere else it is skill plus how the player has done in the matches played here: countries are ranked against the world, clubs against everyone in the league */
const formOf=(p,c)=>{const s=store.rec?.[p.n],w=s&&s.m?Math.min(1,s.m/4):0;return!w?0:c==="bat"?s.b?cl((s.r/s.m*1.6-4-p.bat*.2)*1.1,-60,90)*w:0:s.bb?cl((s.w/s.m-.55)*26+(9.5-s.rc/s.bb*6)*3,-60,90)*w:0};
const placeOf=(p,c)=>{if(!p||p[c]===undefined)return null;const me=p.id==="me";if(inCareer()){const i=me?110:nameIx(p.n);if(i>=0){const R=rkOf(),n=ladder(R,c).findIndex(x=>x[0]===i)+1,w=(R.prev?.[c]||[]).indexOf(i)+1;return n?{n,w:"World",up:w?w-n:0}:null}}if(me)return null;
 const t=M&&M.T.find(t=>t.xi.some(q=>q.n===p.n)),w_=isW(p),l=w_?WNAT.has(p.n)?world(1):WCLUB.flat():(t?TEAMS.some(x=>x[0]===t.name):p.nat!==undefined)?world(0):POOL,min=c==="bat"?30:45,v=q=>baseR(q[c],c==="bowl")+formOf(q,c)+hash(q.n+c)%97*.25,n=l.filter(q=>q[c]>=min).map(q=>[q.n,v(q)]).sort((a,b)=>b[1]-a[1]).findIndex(x=>x[0]===p.n)+1;return n?{n,w:l===world(+w_)?"World":"League",up:0}:null};
let rkc="bat",rkn=10;
const moved=(R,c,i,n)=>{const w=R.prev?.[c].indexOf(i)+1;return!R.prev||w===n?`<em class="mv">same</em>`:!w?`<em class="mv up">new</em>`:w>n?`<em class="mv up">up ${w-n}</em>`:`<em class="mv dn_">down ${n-w}</em>`};
const rankTiles=()=>{const R=rkOf(),t=(c,n)=>{const x=myPlace(R,c);return`<button data-c="rank:${c}"><b>${x||"-"}</b><span>${n}</span></button>`};return`<div class="panel"><h3>World rankings</h3><div class="tiles">${t("bat","Batting")}${t("bowl","Bowling")}${t("ar","All-rounder")}${t("team",TEAMS[C.nat][0])}</div></div>`};
const rankV=()=>{const R=rkOf(),l=ladder(R,rkc),me=rkc==="team"?C.nat:110,mi=l.findIndex(x=>x[0]===me),rows=l.slice(0,rkn).map((x,i)=>[x,i]);if(mi>=rkn)rows.push([l[mi],mi]);
 const row=([[i,v],n])=>{const p=i===110?{n:C.name,t:TEAMS[C.nat][1]}:rkc==="team"?{n:TEAMS[i][0],t:""}:world()[i],inn=`<i>${n+1}</i><span>${esc(p.n)}${p.t?` <em>${p.t}</em>`:""}<small>${moved(R,rkc,i,n+1)}</small></span><b>${Math.round(v)}</b>`;return rkc==="team"?`<div class="rr ${i===me?"mine":""}">${inn}</div>`:`<button class="rr ${i===me?"mine":""}" data-pn="${esc(p.n)}">${inn}</button>`};
 return`<div class="panel"><h3>World rankings</h3><div class="chips">${RK.map(([k,n])=>`<button data-c="rank:${k}" class="${rkc===k?"on":""}">${n}</button>`).join("")}</div>${mi<0&&rkc!=="team"?`<p class="sub">${esc(C.name)} is not on this list yet. ${rkc==="ar"?"It needs good batting and bowling.":rkc==="bowl"&&!/BWL|AR/.test(C.role)?"Batters who don't bowl aren't ranked here.":"Play a match to get a ranking."}</p>`:""}</div>
 <div class="panel"><div class="bh"><h3>${RK.find(x=>x[0]===rkc)[1]}</h3>${rkc==="team"?"":`<div class="chips">${[5,10,50].map(n=>`<button data-c="rkn:${n}" class="${rkn===n?"on":""}">Top ${n}</button>`).join("")}</div>`}</div>${rows.map(row).join("")}</div><p class="dn">Rankings change after every match you play, while the other countries play too. Club, state and league matches count for less than playing for your country.${rkc==="team"?"":" Tap a player for the full profile."}</p>`};

/* ---- every player's story: a made-up career so far that fits their skill, and a description that says how they really play ---- */
const ageOf=p=>p.rv?ageC()+C.rv.a:19+(hash(p.n+"a")>>>3)%17;
const pastOf=p=>{if(p.rv)return{...blank(p.n,p.c),...C.rv.all,n:p.n,t:p.c};const h=hash(p.n+"c"),a=ageOf(p),k=(d,m)=>(h>>>d)%m/m,m=(a-18)*(9+(h>>>4)%7),s=blank(p.n,p.c),bt=p.bat,inn=Math.round(m*(bt>=70?.95:bt>=45?.7:.35)),av=Math.max(4,bt*.4+k(7,9)*5-3),sr=98+bt*.5+k(11,13)*14;
 s.m=m;s.o=Math.round(inn*(bt>=45?.86:.6));s.r=Math.round(s.o*av);s.b=Math.round(s.r/sr*100);s.hs=Math.round(cl(av*(2+k(3,11))+14,8,142));s.f=Math.round(s.r*(.085+k(9,7)*.02));s.s=Math.round(s.r*(.028+k(13,9)*.02));s.h1=s.hs>=100?1+Math.floor(inn*(bt-70)/1400):0;s.h5=s.hs>=50?Math.max(1,Math.round(inn*cl((bt-42)/330,0,.2))):0;
 if(p.bowl>=45){s.bb=Math.round(m*(p.bowl>=75?21:11));s.rc=Math.round(s.bb/6*(11-p.bowl*.038+k(5,9)*.6));s.w=Math.round(s.bb/(34-p.bowl*.17+k(15,7)*3));s.bw=Math.min(6,2+Math.round((p.bowl-45)/16));s.br=8+(h>>>6)%19}
 s.pm=Math.round(m*Math.max(bt,p.bowl)/1300);s.fv=s.pm*55+(h>>>8)%90;s.p=Math.round(s.r*1.3+s.w*24);return s};
const addSt=(a,b)=>{const o={...a};if(b){for(const k of["m","r","b","o","f","s","h5","h1","w","rc","bb","pm","fv","p"])o[k]+=b[k]||0;o.hs=Math.max(a.hs,b.hs);if(b.bw>a.bw||b.bw===a.bw&&b.bw&&b.br<a.br){o.bw=b.bw;o.br=b.br}}return o};
const an=w=>/^[aeiou]/i.test(w)?"an "+w:"a "+w;
const storyOf=p=>{const me=p.id==="me",N=esc(p.n),land=TEAMS.find(t=>t[1]===p.c)?.[0]||p.c,role=(handT(p)?"left-handed ":"")+(ROLE[p.role]||"Batter").toLowerCase(),t=me?null:traits(p),l=[];
 const lvl=v=>v>=88?"one of the best in the world":v>=80?"very good":v>=68?"solid":v>=50?"useful":v>=30?"limited":"weak";
 l.push(`${N} is ${me?"":`${an(String(ageOf(p)))}-year-old `.replace(/^a (8|18)/,"an $1").replace(/^a (\d+)/,"a $1")}${me?an(role):role} from ${land}${p.team&&p.team!==land?`, playing for ${esc(p.team)}`:""}.`);
 l.push(p.bat>=30?`With the bat ${N} is ${lvl(p.bat)}${t?`, at home against ${t.spin?"spin":"pace"} and strong on ${LENN[t.good]}`:""}.`:`${N} is not in the team for batting.`);
 if(p.bowl>=45)l.push(`With the ball ${N} is ${lvl(p.bowl)}, bowling ${leftArm(p)&&store.lhb!==0?"left-arm ":""}${p.k}${t?`. The ${BALLS[p.k][t.fav][0].toLowerCase()} is the one to watch`:""}.`);
 return l.join(" ")};
const tipsOf=p=>{if(p.id==="me"||p.bat===undefined)return[];const t=traits(p),o=[];if(p.bat>=30)o.push(["How to get this player out",`Bowl ${LENN[t.bad]}, and use ${t.spin?"pace":"spin"} if you can.`]);else o.push(["How to get this player out","Bowl straight. Most good balls will do it."]);if(p.bowl>=45)o.push(["How to bat against this player",`Expect the ${BALLS[p.k][t.fav][0].toLowerCase()}, and wait for loose ${LENN[t.loose]}.`]);return o};

/* ---- the players page: everyone in the game, by team or by name ---- */
let pl_={t:0,q:""};
const clubXI=i=>L&&L.t[i].sq.length?L.t[i].sq.map(k=>POOL[k]):clubSide(i).xi;
const allNames=()=>[...new Set([...world(0).map(p=>p.n),...POOL.map(p=>p.n),...WNAT,...WCLUB.flat().map(p=>p.n),...cars.map(c=>c.name)])].sort();
const plistV=()=>{const el=$("plb");el.innerHTML=`<h2>Players</h2><p class="dn">Pick a team or type a name, then tap a player for the full story.</p><label for="plt">Team<select id="plt"><optgroup label="Countries">${TEAMS.map((t,i)=>`<option value="${i}" ${pl_.t===i?"selected":""}>${t[0]}</option>`).join("")}</optgroup><optgroup label="League clubs">${CLUBS.map((c,i)=>`<option value="${100+i}" ${pl_.t===100+i?"selected":""}>${c[0]}</option>`).join("")}</optgroup><optgroup label="Women: countries">${TEAMS.map((t,i)=>`<option value="${200+i}" ${pl_.t===200+i?"selected":""}>${t[0]} Women</option>`).join("")}</optgroup><optgroup label="Women: clubs">${CLUBS.map((c,i)=>`<option value="${300+i}" ${pl_.t===300+i?"selected":""}>${c[0]}</option>`).join("")}</optgroup></select></label><label for="plq">Name<input id="plq" autocomplete="off" placeholder="Any player" value="${esc(pl_.q)}"></label><div class="panel" id="pll"></div><button class="go" data-go="menu">Back</button>`;plistL()};
const plistL=()=>{const q=pl_.q.trim().toLowerCase(),l=q?allNames().filter(n=>n.toLowerCase().includes(q)).slice(0,30).map(n=>{const w=world(0).find(p=>p.n===n)||POOL.find(p=>p.n===n)||WALL.has(n)&&wFind(n);return w||{n,role:cars.find(c=>c.name===n).role,c:TEAMS[cars.find(c=>c.name===n).nat][1]}}):pl_.t>=300?wTeam(pl_.t).xi:pl_.t>=200?cupT(pl_.t-200,1).xi:pl_.t>=100?clubXI(pl_.t-100):cupT(pl_.t).xi;
 $("pll").innerHTML=l.map(p=>`<button class="rr" data-pn="${esc(p.n)}"><i></i><span>${esc(p.n)} <em>${p.c}</em><small>${ROLE[p.role]}${handT(p)?`, ${handT(p)}`:""}${p.bowl>=45?`, ${kindT(p).toLowerCase()}`:""}</small></span><b>${p.bat===undefined?"":Math.max(p.bat,p.bowl)}</b></button>`).join("")||"No player with that name."};
$("plb").addEventListener("change",e=>{if(e.target.id==="plt"){pl_.t=+e.target.value;pl_.q="";$("plq").value="";plistL()}});$("plb").addEventListener("input",e=>{if(e.target.id==="plq"){pl_.q=e.target.value;plistL()}});
$("mplay").onclick=()=>show("plist");

/* ---- player profile ---- */
/* initial and surname, for the small score card */
const sn=n=>{const a=n.split(" ");return a.length>1?`${a[0][0]}. ${a.slice(1).join(" ")}`:n},pnS=(n,x="")=>`<button class="pn" data-pn="${esc(n)}" aria-label="${esc(n)}">${esc(sn(n))}${x}</button>`;
const pnB=(n,x="")=>`<button class="pn" data-pn="${esc(n)}">${esc(n)}${x}</button>`;
let pf={n:"",from:null,y:0,src:null};
const inCareer=()=>!guest&&!!C&&(M?M.mode==="career":pf.from==="career");
const findP=n=>{if(M&&!guest){for(const t of M.T){const p=t.xi.find(q=>q.n===n);if(p)return{...p,team:t.name,color:t.color}}}if(C&&n===C.name&&(inCareer()||!POOL.some(p=>p.n===n)))return{...heroP(),team:colorsC().name,color:colorsC().color};if(C?.rv&&n===C.rv.n&&inCareer()){const c=C.stage>2||C.rv.t<0?colorsC():cteam(Math.min(2,C.stage),C.rv.t,1);return{...rvP(),team:c.name,color:c.color}}
 const w=()=>{const p=world(0).find(q=>q.n===n);return p&&{...p,team:TEAMS[p.nat][0],color:TEAMS[p.nat][2]}},l=()=>{const p=POOL.find(q=>q.n===n);if(!p)return null;const c=L?L.t.findIndex(t=>t.sq.includes(p.id)):-1;return{...p,team:c>=0?CLUBS[c][0]:pf.from==="plist"&&!pl_.q&&pl_.t>=100?CLUBS[pl_.t-100][0]:TEAMS.find(t=>t[1]===p.c)?.[0]||p.c,color:c>=0?CLUBS[c][2]:TEAMS.find(t=>t[1]===p.c)?.[2]||"#1d1714"}};
 const c=cars.find(x=>x.name===n);const rs=()=>{const i=RESN.findIndex(l=>l.includes(n));return i<0?null:{...resOf(i).find(q=>q.n===n),team:TEAMS[i][0],color:TEAMS[i][2]}};const mt=pf.from==="teamp"&&[...nat(tq.i).xi,...resOf(tq.i)].find(q=>q.n===n);if(mt)return{...mt,team:nat(tq.i).name,color:nat(tq.i).color};if(WALL.has(n))return wFind(n);return pf.from==="club"||pf.from==="plist"&&!pl_.q&&pl_.t>=100?l()||w():w()||l()||rs()||(c?{id:"other",n,role:c.role,k:c.k,c:TEAMS[c.nat][1],team:TEAMS[c.nat][0],color:TEAMS[c.nat][2]}:null)};
const sources=(p)=>{const o=[],add=(k,t,s)=>s&&s.m&&o.push([k,t,s]),by=st=>Object.values(st||{}).find(s=>s.n===p.n);
 if(p.id==="me")add("me","Career",{...careerSum(),n:C.name,pm:C.pom||0,fv:by(store.rec)?.fv||0,p:by(store.rec)?.p||0});
 if(inCareer()){if(C.rk&&p.id!=="me")add("world","In your career mode",by(C.rk.st));add("season","This season",by(fixS(C.sst||{})))}
 if(L&&L.st)add("clubSide","League season",by(lSt()));if(K)add("cup",K.n,by(K.st));if(p.id!=="me"&&p.bat!==undefined)o.unshift(["all","Whole career",addSt(pastOf(p),by(store.rec))]);else if(p.id!=="me")add("all","All matches",by(store.rec));return o};
/* your other career players get the same full page: look through that career, then put yours back */
let guest=false;const profV=()=>{const c=cars.find(x=>x.name===pf.n);if(!c||c===C||world(0).some(p=>p.n===pf.n)||POOL.some(p=>p.n===pf.n)||WALL.has(pf.n))return profB();const mine=C;C=c;guest=true;try{profB()}finally{C=mine;guest=false}};
const profB=()=>{const p=findP(pf.n),el=$("pfbody");if(!p){el.innerHTML=`<h2>${esc(pf.n)}</h2><div class="panel">Nothing recorded for this player yet.</div>`;return}
 const src=sources(p),s=src.find(x=>x[0]===pf.src)||src[0],[g,b]=p.bat===undefined?[[],[]]:plusMinus(p),i=p.id==="me"?110:nameIx(p.n),R=inCareer()&&i>=0?rkOf():null,pl=R?[]:["bat","bowl"].map(c=>placeOf(p,c)),rw=R?"World":(pl[0]||pl[1])?.w,rk=R?RK.slice(0,3).map(([c,n])=>{const l=ladder(R,c),k=l.findIndex(x=>x[0]===i);return k<0?null:tile(k+1,n.replace(/s$/,""))}).filter(Boolean):pl.map((x,k)=>x&&tile(x.n,RK[k][1])).filter(Boolean);
 const form=p.id==="me"?C.log.slice(0,5).map(x=>`${x.b?`${x.r}${x.out?"":"*"} (${x.b})`:""}${x.b&&(x.w||x.rc)?" and ":""}${x.w||x.rc?`${x.w}/${x.rc}`:""}`||"did not bat"):R?.p[i]?.[2]||[];
 el.innerHTML=`<div class="pfh">${portraitOf(p,p.color).replace("<svg",'<svg width="84"')}<div><h2>${esc(p.n)}</h2><p>${ROLE[p.role]||"Batter"}, ${esc(p.team)}${handT(p)?"<br>Bats left-handed":""}${p.bowl>=45?`<br>${kindT(p)} bowler`:""}</p></div></div>
 ${p.bat===undefined?"":`<div class="panel story"><h3>About</h3><p>${storyOf(p)}</p>${tipsOf(p).map(x=>`<p><b>${x[0]}:</b> ${x[1]}</p>`).join("")}</div>`}
 ${p.bat===undefined?"":`<div class="panel"><h3>Skill</h3>${p.id==="me"?`${bar("Overall",ovr())}`+skOf().map(([k,n])=>bar(n,skill(k))).join(""):`${bar("Batting",p.bat)}${bar("Bowling",p.bowl)}${bar("Fielding",fieldR(p))}${bar("Stamina",staR(p))}`}</div>${nowV(p)}`}
 ${rk?.length?`<div class="panel"><h3>${rw} ranking</h3><div class="tiles t3">${rk.join("")}</div>${i===110&&(R.best.bat||R.best.bowl)?`<p class="sub">Best so far: ${[R.best.bat&&`batting ${R.best.bat}`,R.best.bowl&&`bowling ${R.best.bowl}`].filter(Boolean).join(", ")}</p>`:""}</div>`:""}
 ${g.length||b.length?`<div class="panel sw"><div><h3>Strengths</h3>${g.map(x=>`<p>${x}</p>`).join("")||"<p>Still learning</p>"}</div><div><h3>Weaknesses</h3>${b.map(x=>`<p>${x}</p>`).join("")}</div></div>`:""}
 ${form.length?`<div class="panel"><h3>Last ${form.length===1?"match":form.length+" matches"}</h3><div class="fm">${form.map(x=>`<span>${x}</span>`).join("")}</div></div>`:""}
 ${movesP(p)}<div class="panel"><h3>Record</h3>${src.length>1?`<div class="chips">${src.map(x=>`<button data-ps="${x[0]}" class="${x===s?"on":""}">${esc(x[1])}</button>`).join("")}</div>`:""}${s?`${src.length===1?`<p class="sub">${esc(s[1])}</p>`:""}${cardV(s[2])}`:"No matches recorded yet."}</div>`};
const openProf=(n,src=null)=>{const e=scr;pf={n,from:e,y:e?$(e).scrollTop:0,src};profV();show("prof")};
document.addEventListener("click",e=>{const d=e.target.closest("button")?.dataset;if(!d)return;if(d.pn&&scr===null)tapSheet("p:"+d.pn);else if(d.pn&&scr!=="prof")openProf(d.pn);else if(d.ps){pf.src=d.ps;profV()}});
$("pfback").onclick=()=>{const y=pf.y;show(pf.from);if(pf.from)$(pf.from).scrollTop=y;else paused=false};
