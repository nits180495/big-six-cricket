/* special deliveries and special shots: career players learn them, strong players already know some */
/* deliveries: same layout as BALLS, plus {f: how hard to read the first time, r: breaks either way, h: bounce} */
const XB={fast:[["rev","Reverse swing","Swings in late and hard",.97,0,-2.3,{f:1.19}],["knu","Knuckle ball","Looks fast, arrives slow",1.34,0,0,{f:1.40}],["thu","Thunderbolt","The fastest ball in the game",.86,0,0,{f:1.19}]],
swing:[["wob","Wobble seam","Can move either way off the pitch",1,.2,0,{f:1.19,r:1}],["ban","Banana swing","A huge curve through the air",1.04,0,2.8,{f:1.19}],["knu","Knuckle ball","Looks fast, arrives slow",1.34,0,0,{f:1.40}]],
medium:[["crs","Cross seam","Can move either way and bounces more",.98,.2,0,{f:1.16,r:1,h:1.15}],["knu","Knuckle ball","Looks fast, arrives slow",1.3,0,0,{f:1.35}],["bck","Back of the hand","A slow ball that dips and breaks away",1.4,.36,0,{f:1.45}]],
"off spin":[["top","Top spinner","Goes straight and jumps up",.95,0,0,{f:1.19,h:1.28}],["doo","Doosra","Looks like an off break, turns the other way",.98,.5,0,{f:1.40}],["sli","Slider","Skids on low and quick",.84,-.08,0,{f:1.29,h:.72}]],
"leg spin":[["top","Top spinner","Goes straight and jumps up",.95,0,0,{f:1.19,h:1.28}],["sli","Slider","Skids on low and quick",.86,-.06,0,{f:1.29,h:.72}],["rip","Big ripper","Turns a very long way",1.06,.62,0,{f:1.35}]]};
const XBN=[[60,3,"w",8],[68,5,"w",20],[76,8,"w",40]];
/* shots: d where it goes (minus is leg side, 180 is behind), l the lengths it suits, v 1 for spin and 0 for pace, g along the ground, k power; then skill, points and milestone needed */
const XS=[{id:"late",n:"Late cut",t:"Guide it fine past the keeper",d:148,l:["good","short"],g:1,k:.92,q:["tim",58,2,"fo",15]},
{id:"slogs",n:"Slog sweep",t:"Down on one knee, over midwicket",d:-62,l:["full","good"],v:1,g:0,k:1.03,q:["pow",60,3,"si",8]},
{id:"inout",n:"Inside-out drive",t:"Make room and lift it over cover",d:42,l:["full","good"],g:0,k:1.02,q:["tim",64,4,"r",150]},
{id:"rsweep",n:"Reverse sweep",t:"Sweep a spinner the other way",d:104,l:["full","good"],v:1,g:1,k:.95,q:["tem",62,4,"r50",1]},
{id:"upper",n:"Upper cut",t:"Ramp a bouncer over third man",d:138,l:["short"],v:0,g:0,k:.93,q:["pow",68,5,"fo",40]},
{id:"scoop",n:"Scoop",t:"Flick a fast ball over the keeper",d:-162,l:["yorker","full","good"],v:0,g:0,k:.86,q:["tim",72,6,"si",20]},
{id:"switch",n:"Switch hit",t:"Swap sides and hit it over point",d:82,l:["full","good"],v:1,g:0,k:1.03,q:["tem",72,7,"r",500]},
{id:"heli",n:"Helicopter shot",t:"Whip a yorker or full ball for six",d:-24,l:["yorker","full"],v:0,g:0,k:1.08,q:["pow",76,8,"si",40]}];
const suits=(x,d)=>x.l.includes(d.len)&&(x.v===undefined||!!x.v===isSpin(d.kind));
const some=(l,n,h)=>n<=0?[]:l.map((_,i)=>l[(i+h)%l.length]).slice(0,n);
const asBall=x=>[x[1],x[3],x[4],x[5],x[6]];
const xbOf=p=>!p||!XB[p.k]?[]:p.id==="me"?XB[p.k].filter(x=>C?.mv?.includes("b"+x[0])):some(XB[p.k],p.bowl>=91?3:p.bowl>=85?2:p.bowl>=78?1:0,hash(p.n)>>>5);
const xsOf=p=>!p?[]:p.id==="me"?XS.filter(x=>C?.mv?.includes("s"+x.id)):some(XS,p.bat>=91?4:p.bat>=86?3:p.bat>=80?2:p.bat>=74?1:0,hash(p.n)>>>4);
const allBalls=p=>[...BALLS[p.k],...xbOf(p).map(asBall)];

/* only the shots that suit this bowler are offered */
const offer=()=>xsOf(bx()[M.I.a]).filter(x=>x.v===undefined||!!x.v===isSpin(bowler().k));
/* the batter: pick a special shot, then play any shot and that one comes out */
let armed=null;
const armUi=()=>{const el=$("spb"),l=M&&batting()&&/idle|run|fly|aim/.test(ph)?offer():[];if(armed&&!l.includes(armed))armed=l.length?null:armed;el.hidden=!l.length;const k=l.map(x=>x.id).join()+(armed?.id||"");if(el.dataset.k===k)return;el.dataset.k=k;el.innerHTML=l.length?l.map(x=>`<button data-sp="${x.id}" class="${armed===x?"on":""}" aria-pressed="${armed===x}">${x.n}</button>`).join(""):""};
const arm=id=>{armed=armed?.id===id?null:XS.find(x=>x.id===id);armUi()},armNext=()=>{const l=offer();if(l.length){armed=l[l.indexOf(armed)+1]||null;armUi()}};
$("spb").addEventListener("pointerdown",e=>{const b=e.target.closest("button");if(!b||paused)return;e.preventDefault();wake();arm(b.dataset.sp)});$("spb").addEventListener("click",e=>{const b=e.target.closest("button");if(b&&e.detail===0)arm(b.dataset.sp)});

/* career: learn with skill points, or earn free by reaching a milestone */
const done_=k=>Object.values(C.st).reduce((a,x)=>a+(k==="r50"?(x.f||0)+(x.h||0):x[k]||0),0);
const MILE={w:n=>`take ${n} wickets`,fo:n=>`hit ${n} fours`,si:n=>`hit ${n} sixes`,r:n=>`score ${n} runs`,r50:()=>"score a fifty"};
const moveList=()=>[...(/BWL|AR/.test(C.role)?XB[C.k].map((x,i)=>({key:"b"+x[0],n:x[1],t:x[2],b:1,q:["pace",...XBN[i]]})):[]),...XS.map(x=>({key:"s"+x.id,n:x.n,t:x.t,q:x.q}))];
const earnMoves=()=>{C.mv=C.mv||[];const l=moveList().filter(m=>!C.mv.includes(m.key)&&done_(m.q[3])>=m.q[4]);l.forEach(m=>C.mv.push(m.key));return l.length?` New ${l.length===1?l[0].b?"delivery":"shot":"moves"} unlocked: ${l.map(m=>m.n).join(", ")}!`:""};
const learn=key=>{const m=moveList().find(x=>x.key===key);C.mv=C.mv||[];if(m&&!C.mv.includes(key)&&C.pts>=m.q[2]&&skill(m.q[0])>=m.q[1]){C.pts-=m.q[2];C.mv.push(key);cmsg=`${m.n} learned. ${m.b?"It is on your bowling buttons.":"Pick it from Special shots when you bat."}`}};
const movesV=()=>{const have=C.mv||[],row=m=>{const[s,min,c,k,n]=m.q,got=have.includes(m.key),ok=skill(s)>=min,sn=SKN.find(x=>x[0]===s)[1];return`<div class="pl mvr" style="grid-template-columns:minmax(0,1fr) auto"><span>${m.n}<small>${m.t}</small>${got?"":`<small>${ok?"":`Needs ${sn} ${min}, you have ${skill(s)}. `}Free when you ${MILE[k](n)} (${Math.min(n,done_(k))} of ${n})</small>`}</span>${got?`<b class="got">Unlocked</b>`:`<span class="bt"><button data-c="learn:${m.key}" ${!ok||C.pts<c?"disabled":""} aria-label="Learn ${m.n} for ${c} points">Learn for ${c}</button></span>`}</div>`},l=moveList(),b=l.filter(m=>m.b),s=l.filter(m=>!m.b);return`${b.length?`<div class="panel"><h3>New deliveries</h3>${b.map(row).join("")}</div>`:""}<div class="panel"><h3>New shots</h3>${s.map(row).join("")}</div>`};
/* for the player profile */
const movesP=p=>{const s=p.bat===undefined?[]:xsOf(p),b=p.bowl>=45?xbOf(p):[];return s.length||b.length?`<div class="panel story"><h3>Special skills</h3>${s.length?`<p><b>Shots:</b> ${s.map(x=>x.n).join(", ")}</p>`:""}${b.length?`<p><b>Deliveries:</b> ${b.map(x=>x[1]).join(", ")}</p>`:""}</div>`:""};

/* how the new strokes look */
Object.assign(SAY,Object.fromEntries(XS.map(x=>[x.id,x.n])));
