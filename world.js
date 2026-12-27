const $=i=>document.getElementById(i),R=62,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
const TEAMS=[["India","IND","#1c6fe0","#ff8f2b"],["Australia","AUS","#ffc81f","#1c5c3a"],["England","ENG","#cf2436","#16264f"],["Pakistan","PAK","#12804c","#e8e25a"],["New Zealand","NZ","#2b2e33","#cfd3d8"],["South Africa","SA","#15a56a","#ffd23f"],["Sri Lanka","SL","#2742b8","#ffcb2e"],["West Indies","WI","#861b3c","#f2b33d"],["Bangladesh","BAN","#0c7257","#e0303a"],["Afghanistan","AFG","#3b82f0","#d22f3a"]];
const NAT=TEAMS;
const BATS=["Sparks","Tinder","Flint","Ember","Striker","Birch","Blaze","Splint","Cinder","Ash","Wick"],BOWL=[["Aspen","fast"],["Torch","swing"],["Kindle","medium"],["Whittle","off spin"],["Smoke","leg spin"]];
const TOUR=[[8,32],[9,38],[7,44],[6,50],[4,55],[5,60],[3,65],[2,71],[1,78],[0,85]];
const FIELDS=[[["slip",3.5,-14],["point",27,4],["cover",24,18],["mid-off",10,30],["mid-on",-11,29],["midwicket",-25,14],["deep square leg",-55,2],["deep cover",46,30],["fine leg",-24,-46]],
[["third man",26,-48],["point",26,2],["extra cover",20,22],["long-off",20,52],["long-on",-20,52],["midwicket",-24,16],["deep midwicket",-49,26],["deep point",55,5],["square leg",-22,-3]],
[["short third",13,-19],["deep point",55,-2],["cover",25,16],["long-off",17,53],["mid-on",-10,27],["cow corner",-36,43],["deep square leg",-56,-3],["sweeper",45,33],["short fine leg",-14,-18]]];

/* storage */
let WHT=0;/* 1 while a Test match is on: everyone in white */
let store={stars:[],best:0,snd:1,me:0,save:null,L:null,C:null,cuts:2,view:0};
/* Before 4.9 some teams and cups had other names. Saves from then get the names of today. The old names are not written here, only a number worked out from each of them */
const nameOf=(()=>{const T={"tjqobl":"Big Six League","1lhakqc":"Nations Cup","rthoif":"Eastern Cup","16uukg8":"Seaface Stingrays","11peh5h":"SST","jxrl7h":"Lagoon Leopards","2k0dq5":"LGL","13piujk":"Garden Geckos","w652rh":"GGK","qlhfnn":"Delta Dragonflies","x76c7m":"DDF","1p21u5s":"Citadel Cyclones","114qzny":"CTC","1tpbz9u":"Plateau Pythons","1p3eirh":"PLP","16yf7x3":"Dune Drifters","hhal7r":"DDR","12ysu1":"Wheatfield Wolves","pquzi9":"WFW","djhri4":"Saltpan Scorpions","arja9o":"SPS","nwnahr":"Orchard Owls","1yqwoz4":"ORO","14el49w":"Coastal State","mdum8j":"COA","1pjvy0q":"Hill State","1838173":"HIL","1sjuhiw":"River State","d7g19s":"RIV","pgly2w":"Desert State","1bhav6w":"DES","13040lr":"Forest State","9r6g75":"FOR","109i7v0":"Lake State","16ky3r3":"LAK","18yessy":"Valley State","19x5y2n":"VAL","1lt4irt":"Island State","x68lm4":"ISL","1fvdy0q":"#0b8f8c","awg2g0":"#e8a200","fkyyck":"#2f9e44","15vljtn":"#5b3fa8","shava4":"#30363f","1kwke8b":"#7a1f3d","1vwfwt7":"#b5531c","z4gzbq":"#8d99a6","11t52sd":"#d65db1","1neaw4s":"#1b4332"},H=s=>{let h=(2166136261^s.length)>>>0;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return T[h.toString(36)]};
 return s=>/^#[0-9a-f]{6}$/i.test(s)?H(s)||s:s.length>24&&!s.includes(" ")?s:s.replace(/[A-Z][A-Za-z]*(?: [A-Z][A-Za-z]*)*/g,x=>{const w=x.split(" "),o=[];for(let i=0;i<w.length;){let n=Math.min(4,w.length-i),r;for(;n>0&&!(r=H(w.slice(i,i+n).join(" ")));n--);o.push(r||w[i]);i+=n||1}return o.join(" ")}).replace("Big Six League season","League season")})();
const nameAll=v=>typeof v==="string"?nameOf(v):Array.isArray(v)?v.map(nameAll):v&&typeof v==="object"?Object.fromEntries(Object.entries(v).map(([k,x])=>[nameOf(k),nameAll(x)])):v;
const nameNew=s=>{if(!s||s.nm)return s;/* a name that somebody typed stays as it is, wherever it is written */const l=[...(s.cars||[]),s.C,s.draft,...(s.hof||[])].map(c=>c&&(c.name||c.n)).filter(n=>n&&nameOf(n)!==n),q=n=>JSON.stringify(n).slice(1,-1);let t=JSON.stringify(s);l.forEach((n,i)=>t=t.split(q(n)).join(`~${i}~`));t=JSON.stringify(nameAll(JSON.parse(t)));l.forEach((n,i)=>t=t.split(`~${i}~`).join(q(n)));const o=JSON.parse(t);o.nm=1;return o};
try{Object.assign(store,nameNew(JSON.parse(localStorage.getItem("matchstick")||"{}")))}catch(e){}
const keep=()=>{try{localStorage.setItem("matchstick",JSON.stringify(store))}catch(e){}};

/* sound, all synthesised */
let ac=null,nbuf;
const wake=()=>{try{if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();nbuf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(ac.state!=="running"&&!document.hidden)ac.resume().catch(()=>{})}catch(e){}};
const noise=(f,q,vol,at,len)=>{if(!ac||!store.snd)return;const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime;s.buffer=nbuf;s.loop=true;b.type="bandpass";b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+at+len);s.connect(b);b.connect(g);g.connect(ac.destination);s.start(t,Math.random());s.stop(t+at+len+.05)};
const tone=(f,f2,vol,len,type="triangle",dl=0)=>{if(!ac||!store.snd)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+dl;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+len);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+len+.02)};
const sfx={hit:q=>{noise(1700,1.2,.5+q*.6,.002,.07);tone(620,190,.35+q*.3,.09)},pad:()=>{noise(500,1,.4,.002,.08)},bounce:()=>noise(260,1,.35,.002,.06),wkt:()=>{for(let i=0;i<4;i++)tone(900-i*130,420,.25,.08,"square",i*.05);noise(700,.6,.35,.3,1.4)},four:()=>{noise(900,.5,.35,.3,1.8)},six:()=>{noise(1000,.4,.6,.35,2.8);[523,659,784,1047].forEach((f,i)=>tone(f,f,.12,.22,"triangle",i*.11))},clap:()=>noise(2200,.7,.1,.1,.8)};

/* scene */
let ren;
try{ren=new THREE.WebGLRenderer({canvas:$("c"),antialias:true})}catch(e){const p=document.querySelector("#menu p");p.textContent=window.THREE?"This game needs WebGL, which is turned off in this browser. Try another browser.":"The 3D library didn't load. Check your connection and reload the page.";throw e}
ren.setPixelRatio(Math.min(devicePixelRatio||1,2));ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.outputEncoding=THREE.sRGBEncoding;ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.05;
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(45,1,.1,600),V=(x,y,z)=>new THREE.Vector3(x,y,z);
const hemi=new THREE.HemisphereLight(0xffffff,0x7a9a50,.62),sun=new THREE.DirectionalLight(0xfff0d0,.85);sun.position.set(-14,20,-8);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-16,right:16,top:22,bottom:-22,far:90});sun.target.position.set(0,0,9);sc.add(hemi,sun,sun.target);
const tex=(w,h,f,rx=1,ry=1)=>{const c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t};
const mat=(c,o={})=>new THREE.MeshLambertMaterial({color:new THREE.Color(c).convertSRGBToLinear(),...o}),add=(g,m,x=0,y=0,z=0,p=sc)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
const skyC=document.createElement("canvas");skyC.width=4;skyC.height=256;const skyT=new THREE.CanvasTexture(skyC);skyT.encoding=THREE.sRGBEncoding;
add(new THREE.SphereGeometry(400,24,16),new THREE.MeshBasicMaterial({map:skyT,side:THREE.BackSide,fog:false}));
const turf=tex(1024,1024,(g,w)=>{g.fillStyle="#4f9a34";g.fillRect(0,0,w,w);for(let i=0;i<16;i++){g.fillStyle=i%2?"#488f2f":"#59a53a";g.fillRect(0,i*64,w,64)}g.globalAlpha=.07;for(let i=0;i<16;i+=2){g.fillStyle="#fff";g.fillRect(i*64,0,64,w)}g.globalAlpha=.12;for(let i=0;i<9000;i++){g.fillStyle=i%2?"#1e5a12":"#d5f29a";g.fillRect(rnd(w),rnd(w),2,3)}});
/* play happens in W, flipped so that +x (off side for a right-hander) is on the right from behind the stumps */
const W=new THREE.Group();W.scale.x=-1;sc.add(W);
/* 1 while a right-hander is on strike, -1 for a left-hander: W is then the mirror image, so +x is always the off side */
let LH=1;
const flat=(g,m,y,z=0)=>{const o=add(g,m,0,y,z);o.rotation.x=-Math.PI/2;o.receiveShadow=true;return o};
const gnd=flat(new THREE.CircleGeometry(230,48),mat("#558f3a"),-.06);
flat(new THREE.CircleGeometry(R+5,72),mat("#fff",{map:turf}),0,9);
const soil=tex(128,512,(g,w,h)=>{g.fillStyle="#dcbd84";g.fillRect(0,0,w,h);for(let i=0;i<1800;i++){g.fillStyle=pick(["#cda968","#ead2a0","#c49f60"]);g.fillRect(rnd(w),rnd(h),rnd(1,5),rnd(1,9))}});
flat(new THREE.PlaneGeometry(3.1,22.6),mat("#fff",{map:soil}),.012,9);
const chalk=new THREE.MeshBasicMaterial({color:"#fffdf5"}),line=(w,d,x,z)=>{const o=flat(new THREE.PlaneGeometry(w,d),chalk,.02,z);o.position.x=x};
for(const [z,s] of [[0,1],[18,-1]]){line(2.7,.06,0,z);line(3.1,.06,0,z+1.25*s);line(.06,2.2,1.32,z+.3*s);line(.06,2.2,-1.32,z+.3*s)}
const rope=add(new THREE.TorusGeometry(R,.17,6,120),mat("#fffaf0"),0,.15,9);rope.rotation.x=Math.PI/2;
/* ring pieces are centred on the middle of the ground */
const G=new THREE.Group();G.position.z=9;sc.add(G);
/* ---- the advertising boards: sixteen pictures on one sheet, two of our own and fourteen of made-up companies. Every company is invented, see BRANDS in shows.js */
const AD0=[["#d3231b","#fff","BIG SIX CRICKET"],["#12162c","#fff","NITS","#ffc629","GAMING"]];
const adBox=(g,i,q)=>{const x=i%4*512,y=(i>>2)*64,f="'Arial Black',Impact,sans-serif";g.save();g.beginPath();g.rect(x,y,512,64);g.clip();g.fillStyle=q[0];g.fillRect(x,y,512,64);g.textBaseline="middle";g.textAlign="left";
 const two=typeof q[4]==="string";if(q.length===3||two){const s=two?" ":"";g.font="42px "+f;const a=g.measureText(q[2]+s).width,b=two?g.measureText(q[4]).width:0,k=Math.min(1,470/(a+b)),l=x+256-(a+b)*k/2;g.fillStyle=q[1];g.fillText(q[2],l,y+34,a*k);if(b){g.fillStyle=q[3];g.fillText(q[4],l+a*k,y+34,b*k)}}
 else{/* a company: its mark, its name and what it sells */const[bg,fg,n,kind,m]=q;g.font=(m%3===1?"italic ":"")+"41px "+f;const a=g.measureText(n).width;g.font="700 17px Arial,sans-serif";const c=g.measureText(kind).width,k=Math.min(1,(470-64-c-14)/a),w=62+a*k+14+c,l=x+256-w/2,cx=l+24,cy=y+32;g.fillStyle=fg;g.beginPath();if(m%4===0)g.arc(cx,cy,23,0,7);else if(m%4===1){g.moveTo(cx,cy-26);g.lineTo(cx+26,cy);g.lineTo(cx,cy+26);g.lineTo(cx-26,cy)}else if(m%4===2)for(let t=0;t<6;t++)g.lineTo(cx+Math.cos(t*1.0472)*25,cy+Math.sin(t*1.0472)*25);else{g.moveTo(cx-21,cy-22);g.lineTo(cx+21,cy-22);g.lineTo(cx+21,cy+4);g.quadraticCurveTo(cx+18,cy+20,cx,cy+26);g.quadraticCurveTo(cx-18,cy+20,cx-21,cy+4)}g.fill();g.fillStyle=bg;g.font="30px "+f;g.textAlign="center";g.fillText(n[0],cx,cy+2);g.textAlign="left";g.fillStyle=fg;g.font=(m%3===1?"italic ":"")+"41px "+f;g.fillText(n,l+62,y+34,a*k);g.globalAlpha=.85;g.font="700 17px Arial,sans-serif";g.fillText(kind,l+62+a*k+14,y+36)}g.restore()};
const ads=tex(2048,256,g=>{for(let i=0;i<16;i++)adBox(g,i,AD0[i%2])});ads.anisotropy=8;
/* boards side by side on a curve, seen from the middle of the ground. l: which picture each one shows, gap: the share of the way that stays free */
const adRing=(r,y1,y2,a,b,l,gap=0)=>{const P=[],U=[],N=[],I=[],n=l.length;l.forEach((c,q)=>{const s=b/n,t0=a+s*(q+gap/2),t1=t0+s*(1-gap),u0=c%4/4+.001,v1=1-(c>>2)/4-.004,m=Math.max(1,Math.ceil((t1-t0)*r/3.2));for(let k=0;k<=m;k++){const t=mix(t0,t1,k/m),x=Math.sin(t),z=Math.cos(t);P.push(x*r,y1,z*r,x*r,y2,z*r);N.push(-x,0,-z,-x,0,-z);const u=u0+(1-k/m)*.248;U.push(u,v1-.242,u,v1);if(k<m){const o=P.length/3-2;I.push(o,o+1,o+2,o+1,o+3,o+2)}}});const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(N,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g};
/* our own name is in the middle of both ends */const AD1=[1,2,7,12,0,4,1,9,14,5,10,3,1,15,8,11,13,6],adBG=[adRing(R+4,0,1.3,-Math.PI/36,Math.PI*2,[...AD1,...AD1]),new THREE.CylinderGeometry(R+4,R+4,1.3,96,1,true)];
/* banners on the front of an upper tier */
const adBan=(p,r,y1,y2,a,b,from=0)=>{const n=Math.max(1,Math.floor(r*b/((y2-y1)*8*1.3)));return add(adRing(r,y1,y2,a,b,Array.from({length:n},(_,i)=>AD1[(from+i*5)%18]),.22),adsM2,0,0,0,p)},adsM2=new THREE.MeshLambertMaterial({map:ads,side:THREE.DoubleSide});
const adsO=add(adBG[0],new THREE.MeshLambertMaterial({map:ads,side:THREE.DoubleSide}),0,0,0,G);
const GA=new THREE.Group();G.add(GA);const stands=[],ring=(r1,r2,y1,y2,a,b,m)=>{const g=new THREE.CylinderGeometry(r2,r1,y2-y1,40,1,true,a,b);return add(g,m,0,(y1+y2)/2,0,GA)};
const conc=mat("#f4e7cf",{side:THREE.DoubleSide}),roof=mat("#d3231b",{side:THREE.DoubleSide});
for(const [a,b] of [[.41,1.38],[1.91,1.19],[3.21,1.18],[4.49,1.38]]){ring(R+19,R+19,8.5,11,a,b,conc);ring(R+28.9,R+28.9,17.6,20.4,a,b,conc);ring(R+38,R+38,0,32.6,a,b,conc);ring(R+39.5,R+22,33.2,30.4,a,b,roof);ring(R+22,R+22,29,30.4,a,b,conc);adBan(GA,R+18.86,9.7,11.4,a+.015,b-.03,a*5|0);adBan(GA,R+28.72,19.3,21,a+.015,b-.03,a*5+3|0);
for(let i=0;i<=6;i++){const t=a+b*i/6;add(new THREE.CylinderGeometry(.24,.24,12.6,6),conc,Math.sin(t)*(R+28.4),25.2,Math.cos(t)*(R+28.4),GA)}}
/* pavilion down the ground */
const P=new THREE.Group();P.position.set(0,0,R+20);GA.add(P);const wht=mat("#fff6e2"),drk=mat("#5b2a20"),til=mat("#a5261a");
add(box(38,8,8),wht,0,4,0,P);for(let i=0;i<9;i++){add(box(2.6,2.3,.3),drk,-16+i*4,2.3,-4.05,P);add(box(2.6,1.6,.3),drk,-16+i*4,5.9,-4.05,P);add(box(.35,8,.35),wht,-18+i*4.5,4,-6.4,P)}
add(box(39,.5,3.4),til,0,4.2,-5.4,P);const pr=add(new THREE.CylinderGeometry(3,7.4,4.6,4,1),til,0,10.3,0,P);pr.rotation.y=Math.PI/4;pr.scale.x=1;pr.geometry.rotateY(0);pr.rotation.y=0;pr.geometry=new THREE.CylinderGeometry(.01,5.6,5,3,1);pr.geometry=(()=>{const s=new THREE.Shape();s.moveTo(-5.6,0);s.lineTo(0,4.8);s.lineTo(5.6,0);const g=new THREE.ExtrudeGeometry(s,{depth:41,bevelEnabled:false});g.rotateY(Math.PI/2);g.translate(-20.5,0,0);return g})();pr.position.y=8;
add(box(5,7,5),wht,0,13,0,P);const sp=add(new THREE.ConeGeometry(4.3,5,4),til,0,19,0,P);sp.rotation.y=Math.PI/4;
const face=add(new THREE.CircleGeometry(1.8,28),new THREE.MeshBasicMaterial({map:tex(128,128,g=>{g.fillStyle="#fff";g.fillRect(0,0,128,128);g.translate(64,64);g.strokeStyle="#1d1714";g.lineCap="round";for(let i=0;i<12;i++){g.lineWidth=5;g.beginPath();g.moveTo(0,-56);g.lineTo(0,-48);g.stroke();g.rotate(Math.PI/6)}g.lineWidth=7;g.beginPath();g.moveTo(-26,-18);g.lineTo(0,0);g.lineTo(18,-40);g.stroke()})}),0,13.8,-2.55,P);face.rotation.y=Math.PI;
const sight=add(box(11,6,.4),mat("#ffffff"),0,3.4,R+5.5,G);
const leaf=[mat("#3c7f35"),mat("#4e9640"),mat("#2f6d35")];for(let i=0;i<34;i++){const a=(i<18?rnd(-.4,.4):rnd(Math.PI-.35,Math.PI+.35)),r=rnd(R+33,R+60),h=rnd(7,13),x=Math.sin(a)*r,z=Math.cos(a)*r;add(new THREE.CylinderGeometry(.5,.7,h,6),drk,x,h/2,z,GA);for(let k=0;k<3;k++)add(new THREE.IcosahedronGeometry(rnd(3,5),1),leaf[k],x+rnd(-2.5,2.5),h+rnd(-1,3),z+rnd(-2,2),GA)}
const lamp=new THREE.MeshBasicMaterial({color:"#fffbe8"});for(const a of [.36,1.85,3.18+.98,5.92]){const r=R+44,x=Math.sin(a)*r,z=Math.cos(a)*r;add(new THREE.CylinderGeometry(.6,1.2,50,8),mat("#d8d2c4"),x,25,z,GA);const h=new THREE.Group();h.position.set(x,52,z);GA.add(h);h.lookAt(0,20,9);add(box(10,6,.8),mat("#6d6a66"),0,0,0,h);for(let i=0;i<15;i++)add(new THREE.CircleGeometry(.8,12),lamp,-4+(i%5)*2,-2+(i/5|0)*2,.45,h)}
const clouds=[],cm=new THREE.MeshBasicMaterial({color:"#fff",transparent:true,opacity:.9,fog:false});for(let i=0;i<9;i++){const g=new THREE.Group(),a=-1.1+i*.29;g.position.set(Math.sin(a)*330,rnd(75,150),Math.cos(a)*330);for(let k=0;k<4;k++){const s=add(new THREE.SphereGeometry(rnd(9,17),12,8),cm,k*15-22,rnd(-2,4),0,g);s.scale.y=.45}sc.add(g);clouds.push(g)}
const LOOK=[["#1f8fc4","#bfe9ee","#ffffff",.66,"#fff0d0",.85,1],["#36518f","#ffb27a","#ffd9b8",.58,"#ffb468",.85,.75],["#0b1a38","#2c5278","#cfe0ff",.5,"#f4f7ff",.8,.12]];

const UP=V(0,1,0),stick=new THREE.CylinderGeometry(1,1,1,10),ball8=new THREE.SphereGeometry(1,18,14),blobM=new THREE.MeshBasicMaterial({color:"#0c2005",transparent:true,opacity:.3,depthWrite:false});
