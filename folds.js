/* drop-downs. A panel shows its heading and one short line, and opens with a tap. It stays open until you leave for the menu or a match ends, so every visit starts tidy */
let foO={};const foldS=(t,s)=>`<h3>${t}</h3>${s?`<em>${s}</em>`:""}`,
 foldV=(id,t,s,body,open)=>`<details class="panel fold" data-fo="${id}" ${foO[id]??open?"open":""}><summary>${foldS(t,s)}</summary><div>${body}</div></details>`,
 /* a small one inside a panel */
 foldI=(id,t,s,body,open)=>`<details class="fold in" data-fo="${id}" ${foO[id]??open?"open":""}><summary>${foldS(t,s)}</summary><div>${body}</div></details>`,
 /* a finished panel becomes a drop-down: its own h3 is the heading. l: heading as a pattern, id, the short line, open at first */
 foldAll=(html,l)=>{const r=document.createElement("div");r.innerHTML=html;for(const p of[...r.children]){if(!p.matches(".panel")||p.matches("details"))continue;const h=p.querySelector(":scope>h3");if(!h)continue;const q=l.find(x=>x[0].test(h.textContent));if(!q)continue;const t=q[4]||h.innerHTML;h.remove();const d=document.createElement("div");d.innerHTML=foldV(q[1],t,q[2],p.innerHTML,q[3]);const e=d.firstElementChild;e.className=`${p.className} fold`;if(p.id)e.id=p.id;p.replaceWith(e)}return r.innerHTML};
/* the bar with the main button, always at the bottom of the screen */
const barV=x=>`<div class="abar">${x}</div>`;
document.addEventListener("toggle",e=>{const k=e.target.dataset?.fo;if(k)foO[k]=e.target.open},true);
/* a drop-down that opens near the bottom moves up, so that you see what is inside */
document.addEventListener("click",e=>{const s=e.target.closest("summary"),d=s?.parentNode;if(!d?.matches(".fold")||d.open)return;requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!d.isConnected||!d.open)return;const p=d.closest(".sheet"),r=d.getBoundingClientRect(),v=p.getBoundingClientRect(),b=p.querySelector(".abar"),low=b?b.getBoundingClientRect().top:v.bottom,by=Math.min(r.bottom-low+10,r.top-v.top-10);if(by>4)p.scrollBy({top:by,behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"})}))});
/* the score on the field: small by default, a tap drops down the details */
const bdUi=()=>{const e=$("board"),on=!!store.bd,b=$("score");e.classList.toggle("op",on);e.classList.toggle("bw",!!M&&!mineBats());b.setAttribute("aria-expanded",on)};
$("score").setAttribute("role","button");$("score").tabIndex=0;
$("board").onclick=e=>{if(e.target.closest(".pn"))return;if(e.target.closest("#bfull"))return tapSheet("score");store.bd=store.bd?0:1;keep();bdUi()};
$("score").onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();$("board").click()}};
/* the smaller buttons of the main menu */
$("mmore").onclick=()=>{const o=$("mmin");o.hidden=!o.hidden;$("mmore").setAttribute("aria-expanded",!o.hidden);if(!o.hidden)$("menu").scrollTop=1e4};
/* ---- career ---- */
let cMore=0;
const CMR=()=>[["cal","Calendar"],["lead","Leaders"],["rank","Rankings"],["spon",`Sponsors${C.offr?.length?` (${C.offr.length})`:""}`],["look","Look"]],
 ctabV=()=>{const l=CMR(),on=l.find(x=>x[0]===ctab),b=(k,n)=>`<button data-c="tab:${k}" class="${ctab===k?"on":""}">${n}</button>`;return`<div class="tabs ct5">${b("next","Match")}${b("train",`Skills${C.pts?` (${C.pts})`:""}`)}${b("team","Team")}${b("stats","Scores")}<button data-c="more" class="mr ${on?"on":""} ${cMore?"op":""}" aria-expanded="${!!cMore}">${on?on[1]:"More"}</button></div><div class="mores" ${cMore?"":"hidden"}>${l.map(x=>b(...x)).join("")}<button data-c="list">All players</button><button data-go="menu">Main menu</button></div>`},
 /* Play is on the screen on every page of the career */
 cBarV=()=>C.offers?"":C.far?barV(`${ageC()<AG.end?`<button class="go" data-c="stay">I changed my mind</button>`:""}<button class="go main" data-c="play">Play farewell match</button>`):squadC().inn?barV(`<button class="go" data-c="skip">Skip match</button><button class="go main" data-c="play">Play match</button>`):C.inj?barV(`${C.inj.n>1?`<button class="go" data-c="fit">Skip until fit</button>`:""}<button class="go main" data-c="sit">Miss this match</button>`):barV(`<button class="go main" data-c="sit">Miss this match</button>`),
 cSetV=()=>foldV("c-set","Match settings",DIFFS[C.df??2][1],`${diffSel("cdf",C.df??2,1)}<p class="dn">${stageT()}</p><label for="cpb">Partner's balls<select id="cpb"><option value="0">Skip them</option><option value="1" ${C.pb?"selected":""}>Bat them myself</option></select></label><p class="dn">${C.pb?"You bat both ends while your player is in. Only your own player's balls count for your career.":"When your partner is on strike, those balls are played for you."}</p>${capSel()}${njSel()}${/BWL|AR/.test(C.role)?`<button class="go" data-c="field">Set your field<small>${fieldNow()}</small></button>`:""}`),
 cRkS=()=>{const R=rkOf(),k=C.role==="BWL"?"bowl":"bat",x=myPlace(R,k);return x?`${k==="bat"?"Batting":"Bowling"} ${x}`:""},
 /* the pages with many panels */
 foldC=h=>{const n=(a,w)=>a?`${a} ${w}`:"",m=moveList(),have=b=>`${m.filter(x=>!!x.b===b&&(C.mv||[]).includes(x.key)).length} of ${m.filter(x=>!!x.b===b).length}`,v=C.rv;return foldAll(h,[[/^Kit shop/,"t-kit",lakh(C.cash),0,"Kit shop"],[/^Unlock points/,"t-ab",`${plur(C.un||0,"unlock point")}`,0,"Special skills"],[/^New deliveries/,"t-nd",have(true)],[/^New shots/,"t-ns",have(false)],[/^Player type/,"t-ty",typN(),0,"Player type"],
  [/^Awards/,"s-aw",""],[/^By level/,"s-lv",""],[/^Recent matches/,"s-rm",plur(C.log.length,"match")],[/^Titles/,"s-ti",String(C.cups.length)],[/^My awards/,"s-ma",String((C.aw||[]).length)],[/^You and your rival/,"s-rv",v?`${v.sw}-${v.sl}`:""],
  [/^Your sponsors/,"p-ds",String(C.deals?.length||0)],[/^Spend/,"p-sp",lakh(C.cash)],[/^How the team is picked|^You are the captain/,"m-how",""],[/^World rankings/,"c-rk",cRkS()],[/^Test match/,"c-ts",C.td===C.season?"Already played":"1 to play"],[/rival/,"c-rv",v?`${v.w}-${v.l}`:""]])};
/* ---- the result page ---- */
const meV=t=>{const x=careerDone.x,m=/Match rating [\d.]+\. ?/.exec(t),a=t.slice(0,m.index).trim(),z=t.slice(m.index+m[0].length).trim();return`<div class="panel mep"><h3>Your match</h3><div class="tiles">${tile(x.b||x.out?x.tst?x.r:`${x.r}${x.out?"":"*"} (${x.b})`:"-",x.tst?"Best score":"Batting")}${tile(x.bb?`${x.w}/${x.rc}`:"-","Bowling")}${tile(x.rt,"Match rating")}${tile(`+${careerDone.sp}`,"Skill points")}</div><p class="note">${x.tst?a+" ":""}${z}</p>${levelLine(x.tst?"t":x.k||String(STK[x.lv]))}</div>`},
 endFo=()=>{const v=C.rv;return[[/^Skill points/,"e-pts",""],[/^Fans/,"e-fan",""],[/rival/,"e-rv",v?`${v.w}-${v.l}`:""]]};
