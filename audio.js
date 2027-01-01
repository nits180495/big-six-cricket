/* Sound: crowd, bat and stumps, music and commentary. Loaded after controls.js.
   snd/: crowd sounds made by tools/crowd.py from freesound.org recordings, all CC0 (public domain), none from a professional match: Bansemer (160493), SoundsExciting (365132), kyles (453866), ShangusBurger (763881, 764631) and LudwigMueller (459162).
   The big moments are made by tools/ground.py, again only from CC0 recordings: a sports crowd cheering a win (FoolBoyMedia, 397435), people celebrating in the streets of an Indian city (siddharthgovindan, 847506), a college sports crowd (timmyg62, 328623), applause and whistles (kyles 455659, craigsmith 480725), and fireworks (Andy_Gardner, 367486). The commentators' voices, the bat, stumps and gloves, the appeal, the short crowd shouts and the two songs were made with ElevenLabs on a paid plan (tools/hits.py, tools/songs.py). */
let au=null;
const auOn=()=>!!(ac&&store.snd&&ac.state==="running");
const auInit=()=>{if(!ac||au)return;const g=(v,to)=>{const n=ac.createGain();n.gain.value=v;n.connect(to);return n},lim=ac.createDynamicsCompressor();lim.threshold.value=-10;lim.ratio.value=8;lim.connect(ac.destination);
 au={out:g(.9,lim)};au.fx=g(1,au.out);au.cr=g(1,au.out);au.amb=g(0,au.out);au.mus=g(0,au.out);au.vo=g(1.55,au.out);au.sg=[];crowdBufs()};
/* recordings: loaded once when the game opens, the menu music first */
const SND=["crowd","soft1","soft2","shot1","huge1","glove1","glove2","glove3","stump1","stump2","howz1","howz2","bsix1","bsix2","bwkt1","bwkt2","bwkt3","ooh1","ooh2","ooh3","roar1","roar2","roar3","roar4","roar5","cheer","clap","theme","theme2","j_fifty","j_ton","j_hat","j_win","fire"],buf={};
const sndGet=n=>fetch(`snd/${n}.mp3`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(d=>new Promise((y,x)=>{const p=ac.decodeAudioData(d,y,x);p?.catch?.(()=>{})})).then(b=>{buf[n]=b;if(n==="crowd")loopB(b,au.amb,.5,26.5,0);if(n==="theme")song(0,b);if(n==="theme2")song(1,b)}).catch(()=>{});
const crowdBufs=()=>Promise.race([sndGet("theme"),new Promise(r=>setTimeout(r,3000))]).then(()=>{SND.forEach(n=>n==="theme"||sndGet(n));if((store.com??2)===2)[0,1].forEach(sayGet)});
/* the two menu songs have the same beat, so both run all the time, bar by bar together, and only one is heard */let songT=0,songK=0;const song=(i,b)=>{const g=ac.createGain(),s=ac.createBufferSource(),t=ac.currentTime+.05;g.gain.value=0;g.connect(au.mus);s.buffer=b;s.loop=true;s.loopStart=.5;s.loopEnd=60.5;s.connect(g);if(!songT)songT=t;s.start(t,.5+(t-songT)%60);au.sg[i]=g};
const loopB=(b,to,a,z,from)=>{const s=ac.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=a;s.loopEnd=z;s.connect(to);s.start(0,from)};
let lastR=0;const roar=(v,set=[1,2,3,4,5])=>{let r;do r=set[Math.random()*set.length|0];while(r===lastR&&set.length>1);lastR=r;playB(buf["roar"+r],v,.97+Math.random()*.06)};
const playB=(b,v,rate=1,bus)=>{if(!auOn()||!au||!b)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.playbackRate.value=rate;g.gain.value=v;s.connect(g);g.connect(bus||au.cr);s.start()};
/* a recorded hit, a little different each time. It starts at the very first sound of the recording, so that it falls together with the picture */
const onOf=b=>{if(b.on_===undefined){const d=b.getChannelData(0);let m=0,i=0;for(let k=0;k<d.length;k++)m=Math.max(m,Math.abs(d[k]));while(i<d.length&&Math.abs(d[i])<m*.12)i++;b.on_=Math.max(0,i/b.sampleRate-.002)}return b.on_};
const hitB=(l,v,rate=1)=>{const b=buf[pick(l)];if(!b)return false;if(!auOn()||!au)return true;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.playbackRate.value=rate*(.96+Math.random()*.08);g.gain.value=v;s.connect(g);g.connect(au.fx);s.start(0,onOf(b));return true};
/* struck wood, until the recordings are loaded: a click and a few short resonances */
const knock=(fs,v,dec,dl=0)=>{if(!auOn()||!au)return;const t=ac.currentTime+dl;fs.forEach(([f,a],i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=i?"sine":"triangle";o.frequency.setValueAtTime(f*1.12,t);o.frequency.exponentialRampToValueAtTime(f,t+.015);g.gain.setValueAtTime(v*a,t);g.gain.exponentialRampToValueAtTime(.0001,t+dec/(1+i*.5));o.connect(g);g.connect(au.fx);o.start(t);o.stop(t+dec+.02)});hiss(2600,.9,v*.9,.018,t,au.fx)};
const hiss=(f,q,v,len,t,to)=>{const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nbuf;b.type="bandpass";b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b);b.connect(g);g.connect(to);s.start(t,Math.random()*1.5);s.stop(t+len+.02)};
Object.assign(sfx,{
 nick:()=>hitB(["soft1","soft2"],.4,1.75)||knock([[3100,.5],[4700,.35],[1900,.3]],.5,.03),
 /* q: how well the ball was hit. 0 is a block */
 hit:q=>(q>=.85?hitB(["huge1"],1):q>=.4?hitB(["shot1"],.6+q*.35):hitB(["soft1","soft2"],.55+q*.4))||knock([[430,.55],[1150,.5],[2350,.3]],.35+q*.65,.06+q*.05),
 pad:()=>hitB(["glove1","glove3"],.6,.8)||knock([[170,1],[320,.4]],.4,.08),bounce:()=>knock([[105,1],[210,.3]],.45,.07),
 glove:()=>hitB(["glove1","glove2","glove3"],.55)||knock([[190,.8],[95,.6]],.4,.06),
 appeal:()=>setTimeout(()=>playB(buf[pick(["howz1","howz2"])],.85,.97+Math.random()*.06),130),
 step:v=>{if(auOn()&&au){knock([[75,1]],.16*v,.06);hiss(420,.8,.06*v,.06,ac.currentTime,au.fx)}},
 wkt:()=>{hitB(["stump1","stump2"],1)||[0,.035,.09,.17,.26].forEach((d,i)=>knock([[780-i*95+Math.random()*60,.8],[1650-i*120,.5],[2900,.2]],.6-i*.09,.09,d));sfx.out()},
 /* your crowd shouts first, the long roar carries on */
 out:()=>{playB(buf[pick(["bwkt1","bwkt2","bwkt3"])],.75,.97+Math.random()*.06);roar(.6,[1,4,5])},
 four:()=>{playB(buf.cheer,.75);roar(.4,[3,4]);playB(buf.clap,.35)},
 six:()=>{playB(buf[pick(["bsix1","bsix2"])],.85,.97+Math.random()*.06);roar(.9,[1,2,3]);playB(buf.cheer,.4,1.04)},
 clap:()=>playB(buf.clap,.5,.95+Math.random()*.1),ooh:()=>playB(buf[pick(["ooh1","ooh2","ooh3"])],.7,.97+Math.random()*.06),
 tick:()=>{if(auOn()&&au)knock([[900,.5]],.12,.03)}});

/* ---- one song plays in the menus, the other one in the career and the tournaments. The big moments have a crowd of their own, one at a time ---- */
let tuS=null;const tuneOff=(s=.8)=>{if(!tuS)return;const{n,g}=tuS,t=ac.currentTime;tuS=null;try{g.gain.setTargetAtTime(0,t,s/3);n.stop(t+s*1.7)}catch(e){}};
const tune=(k,v=.5)=>{const b=buf["j_"+k];if(!auOn()||!au||!b)return;tuneOff(.4);const n=ac.createBufferSource(),g=ac.createGain();n.buffer=b;g.gain.value=v;n.connect(g);g.connect(au.cr);n.start();const me=tuS={n,g,k};n.onended=()=>{if(tuS===me)tuS=null}};


/* ---- commentary ---- */
let talk=0,talkH=0,comT=0,comQ=[],talkEnd=0,talkId=0,nearI=null;
const hush=()=>{comQ=[];talk=0;talkId++;sayStop()};
const speak=l=>{if(!auOn()||!au||(store.com??2)!==2||l.a===undefined)return;const id=++talkId;sayStop();talk=1;talkEnd=performance.now()+l.d*1000+900;sayIt(l,end=>{if(id!==talkId)return false;if(end)talk=0;return true})};
/* hype 0 chat, 1 lively, 2 shouting; quiet lines give way to anything already being said */
/* nobody comments on practice. In the settings a commentator may still say hello */const comNo=()=>!!M&&M.mode==="nets"&&ph!=="off"&&scr===null;
const com=(l,hype=0,wait=0)=>{if((store.com??2)===0||!l||comNo())return;if(wait&&(talk||comQ.length||comT>0)){if(comQ.length<2)comQ.push([l,hype,clock]);return}if(!hype&&talk)return;{const b=document.createElement("b");b.textContent=CMTR[l.w].n.split(" ")[0]+": ";$("cmt").replaceChildren(b,l.s)}$("cmt").classList.add("on");comT=Math.max(1.7,l.d+.5,l.h||0);talkH=hype;speak(l)};
/* seconds left of a line that is being shouted: the bowler waits for the end of it */const shoutLeft=()=>talk&&talkH===2?Math.max(0,(talkEnd-900-performance.now())/1000):0;
/* lines that were not recorded: words on the screen only */const txtLine=l=>({w:cmtr(),s:pick(l),d:2});
/* who bowled the ball that is in the book: after the last ball of an over nobody holds the ball */const bowler_=()=>wx()[M.I.cur??M.I.last];
const outLine=()=>S&&S.edge==="top"?"topc":O&&O.k===9?"behind":S&&S.edge&&O&&O.k<9&&O.end<65?"slipc":"caught";
/* the n balls before this one, latest first; done: this ball is already in the book */
const past_=(n,done)=>(M.I.bl||[]).flat().reverse().slice(done?1:0,(done?1:0)+n);
const hitLine=r=>{const p=past_(1,1)[0];return S&&S.edge?"edge4":p===4||p===6?"bd2":"four"};
/* ---- the over so far ----
   the balls of the over the last ball belongs to, and how many of the same came in a row, wides left out */
const ovNow=()=>{const I=M.I;return(I.bl||[])[lastB.extra?I.balls/6|0:Math.max(0,I.balls-1)/6|0]||[]},runIn=v=>{const l=(M.I.bl||[]).flat().filter(x=>x!=="wd");let n=0;while(n<l.length&&l[l.length-1-n]===v)n++;return n},
 /* words added to what the voice says */more=(l,x)=>x&&l?{...l,s:`${l.s} ${x}`,h:3.4}:l,
 /* a recording of this kind, if there is one */recd=(k,w=cmtr())=>VO[w].say[k]?comLine(k,w):null;
const ovSay=b=>{const o=ovNow(),runs=M.I.ov[lastB.extra?M.I.balls/6|0:Math.max(0,M.I.balls-1)/6|0]||0,full=o.length===6,six=runIn(6),four=runIn(4),n6=o.filter(x=>x===6).length,w=o.filter(x=>x==="W").length,z=runIn(0);
 if(b.out)return w>1&&!(b.hat>1)?`${w} wickets in this over!`:"";if(b.extra)return"";
 if(b.r===6)return full&&n6===6?"Six sixes in the over! 36 runs!":six>2?`${six} sixes in a row!`:n6>2?`${n6} sixes in this over!`:!full&&runs>=14?`${runs} off this over already!`:"";
 if(b.r===4)return four>2?`${four} fours in a row!`:!full&&runs>=14?`${runs} off this over already!`:"";
 return b.r===0&&o.length===5&&z>4&&runs===0?"Five dots in a row. One more for a maiden.":""};
/* two sixes in a row have lines of their own. After that only the ones that are true for any number */
const sixLine=()=>{const n=runIn(6);return n<2?comLine("six"):n===2?comLine("six2",cmtr(),[[0],[1]]):recd("six"+n)||(n%2?comLine("six2",cmtr(),[[1],[0]]):comLine("six"))};
/* every fifty and every hundred. From 150 on there are words on the screen until somebody records them */
const MILT={150:["One hundred and fifty! What an innings this is!","A hundred and fifty up! Nobody can stop this!"],200:["Two hundred! A double century! Take a bow!","A double hundred! That is very, very special!"],250:["Two hundred and fifty! This is one for the record books!","Two fifty up! You don't see this often!"],300:["Three hundred! A triple century! What a day!","A triple hundred! We will talk about this for years!"]};
const milLine=(m,w=cmtr())=>m===50?comLine("fifty",w):m===100?comLine("hundred",w):recd("m"+m,w)||{...txtLine(MILT[m]||[`${m} runs! We may never see this again!`]),w,d:3.2};
/* how the whole over went, ball by ball */const ovSum=r=>{const l=ovNow();return l.length<6?"":l.every(x=>x===0)?"A maiden over!":`This over: ${l.map(x=>x==="wd"?"wide":x==="nb"?"no ball":x).join(", ")}. ${plur(r,"run")}.`};
const callBall=()=>{if(M.tr)return;const b=lastB,said=D&&D.cm,I=M.I,two_=k=>Math.random()<k;const x_=two()||M.mode==="slog"?ovSay(b):"";if(!said){if(b.told&&!b.out)com(comLine("notout"),1);else if(b.out&&b.p?.rv&&!mineBats())com(txtLine(["That's the big one! The rival is gone!","Oh, they wanted that wicket more than any other!"]),2);else if(b.out&&b.p?.id==="me"&&bowler_()?.rv)com(txtLine(["The rival gets the big wicket!","Of all the bowlers to get out to!"]),2);
  else if(b.out==="stumped")com(txtLine(["Stumped! Miles out of the crease!","Quick hands from the keeper, and that's stumped!","Down the track, beaten, and the bails are off!"]),2);else if(O?.ow)com(txtLine(O.ow.rope?["It runs all the way to the rope! Five runs!"]:["Overthrow! An extra run for free.","Nobody backing up, and they take another."]),1);
  else if(b.out)com(more(comLine(b.out==="run out"?"runout":b.out==="caught behind"?"behind":b.out==="bowled"?S&&S.on?"ownw":"bowled":b.out==="lbw"?"lbw":outLine()),x_),2);/* hit, but not out: a free hit, or the nets */else if(b.sv==="free")com(more(comLine("notout"),"It was a free hit."),1);
  else if(b.extra==="wd")com(comLine("wide"),0);else if(D.nb)com(comLine("nb"),1),com(comLine("free"),1,1);else if(b.r===6||b.r===4)com(more(b.r===6?sixLine():comLine(hitLine(b.r)),x_),2);
  else if(O&&O.drop){sfx.ooh();com(comLine("drop"),2)}else if(O&&S&&S.edge&&b.r<4&&!b.extra)com(comLine("edged"),1);else if(b.r)com(comLine("r"+Math.min(3,b.r)),b.r===3?1:0);
  else if(past_(2,1).join()==="0,0"&&!b.extra&&two_(.6))com(more(comLine("dot3"),x_));
  else if(ph==="miss"&&pressed){sfx.ooh();com(comLine("miss"),1)}else if(ph==="miss")com(comLine("leave"));else if(S&&S.block){if(two_(.6))com(comLine("block"))}else if(two_(.75))com(comLine("dot"))}
 /* the catch was called before it was in the book */if(said&&b.out&&x_)com(txtLine([x_]),1,1);
 if(M.mode==="nets")return;/* with cut scenes on, the celebration brings its own music and words */if(b.mile&&isDu()){tune(b.mile%100===0?"ton":"fifty");com(milLine(b.mile),2,1)}else if(b.mile||b.hat===3){if(store.cuts!==2)celLite(b)}
 else if(b.hat===2&&!M.over_)com(comLine("hatb",cmtr2()),1,1);
 /* a quick word from the other commentator */
 else if(b.out&&!b.runs)com(comLine("duck",cmtr2()),1,1);else if(b.out&&b.out!=="run out"&&two_(.5))com(comLine("cwkt",cmtr2()),0,1);else if(b.r===6&&two_(.4))com(comLine("csix",cmtr2()),0,1);else if(b.r===4&&S&&!S.edge&&two_(.3))com(comLine("cfour",cmtr2()),0,1);else if(O&&O.drop&&two_(.6))com(comLine("cdrop",cmtr2()),0,1);
 if(M.over_)return;const need=M.target-I.runs,left=bLeft(),close_=two()&&M.target&&need>0&&need<=6&&nearI!==I;
 if(!b.extra&&I.balls%6===0&&I.balls&&(M.overs||M.tst)){const o=I.ov[I.balls/6-1]||0;if(!b.mile&&b.hat!==3)playB(buf.clap,.2);com(more(comLine(left===6?"last":o>=12?"eovg":o<=3?"eovb":!M.target||two_(.35)?"eov":need/left<1?"easy":need/left>2?"hard":"eov"),ovSum(o)),left===6?1:0,1)}
 else if(close_){nearI=I;com(comLine("near"),1,1)}};
/* watches the match each frame and makes the right noise; the rules never need to know */
let wasPh="",wasB=null,wasM=null,wasI=null,wasScr="",stepT=0,ambT=0;
const audFrame=dt=>{if(ac&&!au&&store.snd)try{auInit()}catch(e){au=null}
 if(comT>0&&(comT-=dt)<=0){$("cmt").classList.remove("on")}if(talk&&performance.now()>talkEnd)talk=0;if(comQ.length&&!talk&&comT<=.4&&!paused){const q=comQ.shift();/* a word about the last ball is not worth saying any more once the next one has begun */if(clock-q[2]<7&&!/run|fly|play|miss/.test(ph))com(q[0],q[1])}
 /* quiet, please: nobody talks about an old ball while the new one is on its way */if(ph!==wasPh){if(ph==="fly"&&(talk||comQ.length)){comQ=[];talk=0;talkId++;sayStop(.09);comT=Math.min(comT,.3)}wasPh=ph}
 if(scr==="end"&&wasScr!=="end"){comQ=[];const t=enTx($("etitle")),k=/tied|drawn/.test(t)?"tie":/won/.test(t)?"win":/lost/.test(t)?"lose":"";if(k){k==="win"?tune("win",.7):sfx.clap();com(comLine(k),k==="lose"?0:2)}}if(scr==="paused"&&wasScr!==scr)hush();if(scr==="menu"&&wasScr==="end")hush();wasScr=scr;
 if(M){if(!paused&&M.I!==wasI&&ph!=="off"){if(M.mode!=="nets"&&M.I.balls===0&&!(M.tst&&M.inn.length&&!M.target))com(comLine(M.target&&M.mode!=="slog"?"chase":"start"),1);wasI=M.I;wasB=lastB}
  /* the crowd first, then the voice, a moment later. A four or a six is called when it is in the book, just after the rope */if(!paused&&ph==="play"&&O&&O.out&&O.snd&&T>=O.end*.02+.22&&D&&!D.cm&&!(M.I.free&&!D.nb)){D.cm=1;com(comLine(outLine()),2);if(D.nb)D.cm=0,comT=.5}
  if(lastB!==wasB){wasB=lastB;if(D&&lastB.n)callBall()}
  if(!paused&&ph==="run"){const v=isSpin(bowler().k)?.3:.17;if((stepT+=dt)>v){stepT=0;sfx.step(isSpin(bowler().k)?.5:1)}}
  if(!paused&&ph==="miss"&&D&&D.tm&&T>=D.tm&&!D.gl&&D.how!=="b"&&D.how!=="l"){D.gl=1;sfx.glove()}
  if(!paused&&ph==="play"&&O&&!O.gl&&T>=O.end*.02&&O.runs<4){O.gl=1;sfx.glove()}}
 /* the noise dies down when the next ball is on its way */if(tuS&&(scr==="paused"||/run|fly/.test(ph)&&tuS.k!=="win"))tuneOff(1.2);
 if(tapOn&&scr!=="menu")tapIn(0);if(!au||ac.state!=="running")return;const t=ac.currentTime,live=!!M&&ph!=="off",on=store.snd?1:0,duck=talk&&(store.com??2)===2?.55:1,tense=live&&M.target&&M.overs&&M.overs*6-M.I.balls<=12?1.4:1;
 au.out.gain.setTargetAtTime(on*.9,t,.05);au.amb.gain.setTargetAtTime(live&&scr!=="paused"?(ph==="run"?.75:.55)*tense*duck:0,t,.35);
 const menu=!live||scr!==null&&scr!=="paused";au.cr.gain.setTargetAtTime(talk&&(store.com??2)===2?.48:1,t,.09);au.mus.gain.setTargetAtTime(store.mus!==0&&menu?.5*duck:0,t,.3);if(scr==="menu")songK=0;else if(/^(career|club|cup|calp)$/.test(scr))songK=1;{const k=au.sg[songK]?songK:au.sg[0]?0:1;au.sg.forEach((g,i)=>g.gain.setTargetAtTime(i===k?1:0,t,.16))}};
document.addEventListener("click",e=>{if(e.target.closest("button"))sfx.tick()});
document.addEventListener("visibilitychange",()=>{if(!ac)return;if(document.hidden){hush();ac.suspend().catch(()=>{})}else ac.resume().catch(()=>{})});
const COMN=["off","text only","voice and text"];
const audOpt=()=>{voxUi();$("omus").textContent=`Music: ${store.mus===0?"off":"on"}`;$("ocom").textContent=`Commentary: ${COMN[store.com??2]}`;if(typeof optUi!=="undefined")optUi()};
$("omus").onclick=()=>{store.mus=store.mus===0?1:0;keep();audOpt()};$("ocom").onclick=()=>{store.com=((store.com??2)+2)%3;hush();keep();audOpt();if(store.com===2)com(comLine("hello"),1)};
/* ---- starting the sound ----
   The game opens on a "Tap to play" screen. Browsers stay silent until the first touch, so there the music starts with the tap, and the screen is left out when the sound may play or is off. The apps always show it and play the music straight away. */
const appIs=!!(window.CricketApp||window.webkit?.messageHandlers?.orient);
/* tapT: when it was tapped. The camera then glides from the batter down to where the menu has it, see camera() */let tapOn=0,tapT=-9,touched=0;const tapIn=on=>{if(on)camSnap=true;else if(tapOn)tapT=clock;tapOn=on;$("tapin").hidden=!on;const c=document.body.classList;c.toggle("tapw",!!on);if(!on){c.add("tapo");setTimeout(()=>c.remove("tapo"),1100);/* a new player gets the welcome first */if(typeof gdHello==="function"&&tapT>0)gdHello()}};
const tapQ=()=>{if(scr==="menu"&&(appIs||ac&&ac.state!=="running"&&store.snd&&store.mus!==0)){tapIn(1);$("tapin").querySelector("button").focus({preventScroll:true})}};
for(const k of["pointerdown","pointerup","touchend","mousedown","keydown"])addEventListener(k,()=>{touched=1;if(store.snd)wake()},{capture:true,passive:true});
{const l=document.querySelector("#menu .logo").cloneNode(true);l.querySelector("defs").remove();$("tapin").prepend(l);/* the maker's name under the button */const n=document.createElement("p");n.className="tby";n.setAttribute("role","img");n.setAttribute("aria-label","Nits Gaming");/* the lids of the opening animation stay out, or the ninja would be asleep. Its own names for the clippings, because the first picture goes away */n.append(...(window.NITSA||[]).map(e=>{const c=e.cloneNode(true);c.querySelectorAll(".nli").forEach(x=>x.remove());c.innerHTML=c.innerHTML.replace(/id="(\w+)"/g,'id="$1b"').replace(/url\((?:&quot;|["'])?#(\w+)(?:&quot;|["'])?\)/g,"url(#$1b)").replace(/href="#(\w+)"/g,'href="#$1b"');return c}));$("tapin").append(n)}
$("tapin").addEventListener("click",()=>tapIn(0));
if(store.snd){wake();if(ac)ac.onstatechange=()=>{if(ac.state==="running"&&tapOn&&!appIs)/* let the tap finish first, so it can't land on a menu button */setTimeout(()=>tapIn(0),touched?500:0)}}
