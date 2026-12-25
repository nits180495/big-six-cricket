/* Squads of fifteen, team ratings, and picking the eleven. Loaded after ranks.js.
   A team is known here by its number: 0 to 9 for countries, 100 and up for the league clubs.
   store.xi keeps the elevens the player has picked, as names. Two-player matches never use them, so both phones always agree on the teams. */
const topN=(l,n)=>{const a=l.slice().sort((x,y)=>y-x).slice(0,n);return a.reduce((s,x)=>s+x,0)/Math.max(1,a.length)};
/* out of 100: the best seven batters, the best five bowlers, and everybody's fielding */
const tRate=xi=>{const a=topN(xi.map(p=>p.bat),7),b=topN(xi.map(p=>p.bowl),5),f=topN(xi.map(p=>fieldR(p)),11);return{bat:Math.round(a),bowl:Math.round(b),fld:Math.round(f),all:Math.round(a*.45+b*.4+f*.15)}};
const rateV=(xi,t="Team rating")=>{const r=tRate(xi);return`<div class="panel"><h3>${t}: ${r.all}</h3>${bar("Batting",r.bat)}${bar("Bowling",r.bowl)}${bar("Fielding",r.fld)}</div>`};
/* four more players for every country */
const RESN=["Devansh Kulshekar,Ritvik Sardesai,Yuvan Tiwatne,Manan Deshkar","Toby Larkhill,Reece Mallory,Angus Fairburn,Nate Colbrook","Ollie Strathern,Dominic Fairley,George Ashdown,Will Tranmere","Shayan Qadri,Murtaza Sialvi,Rehan Kharal,Danyal Bhatta","Liam Karetu,Josh Penhallow,Hemi Waaka,Sam Dunmore","Johan Brandsma,Themba Nkosana,Wian Oosthuis,Tumelo Mabena","Isuru Gamlath,Chamod Weerakoda,Lahiru Senadheera,Dinuk Palihena","Marlon Etienne,Jaden Prosper,Kirk Delacroix,Renaldo Fontaine","Arif Talukdar,Sabbir Munshi,Emon Howlader,Rafsan Mridha","Nasir Paktin,Jawad Helmandi,Idris Karokhel,Samim Logari"].map(x=>x.split(","));
const RESR=[["BAT",79,24,"off spin"],["WK",74,10,"medium"],["AR",67,70,"medium"],["BWL",24,81,"fast"]];
const RESC={},resOf=i=>i>=200?wRes(i):i>=100?RESC[i]=RESC[i]||(xi=>POOL.filter(p=>p.id%10===i-100&&!xi.some(q=>q.id===p.id)).sort((a,b)=>rate(b)-rate(a)).slice(0,4))(clubSide(i-100).xi):RESN[i].map((n,j)=>({id:"r"+i+j,n,c:TEAMS[i][1],role:RESR[j][0],bat:RESR[j][1],bowl:RESR[j][2],k:RESR[j][3]}));
/* what is wrong with an eleven, if anything */
const xiWrong=xi=>xi.length!==11?"Pick eleven players.":xi.filter(p=>p.bowl>=50).length<5?"You need at least five players who can bowl.":xi.some(p=>p.id!==undefined&&POOL.includes(p))&&!xi.some(p=>p.role==="WK")?"You need a wicketkeeper.":"";
const myXI=(t,i,all=[...t.xi,...resOf(i)])=>{const w=store.xi?.[i];if(!w)return t;const xi=w.map(n=>all.find(p=>p.n===n)).filter(Boolean);if(xiWrong(xi))return t;return{...t,xi,star:xi.some(p=>p.id===t.star)?t.star:[...xi].sort((a,b)=>rate(b)-rate(a))[0].id}};
const myT=i=>myXI(nat(i),i);

/* ---- the page ---- */
let tq={i:0,from:"quick",out:null,msg:""};
const openTeam=(i,from)=>{tq={i,from,out:null,msg:""};show("teamp");teamV();$("teamp").scrollTop=0};
const teamV=()=>{const i=tq.i,t=nat(i),all=[...t.xi,...resOf(i)],xi=myXI(t,i).xi,off=all.filter(p=>!xi.includes(p)),row=(p,k)=>`<div class="pl ${tq.out===p.n?"pick":""}"><b>${k>=0?k+1:""}</b><span>${pnB(p.n)}<small>${ROLE[p.role]}. Bat ${p.bat}, bowl ${p.bowl}, field ${fieldR(p)}</small></span><span class="bt">${k<0?`<button data-tq="in" data-n="${esc(p.n)}">${tq.out===p.n?"Cancel":"Pick"}</button>`:tq.out?`<button class="on" data-tq="for" data-n="${esc(p.n)}">Replace</button>`:`<button data-tq="up" data-n="${esc(p.n)}" ${k?"":"disabled"} aria-label="Move ${esc(p.n)} up the order">Up</button>`}</span></div>`;
 $("teamb").innerHTML=`<h2>${match_(t.color)}${t.name}</h2>${rateV(xi)}<p class="dn" aria-live="polite">${tq.out?`Tap Replace next to the player who makes way for ${esc(tq.out)}.`:tq.msg}</p><div class="cols"><div class="panel"><h3>Playing eleven</h3>${xi.map(row).join("")}</div><div><div class="panel"><h3>Reserves</h3>${off.map(p=>row(p,-1)).join("")}</div><button class="go" data-tq="best" ${store.xi?.[i]?"":"disabled"}>Back to the usual eleven</button></div></div><button class="go main" data-go="${tq.from}" id="teamx">Done</button>`};
$("teamb").addEventListener("click",e=>{const b=e.target.closest("[data-tq]");if(!b)return;const{tq:c,n}=b.dataset,i=tq.i,t=nat(i),all=[...t.xi,...resOf(i)],xi=myXI(t,i).xi.slice(),save=l=>{store.xi={...store.xi,[i]:l.map(p=>p.n)};keep()};tq.msg="";
 if(c==="in")tq.out=tq.out===n?null:n;
 else if(c==="for"){const k=xi.findIndex(p=>p.n===n),p=all.find(q=>q.n===tq.out);if(k>=0&&p){xi[k]=p;const w=xiWrong(xi);if(w)tq.msg=w;else save(xi)}tq.out=null}
 else if(c==="up"){const k=xi.findIndex(p=>p.n===n);if(k>0){[xi[k-1],xi[k]]=[xi[k],xi[k-1]];save(xi)}}
 else if(c==="best"&&store.xi){delete store.xi[i];keep()}
 teamV()});
/* a tournament uses its own ratings; your country plays the eleven you picked */
const cupX=i=>{const w=K&&K.w,t=cupT(i,w),n=w?200+i:i;return K&&i===K.me?myXI(t,n,[...t.xi,...resOf(n).map((p,j)=>cupP(p,t.short+"r"+j,(w?WSG:CUPSG)[i]))]):t};
