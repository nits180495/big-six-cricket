/* jerseys. Loaded after body.js. Four kinds: t Test whites, o T20 for a country, c tournaments, l a league club; g is a small local side.
   The design is painted on the shirt by the shader (jGL): uP is the number of the design in JD, uA the second colour */
const JD=["Plain","Shoulders","Side panels","Pinstripes","Hoops","Sash","Chevrons","Halves","Fade","Chest band","Lightning"],JN={t:"Test",o:"T20",c:"Tournament",l:"League",g:"Club"};
/* countries: T20 [design, sleeves in the second colour], then the tournament kit [shirt, second colour, design, sleeves] */
const JT=[[[1,1],["#14317d","#ff8f2b",6,0]],[[2,1],["#1c5c3a","#ffc81f",5,0]],[[7,0],["#16264f","#e2364a",9,1]],[[10,0],["#0a4a2e","#dfe35a",8,0]],[[2,0],["#121417","#aeb6bf",4,0]],[[5,0],["#0b4f36","#ffd23f",1,1]],[[9,1],["#16246b","#ffcb2e",2,0]],[[6,0],["#5c0f28","#f2b33d",10,1]],[[9,0],["#06473a","#ef4452",7,0]],[[8,0],["#123a8c","#ee3f4e",1,0]]],
/* league clubs, in the order of CLUBS */JC=[[2,1],[10,0],[7,0],[6,0],[1,1],[8,1],[9,0],[4,0],[5,0],[3,1]],JG=[[7,0],[4,0],[9,1],[2,0],[1,1],[3,0]];
const jIx=t=>{const f=l=>l.findIndex(x=>x[1]===t.short&&x[2]===t.color),a=f(TEAMS);if(a>=0)return["o",a];const b=f(CLUBS);return b>=0?["l",b]:["g",hash(t.short+t.color)%JG.length]};
const jCup=()=>!!M&&(M.mode==="cup"||M.mode==="tour"||M.mode==="career"&&!M.far);
const jHex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),jNear=(a,b)=>{const p=jHex(a),q=jHex(b);return Math.hypot(...p.map((v,i)=>v-q[i]))<80};
/* c shirt, a second colour, d design, s sleeves. f forces a kind, for looking at it */
const jHome=(t,f)=>{const[k,i]=jIx(t),q=f||(WHT?"t":k==="o"&&jCup()?"c":k),u=store.kd?.[t.short+q];if(q==="t")return{k:q,c:t.color,a:t.accent,d:11,s:0,wh:1};let c=t.color,a=t.accent||(lum(c)>.55?"#1d2b52":"#ffffff"),d,s;if(q==="c"&&k==="o")[c,a,d,s]=JT[i][1];else[d,s]=k==="o"?JT[i][0]:k==="l"?JC[i]:JG[i];return{k:q,c,a,d:u??d,s}};
/* when both sides would look alike, the other team wears its colours the other way round */
let jForce="";const jOf=t=>{const j=jHome(t,jForce);if(j.wh||jForce||!M||!M.T)return j;const[h,o]=M.T;if(t!==o&&(t===h||t.short===h.short||t.short!==o.short))return j;const m=jHome(h);if(!jNear(m.c,j.c))return j;return jNear(m.c,j.a)?{...j,c:"#ece8df",a:j.c,s:1}:{...j,c:j.a,a:j.c}};
/* the colour of the name and number: easy to read on the shirt, and on the design when that runs behind it */
const jInk=j=>{const x=[j.a,"#ffffff","#14161c"],y=lum(j.c),z=lum(j.a);if(!/^(4|5|6|7|9)$/.test(j.d))return Math.abs(z-y)>.22?j.a:y>.45?"#14161c":"#ffffff";return x.map(c=>[Math.min(Math.abs(lum(c)-y),Math.abs(lum(c)-z)),c]).sort((p,q)=>q[0]-p[0])[0][1]};
/* and its edge: the shirt colour that is furthest from it */const jEdge=(j,k)=>Math.abs(lum(j.c)-lum(k))>=Math.abs(lum(j.a)-lum(k))-.05?j.c:j.a;
const jGL=`float jE(float d){return smoothstep(-.0025,.0025,d);}float jL(float d,float w){return 1.-jE(abs(d)-w);}
float jP(vec3 p,float k){float y=p.y,a=abs(p.x);if(k<.5)return 0.;if(k<1.5)return max(jE(y-1.335-a*.22),jL(y-1.312-a*.22,.005));if(k<2.5){float e=a-.112-1.1*(y-1.17)*(y-1.17);return max(jE(e),jL(e+.017,.004));}
if(k<3.5)return jL(fract(p.x/.046)*.046-.023,.0045)*.75;if(k<4.5)return jL(fract((y-.9)/.118)*.118-.059,.021);if(k<5.5){float e=y-1.19-p.x*1.15;return max(jL(e,.052),jL(e+.085,.008));}
if(k<6.5){float e=y-1.2-a*.85;return max(max(jL(e,.02),jL(e+.06,.013)),jL(e+.105,.007));}if(k<7.5)return jE(p.x);if(k<8.5)return 1.-smoothstep(.93,1.3,y);if(k<9.5)return max(jL(y-1.262,.048),jL(y-1.188,.007));
if(k<10.5){float e=y-1.13-abs(fract(p.x*7.+.25)-.5)*.17;return max(jL(e,.024),jL(e+.05,.007));}
/* Tests: a V at the neck and a line at the hem */float e=y-1.3-a*1.5;return max(p.z>0.?max(jL(e,.011),jL(e-.04,.006))*step(y,1.475):0.,jL(y-.945,.009));}`;
/* ---- the jerseys on the look page: [kind, team, label] ---- */
const jTabs=()=>{const me=we.who.id==="me",T_=i=>({color:TEAMS[i][2],accent:TEAMS[i][3],short:TEAMS[i][1]}),L_=i=>({color:CLUBS[i][2],accent:CLUBS[i][3],short:CLUBS[i][1]}),of=t=>[["o",t],["c",t],["t",t]];let l;
 if(me){const d=C||draft;l=of(T_(d.nat));if(C&&C.club!=null)l[C.stage===2?"unshift":"push"](["l",L_(C.club)]);if(C&&C.stage<2)l.unshift(["g",colorsC(),STAGE[C.stage].s]);if(C&&C.stage>2)l.unshift(l.splice(1,1)[0])}
 else{const t=teamT(we.team);l=jIx(t)[0]==="l"?[["l",t]]:of(t)}return l};
const jNow=()=>{const l=jTabs();return l.find(x=>x[0]===we.jk)||l[0]};
const jDress=w=>{const[k,t]=jNow();jForce=k;try{mod.kit(t,w)}finally{jForce=""}};
const jerV=()=>{const l=jTabs(),[k,t]=jNow(),own=store.kd?.[t.short+k];return`<h3>Jersey</h3><div class="chips" role="group">${l.map(([q,,n])=>`<button data-jk="${q}" class="${q===k?"on":""}" aria-pressed="${q===k}">${n||JN[q]}</button>`).join("")}</div>${k==="t"?`<p class="note">Tests are played in white, with the team's colour at the neck, on the hem and on the cap.</p>`:`<h3>Design for ${t.short}</h3><div class="chips" role="group"><button data-jd="" class="${own==null?"on":""}" aria-pressed="${own==null}">Team choice</button>${JD.map((n,i)=>`<button data-jd="${i}" class="${own===i?"on":""}" aria-pressed="${own===i}">${n}</button>`).join("")}</div>`}`};
const jTap=d=>{if(d.jk)we.jk=d.jk;else{const[k,t]=jNow(),x=t.short+k;store.kd={...store.kd};if(d.jd==="")delete store.kd[x];else store.kd[x]=+d.jd;keep()}const b=$("wbox"),y=b.scrollTop;wearV();b.scrollTop=y};
