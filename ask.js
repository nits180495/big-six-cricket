/* Between matches: offers a harder or an easier level when your results ask for it, and now and then asks for a rating or an idea. Loaded after guide.js.
   store.mt counts finished matches, store.dl holds the last results as [level 0-5, how it went: 2 very well, 1 well, 0 level, -1 badly], store.da is the match when a level was last offered */
const ASKNO=/duel|nets|slog|daily/,helpTo=()=>{try{return window.PhoneFile?.help?.()||""}catch(e){return""}},canRate=()=>{try{return!!window.PhoneFile?.inStore?.()}catch(e){return false}};
/* called once when a match is over. Matches that the computer played for you say nothing about your level */
const askMark=(win,tie,left)=>{if(isDu()||ASKNO.test(M.mode)||M.gd||M.tr||M.auto||M.skp)return;let g=tie?0:win?1:-1;
 if(M.mode==="career"){/* one player's match: what counts is how well you played yourself */const r=C?.log?.[0]?.rt;if(r===undefined)return;g=r>=8.5?2:r>=7?1:r<4.5?-1:0}
 else if(g>0&&M.max>2){const t=two(),n=M.overs*6,bat=t?M.T[M.side]===M.T[0]:mineBats();/* an easy win: many balls and wickets to spare, or a third more runs than they made */if(!M.tst&&(bat?left>=n*.3&&M.max-M.I.w>=5:M.target>1&&M.I.runs<(M.target-1)*.66))g=2}
 store.mt=(store.mt||0)+1;store.dl=[[M.mode==="tour"?store.tdf??2:diffNow(),g],...(store.dl||[])].slice(0,5);M.ak=1};
/* what to ask after this match: {up}, {down}, {rate} or nothing. Never two things at once, and a level at most every third match */
const askPick=()=>{if(!M?.ak)return null;M.ak=0;const l=store.dl||[],[d,g]=l[0]||[],p=l[1]?.[0]===d?l[1][1]:0;
 if(!store.dx&&store.mt-(store.da??-9)>=3){if(d<5&&(g===2||g>0&&p>0))return{up:d+1,d,far:g===2&&p===2&&d<4};if(d>0&&g<0&&p<0)return{down:d-1,d}}
 /* not right after a bad match, if it can wait */return store.rt!=="x"&&store.mt>=(store.rn||3)+(g<0?2:0)&&(helpTo()||canRate())?{rate:1}:null};
/* every kind of match keeps its level in its own place */
const lvSet=i=>{const v=DIFFS[i][0],m=M?.mode;if(m==="quick"){store.qlv=v;M.lv=v;const s=$("qlv");s.value=v;s.closest("label").nextElementSibling.textContent=DIFFS[i][2]+"."}else if(m==="tour")store.tdf=i;else if(m==="rescue")store.rdf=i;else if(m==="career"){C.df=i;saveC()}else if(m==="league"){L.lv=v;saveL()}else if(m==="cup"){K.lv=v;saveK()}keep()};
const askShow=(q,go)=>{const n=i=>DIFFS[i][1],now=q.d!==undefined&&n(q.d),stay=`<button class="go" data-k="no">Stay on ${now}</button>`;if(!q.rate){store.da=store.mt;keep()}
 if(q.up)card(`<h2>Ready for ${n(q.up)}?</h2><p>You are playing well on ${now}.</p><div class="panel"><b>${n(q.up)}</b><p class="note">${DIFFS[q.up][2]}.</p></div><button class="go main" data-k="lv:${q.up}">Play on ${n(q.up)}</button>${q.far?`<button class="go" data-k="lv:${q.up+1}">Play on ${n(q.up+1)}<small>${DIFFS[q.up+1][2]}</small></button>`:""}${stay}<button class="go" data-k="never">Don't ask again</button>`,
  {lv(i){lvSet(+i);go()},no:go,never(){store.dx=1;keep();go()}});
 else if(q.down!==undefined)card(`<h2>Want it a little easier?</h2><p>Two hard matches in a row on ${now}.</p><div class="panel"><b>${n(q.down)}</b><p class="note">${DIFFS[q.down][2]}.</p></div><div class="panel"><b>A tip</b><p class="note">Start along the ground until your confidence is up, then go for the big shots. A block gives energy back.</p></div><button class="go main" data-k="lv:${q.down}">Play on ${n(q.down)}</button><button class="go" data-k="set">Open Settings<small>Controls, ball marker, gold ring, fielding</small></button>${stay}<button class="go" data-k="never">Don't ask again</button>`,
  {lv(i){lvSet(+i);go()},set(){go();ctlFrom="menu";show("controls")},no:go,never(){store.dx=1;keep();go()}});
 else{const later=()=>{store.ra=(store.ra||0)+1;if(store.ra>2)store.rt="x";store.rn=store.mt+8;keep();go()},done=f=>()=>{f();store.rt="x";keep();go()};
  card(`<h2>Help us make it better</h2><p>You have played ${plur(store.mt,"match")}. Tell us what you like and what we should change.</p>${askB("main")}<button class="go" data-k="no">Later</button>`,{rate:done(goRate),idea:done(goIdea),no:later})}};
const askB=c=>(canRate()?`<button class="go ${c}" data-k="rate" data-ask="rate">Rate on Google Play</button>`:"")+(helpTo()?`<button class="go ${canRate()?"":c}" data-k="idea" data-ask="idea">Send an idea<small>Opens your email app</small></button>`:"");
const goRate=()=>{try{window.PhoneFile.rate()}catch(e){}},goIdea=()=>{try{window.PhoneFile.mail(helpTo(),"Big Six Cricket: my idea","What I like:\n\n\nWhat should be better:\n\n\n")}catch(e){}};
/* the question comes when you leave the score page, before the next thing opens */
for(const id of["done","again"]){const b=$(id),f=b.onclick;b.onclick=()=>{const q=askPick();if(!q)return f();askShow(q,f)}}
/* always there in Settings too, where there is an email app or Google Play */
if(helpTo()||canRate()){$("obak").parentElement.insertAdjacentHTML("afterend",`<div class="row" id="oask">${askB("")}</div>`);$("oask").addEventListener("click",e=>{const k=e.target.closest("button")?.dataset.ask;if(k==="rate")goRate();else if(k==="idea")goIdea()})}
