/* the detailed scorecard, and the taps that open it and the field map during a match */
const r2=x=>isFinite(x)?x.toFixed(2):"0.00",ovT=b=>`${b/6|0}.${b%6}`,plur=(n,w,m)=>`${n} ${n===1?w:m||w+(w.endsWith("h")?"es":"s")}`;
const howOut=(q,w)=>{if(!q.o)return"not out";const b=q.by!=null?w.xi[q.by]?.n:"",c=q.ct!=null?w.xi[q.ct]?.n:"";if(!b)return q.o;
 return q.o==="bowled"?`b ${b}`:q.o==="lbw"?`lbw b ${b}`:q.o==="run out"?`run out${c?` (${c})`:""}`:q.ct===q.by?`c and b ${b}`:`c ${c||"fielder"}${q.o==="caught behind"?" (keeper)":""} b ${b}`};
/* one innings in full: b is the batting team, w the bowling team */
const inningsV=(I,b,w,live)=>{const yet=I.bats.slice(I.nx).map(q=>q.n),wd=I.wd||0,nb=I.nb||0,other=I.x-wd-nb,fw=I.fw||[],bl=I.bl||[];
 return`<div class="panel sc"><h3>${match_(b.color)}${b.name} ${I.runs}/${I.w} <small>${ovT(I.balls)} overs, ${r2(I.runs/I.balls*6)} an over</small></h3>
 <table><tr><th>Batter</th><th>R</th><th>B</th><th>4s</th><th>6s</th><th>SR</th></tr>${I.bats.map((q,i)=>[q,i]).filter(x=>x[1]<I.nx).map(([q,i])=>`<tr class="${live&&!q.o&&(i===I.a||i===I.z)?"me":""}"><td>${pnB(q.n,live&&i===I.a&&!q.o?"*":"")}<small>${howOut(q,w)}</small></td><td><b>${q.r}</b></td><td>${q.b}</td><td>${q.f}</td><td>${q.s}</td><td>${q.b?Math.round(q.r/q.b*100):"-"}</td></tr>`).join("")}</table>
 <p>Extras ${I.x}${I.x?` (${[wd&&plur(wd,"wide"),nb&&plur(nb,"no ball"),other&&`${other} other`].filter(Boolean).join(", ")})`:""}</p>${yet.length&&I.w<10?`<p><b>${live?"Yet to bat":"Did not bat"}:</b> ${yet.join(", ")}</p>`:""}
 <table><tr><th>Bowler</th><th>O</th><th>M</th><th>R</th><th>W</th><th>Econ</th><th>Dots</th></tr>${Object.entries(I.bw).map(([i,f])=>`<tr class="${live&&+i===I.cur?"me":""}"><td>${pnB(w.xi[i].n)}</td><td>${ovT(f.b)}</td><td>${f.m||0}</td><td>${f.r}</td><td><b>${f.w}</b></td><td>${f.b?(f.r/f.b*6).toFixed(1):"-"}</td><td>${f.d||0}</td></tr>`).join("")}</table>
 ${fw.length?`<h4>Fall of wickets</h4>${fw.map((x,i)=>`<div class="fw"><b>${i+1}-${x[0]}</b><span>${x[2]}, ${ovT(x[1])} overs<small>Stand of ${x[0]-(i?fw[i-1][0]:0)} from ${plur(x[1]-(i?fw[i-1][1]:0),"ball")}</small></span></div>`).join("")}`:""}
 ${bl.length?`<h4>Over by over</h4>${bl.map((o,i)=>o?`<div class="ovr"><b>${i+1}</b><span>${w.xi[I.ob?.[i]]?.n||""}<span class="bs">${o.map(x=>`<i class="b${x}">${x}</i>`).join("")}</span></span><b>${plur(I.ov[i]||0,"run")}</b></div>`:"").join("")}`:""}</div>`};
const stand=I=>{const l=(I.fw||[]).at(-1)||[0,0];return[I.runs-l[0],I.balls-l[1]]};
const ratesT=()=>{const I=M.I,left=M.overs*6-I.balls,need=M.target-I.runs,p=[`Rate ${r2(I.runs/I.balls*6)}`];if(M.target&&need>0&&left>0)p.push(`need ${r2(need/left*6)}`);else if(!M.target&&M.overs&&I.balls)p.push(`heading for ${Math.round(I.runs/I.balls*M.overs*6)}`);return p.join(", ")};
let scFrom=null,scI=0;
const openScore=from=>{scFrom=from;scI=M.inn.length;scoreV();show("scard")};
const scoreV=()=>{const l=[...M.inn,M.I],now=scI===M.inn.length,I=l[scI],side=now?M.side:1-M.side,b=M.T[side],w=M.T[1-side],[pr,pb]=stand(M.I),lw=(M.I.fw||[]).at(-1),left=M.overs*6-M.I.balls,need=M.target-M.I.runs;
 $("scbody").innerHTML=`<div class="panel now"><b class="big">${M.T[M.side].name} ${M.I.runs}/${M.I.w}</b><p>${M.target&&M.mode!=="slog"?need>0?`${plur(need,"run")} needed from ${plur(left,"ball")}.`:"Target reached.":M.overs?`${ovT(M.I.balls)} of ${M.overs} overs.`:`${ovT(M.I.balls)} overs.`}</p><div class="tiles">${tile(r2(M.I.runs/M.I.balls*6),"Run rate")}${M.target&&need>0&&left>0?tile(r2(need/left*6),"Needed rate"):tile(M.overs&&M.I.balls?Math.round(M.I.runs/M.I.balls*M.overs*6):"-","Heading for")}${tile(`${pr} (${pb})`,"This stand")}${tile(lw?`${lw[0]}/${M.I.fw.length}`:"-","Last wicket")}</div></div>
 ${l.length>1?`<div class="chips">${l.map((x,i)=>`<button data-si="${i}" class="${i===scI?"on":""}">${M.T[i===M.inn.length?M.side:1-M.side].name}</button>`).join("")}</div>`:""}${inningsV(I,b,w,now)}`};
$("scbody").addEventListener("click",e=>{const b=e.target.closest("[data-si]");if(b){scI=+b.dataset.si;scoreV()}});
$("scback").onclick=()=>{if(scFrom==="match"){show(null);paused=false}else show(scFrom)};
/* a tap on the field circle or the score opens it at once between balls, or as soon as this ball is over */
let want="";const wantOpen=()=>{const k=want;want="";if(k==="field"&&fieldOff("match"))return;paused=true;k==="field"?openField("match"):k.startsWith("p:")?openProf(k.slice(2)):openScore("match")};
const tapSheet=k=>{if(!M||paused||ph==="show"||k==="field"&&fieldOff("match"))return;wake();want=k;if(/aim|idle/.test(ph))wantOpen()};
$("radar").parentNode.onclick=()=>tapSheet("field");$("board").onclick=e=>{if(!e.target.closest(".pn"))tapSheet("score")};$("pscore").onclick=()=>openScore("paused");
