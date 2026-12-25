/* field setup and the player look editor */
/* ---- field ---- */
const CIRC=29,inRing=(x,z)=>Math.hypot(x,z-cl(z,0,18))<=CIRC,fieldOf=i=>i<3?FIELDS[i]:store.fd?.[i-3]||FIELDS[1];
/* what a spot is called, from its angle and distance; x above 0 is the off side */
const spotName=(x,z)=>{const a=Math.atan2(Math.abs(x),z)*180/PI,d=Math.hypot(x,z),deep=!inRing(x,z),by=l=>l.find(q=>a<q[0])[1];
 if(x>=0)return d<13||a>135&&d<22?by([[50,"silly mid-off"],[108,"silly point"],[150,"gully"],[181,"slip"]]):deep?by([[33,"long-off"],[50,"deep extra cover"],[72,"deep cover"],[84,"sweeper"],[102,"deep point"],[128,"deep backward point"],[181,"third man"]]):by([[33,"mid-off"],[50,"extra cover"],[72,"cover"],[84,"cover point"],[98,"point"],[128,"backward point"],[181,"short third"]]);
 return d<13||a>150&&d<20?by([[50,"silly mid-on"],[108,"short leg"],[150,"leg gully"],[181,"leg slip"]]):deep?by([[33,"long-on"],[52,"cow corner"],[80,"deep midwicket"],[102,"deep square leg"],[128,"deep backward square"],[152,"long leg"],[181,"fine leg"]]):by([[33,"mid-on"],[80,"midwicket"],[102,"square leg"],[128,"backward square leg"],[181,"short fine leg"]])};
const nameField=f=>{f.forEach(p=>p[0]=spotName(p[1],p[2]));const s=f.filter(p=>p[0]==="slip").sort((a,b)=>a[1]-b[1]);if(s.length>1)s.forEach((p,i)=>p[0]=["first","second","third","fourth","fifth","sixth","seventh","eighth","ninth"][i]+" slip");return f};
const fieldBad=f=>{const o=f.filter(p=>!inRing(p[1],p[2])).length,b=f.filter(p=>p[1]<0&&p[2]<0).length;return o>5?`Only five fielders can be outside the ring. You have ${o}.`:b>2?`Only two fielders can be behind square on the leg side. You have ${b}.`:""};
/* keep a fielder inside the rope, off the pitch and run-up, and out of his neighbours' way */
const tidy=(x,z,i,f)=>{for(let n=0;n<6;n++){f.forEach((p,j)=>{if(j===i)return;const d=Math.hypot(x-p[1],z-p[2]);if(d<2){const a=d<.01?i:Math.atan2(x-p[1],z-p[2]);x=p[1]+Math.sin(a)*2.02;z=p[2]+Math.cos(a)*2.02}});if(Math.abs(x)<2.8&&z>-20&&z<34)x=x<0?-2.8:2.8;const r=Math.hypot(x,z-9);if(r>R-2.5){const k=(R-2.5)/r;x*=k;z=9+(z-9)*k}}return[+x.toFixed(1),+z.toFixed(1)]};
let fe={i:1,f:null,sel:0,from:null};
const toPct=(x,z)=>[50+x/(R+1)*50,50-(z-9)/(R+1)*50];
/* in a match only the bowling side sets the field */
const fieldOff=from=>!!M&&mineBats()&&(/match|paused/.test(from)||from==="controls"&&ctlFrom==="paused");
const openField=from=>{if(fieldOff(from))return;fe.from=from;fe.sel=0;pickField(aim.f);show("fieldp")};
const pickField=i=>{fe.i=i;if(i>2&&!store.fd?.[i-3]){store.fd=store.fd||[null,null,null];store.fd[i-3]=nameField(JSON.parse(JSON.stringify(fe.f&&!fieldBad(fe.f)?fe.f:FIELDS[1])));keep()}fe.f=JSON.parse(JSON.stringify(fieldOf(i)));drawField()};
const drawField=()=>{$("fsets").innerHTML=FN.map((n,i)=>`<button data-fs="${i}" class="${fe.i===i?"on":""}" aria-pressed="${fe.i===i}">${n}${i>2?`<small>${store.fd?.[i-3]?"Saved":"Empty"}</small>`:""}</button>`).join("");
 $("fdots").innerHTML=fe.f.map((p,i)=>`<button class="fd" data-fi="${i}"><i></i><span></span></button>`).join("");placeDots()};
const placeDots=()=>{const bad=fieldBad(fe.f);[...$("fdots").children].forEach((b,i)=>{const p=fe.f[i],[l,t]=toPct(p[1],p[2]);b.style.left=l+"%";b.style.top=t+"%";b.lastElementChild.textContent=p[0];b.classList.toggle("on",i===fe.sel);b.setAttribute("aria-label",`${p[0]}. Use the arrow keys to move`)});$("fmsg").textContent=bad||(ppOn()&&fe.f.filter(q=>!inRing(q[1],q[2])).length>2?"Powerplay: until it ends, only two of these stay outside the ring.":fe.i<3?"Drag a fielder to start your own field.":`${cap(fe.f[fe.sel][0])}. Your field saves as you go.`);$("fmsg").classList.toggle("bad",!!bad);$("fback").textContent=bad?"Use last allowed field":"Use this field";$("freset").disabled=fe.i<3};
const moveMan=(i,x,z)=>{if(fe.i<3){let k=[0,1,2].find(j=>!store.fd?.[j]);if(k===undefined){$("fmsg").textContent="Your three fields are full. Pick one of them to change it.";$("fmsg").classList.add("bad");return false}store.fd=store.fd||[null,null,null];store.fd[k]=JSON.parse(JSON.stringify(fe.f));fe.i=k+3;[...$("fsets").children].forEach((b,j)=>{b.classList.toggle("on",j===fe.i);b.setAttribute("aria-pressed",j===fe.i);if(j===fe.i)b.lastElementChild.textContent="Saved"})}
 const[a,b]=tidy(x,z,i,fe.f);fe.f[i][1]=a;fe.f[i][2]=b;nameField(fe.f);fe.sel=i;if(!fieldBad(fe.f)){store.fd[fe.i-3]=JSON.parse(JSON.stringify(fe.f));keep()}placeDots();return true};
{let drag=null;const el=$("fdots"),at=e=>{const r=el.getBoundingClientRect();return[((e.clientX-r.left)/r.width-.5)*2*(R+1),9-((e.clientY-r.top)/r.height-.5)*2*(R+1)]};
 el.addEventListener("pointerdown",e=>{const[x,z]=at(e);let b=-1,m=12;fe.f.forEach((p,i)=>{const d=Math.hypot(p[1]-x,p[2]-z);if(d<m){m=d;b=i}});if(b<0)return;e.preventDefault();fe.sel=b;drag={i:b,dx:fe.f[b][1]-x,dz:fe.f[b][2]-z,id:e.pointerId,on:0,x:e.clientX,y:e.clientY};el.setPointerCapture(e.pointerId);el.children[b].focus({preventScroll:true});placeDots()});
 el.addEventListener("pointermove",e=>{if(!drag||e.pointerId!==drag.id)return;if(!drag.on&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4)return;drag.on=1;const[x,z]=at(e);if(!moveMan(drag.i,x+drag.dx,z+drag.dz))drag=null});
 for(const t of["pointerup","pointercancel"])el.addEventListener(t,()=>drag=null);
 el.addEventListener("focusin",e=>{const b=e.target.closest(".fd");if(b&&!drag){fe.sel=+b.dataset.fi;placeDots()}});
 el.addEventListener("keydown",e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(!d)return;e.preventDefault();e.stopPropagation();const p=fe.f[fe.sel],k=e.shiftKey?5:1.5;let[x,z]=[p[1]+d[0]*k,p[2]+d[1]*k];/* hop across the pitch */if(Math.abs(x)<2.8&&d[0]&&z>-20&&z<34)x=d[0]*2.9;moveMan(fe.sel,x,z)})}
$("fsets").addEventListener("click",e=>{const b=e.target.closest("button");if(b){fe.sel=0;pickField(+b.dataset.fs)}});
$("freset").onclick=()=>{store.fd[fe.i-3]=null;keep();fe.f=null;pickField(fe.i)};
$("fflip").onclick=()=>{const f=JSON.parse(JSON.stringify(fe.f));f.forEach(p=>p[1]=-p[1]);if(fieldBad(f)){$("fmsg").textContent="Swapped over, this field would have too many behind square on the leg side.";$("fmsg").classList.add("bad");return}if(!moveMan(fe.sel,fe.f[fe.sel][1],fe.f[fe.sel][2]))return;fe.f=nameField(f);store.fd[fe.i-3]=JSON.parse(JSON.stringify(f));keep();placeDots()};
$("fback").onclick=()=>{aim.f=store.ff=fe.i;keep();const aiming=M&&!mineBats()&&ph==="aim";if(aiming)setUp();if(fe.from==="match"){show(null);paused=false;camSnap=true;ui()}else if(fe.from==="pick")pickCard();else show(fe.from)};
$("ofield").onclick=()=>openField("controls");$("mfield").onclick=()=>openField("menu");$("pfield").onclick=()=>openField("paused");const fieldNow=()=>`Now: ${FN[aim.f].toLowerCase()}. Used whenever you bowl`;

/* ---- looks ---- */
let we={who:null,tab:"hair",from:"menu",gear:0,turn:0,zoom:"head",team:0},mod=null;
const LTABS=[["hair","Hair"],["beard","Beard"],["face","Face"],["body","Body"],["tat","Tattoos"],["kit","Kit"]],
 teamXI=i=>i==="L"?L.t[L.me].sq.map(k=>POOL[k]):+i===10?nat(store.me).xi:clubSide(+i).xi,teamT=i=>i==="L"?{color:CLUBS[L.me][2],accent:CLUBS[L.me][3],short:CLUBS[L.me][1]}:+i===10?nat(store.me):clubSide(+i);
const lkOf=()=>{const w=we.who;return w.id==="me"?(C||draft).look||defLook(w):store.looks?.[w.n]||defLook(w)};
const heroWho=()=>{const d=C||draft;return{id:"me",n:d.name||"Player",c:TEAMS[d.nat][1],num:d.num,skin:+d.skin,beard:+d.beard}};
const openLook=(from,who)=>{we.from=from;we.turn=0;we.tab="hair";we.gear=0;if(who)we.who=who;else{we.team=L&&L.t[L.me].sq.length>1?"L":we.team==="L"?0:we.team;we.who=teamXI(we.team)[0]}if(!we.hid)we.hid=all.map(f=>{const v=f.g.visible;f.g.visible=false;return v});show("wear")};
const setLook=o=>{const l={...lkOf(),...o};if(o.tat&&o.tat!=="none")l.sl="short";if(we.who.id==="me"){const d=C||draft;d.look=l;if(C)saveC();else{store.draft=draft;keep()}}else{store.looks=store.looks||{};store.looks[we.who.n]=l;keep()}dressMod()};
const dressMod=()=>{if(!mod)mod=new Fig("fld");mod.g.visible=true;const w=we.who;mod.kit(w.id==="me"?(C?colorsC():{color:TEAMS[draft.nat][2],accent:TEAMS[draft.nat][3],short:TEAMS[draft.nat][1]}):teamT(we.team),{...w,look:lkOf(),bare:!we.gear})};
const chips=(k,o,v)=>`<div class="chips" role="group">${o.map(([a,b])=>`<button data-lk="${k}" data-v="${a}" class="${a===v?"on":""}" aria-pressed="${a===v}">${b}</button>`).join("")}</div>`,swat=(k,l,v,n)=>`<div class="sw" role="group" aria-label="${n}">${l.map((c,i)=>`<button data-lk="${k}" data-v="${k==="skin"?i:c}" class="${(k==="skin"?i:c)===v?"on":""}" style="background:${c}" aria-label="${n} ${i+1}"></button>`).join("")}</div>`,
 slide=(k,n,v,a,b,u,t)=>`<div class="sl"><label for="w${k}">${n}</label><b id="v${k}">${t}</b><button data-st="${k}:-1" aria-label="Less">−</button><input type="range" id="w${k}" min="${a}" max="${b}" value="${v}"><button data-st="${k}:1" aria-label="More">+</button></div>`,O2=o=>Object.entries(o).map(([k,v])=>[k,Array.isArray(v)?v[0]:v]);
const ftin=c=>{const i=Math.round(c/2.54);return`${i/12|0}′${i%12}″`},cmT=c=>`${c} cm, ${ftin(c)}`,kgT=l=>{const w=buildOf(l);return`${l.kg} kg, ${w<-.35?"lean":w<.2?"fit":w<.65?"strong":"heavy"}`};
const wearV=()=>{const l=lkOf(),t=we.tab,b=$("wbox"),me=we.who.id==="me";$("wpick").hidden=me;$("wname").textContent=me?"Your look":"Player looks";if(!me){const o=[...(L&&L.t[L.me].sq.length>1?[["L","My squad"]]:[]),...CLUBS.map((c,i)=>[i,c[0]]),[10,"My country team"]];$("wteam").innerHTML=o.map(([v,n])=>`<option value="${v}" ${String(v)===String(we.team)?"selected":""}>${n}</option>`).join("");$("wman").innerHTML=teamXI(we.team).map((p,i)=>`<option value="${i}" ${p.n===we.who.n?"selected":""}>${p.n}</option>`).join("")}
 $("wtabs").innerHTML=LTABS.map(([k,n])=>`<button data-wt="${k}" class="${t===k?"on":""}">${n}</button>`).join("");
 b.innerHTML=t==="hair"?`<h3>Style</h3>${chips("hair",O2(HAIRS),l.hair)}<h3>Colour</h3>${swat("hc",HAIRC,l.hc,"Hair colour")}`:
 t==="beard"?`<h3>Style</h3>${chips("beard",O2(BEARDS),l.beard)}<h3>Colour</h3>${swat("bc",HAIRC.slice(0,9),l.bc??l.hc,"Beard colour")}`:
 t==="face"?`<h3>Face</h3>${chips("face",FACEL.map((f,i)=>[f,String(i+1)]),l.face)}<h3>Skin tone</h3>${swat("skin",SKIN,l.skin,"Skin tone")}`:
 t==="body"?slide("cm","Height",l.cm,160,205,"cm",cmT(l.cm))+slide("kg","Weight",l.kg,50,130,"kg",kgT(l))+`<p class="note">Height and weight change how the player looks, not how they play.</p>`:
 t==="tat"?`<h3>Design</h3>${chips("tat",O2(TATS),l.tat)}<h3>Arm</h3>${chips("tside",[["both","Both"],["L","Left"],["R","Right"]],l.tside||"both")}`:
 `<h3>Sleeves</h3>${chips("sl",[["short","Short"],["long","Long, hides tattoos"]],l.sl||"short")}<h3>In the field</h3>${chips("hat",O2(HEADW),l.hat||"auto")}<h3>Extras</h3>${chips("extra",O2(EXTRAS),l.extra||"none")}`;
 $("wgear").textContent=we.gear?"Hide cap":"Show cap";we.zoom=/hair|beard|face/.test(t)?"head":t==="tat"?"arms":t==="kit"?"half":"body";dressMod()};
$("wear").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
 if(d.wt){we.tab=d.wt;wearV();$("wbox").scrollTop=0;return}
 if(d.lk){const v=d.lk==="skin"?+d.v:d.v;if(d.lk==="hat"&&v!=="none")we.gear=1;if(d.lk==="hat"&&v==="none"||d.lk==="hair")we.gear=0;if(d.lk==="extra"&&v==="head")we.gear=0;const o={[d.lk]:v};setLook(o);if(d.lk==="hat"&&v==="auto")mod.id=null,dressMod();b.parentNode.querySelectorAll("button").forEach(q=>{q.classList.toggle("on",q===b);if(q.ariaPressed!==null)q.setAttribute("aria-pressed",q===b)});$("wgear").textContent=we.gear?"Hide cap":"Show cap";return}
 if(d.st){const[k,s]=d.st.split(":"),i=$("w"+k);i.value=+i.value+ +s;i.dispatchEvent(new Event("input",{bubbles:true}))}});
$("wear").addEventListener("input",e=>{const k={wcm:"cm",wkg:"kg"}[e.target.id];if(!k)return;const v=+e.target.value,l=lkOf(),o={[k]:v};if(k==="cm")o.kg=cl(Math.round(l.kg*(v/l.cm)**2),50,130);setLook(o);const n=lkOf();$("vcm").textContent=cmT(n.cm);$("vkg").textContent=kgT(n);$("wkg").value=n.kg});
$("wteam").onchange=e=>{we.team=e.target.value==="L"?"L":+e.target.value;we.who=teamXI(we.team)[0];wearV()};$("wman").onchange=e=>{we.who=teamXI(we.team)[+e.target.value];wearV()};
$("wgear").onclick=()=>{we.gear=we.gear?0:1;dressMod();$("wgear").textContent=we.gear?"Hide cap":"Show cap"};
$("wrand").onclick=()=>{const any=o=>pick(Object.keys(o)),cm=Math.round(rnd(166,200)),hc=pick(Math.random()<.8?HAIRC.slice(0,6):HAIRC);setLook({face:pick(FACEL),skin:Math.random()*6|0,hair:any(HAIRS),hc,bc:HAIRC.indexOf(hc)>8?HAIRC[0]:hc,beard:any(BEARDS),cm,kg:Math.round((cm/100)**2*rnd(20,30)),tat:Math.random()<.35?"none":any(TATS),tside:pick(["both","L","R"]),extra:Math.random()<.5?"none":any(EXTRAS),sl:"short"});wearV()};
$("wreset").onclick=()=>{if(we.who.id==="me"){const d=C||draft;d.look=null;C?saveC():(store.draft=draft,keep())}else{if(store.looks)delete store.looks[we.who.n];keep()}wearV()};
$("wback").onclick=()=>{mod.g.visible=false;all.forEach((f,i)=>f.g.visible=we.hid[i]);we.hid=null;cam.clearViewOffset();camSnap=true;show(we.from)};
$("wlooks").onclick=()=>openLook("menu");
/* drag beside the panel to turn the player round */
{let g=null;const el=$("wear");el.addEventListener("pointerdown",e=>{if(!e.target.closest(".box")){g=e.clientX;el.setPointerCapture(e.pointerId)}});el.addEventListener("pointermove",e=>{if(g!==null){we.turn+=(e.clientX-g)*.012;g=e.clientX}});for(const t of["pointerup","pointercancel"])el.addEventListener(t,()=>g=null)}
/* camera for the look editor; the player stands clear of the panel */
const ARMSUP=pose({hL:[-.2,1.18,.42],hR:[.2,1.2,.42],eL:[-.9,-.5,-.2],eR:[.9,-.5,-.2],wr:[1.1,1.1,1],fg:[.35,.35,0]});let wv=null;const wearCam=dt=>{const w=innerWidth,h=innerHeight,r=$("wear").querySelector(".box").getBoundingClientRect(),tall=w<=700&&h>w,fx=tall?0:r.right,fw=w-fx,fh=tall?Math.max(120,r.top):h,sc_=lkOf().cm/183,z=we.zoom,
 T_=z==="head"?[1.72*sc_,.58,.4]:z==="arms"?[1.24*sc_,1.0,.86]:z==="half"?[1.46*sc_,1.12,.8]:[1.0*sc_-.02,2.15,.95],px=0,pz=38;
 const f=22,tn=Math.tan(f*PI/360),d=Math.max(T_[1]/(2*tn*fh/h),T_[2]/(2*tn*(fw/h)));const n=[T_[0],d];wv=wv&&!camSnap?wv.map((v,i)=>mix(v,n[i],1-Math.exp(-dt*7))):n;camSnap=false;
 mod.at(px,pz,PI-.32+we.turn+Math.sin(clock*.5)*.16);mod.mood=.45;mod.go(z==="arms"?"arms":"stand",alive(z==="arms"?ARMSUP:STAND,clock,.8),7);
 cam.fov=f;cam.position.set(-px,wv[0]+.04,pz-wv[1]);cam.lookAt(-px,wv[0],pz);cam.setViewOffset(w,h,w/2-(fx+fw/2),h/2-fh/2,w,h);cp.copy(cam.position);look.set(-px,wv[0],pz);cam.updateProjectionMatrix()};
