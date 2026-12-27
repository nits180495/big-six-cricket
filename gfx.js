/* how much work the picture is: sharpness, shadows, the size of the crowd and how many pictures a second. Loaded after crowd.js.
   store.gfx: 2 high, 1 medium, 0 low, anything else is automatic, which starts high and steps down on a phone that can't keep up (store.gfa) */
const GFP=[{pr:1,sh:1024,cr:.55,gap:10},{pr:1.5,sh:1024,cr:.7,gap:10},{pr:2,sh:2048,cr:1,gap:0}],GFN=["low","medium","high"];
const gfAuto=()=>!(store.gfx>=0&&store.gfx<=2),gfLv=()=>gfAuto()?store.gfa??2:store.gfx;
let gfOn=-1,gfBusy=0;
const gfApply=()=>{const l=gfLv(),p=GFP[l];if(l===gfOn)return;gfOn=l;gfBusy=0;crQ=p.cr;ren.setPixelRatio(Math.min(devicePixelRatio||1,p.pr));if(sun.shadow.mapSize.x!==p.sh){sun.shadow.mapSize.set(p.sh,p.sh);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}
 const ty=l===2?THREE.PCFSoftShadowMap:THREE.PCFShadowMap;if(ren.shadowMap.type!==ty){ren.shadowMap.type=ty;sc.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>{m.needsUpdate=true})})}};
/* true: leave this picture out. Behind a menu 30 a second is plenty for any phone */
const gfSkip=gap=>gap<Math.max(GFP[gfOn<0?2:gfOn].gap,scr!==null&&scr!=="wear"&&scr!=="pre"&&scr!=="menu"?28:0)-1;
/* on automatic: twice three seconds below 42 pictures a second and it takes one step down. If even low doesn't help, the phone itself draws only 30 a second,
   as it does when it saves battery: then the full picture comes back and stays for the day (store.gfd) */
let gfT=0,gfN=0,gfTry=null;const gfDay=()=>new Date().toDateString();
const gfFrame=dt=>{gfApply();if(!gfAuto()||paused||!M||ph==="off"||document.visibilityState!=="visible"){gfT=gfN=0;return}gfT+=dt;gfN++;if(gfT<3)return;const m=gfT/gfN;gfT=gfN=0;const set=l=>{store.gfa=l;keep();gfApply()};
 if(gfTry){if(m<gfTry.m*.88){gfTry=null;return}if(gfOn>0)return set(gfOn-1);store.gfd=gfDay();set(gfTry.l);gfTry=null;return}
 if(m<.0238||!gfOn||store.gfd===gfDay()){gfBusy=0;return}if(++gfBusy<2)return;gfBusy=0;gfTry={m,l:gfOn};set(gfOn-1)};
const gfSay=()=>gfAuto()?gfLv()===2?"automatic":`automatic, now ${GFN[gfLv()]}`:["low, saves battery","medium","high"][store.gfx];
/* automatic, high, medium, low */
const gfNext=()=>{store.gfx=gfAuto()?2:store.gfx?store.gfx-1:3;if(store.gfx===3){delete store.gfa;delete store.gfd;gfTry=null}keep();gfApply()};
