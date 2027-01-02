/* celebrations: a fifty, a hundred and a hat-trick, with a roaring crowd and the commentators; and the fireworks, which are only for a win. Loaded after audio.js, used from play.js and game.js */
/* ---- three wickets in three balls ----
   I.hs remembers, for each bowler, how many wickets in a row and after how many balls. Run-outs do not count, and any other ball ends it */
const hsAdd=(I,k,out,extra)=>{const a=I.hs=I.hs||{},n=I.bw[k]?.b||0,was=a[k]&&n-a[k][1]<=1?a[k][0]:0,h=out&&out!=="run out"?was+1:0;a[k]=[h,n];return h};
const hsOn=()=>{const I=M?.I,a=I?.hs?.[I.cur];return!!a&&a[0]===2&&(I.bw[I.cur]?.b||0)===a[1]&&two()&&M.mode!=="nets"};
/* ---- fireworks: rockets behind the stands that burst into falling sparks ---- */
const FWN=[220,420,720],fw={t:0,q:0,s:[]};const fwOn=()=>{if(fw.p)return;const N=720,g=new THREE.BufferGeometry(),c=document.createElement("canvas");c.width=c.height=32;const x=c.getContext("2d"),r=x.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,"#fff");r.addColorStop(.35,"#ffffffd0");r.addColorStop(1,"#fff0");x.fillStyle=r;x.fillRect(0,0,32,32);
 g.setAttribute("position",new THREE.BufferAttribute(fw.P=new Float32Array(N*3).fill(-999),3));g.setAttribute("color",new THREE.BufferAttribute(fw.C=new Float32Array(N*4),4));fw.v=new Float32Array(N*3);fw.l=new Float32Array(N);fw.k=new Float32Array(N*3);fw.n=0;
 fw.p=new THREE.Points(g,new THREE.PointsMaterial({size:2.7,map:new THREE.CanvasTexture(c),vertexColors:true,transparent:true,depthWrite:false,toneMapped:false,fog:false,sizeAttenuation:true}));fw.p.frustumCulled=false;fw.p.visible=false;W.add(fw.p)};
const FWC=["#ffd23d","#ff4d3d","#4fd8ff","#7dff8a","#ff7be5","#ffffff"].map(c=>new THREE.Color(c).convertSRGBToLinear());
/* one burst at a place: a ball of sparks in one or two colours */
const fwBurst=(x,y,z)=>{const N=FWN[gfLv()],n=Math.round(N/6),c=pick(FWC),d=pick(FWC),v0=rnd(26,38);for(let i=0;i<n;i++){const j=fw.n=(fw.n+1)%N,a=Math.random()*2*PI,u=Math.random()*2-1,s=Math.sqrt(1-u*u),v=v0*(Math.random()<.75?rnd(.86,1):rnd(.3,.8)),k=Math.random()<.6?c:d;fw.P.set([x,y,z],j*3);fw.v.set([Math.cos(a)*s*v,u*v+2,Math.sin(a)*s*v],j*3);fw.k.set([k.r,k.g,k.b],j*3);fw.l[j]=rnd(1.2,1.9)}};
/* s seconds of them, seen past the point the camera looks at: dir is the way to look, in the player's own space. big: for a cup or a series, otherwise a few for a won match */
const fwGo=(s,dir=0,wide=.9,big=1)=>{fwOn();fw.t=s;fw.q=0;fw.d=dir;fw.w=wide;fw.g=big;fw.p.visible=true;fw.b=4.7;boom()};
const boom=()=>playB(buf.fire,fw.g?.8:.5);
const fwFrame=dt=>{if(!fw.p?.visible)return;let live=0;if(fw.t>0){fw.t-=dt;live=1;if((fw.b-=dt)<=0&&fw.t>1.5){fw.b=4.7;boom()}if((fw.q-=dt)<=0){fw.q=fw.g?rnd(.12,.34):rnd(.38,.75);const a=fw.d+rnd(-fw.w,fw.w),r=rnd(R+34,R+62);/* higher where the stands are higher */fwBurst(Math.sin(a)*r,(fw.g?rnd(48,72):rnd(46,62))+({1:15,4:5,6:9}[M?.cd?.s]||0),9+Math.cos(a)*r)}}
 const N=720,q=Math.exp(-dt*1.35);for(let i=0;i<N;i++){if(fw.l[i]<=0)continue;fw.l[i]-=dt;const b=i*3;if(fw.l[i]<=0){fw.P[b+1]=-999;fw.C[i*4+3]=0;continue}live=1;fw.v[b]*=q;fw.v[b+1]=fw.v[b+1]*q-5.5*dt;fw.v[b+2]*=q;for(let j=0;j<3;j++)fw.P[b+j]+=fw.v[b+j]*dt;const f=Math.min(1,fw.l[i]/.8)*(fw.l[i]<.5&&Math.random()<.3?.3:1);fw.C.set([fw.k[b],fw.k[b+1],fw.k[b+2],f],i*4)}
 const g=fw.p.geometry.attributes;g.position.needsUpdate=g.color.needsUpdate=true;if(!live)fw.p.visible=false};
/* ---- the big words ---- */
const celOn=(big,name,line)=>{const e=$("cel");e.innerHTML=`<b class="big">${big}</b><p><b>${esc(name)}</b>${line?`<span>${line}</span>`:""}</p>`;e.classList.remove("lite");e.hidden=false;clearTimeout(celOn.t)};const celOff=()=>{$("cel").hidden=true};
const milT=b=>{const q=M.I.bats.find(x=>x.n===b.n&&x.r===b.runs)||{f:0,s:0};return[{200:"Double century",300:"Triple century"}[b.mile]||"",plur(b.balls,"ball"),q.f?plur(q.f,"four"):"",q.s?plur(q.s,"six","sixes"):""].filter(Boolean).map(t=>`<i>${t}</i>`).join(" ")};
/* ---- how they move ---- */
/* running with the arms out like an aeroplane */
const PLANE=t=>{const l=Math.sin(t*2.6)*.16;return p=>{armTo(p,0,96+l*90,80,.62);armTo(p,1,96-l*90,80,.62);p.eL=[0,-1,-.2];p.eR=[0,-1,-.2];p.fg=[.05,.05,0];p.nod=[.18,0,0];p.neck=[p.neck[0]+l*.4,p.neck[1],p.neck[2]]}};
/* jumping with the bat and the other fist in the air */
const LEAP=t=>{const j=hopK(t,.78),y=j.y*.42,c=j.k*.16,q=pose({hip:[0,.93+y-c,0],neck:[0,1.47+y-c,-.03+c*.5],nod:[.22,0,0],fL:[-.15,y,.02-y*.55],fR:[.15,y*.9,-.05-y*.7],fg:[.9,.9,0],eL:[-1,0,.1],eR:[1,0,-.1],wr:[0,0,0]});armTo(q,0,164-c*200,46,.6);armTo(q,1,166-c*160,40,.58);q.tip=RIG.add(q.hR,RIG.nm([.12,.97,.1+Math.sin(t*8)*.08]),.9);return q};
/* arms wide, face to the sky, the bat in the right hand */
const SKY=t=>{const u=sm01(0,.6,t),q=pose({hip:[0,.93,.02],neck:[0,1.46,-.06*u],nod:[.42*u,0,0],yaw:[0,Math.sin(t*1.3)*.16,0],fL:[-.17,0,.1],fR:[.17,0,-.08],fg:[.1,.8,0],eL:[0,-1,-.2],eR:[0,-1,-.2],wr:[0,0,0]});armTo(q,0,mix(24,112,u)+Math.sin(t*2.4)*5,80,.62);armTo(q,1,mix(24,116,u)-Math.sin(t*2.4)*5,78,.6);q.tip=RIG.add(q.hR,RIG.nm([.62,.74,.12]),.9);return q};
/* ---- the shots. Every part takes a tap to skip; the whole celebration goes together ---- */
const own=s=>M.side===s,crw=()=>[...fld,bwl,kp];
const celCam=(x,z,a,r,h,y,f)=>[[x+Math.sin(a)*r,h,z+Math.cos(a)*r],[x,y,z],f];
/* teammates on their feet at the rope */
const benchShot=(team,skip,d,ms)=>{let F;const Z=9+R-7;return{d,grp:"cel",init(){F=fld.slice(0,7);tvClear(...F);const l=team.xi.filter(p=>!skip.includes(p.n));F.forEach((f,i)=>{f.kit(team,{...l[i%l.length],bare:i%3?1:0});f.g.visible=true;f.at((i-3)*.92,Z+(i%2)*.55,PI);f.set(STAND)});yay(d,M.T.indexOf(team),1);ms?.()},
 act:t=>F.forEach((f,i)=>{f.mood=1;i%3===1?f.go("cl",CLAP(t+i*.2),9):f.go("c"+i%2,CHEER(t+i*.17,i%4),9)}),cam:t=>[[2.6-t*1.3,1.35,Z-(portrait()?5.6:5)],[.5-t*.45,1.3,Z],portrait()?46:42]}};
/* the whole ground, with the fireworks behind the far stand: when a cup or a series is won */
const skyShot=(d,yy)=>({d,grp:"win",init(){tvClear();yay(d,yy,2);fwGo(d+.6,PI*.86,.75);roar(.8,[1,2,3])},act(){},cam:t=>{const a=-.5+t*.07;return[[Math.sin(a)*13,2.4+t*.9,9+Math.cos(a)*16],[Math.sin(PI*.86)*(R+20),portrait()?15:/^[16]$/.test(M?.cd?.s)?29:21,9+Math.cos(PI*.86)*(R+20)],portrait()?54:/^[16]$/.test(M?.cd?.s)?58:54]}});
const mileScenes=b=>{const t=M.T[M.side],mine=M.side===0,ton=b.mile%100===0,L_=[],x=-.6,z=4,say_=()=>{const w=cmtr();com(milLine(b.mile,w),2,1);if(b.mile===100)com(comLine("hundred",CMTR[voxOf()]?w:1-w),1,1)};
 const start=()=>{celOn(b.mile,b.n,milT(b));tune(ton?"ton":"fifty",mine?.95:.5);say_()};
 const who=(f,p,o)=>{f.kit(t,o?{...p,...o}:p);f.g.visible=true};
 /* the jump and the raised bat, with the partner coming to join */
 L_.push({d:ton?2.7:3,grp:"cel",init(){tvClear(bat,non);who(bat,b.p);bat.at(x,z,.5);bat.set(LEANB(0));non.at(x-4.6,z+3.4,.9);non.set(STAND);yay(4,M.side,mine?2:1);start()},
  act(s){bat.mood=non.mood=1;s<(ton?1.6:.8)?bat.go("lp",LEAP(s),12):bat.go("ra",RAISE(s-.8),8);const d=non.seek(x-1.1,z-.05,3.6,8);if(d<.3)non.turnTo(x,z,8);non.move("cl",{...CLAP(s),tip:[.5,.5,.6]},8,{bat:1})},cam:s=>{const a=.95-s*.32,c=celCam(x-.4,z,a,portrait()?4.3:3.7,.75+s*.1,1.42,portrait()?46:42);return c}});
 if(ton){/* helmet off, arms wide */
  L_.push({d:3,grp:"cel",init(){tvClear(bat);who(bat,b.p,{bare:1});bat.at(x,z,PI*.86+PI);bat.set(STAND);yay(3,M.side,1)},act(s){bat.mood=1;s<1.9?bat.go("sk",SKY(s),7):bat.go("ra",RAISE(s-1.9),7)},cam:s=>{const a=PI*.86+PI+.5-s*.3;return[[x+Math.sin(a)*3.3,.62+s*.05,z+Math.cos(a)*3.3],[x,1.75,z],portrait()?56:50]}});}
 if(mine)L_.push(benchShot(t,[b.n],ton?2.3:2));L_.at(-1).end=1;return L_};
const hatScenes=()=>{const s=1-M.side,t=M.T[s],mine=s===0,I=M.I,p=bowler_(),L_=[],A=.35,z0=13,v=5.2;let F,c;const l=(I.bats||[]).filter(q=>q.o).sort((a,b)=>(I.fw||[]).findIndex(w=>w[2]===a.n)-(I.fw||[]).findIndex(w=>w[2]===b.n)).slice(-3).map(q=>`<i>${esc(sn(q.n))}</i>`).join(" ");
 /* the run, arms out, everyone after the bowler */
 L_.push({d:2.7,grp:"cel",init(){F=[...fld.slice(0,6),kp];tvClear(bwl,...F);bwl.kit(t,p);bwl.g.visible=true;bwl.at(0,z0,A);bwl.set(STAND);F.forEach((f,i)=>{f.g.visible=true;f.at(Math.sin(A)*(-3.2-i*.7)+(i%2?1:-1)*(.9+i*.28)*Math.cos(A),z0+Math.cos(A)*(-3.2-i*.7)-(i%2?1:-1)*(.9+i*.28)*Math.sin(A),A);f.set(READY_F);f.S_=null});celOn("Hat-trick!",p.n,l);tune("hat",mine?1:.5);{const w=cmtr();com(comLine("hat",w),2,1);if(mine)com(comLine("hat",CMTR[voxOf()]?w:1-w),1,1)}yay(5,s,mine?2:1)},
  act(q){const at=(d)=>[Math.sin(A)*d,z0+Math.cos(A)*d],w=at(v*q);bwl.mood=1;bwl.at(w[0],w[1],A);bwl.loco({min:3,over:PLANE(q)});F.forEach((f,i)=>{f.mood=1;const g=f.g.position,m=v*DT*1.02;f.at(g.x+Math.sin(A)*m,g.z+Math.cos(A)*m,A);f.loco({min:3,over:y=>{if(i%2){armTo(y,0,160,40,.6);armTo(y,1,160,40,.6)}}})})},
  cam(q){const d=v*q,k=portrait()?5.4:4.9,a=A+.32-q*.1,X=Math.sin(A)*d,Z=z0+Math.cos(A)*d;return[[X+Math.sin(a)*k,1+q*.05,Z+Math.cos(a)*k],[X,1.25,Z],portrait()?48:42]}});
 /* the huddle: jumping round the bowler */
 L_.push({d:3,grp:"cel",init(){F=[...fld.slice(0,8),kp];tvClear(bwl,...F);c=[0,20];bwl.g.visible=true;bwl.at(...c,PI*.86+PI);bwl.set(STAND);this.to=F.map((f,i)=>{const a=i/F.length*2*PI+.2,q=1.12+i%2*.3;f.g.visible=true;f.at(c[0]+Math.sin(a)*(q+1.9+i%3*.6),c[1]+Math.cos(a)*(q+1.9+i%3*.6),a+PI);f.set(READY_F);f.S_=null;return[c[0]+Math.sin(a)*q,c[1]+Math.cos(a)*q]});yay(3,s,1)},
  act(q){bwl.mood=1;q<1.5?bwl.go("ro",ROAR(q),10):bwl.go("ce0",CHEER(q),9);F.forEach((f,i)=>{f.mood=1;const o=this.to[i],d=f.seek(o[0],o[1],4.8,9);f.turnTo(d>.4?o[0]:c[0],d>.4?o[1]:c[1],10);f.move("ch"+i%3,CHEER(q+i*.13,i%4),10)})},cam(q){const a=PI*.86+PI+.35-q*.22;return[[c[0]+Math.sin(a)*(6.4-q*.3),.9+q*.55,c[1]+Math.cos(a)*(6.4-q*.3)],[c[0],1.75,c[1]],portrait()?60:50]}});
 L_.at(-1).end=1;return L_};
/* without cut scenes: the words, the crowd and the voice, while the game goes on */
const celLite=b=>{const hat=b.hat===3;if(!hat&&!b.mile)return;const mine=hat?M.side===1:M.side===0;hat?celOn("Hat-trick!",bowler_()?.n||"",""):celOn(b.mile,b.n,milT(b));$("cel").classList.add("lite");celOn.t=setTimeout(celOff,2600);tune(hat?"hat":b.mile%100===0?"ton":"fifty",mine?.85:.45);com(hat?comLine("hat"):milLine(b.mile),2,1)};
