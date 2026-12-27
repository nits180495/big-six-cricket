/* ---- the ball for each kind of match: 0 red for Tests, 1 white with green stitches for one-day, T20 and league matches, 2 pink with black stitches for Tests that go on under lights.
   The sight screen is black for the white ball and white for the others, and the streak on the way down has its own colour. Loaded after play.js */
const BLK=[["#b3121b","#c41c26","#9f0e16","#7d0a10","#fff6e4","#45060a","#ff3b22","#ffffff",0],["#f6f4ec","#ffffff","#e4e1d6","#c9c7ba","#1f6b3a","#4a4943","#2f7dff","#14171c","#141a2c"],["#ff4a9c","#ff62aa","#ee3a8c","#c92a72","#1a1016","#5c1238","#ff3fa8","#ffffff","#3a0a22"]];
const ballRim=add(new THREE.SphereGeometry(1.2,18,12),new THREE.MeshBasicMaterial({color:"#141a2c",side:THREE.BackSide}),0,0,0,ball);let ballIs=0;
const ballK=()=>!M||M.mode==="nets"?0:M.tst?M.cd?.dn?2:0:1;
const ballFit=()=>{const k=ballK();if(k===ballIs)return;ballIs=k;const[a,b,c,d,st,em,tr,sg,rm]=BLK[k],g=ballT.image.getContext("2d"),w=256,h=128;g.fillStyle=a;g.fillRect(0,0,w,h);for(let i=0;i<500;i++){g.fillStyle=i%2?b:c;g.fillRect(rnd(w),rnd(h),3,2)}g.fillStyle=d;g.fillRect(0,h/2-1,w,2);g.fillStyle=st;for(const y of[-9,-5,3,7])for(let x=0;x<w;x+=5)g.fillRect(x,h/2+y,3,2.4);ballT.needsUpdate=true;ball.material.emissive.set(em);ballRim.visible=!!rm;if(rm)ballRim.material.color.copy(lin(rm));TCOL[0].copy(lin(tr));sight.material.color.copy(lin(sg))};
ballRim.visible=false;
const BLN=["Red ball","White ball","Pink ball"],BLW=["Used in Tests played by day","Used in one-day, T20 and league matches","Used in Tests that end under lights"],todN=c=>c.dn?"Day-night":TOD[c.t];
/* ---- how fast a ball is and how much it moves, as on TV ----
   speed: from its time in the air, in km/h for this kind of bowler. swing: how far it bends from the straight line before it lands. turn (seam for fast bowlers): how much it changes direction when it lands. In degrees; plus is away from the batter */
const KMH={fast:[140,.87],swing:[130,.97],medium:[120,1.06],"off spin":[88,1.33],"leg spin":[84,1.29]};
const ballFacts=d=>{const[v,r]=KMH[d.kind]||KMH.medium,deg=57.2958;return{kmh:Math.round(cl(v*(r/(d.D/(d.lf||1)))**.6,55,159)),swing:Math.atan(.277*d.sw/(16*d.sb))*deg,turn:Math.atan((d.xc-(d.x0+(d.xb-d.x0)/d.sb))/(16*(1-d.sb)))*deg}};
/* the bigger of the two movements, in words: ["Swings away","2.1°"] */
const ballMove=(d,both)=>{const f=ballFacts(d),a=Math.abs(f.swing),b=Math.abs(f.turn),s=a>=b;if(Math.max(a,b)<.45)return["Goes straight",""];const x=s?f.swing:f.turn;return[both&&!s?(isSpin(d.kind)?"Turns either way":"Seams either way"):`${s?"Swings":isSpin(d.kind)?"Turns":"Seams"} ${x>0?"away":"in"}`,Math.abs(x).toFixed(1)+"°"]};
const spdH=(d,both,pre="")=>{const[t,g]=ballMove(d,both);return`<b>${pre}${ballFacts(d).kmh} km/h</b><span>${t}${g?" ":""}</span>${g?`<i>${g}</i>`:""}`};
/* after a ball it stands under the field map, and as "Last ball" until the next one has been played. Before you bowl, what the chosen ball will do stands next to the length */
let spdK="",spdA="",spdL=null;const spdUi=()=>{const on=!!(M&&spdL&&spdL.I===M.I&&!M.gd&&!/show|review|off/.test(ph)),k=on?(D===spdL.d&&/play|miss|done/.test(ph)?"":"<small>Last</small>")+spdL.h:"";if(k!==spdK){spdK=k;$("spd").innerHTML=k;$("spd").hidden=!k}
 const w=M&&ph==="aim"&&!mineBats()&&!M.gd?[aim.ty,aim.z.toFixed(1),aim.x.toFixed(1),M.I.cur,M.I.a,LH,bwl.mx].join():"";if(w===spdA)return;spdA=w;$("bsp").hidden=!w;if(!w)return;const b=bowler(),t=types()[aim.ty]||types()[0],d=aimed(b.k,t,aim.x,aim.z,(b.id==="me"?skill("pace"):b.bowl)+hPace()+fitBowl(),1);$("bsp").innerHTML=spdH(d,!!t[4]?.r)};
const spdSeen=()=>{if(D&&M&&spdL?.d!==D)spdL={d:D,I:M.I,h:spdH(D)}};
