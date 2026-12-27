/* ---- the ball for each kind of match: 0 red for Tests, 1 white with green stitches for one-day, T20 and league matches, 2 pink with black stitches for Tests that go on under lights.
   The sight screen is black for the white ball and white for the others, and the streak on the way down has its own colour. Loaded after play.js */
const BLK=[["#b3121b","#c41c26","#9f0e16","#7d0a10","#fff6e4","#45060a","#ff3b22","#ffffff",0],["#f6f4ec","#ffffff","#e4e1d6","#c9c7ba","#1f6b3a","#4a4943","#2f7dff","#14171c","#141a2c"],["#ff4a9c","#ff62aa","#ee3a8c","#c92a72","#1a1016","#5c1238","#ff3fa8","#ffffff","#3a0a22"]];
const ballRim=add(new THREE.SphereGeometry(1.2,18,12),new THREE.MeshBasicMaterial({color:"#141a2c",side:THREE.BackSide}),0,0,0,ball);let ballIs=0;
const ballK=()=>!M||M.mode==="nets"?0:M.tst?M.cd?.dn?2:0:1;
const ballFit=()=>{const k=ballK();if(k===ballIs)return;ballIs=k;const[a,b,c,d,st,em,tr,sg,rm]=BLK[k],g=ballT.image.getContext("2d"),w=256,h=128;g.fillStyle=a;g.fillRect(0,0,w,h);for(let i=0;i<500;i++){g.fillStyle=i%2?b:c;g.fillRect(rnd(w),rnd(h),3,2)}g.fillStyle=d;g.fillRect(0,h/2-1,w,2);g.fillStyle=st;for(const y of[-9,-5,3,7])for(let x=0;x<w;x+=5)g.fillRect(x,h/2+y,3,2.4);ballT.needsUpdate=true;ball.material.emissive.set(em);ballRim.visible=!!rm;if(rm)ballRim.material.color.copy(lin(rm));TCOL[0].copy(lin(tr));sight.material.color.copy(lin(sg))};
ballRim.visible=false;
const BLN=["Red ball","White ball","Pink ball"],BLW=["Used in Tests played by day","Used in one-day, T20 and league matches","Used in Tests that end under lights"],todN=c=>c.dn?"Day-night":TOD[c.t];
