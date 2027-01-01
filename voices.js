/* the commentary box: two made-up commentators, recorded line by line (snd/say0.mp3, snd/say1.mp3). lines.js holds the words and where each recording sits. Loaded before audio.js */
const CMTR=VO.map(v=>({n:v.n,d:v.d}));
/* unless one is chosen, they swap every over, as on television */
const voxOf=()=>store.vox??"mix";
const cmtr=()=>{const v=voxOf();if(CMTR[v])return+v;return M&&M.cd?((M.cd.a*100|0)+M.inn.length+(M.I.balls/6|0))%2:0};
/* the other one, for a quick word after a big moment */
const cmtr2=()=>CMTR[voxOf()]?+voxOf():1-cmtr();
/* every line of a kind is used before any comes round again */
/* ok: only these lines of the kind fit, for each commentator */const bag={};const comLine=(k,w=cmtr(),ok)=>{const l=VO[w].say[k],id=w+k+(ok?"*"+ok[w].join(""):""),was=bag[id]?.was;if(!bag[id]?.q.length){const q=(ok?ok[w]:l.map((_,i)=>i)).map(i=>[Math.random(),i]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);if(q.length>1&&q[q.length-1]===was)q.reverse();bag[id]={q}}const i=bag[id].q.pop();bag[id].was=i;return{w,s:l[i][0],a:l[i][1],z:l[i][2],d:l[i][3]}};
/* the recordings: one file each, fetched once, and a line is unpacked only when it is needed */
const sayF={};const sayGet=w=>sayF[w]=sayF[w]||fetch(`snd/say${w}.mp3`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(()=>{sayF[w]=null;return null});
const unpack=d=>new Promise((y,x)=>{const p=ac.decodeAudioData(d,y,x);p?.catch?.(()=>{})});
let sayS=null;const sayStop=(q=.025)=>{if(!sayS)return;const{s,g}=sayS,t=ac.currentTime;sayS=null;s.onended=null;try{g.gain.setTargetAtTime(0,t,q);s.stop(t+q*6)}catch(e){}};
const sayIt=(l,done)=>sayGet(l.w).then(b=>b&&unpack(b.slice(l.a,l.a+l.z))).then(b=>{if(!b||!done(0))return done(1);const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.connect(g);g.connect(au.vo);s.onended=()=>{sayS=null;done(1)};s.start();sayS={s,g}}).catch(()=>done(1));
const voxUi=()=>{$("ovox").innerHTML=`<option value="mix">Both, taking turns</option>${CMTR.map((c,i)=>`<option value="${i}">${c.n}</option>`).join("")}`;const c=CMTR[voxOf()];$("ovox").value=c?voxOf():"mix";$("ovoxn").textContent=c?`${c.d}.`:`${CMTR[0].n} and ${CMTR[1].n}. Pick one to hear them.`};
$("ovox").onchange=e=>{store.vox=e.target.value==="mix"?"mix":+e.target.value;if((store.com??2)===0)store.com=2;keep();hush();opt();com(comLine("hello"),1)};
