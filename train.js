/* practice between two career matches: six balls of batting, bowling or catching. Loaded after care.js.
   M.tr = {k: which one, n: balls done, s: good ones, l: how each went, g: what to aim at}. C.tb is what it gives in the next match {k: skills, v: how much, on: 1 in that match}. C.trd: the gap between two matches in which the practice was done */
const TRB=6,PRC={bat:["Batting practice",["tim","pow"]],bowl:["Bowling practice",["ctl","acc"]],cat:["Catching practice",["agi","thr"]]},trGive=s=>s>4?3:s>2?2:s?1:0;
const trB=k=>C?.tb?.on&&C.tb.k.includes(k)?C.tb.v:0,trSk=k=>PRC[k][1].map(x=>SKN.find(q=>q[0]===x)[1]).join(" and ");
const trKey=()=>[C.season,C.wi,C.ix,C.po,C.lv].join(),trMay=()=>!C.far&&!C.inj&&!C.offers&&C.trd!==trKey();
const trnV=()=>{if(C.far||C.inj)return"";const m=trMay(),b=k=>`<button class="go" data-c="trn:${k}">${PRC[k][0]}<small>${trSk(k)}</small></button>`;return foldV("c-tr","Training",C.tb?.v?`+${C.tb.v} next match`:m?"Six balls":"Done",m?`<p class="sub">One practice between two matches. Do well, and two of your skills are up to 3 higher in the next match.${C.nj?"":" It takes 5 energy."}</p>${b("bat")}${/BWL|AR/.test(C.role)?b("bowl"):""}${b("cat")}`:`<p class="sub">${C.tb?.v?`${trSkN(C.tb.k)} +${C.tb.v} in the next match.`:"Nothing gained this time."} You can practise again after it.</p>`)};
const trSkN=l=>l.map(x=>SKN.find(q=>q[0]===x)[1]).join(" and ");
const trainGo=k=>{const h=heroP(),t=lteam(C.lv,lMe(C.lv),0),o=lteam(C.lv,lMe(C.lv),1);cview="player";ctab="next";newMatch({mode:"nets",tr:{k,n:0,t:0,s:0,l:[],g:null},T:[{...t,xi:k==="cat"?t.xi:[h,...t.xi.slice(0,10)]},{...o,xi:o.xi}],overs:0,lv:LV[C.lv].lv,venue:0},k==="bat"?0:1)};
/* before each ball: who bats and bowls, and what to aim at. True when the practice is over */
const trReady=()=>{const g=M.tr,I=M.I;if(g.n>=TRB||g.t>12){trCard();return true}g.r=null;return trNext(g,I)};
const trNext=(g,I)=>{I.a=0;I.z=1;I.w=0;I.free=0;I.cur=g.k==="bowl"?0:Math.max(0,wx().findIndex(p=>p.role==="BWL"&&!isSpin(p.k)));if(g.k==="bat"&&g.at!==g.n){const l=[-62,0,62].filter(x=>x!==g.g);g.g=pick(l)}if(g.k==="bowl"&&g.at!==g.n)g.g=[rnd(-.28,.32),pick([1.9,3.6,3.9,6,6.6,8.4])];g.at=g.n;return false};
/* the words for the coach's box */
const trT=()=>{const g=M.tr;return g.k==="bat"?mode_()==="tap"?"Tap at the right moment. A clean hit counts.":`Hit it into the yellow area${g.g?g.g<0?", on the leg side":", on the off side":", straight back"}.`:g.k==="bowl"?"Drag your ring onto the yellow one, then release in the green.":"The ball goes up. Press Catch in the green."};
const trUi=()=>{const g=M.tr,on=scr===null&&g.n<TRB;document.body.classList.add("gd");$("coach").hidden=!on;if(!on)return;const h=[g.n,g.t,g.g,g.l.join(""),mode_()].join("|");if(trUi.h===h&&$("coach").querySelector("[data-tr]"))return;trUi.h=h;gdUi.h="";$("coach").innerHTML=`<p class="gdh"><b>${PRC[g.k][0]}</b><span>${Array.from({length:TRB},(_,i)=>`<i class="${g.l[i]===1?"on":g.l[i]===0?"no":""}"></i>`).join("")}</span><button data-tr="stop">Stop</button></p><p>${trT()}</p>`};
$("coach").addEventListener("click",e=>{if(M?.tr&&e.target.closest("[data-tr]"))trBack()});
/* how one ball went: [counted, good, head, text]. Asked when the result is known */
const trJudge=out=>{const g=M.tr;if(g.k==="cat")return O?.fc?[1,out?1:0,out?"Caught!":"Dropped!",out?"":"Wait for the green"]:[0,0,"No catch","Another one"];
 if(g.k==="bowl"){const x=D.xb-g.g[0],z=D.zb-g.g[1],ok=Math.abs(x)<.2&&Math.abs(z)<.75;return[1,ok?1:0,ok?"On target!":Math.abs(z)>=.75?z>0?"Too short":"Too full":"Off line",ok?"":rel===null?"Release before the end":Math.abs(rel-SWEET)>greenW()?"Release in the green":"Closer to the ring"]}
 if(!S||S.miss||S.block)return[1,0,S&&S.block?"Blocked":"Missed","Play the shot as the ball reaches you"];if(S.edge)return[1,0,"Edged","Not clean"];const a=Math.atan2(S.v[0],S.v[2])*180/Math.PI,tap=mode_()==="tap",near=tap||Math.abs(a-g.g)<=36,ok=near&&S.q>=(tap?.55:.3)&&!out;return[1,ok?1:0,ok?"On target!":out?"Caught!":near?"Not clean enough":"Wide of the area",ok?S.q>=.8?"Lovely timing":"":out?"Keep it down, or hit it harder":near?"Time it better":pressed.e<-.02?"A touch early":pressed.e>.02?"A touch late":"Try the other button"]};
const trSay=(out,h,t)=>{const g=M.tr,j=g.r||(g.r=trJudge(out));return[j[2],j[3]]};
/* the ball is over */
const trBall=()=>{const g=M.tr,j=g.r;if(!j)return;g.t++;if(!j[0])return;if(!g.n){/* a practice that has begun is this gap's practice, even when it is stopped early */C.trd=trKey();if(!C.nj)enUp(-5)}g.l[g.n]=j[1];g.n++;g.s+=j[1];j[1]?tone(660,990,.12,.12):tone(260,200,.1,.12);C.tb={k:PRC[g.k][1],v:trGive(g.s)};saveC()};
const trCard=()=>{const g=M.tr,v=trGive(g.s);ph="off";v>1?sfx.clap():0;$("coach").hidden=true;card(`<h2>${PRC[g.k][0]}</h2><p class="trn_"><b class="big">${g.s} of ${g.n}</b></p><p>${v?`${trSk(g.k)} +${v} in your next match.`:"Nothing gained this time."}</p><button class="go main" data-k="ok">Back to career</button>`,{ok:trBack})};
const trBack=()=>{idle();cview="player";ctab="next";show("career")};
/* a catch for every ball: the computer hits it up */
const trPlan=d=>M.tr.k==="cat"?gdPlan(d)||aiPlan(d,bx()[M.I.a],context()):null;
/* the yellow area on the grass, and the yellow ring on the pitch */
const trM=o=>new THREE.MeshBasicMaterial({color:new THREE.Color("#ffc629").convertSRGBToLinear(),transparent:true,opacity:o,depthWrite:false,toneMapped:false,fog:false,side:THREE.DoubleSide}),trGeo=(a,b,h)=>{const g=new THREE.RingGeometry(a,b,30,1,(-90-h)*PI/180,h*2*PI/180);g.rotateX(-PI/2);return g};
const trZ=add(trGeo(1.5,33,34),trM(.3),0,.035,0,W),trR=add(new THREE.RingGeometry(.46,.58,40).rotateX(-PI/2),trM(.95),0,.034,0,W);add(trGeo(33,34.2,34),trM(.95),0,.002,0,trZ);add(new THREE.CircleGeometry(.46,34).rotateX(-PI/2),trM(.35),0,.001,0,trR);trZ.visible=trR.visible=false;
let trH=0;const trFrame=()=>{const g=M?.tr,b=g?.k==="bowl"?1:0;if(b!==trH){trH=b;bat.g.visible=non.g.visible=!b}
 trZ.visible=!!g&&g.k==="bat"&&g.g!==null&&mode_()!=="tap"&&/idle|run|fly|play|miss/.test(ph);if(trZ.visible)trZ.rotation.y=g.g*PI/180;trR.visible=b===1&&!!g.g&&/aim|run|fly|miss/.test(ph);if(trR.visible){trR.position.x=g.g[0];trR.position.z=g.g[1]}
 document.body.classList.toggle("trc",g?.k==="cat");document.body.classList.toggle("trx",!!g);if(!g||paused||scr!==null)return;
 if(g.k==="cat"){if(ph==="aim"&&T>.55){aim.x=.1;aim.z=5.6;aim.ty=0;bowlGo()}else if(ph==="run"&&rel===null&&T>=runL()*SWEET)bowlGo();/* it is your catch, so it is you who takes it */else if(ph==="play"&&O&&O.k<9&&!O.tk){O.tk=1;fld[O.k].kit(M.T[0],heroP())}}};
