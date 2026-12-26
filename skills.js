/* Career mode only: batting and bowling styles, and special skills opened with unlock points. Loaded after squads.js.
   Everything here changes the career player's own cricket and nothing else, so no other mode and no two-player match is touched. */
const BSTY={pow:["Power hitter","Hits it further, with a little less room for a mistimed shot"],bal:["Balanced hitter","No bonus and no weakness"],anc:["Anchor","More room to time the ball, with a little less power"]};
const WSTY={wkt:["Wicket taker","More pace and movement, with a slightly narrower green"],bal:["Balanced bowler","No bonus and no weakness"],eco:["Economical","Lands the ball closer to the ring, with a little less pace and movement"]};
const bSty=(d=C)=>BSTY[d.bs]?d.bs:"bal",wSty=(d=C)=>WSTY[d.ws]?d.ws:"bal",canBowlC=(d=C)=>/BWL|AR/.test(d.role),canBatC=(d=C)=>d.role!=="BWL";
/* [key, name, what it does, level]. Level 1 is open to everyone, 2 and 3 need a higher overall, and 3 costs two unlock points */
const ABB=[["start","Quick starter","You begin every innings more confident",1],["legs","Sharp runner","5% quicker between the wickets",1],["spin","Spin reader","12% more room to time spinners",1],
["feet","Toe-crusher killer","15% more room against toe-crushers",2],["hook","Bouncer hunter","15% more room against short balls",2],["chase","Cool chaser","10% more room when you are chasing",2],
["six","Six machine","10 more power on every shot",3],["last","Ice in the veins","In the last overs, 15% more room and 8 more power",3]];
const ABW=[["new","New ball burst","12 more pace and movement in your first over",1],["lung","Big engine","Bowling tires you 30% less",1],["safe","Safe hands","A 25% wider green for catches",1],
["toe","Toe-crusher expert","Toe-crushers land twice as close to the ring",2],["set","Partnership breaker","Batters who have faced 12 balls or more time you 10% worse",2],["grip","Steady hand","Missing the green costs you half as much",2],
["death","Death bowler","A 25% wider green in the last overs",3],["fear","Fear factor","Every batter times you 10% worse",3]];
const ABN=[0,66,77],ABC=[1,1,2],EVERY=5,abAll=(d=C)=>[...(canBatC(d)?ABB:[]),...(canBowlC(d)?ABW:[])];
const totM=c=>Object.values(c.st||{}).reduce((a,s)=>a+s.m,0);
/* careers from before 3.4 get what they would have earned, up to four */
cars.forEach(c=>{if(c.un===undefined)c.un=Math.min(4,Math.floor(totM(c)/EVERY));c.ab=c.ab||[]});
const has=k=>M?.mode==="career"&&!!C?.ab?.includes(k),lateOn=()=>!!M.overs&&M.overs*6-M.I.balls<=Math.max(6,M.overs*1.2);
const heroBat=()=>M?.mode==="career"&&mineBats()&&bx()[M.I.a]?.id==="me",heroBwl=()=>M?.mode==="career"&&!mineBats()&&M.I.cur!=null&&bowler()?.id==="me";
/* batting: room to time the ball, and power */
const hWin=d=>{if(!heroBat())return 1;const s=bSty();return cl(1+(skill("tim")-58)*.003,.96,1.12)*(s==="pow"?.94:s==="anc"?1.08:1)*(has("spin")&&isSpin(d?d.kind:bowler().k)?1.12:1)*(d&&d.len==="yorker"&&has("feet")?1.15:1)*(d&&d.len==="short"&&has("hook")?1.15:1)*(M.target&&has("chase")?1.1:1)*(lateOn()&&has("last")?1.15:1)};
const hPow=()=>{if(!heroBat())return 0;const s=bSty();return(s==="pow"?6:s==="anc"?-5:0)+(has("six")?10:0)+(lateOn()&&has("last")?8:0)};
const hRun=()=>has("legs")?.95:1;
/* bowling: the green, where it lands, pace and movement, and how hard it is to time */
const hGreen=()=>heroBwl()?(wSty()==="wkt"?.93:1)*(lateOn()&&has("death")?1.25:1):1;
const hLand=l=>heroBwl()?(wSty()==="eco"?.75:1)*(l==="yorker"&&has("toe")?.5:1):1;
const hMiss=()=>heroBwl()&&has("grip")?.5:1;
const hPace=()=>{if(!heroBwl())return 0;const s=wSty();return(s==="wkt"?8:s==="eco"?-5:0)+(has("new")&&(M.I.bw[M.I.cur]?.b||0)<6?12:0)};
const hFoe=()=>heroBwl()?(has("fear")?.9:1)*(has("set")&&batter().b>=12?.9:1):1;
const hCatch=(p,k)=>p&&p.id==="me"&&k==="c"&&has("safe")?1.25:1;

/* ---- on the page ---- */
const styV=(c,o,v,l)=>`<h4>${l}</h4><div class="chips" role="group" aria-label="${l}">${Object.entries(o).map(([k,[n]])=>`<button data-c="${c}:${k}" class="${v===k?"on":""}" aria-pressed="${v===k}">${n}</button>`).join("")}</div><p class="sub">${o[v][1]}.</p>`;
const stylesV=()=>(canBatC()?styV("bs",BSTY,bSty(),"Batting style"):"")+(canBowlC()?styV("ws",WSTY,wSty(),"Bowling style"):"");
const abRow=([k,n,t,l])=>{const got=C.ab.includes(k),ok=ovr()>=ABN[l-1],c=ABC[l-1];return`<div class="pl mvr ${got?"":ok?"":"lock"}" style="grid-template-columns:minmax(0,1fr) auto"><span>${n}<small>${t}</small>${got?"":`<small>Level ${l}${ok?"":`. Needs an overall of ${ABN[l-1]}, yours is ${ovr()}`}</small>`}</span>${got?`<b class="got">Unlocked</b>`:`<span class="bt"><button data-c="ab:${k}" ${!ok||C.un<c?"disabled":""} aria-label="Unlock ${n} for ${c} unlock point${c>1?"s":""}">Unlock for ${c}</button></span>`}</div>`};
const nextUn=()=>EVERY-totM(C)%EVERY;
const abV=()=>`<div class="panel"><h3>Unlock points: ${C.un}</h3><p class="sub">You get one after every ${EVERY} matches. The next comes in ${nextUn()} match${nextUn()===1?"":"es"}. Special skills are always on once you have them.</p>${canBatC()?`<h4>Batting skills</h4>${ABB.map(abRow).join("")}`:""}${canBowlC()?`<h4>Bowling skills</h4>${ABW.map(abRow).join("")}`:""}</div>`;
const unlock=k=>{const a=abAll().find(x=>x[0]===k);if(a&&!C.ab.includes(k)&&ovr()>=ABN[a[3]-1]&&C.un>=ABC[a[3]-1]){C.un-=ABC[a[3]-1];C.ab.push(k);cmsg=`${a[1]} learned. It is always on.`}};
const unEarn=()=>{if(totM(C)%EVERY)return"";C.un=(C.un||0)+1;return" You earned an unlock point for a special skill."};
