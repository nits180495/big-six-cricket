/* the player's body between matches: energy, injuries and rest. Loaded after ages.js.
   C.en is the energy, 100 is fresh. C.inj {k: what hurts, n: matches still to miss, of: how many at first}. C.rst is 1 while the team plays without a player who rests. C.nj 1 turns all of it off */
const enC=()=>C.nj?100:Math.round(C.en??100),outC=()=>!C.far&&!!(C.inj||C.rst);
/* [energy at least, chance of an injury in a match, name] */
const RISK=[[60,.004,"Low"],[40,.03,"Medium"],[25,.08,"High"],[-1,.15,"Very high"]],riskC=()=>RISK.find(x=>enC()>=x[0]);
const HURT={bowl:[["Side strain",3],["Sore shoulder",2],["Stiff back",2],["Hamstring strain",2]],bat:[["Bruised finger",1],["Twisted ankle",2],["Hamstring strain",2],["Sore knee",1]]};
const enUp=n=>{C.en=cl((C.en??100)+n,0,100)};
/* tired legs from the last weeks are there from the first ball */
const legs0=()=>M.mode==="career"&&!M.far?(100-enC())/100*.42:0;
/* after a match: t is how tired the player was at the end, k how long the match was. Returns the news when somebody is hurt */
const bodyDone=(I1,I2,k=1)=>{if(C.nj||M.far)return"";const i=M.T[0].xi.findIndex(p=>p.id==="me"),t=Math.max(k>1?.5:0,...[I1,I2].map(I=>(I.bats[i]?.id==="me"?I.bats[i].t:I.bt?.[i])||0)),[,p]=riskC(),a=ageC();enUp((8+(skill0("sta")-50)*.12-14-14*Math.min(.8,t))*k);
 if(Math.random()>=p*k*(a>=36?1.5:a>=32?1.25:1))return"";const[n,b]=pick(HURT[C.role==="BWL"||C.role==="AR"&&Math.random()<.5?"bowl":"bat"]),m=b+1+(Math.random()*2|0)+(a>=34?1:0);C.inj={k:n,n:m,of:m};C.hu=(C.hu||0)+1;return`<div class="panel hurt"><i data-ic="plus"></i><span><b>You are injured</b>${n}. Out for ${plur(m,"match")}</span></div>`};
/* a match without the player is a week off */
const weekOff=()=>{if(C.nj)return"";if(C.inj){C.inj.n--;enUp(20);if(C.inj.n<1){C.inj=null;C.en=Math.max(C.en??100,70);return"You are fit again. "}return""}enUp(30);return""};
/* the weeks between two tournaments, and the longer break between two seasons */
const breakC=y=>{if(C.nj)return;enUp(y?45:22);if(C.inj&&(C.inj.n-=y?5:2)<1){C.inj=null;cmsg+="You are fit again. "}};
/* rest one match, or miss every match until the player is fit */
const restC=()=>{C.rst=1;sitC();cmsg+=`You rested. Energy ${enC()}. `;saveC()};
const fitC_=()=>{let n=0,w=0,x="";for(let i=0;i<14&&C.inj&&!C.far&&!C.offers;i++){const r=sitC();n++;if(r)w++;x+=cmsg.slice(sitC.l)}cmsg=`Your teams played ${plur(n,"match")} without you and won ${w}. ${x}`;saveC()};
/* on the Match page */
const bodyV=()=>{if(C.nj)return"";if(C.inj)return`<div class="panel hurt"><i data-ic="plus"></i><span><b>You are injured</b>${C.inj.k}. Out for ${plur(C.inj.n,"more match")}</span></div>`;const e=enC(),r=riskC();return`<div class="panel enp"><div class="enr"><span>Energy</span><i class="${e>=60?"g":e>=40?"y":"r"}"><b style="width:${Math.max(4,e)}%"></b></i><b>${e}</b></div><p class="note">Injury risk: ${r[2].toLowerCase()}.${e<60?" Rest a match to get energy back.":""}</p>${e<80&&squadC().inn?`<button class="go" data-c="rest">${C.rq?"Tap again to rest":"Rest this match"}<small>${C.rq?"The team plays without you":"About 30 more energy, no points or fee"}</small></button>`:""}</div>`};
const njSel=()=>`<label for="cnj">Energy and injuries<select id="cnj"><option value="0">On</option><option value="1" ${C.nj?"selected":""}>Off</option></select></label>`;
