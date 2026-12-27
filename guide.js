/* learn to play: a short practice with a coach. Loaded after daily.js. M.gd = {s: step, n: done in this step, t: tries, m: a line about the last ball} */
const GDN=4,gdNew=()=>!store.gd&&!store.seen&&!cars.length&&!L;
const GDT=[
 {btn:"The red ring shows where the ball will land. Press Leg side, Straight or Off side just as the ball reaches you.",swipe:"The red ring shows where the ball will land. Swipe the way you want to hit, just as the ball reaches you.",tap:"The red ring shows where the ball will land. Tap just as the ball reaches you.",stick:"The red ring shows where the ball will land. Aim with the stick, then press Loft just as the ball reaches you."},
 {btn:"Now keep it down. Press Lofted so it says Grounded, then hit the ball. A ball along the ground can't be caught.",stick:"Now keep it down. Press Ground instead of Loft. A ball along the ground can't be caught."},
 {btn:"Your turn to bowl. Drag the red ring to where the ball should land, then press Bowl. Press Release in the green.",swipe:"Your turn to bowl. Drag the red ring to where the ball should land, then flick up. Tap when the line is in the green.",tap:"Your turn to bowl. Tap when the ring is where you want the ball. Tap again when the line is in the green."},
 {btn:"Now take a catch. Bowl again. When the ball goes up, press Catch as the line reaches the green."}];
const gdT=()=>{const t=GDT[M.gd.s];return t?t[mode_()]||t.btn:""},GDW=[3,1,2,1];
const gdUi=()=>{if(M?.tr)return trUi();const g=M?.gd,on=!!g&&g.s<GDN&&scr===null;document.body.classList.toggle("gd",!!g);$("coach").hidden=!on;if(!on)return;const h=`${g.s+1} of ${GDN}|${g.m||""}|${gdT()}|${g.n}`;if(gdUi.h===h)return;gdUi.h=h;$("coach").innerHTML=`<p class="gdh"><b>Lesson ${g.s+1} of ${GDN}</b><span>${Array.from({length:GDW[g.s]},(_,i)=>`<i class="${i<g.n?"on":""}"></i>`).join("")}</span><button data-gd="skip">Skip</button></p>${g.m?`<p class="gdm">${g.m}</p>`:""}<p>${gdT()}</p>`};
const guideGo=()=>{store.gd=store.gd||0;newMatch({mode:"nets",gd:{s:0,n:0,t:0},T:[nat(store.me),nat((store.me+1)%10,1)],overs:0,lv:-3,venue:0},0)};
/* what the last ball taught */
const gdBall=()=>{const g=M.gd;if(!g||g.s>=GDN)return;const e=pressed?pressed.e:null,late=e===null?0:e<-.02?-1:e>.02?1:0;g.t++;let ok=0;g.m="";
 if(g.s===0){ok=S&&!S.miss;g.m=ok?S.q>=.8?"Lovely timing.":late<0?"Good. A touch later is even better.":late>0?"Good. A touch sooner is even better.":"Good.":e===null?"Don't wait. Play the shot as the ball reaches you.":late<0?"Too early. Wait a little longer.":"Too late. Play it a little sooner."}
 else if(g.s===1){const low=pressed&&pressed.g;ok=S&&!S.miss&&low;g.m=ok?"Well played, along the ground.":!pressed?"Play a shot at this one.":!low?mode_()==="stick"?"That one went up. Press Ground this time.":"That one went up. Press Lofted first, so it says Grounded.":"Missed. Watch the ball on to the bat."}
 else if(g.s===2){const d=rel===null?1:Math.abs(rel-SWEET);ok=rel!==null;g.m=!ok?"Press again before the line gets to the end.":d<greenW()?"Perfect release.":rel<SWEET?"A little early. Wait for the green.":"A little late. Watch for the green."}
 else{const f=O&&O.fc;ok=f&&O.out;g.m=ok?"Caught! That's how you get them out.":f?"Dropped. Wait for the line to reach the green.":"No catch that time. Bowl another."}
 if(ok)g.n++;if(g.n>=GDW[g.s]||g.t>=(g.s===1?4:6)){const m=ok?g.m:"";g.s++;g.n=g.t=0;g.m=m}};
/* before the next ball: change ends, or finish. True when there is no next ball */
const gdReady=()=>{const g=M.gd;if(!g)return false;const w=g.s>1?1:0;if(M.side!==w){M.side=w;M.I=newInn(w,bx());mem=[];aim.x=.1;aim.z=6;aim.ty=0}if(M.I.cur==null)M.I.cur=Math.max(0,wx().findIndex(p=>p.role==="BWL"&&!isSpin(p.k)));if(g.s<GDN)return false;
 store.gd=2;keep();ph="off";sfx.clap();gdUi();card(`<h2>You're ready</h2><p>${g.m?g.m+" ":""}That's batting, bowling and catching. You can practise batting in Nets whenever you like, and the full guide is under the question mark on the main menu.</p><button class="go main" data-k="q">Play a quick match</button><button class="go" data-k="c">Start a career</button><button class="go" data-k="m">Main menu</button>`,{q:()=>{idle();show("quick")},c:()=>{idle();$("careerb").click()},m:()=>{idle();show("menu")}});return true};
/* in the catching lesson the computer hits it to a fielder */
const gdPlan=d=>{let b=null;for(let i=0;i<90&&!b;i++){const p={s:pick([-1,0,1]),e:rnd(-.075,.075),ground:false},s=stroke(p.s,p.e,d,1,false,fitPow());if(s.miss||s.edge||s.block)continue;const o=resolve(where(d,d.D),s,field,6,1);if(o.out&&o.k<9&&o.end*.02>1.1){b=p;b.S=s}}return b};
$("coach").addEventListener("click",e=>{if(!e.target.closest("[data-gd]"))return;const g=M?.gd;if(!g)return;g.s=GDN;g.m="";if(/idle|aim/.test(ph))gdReady();else{store.gd=2;keep();idle();show("menu")}});
$("learn").onclick=$("gdgo").onclick=guideGo;
startUp();langGo();/* the start picture may go now, at once after a reload in the middle of a match */window.nitsReady?.(!!(M&&!M.over_));
