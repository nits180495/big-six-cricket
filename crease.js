/* Where the batter stands, and the keys and gamepad for everything around batting and bowling that came later: moving in the crease, the kind of ball, its speed and its swing.
   Batter movement is automatic unless it is changed in Settings (store.bmv 1). Then the batter does not step across alone: two buttons, the keys , and . or the right stick move them, until the shot is played. Standing in the right place opens up shots the ball would not allow otherwise, standing in the wrong place spoils them.
   bmx: how far from the usual place, in metres, plus is to the off side. Only used when called, so it can load before game.js */
let bmx=0,bmV=0,bmB=0,bmP=0,bmS=null;const bmK={};
const mvOn=()=>store.bmv===1,batX=()=>!M?0:mineBats()?mvOn()?bmx:0:isDu()?cl(+du.b.bx||0,-.42,.34):0;
/* does the batter place themselves? then the feet hardly move by themselves */
const mvSelf=()=>!!M&&(mineBats()?mvOn():isDu()&&!!du.b.bx);
const mvCan=()=>mvOn()&&!!M&&!M.gd&&scr===null&&!paused&&mineBats()&&!pressed&&(/^(idle|run)$/.test(ph)||ph==="fly"&&T<D.D-.09);
const mvReset=()=>{bmx=bmV=0;bmS=null};
const mvFrame=dt=>{const show_=mvOn()&&!!M&&!M.gd&&scr===null&&mineBats()&&/^(idle|run|fly)$/.test(ph);if($("mvb").hidden===show_)$("mvb").hidden=!show_;
 const can=mvCan(),k=can?cl((bmK["."]?1:0)-(bmK[","]?1:0)+bmB+bmP,-1,1):0,x0=bmx;
 /* left and right are as they look on the screen */bmV=mix(bmV,k*LH*camSd(),1-Math.exp(-dt*18));if(can&&Math.abs(bmV)>.02)bmx=cl(bmx+bmV*1.15*dt,-.42,.34);else if(!can)bmV=0;
 if(M&&/^(idle|run|fly)$/.test(ph)&&(mvOn()&&mineBats()||duBowls())){const x=BROOT[0]+batX();if(Math.abs(bat.g.position.x-x)>1e-4){bat.g.position.x=duBowls()?mix(bat.g.position.x,x,1-Math.exp(-dt*16)):x;/* the shot being prepared is for where the batter stands now */if(SW&&SW.pre&&D&&ph!=="idle"){const f=fitShot(SW.n,where(D,D.D));SW.dx=f.dx;SW.sh=shOf(SW.n,f)}}}
 if(isDu()&&mineBats()&&bmx!==bmS&&Math.abs(bmx-(bmS??0))>.015&&du.up&&performance.now()-(du.bxt||0)>70){du.bxt=performance.now();bmS=bmx;duSend({t:"bx",n:duN(),x:+bmx.toFixed(3)})}};
/* little steps while moving, for the waiting batter */
const mvStep=q=>{const v=Math.min(1,Math.abs(bmV));if(v<.05)return q;const s=Math.sin(clock*17);q.fL=[q.fL[0]+s*.05*v,q.fL[1]+Math.max(0,s)*.06*v,q.fL[2]];q.fR=[q.fR[0]-s*.05*v,q.fR[1]+Math.max(0,-s)*.06*v,q.fR[2]];return q};
/* how far the feet step across for a shot */
const shOf=(n,f)=>/leave|duck/.test(n)?0:mvSelf()?cl(f.dx*.85,-.12,.12):cl(f.dx*.85,-.42,.5);
for(const b of $("mvb").children){const on=e=>{e.preventDefault();e.stopPropagation();wake();bmB=+b.dataset.m;b.classList.add("on");try{b.setPointerCapture(e.pointerId)}catch(x){}},off=()=>{if(bmB===+b.dataset.m)bmB=0;b.classList.remove("on")};b.addEventListener("pointerdown",on);for(const t of["pointerup","pointercancel","lostpointercapture"])b.addEventListener(t,off);b.addEventListener("contextmenu",e=>e.preventDefault());b.addEventListener("click",e=>{if(e.detail===0&&mvCan())bmx=cl(bmx+b.dataset.m*LH*camSd()*.1,-.42,.34)})}

/* bowling without touching the screen: k is "sp" for speed or "mv" for swing or turn */
const tuneStep=(k,d)=>{if(!M||ph!=="aim"||paused||scr!==null||mineBats()||!advOn()||M.gd&&!gdK("types")||M.tr)return;tuneAt();aim[k]=cl(Math.round((aim[k]+d*.5)*2)/2,-3,3);spdUi()};
const ballPick=i=>{if(!M||ph!=="aim"||paused||scr!==null||mineBats())return;const n=types().length;if(i<0||i>=n)return;wake();aim.ty=i;ui()},ballNext=d=>{if(M&&ph==="aim"&&!mineBats())ballPick((aim.ty+d+types().length)%types().length)};
{const nk=e=>({"<":",",">":".","_":"-","=":"+"})[e.key]||e.key,clear=()=>{bmK[","]=bmK["."]=0};
 addEventListener("keydown",e=>{if(e.ctrlKey||e.metaKey||e.altKey||scr!==null||!M||paused||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)&&e.target.type!=="range")return;const k=nk(e);if(mineBats()){if(k===","||k==="."){if(!e.repeat)bmK[k]=1;if(mvOn())e.preventDefault()}return}
  if(ph!=="aim")return;if(k===","||k===".")tuneStep("mv",k==="."?1:-1);else if(k==="-"||k==="+")tuneStep("sp",k==="+"?1:-1);else if(/^[1-9]$/.test(k)&&!e.repeat)ballPick(k-1)});
 addEventListener("keyup",e=>{const k=nk(e);if(k in bmK)bmK[k]=0});addEventListener("blur",clear);document.addEventListener("visibilitychange",()=>{clear();bmB=0})}
/* gamepad: the right stick, or the two triggers. Moves the batter; when you bowl left and right is swing or turn, up and down is speed */
let padT=0;const padExtra=(p,b)=>{const ax=i=>Math.abs(p.axes[i]||0)>.35?p.axes[i]:0,tr=(b[7]?1:0)-(b[6]?1:0),x=ax(2),y=-ax(3);if(x||y||tr)padUsed=1;bmP=batting()?cl(x*1.2||tr,-1,1):0;if(!M||batting()||ph!=="aim"){padT=0;return}const v=Math.abs(x)>=Math.abs(y)?x:0,w=v?0:y||tr;if(!v&&!w){padT=0;return}const now=performance.now();if(now<padT)return;padT=now+(padT?130:300);tuneStep(v?"mv":"sp",Math.sign(v||w))};
