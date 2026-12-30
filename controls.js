/* Ways to play: buttons, swipe, one tap, joystick; keyboard and gamepad work alongside all of them. Loaded before game.js, so it only touches match state when called. */
const CTL={btn:["Buttons","Four shot buttons. Drag to move the ring when you bowl."],swipe:["Swipe","Swipe the way you want to hit, in any direction. Swipe down to block. Flick up to bowl."],tap:["One tap","The batter picks the shot. You just tap at the right moment. The easiest way to play."],stick:["Joystick","Aim anywhere with the stick, then press Ground or Loft."]};
const mode_=()=>CTL[store.ctl]?store.ctl:"btn",batting=()=>!!M&&mineBats();
let stickV=[0,0],padV=[0,0],padOn=0,padLast=[],padUsed=0,padFocus=0;
/* aim: 0 is straight, positive is to the right, in degrees; null when nothing is held */
const aimVec=()=>{if(Math.hypot(...padV)>.35)return padV;if(Math.hypot(...stickV)>.25)return stickV;if(mode_()!=="stick")return[0,0];const h=k=>held[k]?1:0;return[(h("ArrowRight")||h("d"))-(h("ArrowLeft")||h("a")),(h("ArrowUp")||h("w"))-(h("ArrowDown")||h("s"))]};
const aimDir=()=>{const[x,y]=aimVec();return Math.hypot(x,y)<.25?null:fldA(Math.atan2(x,y)*180/Math.PI)};
/* play a shot at an angle, as it is on the screen: a left-hander's off side is on the left */
const hitAt=(a,ground,lag=0)=>{if(a===null)return swing(0,null,ground,lag);a*=LH;if(Math.abs(a)>135)return swing(9,null,ground,lag);a=cl(a,-112,112);swing(Math.abs(a)<24?0:a<0?-1:1,a,ground,lag)};
const hitStick=(g,lag)=>hitAt(aimDir(),g,lag);
/* one tap: the batter reads the ball for you */
const hitAuto=lag=>{if(ph==="fly"&&D)swing(D.len==="yorker"?9:D.len==="full"&&Math.abs(D.xc-batX()-.12)<.4?0:D.xc-batX()>.17?1:-1,null,undefined,lag)};

/* touch and mouse on the pitch */
let ptr=null,aim0=null;
const flash=(x,y,dx,dy)=>{const l=$("sw"),n=Math.hypot(dx,dy);l.style.cssText=`left:${x}px;top:${y}px;width:${Math.max(90,n)}px;transform:rotate(${Math.atan2(dy,dx)}rad)`;l.classList.remove("on");void l.offsetWidth;l.classList.add("on")};
const grab=e=>{aim0={...aim};held.ptr=1;ptr.g=aimGrab(e.clientX,e.clientY)};
$("c").addEventListener("pointerdown",e=>{if(ph==="show")return skipScene();if(paused||!M||ptr&&ptr.id!==e.pointerId)return;wake();if(fcOn()){if((D?.stf||O.fc).k!=="t")fcDo(0);return}const m=mode_();ptr={id:e.pointerId,h:[[e.clientX,e.clientY,performance.now()]],t:performance.now(),done:0};
 if(batting()){if(m==="tap")hitAuto(tapLag(e));return}
 if(ph==="run"&&(m==="swipe"||m==="tap")){ptr.done=1;return bowlGo(tapLag(e))}
 if(ph==="aim"){if(m==="tap"){ptr.done=1;if(T>.4)bowlGo();return}grab(e)}});
addEventListener("pointermove",e=>{if(!ptr||e.pointerId!==ptr.id)return;const now=performance.now(),h=ptr.h;h.push([e.clientX,e.clientY,now]);while(h.length>2&&now-h[0][2]>130)h.shift();if(ptr.done)return;const dx=e.clientX-h[0][0],dy=e.clientY-h[0][1],n=Math.hypot(dx,dy),m=mode_();
 if(batting()){if(m!=="swipe"||n<26)return;ptr.done=1;flash(h[0][0],h[0][1],dx,dy);/* the swing began when the finger did */hitAt(fldA(Math.atan2(dx,-dy)*180/Math.PI),undefined,Math.min(.025,(now-h[0][2])/2000)+tapLag(e))}
 else if(ph==="aim"&&m!=="tap"){if(!held.ptr)return grab(e);/* swipe: a quick flick up bowls, unless it began on the ring */const up=m==="swipe"&&!ptr.g.on&&now-ptr.t<260&&dy<0&&Math.abs(dx)<-dy*.8;if(!up)aimDrag(ptr.g,e.clientX,e.clientY);else if(dy<-55){Object.assign(aim,aim0);held.ptr=0;ptr.done=1;flash(h[0][0],h[0][1],dx,dy);bowlGo()}}});
const lift=e=>{if(!ptr||e.pointerId!==ptr.id)return;if(e.type==="pointerup"&&!ptr.done&&ptr.g&&held.ptr)aimDrag(ptr.g,e.clientX,e.clientY);ptr=null;held.ptr=0};addEventListener("pointerup",lift);addEventListener("pointercancel",lift);

/* on-screen joystick */
const SK_R=44,knob=()=>{$("stick").firstElementChild.style.transform=`translate(${stickV[0]*SK_R}px,${-stickV[1]*SK_R}px)`};let skId=null;
const stickTo=e=>{const r=$("stick").getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/SK_R,y=-(e.clientY-r.top-r.height/2)/SK_R,n=Math.max(1,Math.hypot(x,y));stickV=[x/n,y/n];knob()};
$("stick").addEventListener("pointerdown",e=>{e.preventDefault();wake();skId=e.pointerId;$("stick").setPointerCapture(skId);stickTo(e)});$("stick").addEventListener("pointermove",e=>{if(e.pointerId===skId)stickTo(e)});
for(const t of["pointerup","pointercancel","lostpointercapture"])$("stick").addEventListener(t,e=>{if(e.pointerId!==skId)return;skId=null;stickV=[0,0];knob()});
const hitBtn=(b,lag=0)=>b.id==="hbowl"?bowlGo(lag):hitStick(+b.dataset.g,lag);
$("hits").addEventListener("pointerdown",e=>{const b=e.target.closest("button");if(!b)return;e.preventDefault();wake();hitBtn(b,tapLag(e))});$("hits").addEventListener("click",e=>{const b=e.target.closest("button");if(b&&e.detail===0)hitBtn(b)});

/* arrow on the pitch showing where the stick points */
const arrowG=(()=>{const g=new THREE.BufferGeometry(),q=[-.07,0,.5,.07,0,.5,.07,0,2.9,-.07,0,.5,.07,0,2.9,-.07,0,2.9,-.24,0,2.9,.24,0,2.9,0,0,3.5].map((v,i)=>v);g.setAttribute("position",new THREE.Float32BufferAttribute(q,3));return g})();
const arrow=add(arrowG,new THREE.MeshBasicMaterial({color:"#ffb400",toneMapped:false,transparent:true,opacity:.95,side:THREE.DoubleSide,depthWrite:false}),.1,.05,1.1,W);arrow.visible=false;

/* gamepad: stick aims, A ground or bowl, B loft, X block or next delivery, LB special shot or the delivery before, Y star power, RB camera, Start pause. The right stick is in crease.js */
const padMenu=(d,ok,back)=>{const box=scr&&$(scr);if(!box)return;const l=[...box.querySelectorAll("button,select")].filter(b=>!b.disabled&&b.offsetParent);if(!l.length)return;let i=l.indexOf(document.activeElement);if(d){i=i<0?0:(i+d+l.length)%l.length;l[i].focus({focusVisible:true});l[i].scrollIntoView({block:"nearest"})}if(ok){if(i<0)l[0].focus({focusVisible:true});else if(l[i].tagName==="SELECT"){l[i].selectedIndex=(l[i].selectedIndex+1)%l[i].options.length;for(const t of["input","change"])l[i].dispatchEvent(new Event(t,{bubbles:true}))}else l[i].click()}if(back)(box.querySelector("#cont,#cback,#fback,#scback,#pfback,#wback")||box.querySelector('[data-go="menu"]'))?.click()};
let padBad=0;
const padPoll=()=>{if(padBad||!navigator.getGamepads)return;let p;try{p=[...navigator.getGamepads()].find(g=>g&&g.connected)}catch(e){padBad=1;return}if(!p){if(padOn){padOn=0;padV=[0,0];bmP=0;ctlNote()}return}if(!padOn){padOn=1;ctlNote()}
 const b=p.buttons.map(x=>x.pressed),hit=i=>b[i]&&!padLast[i],dx=(b[15]?1:0)-(b[14]?1:0),dy=(b[12]?1:0)-(b[13]?1:0);padV=dx||dy?[dx,dy]:[p.axes[0]||0,-(p.axes[1]||0)];if(Math.hypot(...padV)<.3)padV=[0,0];if(b.some(Boolean)||padV[0]||padV[1])padUsed=1;if(scr===null&&!paused)padExtra(p,b);else bmP=0;
 if(tapOn){if(b.some((x,i)=>x&&!padLast[i]))tapIn(0)}else if(scr!==null){const v=padV[1]>.5?-1:padV[1]<-.5?1:0,now=performance.now();let d=0;if(!v)padFocus=0;else if(now>padFocus){d=v;padFocus=now+230}padMenu(d,hit(0),hit(1)||scr==="paused"&&hit(9))}
 else if(M&&ph==="review"){if(hit(0))apChoose(true);else if(hit(1))apChoose(false)}else if(fcOn()){const k=hit(14)||hit(2)?"left":hit(15)||hit(1)?"right":hit(0)?"ok":"";if(k)fcKey(k)}else if(M&&ph==="play"&&O?.rn?.man){if(hit(0))runGo();else if(hit(1))runBack()}
 else if(ph==="show"){const i=b.findIndex((x,i)=>x&&!padLast[i]);if(i>=0)skipScene(scn?.tap&&$("lt").querySelector(".ans")?i<3?i:undefined:undefined)}
 else if(gdHeld()==="go"&&hit(0))gdGoNow();else if(M){if(hit(9))pause();else if(hit(5))camNext();else if(hit(3)){if(!$("star").hidden)$("star").click()}
  else if(batting()){if(hit(0))mode_()==="tap"?hitAuto():hitStick(1);else if(hit(1))mode_()==="tap"?hitAuto():hitStick(0);else if(hit(2))swing(9);else if(hit(4))armNext()}
  else{if(hit(0))bowlGo();else if(hit(2))ballNext(1);else if(hit(4))ballNext(-1)}}
 padLast=b};
const ctlNote=()=>{$("gpad").textContent=padOn?"Gamepad connected":"Gamepad: plug one in and press any button"};

/* every frame */
const HINT={btn:"Press a shot as the ball reaches you",swipe:"Swipe as the ball reaches you",tap:"Tap as the ball reaches you",stick:"Aim with the stick, then press Ground or Loft"},/* from the bowler's end */HINTR={btn:"The side buttons have swapped to match this camera",swipe:"Swipe where the ball should go: down is straight, up is a block",tap:"Tap as the ball reaches the batter",stick:"Point the stick where the ball should go. Down is straight"};
const ctlFrame=dt=>{padPoll();mvFrame(dt);if(paused||!M){arrow.visible=false;return}const m=mode_(),bt=batting();
 if(!bt&&ph==="aim"){const[x,y]=Math.hypot(...padV)>.3?padV:stickV;if(x||y){const sd=camSd();aim.x=cl(aim.x-x*LH*dt*1.2*sd,-.9,.9);aim.z=cl(aim.z-y*dt*5*sd,1.5,9.8);tipSay(aimTip(),aimWeak())}else if(m==="tap"&&!padUsed){aim.x=Math.sin(clock*2.7)*.42;aim.z=5.6+Math.sin(clock*1.6)*3.7;tipSay(aimTip(),aimWeak())}}
 const a=bt&&(m==="stick"||padUsed&&padOn)&&/idle|run|fly/.test(ph)&&!pressed?aimDir():null;arrow.visible=a!==null&&Math.abs(a)<=135;if(arrow.visible)arrow.rotation.y=cl(a,-112,112)*LH*Math.PI/180;
 const rv=batRev()&&(store.seen?.rv||0)<6,lh=!rv&&!batRev()&&LH<0&&(store.seen?.lh||0)<5,show_=bt&&!M.gd&&/idle|run/.test(ph)&&(lh||rv||(store.seen?.[m]||0)<4)&&$("cap").hidden,tx=lh?"Left-hander: the off side is on the left":batRev()?HINTR[m]:HINT[m];if($("ctip").hidden===show_||show_&&$("ctip").textContent!==tx){$("ctip").hidden=!show_;$("ctip").textContent=tx}};
const seenOne=()=>{const m=mode_();store.seen={...store.seen,[m]:(store.seen?.[m]||0)+1};if(batRev())store.seen.rv=(store.seen.rv||0)+1;if(LH<0)store.seen.lh=(store.seen.lh||0)+1};
/* the length you are aiming at. How to aim is only spelled out for the first few balls */
const aimLen=()=>aim.z<2.4?"yorker":aim.z<5?"full":aim.z<7.7?"good":"short",aimWeak=()=>{const b=M&&bx()[M.I.a];return!!b&&b.bat>=35&&traits(b).bad===aimLen()},tipSay=(t,w)=>{const e=$("tip");if(e.textContent!==t)e.textContent=t;e.classList.toggle("ws",!!w)};
const aimTip=()=>{const l={yorker:"Toe-crusher",full:"Full",good:"Good length",short:"Short"}[aimLen()];if((store.seen?.aim||0)>3)return l;return l+({swipe:". Drag to aim, flick up to bowl",tap:". Tap to bowl there",stick:". Aim with the stick or drag"}[mode_()]||". Drag to move the ring")};
const runTip=()=>/swipe|tap/.test(mode_())?"Tap in the green to release":"Release in the green";
/* which controls are on screen */
const ctlUi=()=>{const m=mode_(),bt=batting(),b=document.body;b.dataset.ctl=m;b.dataset.side=bt?"bat":"bowl";$("radar").setAttribute("aria-label",bt?"Map of the fielders":"Field map. Tap to set your field");b.classList.toggle("bigc",!!store.big);b.classList.toggle("lefty",!!store.lefty);const on=m==="stick"&&!!M&&ph!=="show"&&ph!=="off";$("stick").hidden=$("hits").hidden=!on;if(on){for(const k of $("hits").children)k.hidden=k.id==="hbowl"?bt:!bt;$("hbowl").textContent=ph==="run"?"Release":"Bowl";$("hbowl").disabled=!(ph==="aim"||ph==="run"&&rel===null)}if(!on&&(stickV[0]||stickV[1])){stickV=[0,0];knob()}};

/* the controls screen */
let ctlFrom="menu";
const ctlSheet=()=>{$("clist").innerHTML=Object.entries(CTL).map(([k,[n,t]])=>`<button class="go ${mode_()===k?"main":""}" data-ctl="${k}" aria-pressed="${mode_()===k}">${n}<small>${t}</small></button>`).join("");$("cbig").textContent=`Button size: ${store.big?"large":"normal"}`;$("clefty").textContent=`Joystick side: ${store.lefty?"right":"left"}`;$("clefty").hidden=mode_()!=="stick";$("cnets").hidden=ctlFrom!=="menu";ctlNote();if(typeof optUi!=="undefined")optUi()};
$("clist").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const k=b.dataset.ctl;store.ctl=k;store.seen={...store.seen,[k]:0};keep();ctlSheet();ctlUi();$("clist").querySelector(`[data-ctl="${k}"]`).focus()});
$("cbig").onclick=()=>{store.big=store.big?0:1;keep();ctlSheet();ctlUi()};$("clefty").onclick=()=>{store.lefty=store.lefty?0:1;keep();ctlSheet();ctlUi()};
$("cback").onclick=()=>{ctlUi();if(M&&ctlFrom==="paused")ui();show(ctlFrom)};$("cnets").onclick=()=>$("nets").click();
for(const i of["octl","mctl"])$(i).onclick=()=>{ctlFrom=scr==="paused"?"paused":"menu";show("controls")};

/* screen direction: the phone apps can lock it themselves; a phone browser needs full screen first, and some can't lock at all */
const ORI=[["auto","Auto"],["portrait","Portrait"],["landscape","Landscape"]],ori=()=>ORI.some(x=>x[0]===store.ori)?store.ori:"auto";let oriNote="";
const oriApp=k=>{const a=window.CricketApp,i=window.webkit?.messageHandlers?.orient;if(a&&a.orient)a.orient(k);else if(i)i.postMessage(k);else return false;return true};
const oriV=()=>document.querySelectorAll(".oris").forEach(e=>e.innerHTML=`<b>Screen</b><div class="chips" role="group" aria-label="Screen direction">${ORI.map(([k,n])=>`<button data-ori="${k}" class="${ori()===k?"on":""}" aria-pressed="${ori()===k}">${n}</button>`).join("")}</div>${oriNote?`<p aria-live="polite">${oriNote}</p>`:""}<b>Running</b><div class="chips" role="group" aria-label="Running between the wickets">${[["auto","Automatic"],["man","Manual"]].map(([k,n])=>`<button data-run="${k}" class="${(store.run||"auto")===k?"on":""}" aria-pressed="${(store.run||"auto")===k}">${n}</button>`).join("")}</div>`);
document.addEventListener("click",e=>{const b=e.target.closest("[data-run]");if(b){store.run=b.dataset.run;keep();oriV()}});
const oriGo=async()=>{const k=ori(),phone=matchMedia("(pointer:coarse)").matches,is=innerWidth>innerHeight?"landscape":"portrait";oriNote="";if(!oriApp(k)){
  if(k==="auto"){try{screen.orientation.unlock()}catch(e){}if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{})}
  else if(!phone){if(is!==k)oriNote=`On a computer, make the window ${k==="portrait"?"tall and narrow":"wide"} to get this view.`}
  else try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();await screen.orientation.lock(k)}catch(e){if(is!==k)oriNote=`This browser can't turn the screen by itself. Switch off rotation lock and ${k==="portrait"?"hold your phone upright":"turn your phone sideways"}.`}}
 oriV()};
document.addEventListener("click",e=>{const b=e.target.closest("[data-ori]");if(!b)return;store.ori=b.dataset.ori;keep();oriV();oriGo()});
/* a browser only allows this after a tap, so ask again on the first tap of each visit */
if(ori()!=="auto"&&!oriApp(ori())&&matchMedia("(pointer:coarse)").matches)document.addEventListener("click",e=>{if(!e.target.closest("[data-ori]"))oriGo()},{once:true});
addEventListener("resize",()=>{if(oriNote){const is=innerWidth>innerHeight?"landscape":"portrait";if(is===ori()){oriNote="";oriV()}}});oriV();
