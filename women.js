/* Women's cricket: ten countries, ten clubs and the players behind a woman's career. Everyone here is made up. Loaded after lefty.js, before body.js.
   Team numbers: 200 to 209 are the countries, 300 to 309 the clubs (men's countries are 0 to 9 and clubs 100 to 109) */
const WSQ=["Ahana Deshkar,Ishika Rathour,Mrunal Kelkar,Tanvika Suri,Nandini Phadke,Charvi Bhosle,Kiara Nambiar,Ritika Solanki,Sanvi Grover,Pihu Chaudhary,Diya Mahapatra,Anvita Joshi,Lavanya Iyengar,Meher Sandhu,Keya Barua",
"Imogen Farrell,Matilda Croft,Poppy Langdale,Georgie Whitford,Zara Holloway,Freya Stannard,Jorja Kendrick,Billie Ashworth,Indiana Rourke,Mackenzie Doyle,Sienna Garland,Bronte Hargrave,Tilly Morrow,Piper Colebrook,Harper Vance",
"Beatrix Holme,Flora Whittle,Martha Keswick,Daisy Thornleigh,Nell Ashby,Isla Fenwick,Harriet Loxley,Connie Blythe,Eliza Marchbank,Rosalind Tate,Phoebe Garside,Annabel Crewe,Jessamy Holt,Lottie Penrith,Ivy Stroud",
"Areeba Lashari,Hira Qasmi,Mahnoor Khosa,Zoya Kiyani,Anum Sherazi,Iqra Bajwa,Sehrish Malhi,Laiba Chishti,Rabia Khokhar,Nimra Gondal,Fariha Abbasi,Kinza Rind,Sadia Warraich,Maham Jatoi,Tooba Niazi",
"Aroha Tipene,Maia Ruatapu,Brooke Stirling,Holly Cartwright,Kiri Paraone,Anika Larsen,Tess Bellingham,Grace Hohepa,Niamh Corrigan,Ruby Tasman,Ella Marama,Briar Huxley,Hana Wiremu,Charlotte Dunstan,Mereana Pohio",
"Lindiwe Mokoena,Anke Viljoen,Nomvula Khoza,Carla Esterhuizen,Zinhle Radebe,Mieke Strydom,Thandeka Zungu,Elzette Naude,Palesa Motaung,Bianca Rademeyer,Karabo Sithole,Liesel Fourie,Naledi Maseko,Chante Barnard,Refilwe Tau",
"Sanduni Herath,Dinithi Gunawardana,Nethmi Samaranayake,Hasini Wickramage,Tharuka Ranawaka,Imesha Peiris,Kaushalya Jayalath,Ruwini Amarasena,Piumi Karunarathne,Chathu Balasuriya,Sachini Nanayakkara,Dulani Rathnayake,Anuki Medagama,Yashodha Kulatunga,Nilmini Edirisuriya",
"Shanice Laborde,Kadija Forde,Renelle Joseph,Tamika Browne,Alicia Charles,Keisha Noel,Zanelle Pierre,Monique Augustin,Janelle Ramdeen,Chantel Greaves,Sherica Lewin,Aaliyah Sinclair,Nyasha Blackman,Dionne Hinds,Kezia Weekes",
"Tasnim Akhand,Nusrat Kabir,Mehjabin Saha,Ruma Dewan,Sabiha Bhuiyan,Lamia Sarkar,Jannat Patwary,Oishi Barman,Tanjila Mondal,Priya Halder,Nafisa Khondokar,Shaila Rahim,Mim Sikdar,Anila Gazi,Rima Talukder",
"Zarmina Wardaki,Parwana Stanizai,Shabnam Noori,Laila Karimi,Roya Popalzai,Marwa Zadran,Nilofar Hotaki,Storai Mangal,Freshta Azizi,Palwasha Safi,Sahar Ahmadi,Gulalai Tarin,Hosna Rahmani,Mursal Barakzai,Yalda Nasiri"].map(x=>x.split(","));
/* everybody below the national sides: more for India, whose players fill the clubs. The same names every time */
const WDOM=(()=>{let id=0;const o={},rl=["BAT","BWL","AR","BAT","BWL","WK","BAT","BWL","AR","BWL","BAT"],kd=["fast","leg spin","swing","off spin","medium","fast","off spin"];WSQ.forEach((q,i)=>{const F=q.map(n=>n.slice(0,n.indexOf(" "))),S=q.map(n=>n.slice(n.indexOf(" ")+1)),c=TEAMS[i][1];o[c]=[...Array(i?44:110).keys()].map(t=>{const n=F[t*4%15]+" "+S[(t*4+1+(t/15|0))%15],h=hash(n+"w"),u=(d,m)=>(h>>>d)%m,role=rl[t%11],v=Math.round(58+Math.pow(u(3,97)/97,1.6)*35);return{id:"w"+id++,n,wm:1,c,role,bat:role==="BWL"?18+u(5,28):role==="AR"?v-2-u(5,10):v,bowl:role==="BWL"?v:role==="AR"?v-2-u(9,10):12+u(9,26),k:kd[u(11,7)]}})});return o})();
const WNAT=new Set(WSQ.flat()),WALL=new Set([...WNAT,...Object.values(WDOM).flat().map(p=>p.n)]);
/* is this player a woman? A career player says so; everyone else is known by name */
const isW=p=>!!p&&(p.id==="me"?!!(p.wm??(C||draft).wm):!!p.wm||WALL.has(p.n)),cw=()=>!!(C&&C.wm),
 /* names in a record book: career players are there under their own name */isWn=n=>WALL.has(n)||cars.some(c=>c.wm&&c.name===n);
const WSG=[3,5,4,-2,2,2,-1,0,-2,-4],wLand=c=>TEAMS.findIndex(t=>t[1]===c);
/* ten club squads of fifteen: eleven from India and four from the other countries */
const WCLUB=(()=>{const need={BAT:5,WK:2,AR:3,BWL:5},out=Object.values(WDOM).slice(1).flat().sort((a,b)=>hash(a.n)-hash(b.n)),home=[...WDOM.IND].sort((a,b)=>hash(a.n)-hash(b.n)),o=[...Array(10)].map(()=>[]);
 /* every club gets a keeper first */o.forEach(q=>q.push(home.splice(home.findIndex(p=>p.role==="WK"),1)[0]));
 for(const[l,n]of[[out,4],[home,10]])for(let r=0;r<n;r++)for(let i=0;i<10;i++){const q=o[r%2?9-i:i],c=k=>q.filter(p=>p.role===k).length;const f1=p=>p.n.split(" ")[0],nw=p=>!q.some(x=>f1(x)===f1(p));/* no two first names the same in a squad, if it can be helped */let k=l.findIndex(p=>c(p.role)<need[p.role]&&nw(p));if(k<0)k=l.findIndex(p=>c(p.role)<need[p.role]);if(k<0)k=l.findIndex(nw);if(k<0)k=0;q.push(l.splice(k,1)[0])}return o})();
const wBest=q=>{const x=[],take=(l,n)=>{for(const p of l){if(n<=0)break;if(!x.includes(p)){x.push(p);n--}}};take(q.filter(p=>p.role==="WK").sort((a,b)=>b.bat-a.bat),1);take(q.filter(p=>p.bowl>=50).sort((a,b)=>b.bowl-a.bowl),5);take([...q].sort((a,b)=>b.bat-a.bat),11-x.length);return x.sort((a,b)=>b.bat-a.bat)};
const wTeam=(i,o)=>{if(i>=300){const c=CLUBS[i-300],xi=wBest(WCLUB[i-300]);return{name:c[0],short:c[1],color:c[2],accent:c[3],wm:1,star:[...xi].sort((a,b)=>rate(b)-rate(a))[0].id,xi}}
 const t=TEAMS[i-200],p=o?"o":"u";return{name:t[0]+" Women",short:t[1],color:t[2],accent:t[3],wm:1,star:p+"0",xi:SK.map((s,k)=>({id:p+k,n:WSQ[i-200][k],wm:1,c:t[1],role:k===4?"WK":k>6?"BWL":k>4?"AR":"BAT",bat:s[0],bowl:s[1],k:KS[k]}))}};
const wRes=i=>i>=300?WCLUB[i-300].filter(p=>!wBest(WCLUB[i-300]).includes(p)):WSQ[i-200].slice(11).map((n,j)=>({id:"r"+i+j,n,wm:1,c:TEAMS[i-200][1],role:RESR[j][0],bat:RESR[j][1],bowl:RESR[j][2],k:RESR[j][3]}));
/* a woman by name, with her team: a national player, a reserve, or someone from the clubs and states */
const wFind=n=>{let p=world(1).find(q=>q.n===n);const land=c=>{const t=TEAMS[wLand(c)];return{team:t[0]+" Women",color:t[2]}};if(p)return{...p,...land(p.c)};
 for(let i=0;i<10;i++)if(WSQ[i].includes(n))return{...wRes(200+i).find(q=>q.n===n),...land(TEAMS[i][1])};
 const k=WCLUB.findIndex(q=>q.some(x=>x.n===n));if(k>=0)return{...WCLUB[k].find(x=>x.n===n),team:CLUBS[k][0],color:CLUBS[k][2]};
 p=Object.values(WDOM).flat().find(q=>q.n===n);return p?{...p,...land(p.c)}:null};
/* ---- how they look ---- */
const FACEW=["w1","w2","w3","w4","w5","w6"],HAIRW=["tail","braid","knot","bob","long","side","bun","curls","crop"],WOWN=["tail","braid","knot","tail","braid","bob","tail"];
const defW=who=>{const h=hash(who.n),pale=PALE[who.c],cm=Math.round(168*(.965+(h>>>5)%9*.009)),sk=who.skin??(pale?0:DARK[who.c]?4+h%2:1+(h>>>2)%3);return{face:FACEW[(h>>>4)%6],skin:sk,hair:"own",hc:HAIRC[pale?h%5:h%2],beard:"none",cm,kg:Math.round((20.6+(h>>>9)%7*.5)*(cm/100)**2),tat:"none",tside:"both",hat:"auto",extra:"none",sl:h%5||who.id==="me"?"short":"long"}};
