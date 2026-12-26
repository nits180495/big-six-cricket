/* how much work the picture is: sharpness, shadows, the size of the crowd and how many pictures a second. Loaded after crowd.js.
   store.gfx: 2 high, 1 medium, 0 low, anything else is automatic, which starts high and steps down on a phone that can't keep up (store.gfa) */
const GFP=[{pr:1,sh:1024,cr:.4,gap:28},{pr:1.5,sh:1024,cr:.7,gap:10},{pr:2,sh:2048,cr:1,gap:0}],GFN=["low","medium","high"];
const gfAuto=()=>!(store.gfx>=0&&store.gfx<=2),gfLv=()=>gfAuto()?store.gfa??2:store.gfx;
let gfOn=-1,gfOdd=0,gfBusy=0;
const gfApply=()=>{const l=gfLv(),p=GFP[l];if(l===gfOn)return;gfOn=l;gfBusy=0;crQ=p.cr;crSlow=0;ren.setPixelRatio(Math.min(devicePixelRatio||1,p.pr));if(sun.shadow.mapSize.x!==p.sh){sun.shadow.mapSize.set(p.sh,p.sh);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}
 /* on low the shadows are redrawn for every other picture */ren.shadowMap.autoUpdate=l>0;ren.shadowMap.needsUpdate=true;
 const ty=l===2?THREE.PCFSoftShadowMap:THREE.PCFShadowMap;if(ren.shadowMap.type!==ty){ren.shadowMap.type=ty;sc.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>{m.needsUpdate=true})})}};
/* true: leave this picture out. Behind a menu 30 a second is plenty for any phone */
const gfSkip=gap=>gap<Math.max(GFP[gfOn<0?2:gfOn].gap,scr!==null&&scr!=="wear"&&scr!=="pre"&&scr!=="menu"?28:0)-1;
const gfFrame=dt=>{gfApply();if(!gfOn){gfOdd^=1;if(gfOdd)ren.shadowMap.needsUpdate=true;return}
 /* eight slow seconds in play, on automatic: one step down */if(!gfAuto()||paused||document.visibilityState!=="visible")return;gfBusy=dt>.034?gfBusy+dt:Math.max(0,gfBusy-dt*.6);if(gfBusy>8){store.gfa=gfOn-1;keep();gfApply()}};
const gfSay=()=>gfAuto()?gfLv()===2?"automatic":`automatic, now ${GFN[gfLv()]}`:["low, saves battery","medium","high"][store.gfx];
/* automatic, high, medium, low */
const gfNext=()=>{store.gfx=gfAuto()?2:store.gfx?store.gfx-1:3;if(store.gfx===3)delete store.gfa;keep();gfApply()};
