/* Left-handers. While one is on strike the whole field is the mirror image (LH in world.js), and everyone who is not left-handed is mirrored back. Loaded after people.js, before body.js.
   Who is left-handed comes from the name, unless the player chose it: store.hands for everyone else, bh and ba on a career player */
const PACE=k=>k==="fast"||k==="swing"||k==="medium";
const handOf=p=>p.id==="me"?{b:(C||draft).bh,a:(C||draft).ba}:store.hands?.[p.n]||{};
const leftBat=p=>!!p&&!!p.n&&(handOf(p).b||(p.id!=="me"&&hash(p.n+"left")%100<27?"L":"R"))==="L",
 leftArm=p=>!!p&&!!p.n&&PACE(p.k)&&(handOf(p).a||(p.id!=="me"&&hash(p.n+"arm")%100<24?"L":"R"))==="L";
/* two-player matches and the first lessons are played by right-handers only */
const lhOn=()=>store.lhb!==0&&!(M&&(isDu()||M.gd)),batH=p=>lhOn()&&leftBat(p)?-1:1,armH=p=>lhOn()&&leftArm(p)?-1:1,strikeH=()=>batH(bx()[M.I.a]);
const kindT=p=>leftArm(p)&&store.lhb!==0?`Left-arm ${p.k}`:cap(p.k),handT=p=>leftBat(p)&&store.lhb!==0?"left-handed":"";
const setLH=h=>{const c=h!==LH;LH=h;W.scale.x=-h;FIGS.forEach(f=>f.flip());if(!c)return;camSnap=true;tailCut();
 /* the two side buttons swap over, so that each one still points the way the ball goes */
 const b=$("keys").querySelectorAll('[data-ic="left"],[data-ic="right"]');b.forEach((e,i)=>{const s=(i?1:-1)*h;e.dataset.s=s;for(const n of e.childNodes)if(n.nodeType===3&&n.data.trim())n.data=s<0?"Leg side":"Off side"})};
