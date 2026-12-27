/* online play for the app and the offline file. Two devices that share a code find each other through free public message services, then talk straight to each other if their networks allow it, and through the services if not. Everything is encrypted before it leaves the device. Loaded before duel.js */
const NET=window.NetTest||["wss://broker.emqx.io:8084/mqtt","wss://broker.hivemq.com:8884/mqtt","wss://mqtt.eclipseprojects.io:443/mqtt","wss://test.mosquitto.org:8081/mqtt"];
const NETL=6,u8=s=>new TextEncoder().encode(s),s8=b=>new TextDecoder().decode(b),hex=b=>Array.from(b,x=>x.toString(16).padStart(2,"0")).join("");
/* one message service (MQTT 3.1.1 over a web socket): listens to one topic, keeps itself connected */
/* a phone that comes back from another app often has a connection that looks open but is dead. So whenever it is quiet, or the game comes back to the front, the service has to answer a ping, or the connection is made anew */
const mqLink=(url,sub,hear,news)=>{let w=null,dead=0,gap=1200,tm=0,rx=0,pw=0,off=null;const now=()=>performance.now(),L={ok:0,n:0,at:-1e9},ping=()=>{pw=now();put(0xc0,[])},
 str=s=>{const b=u8(s);return[b.length>>8,b.length&255,...b]},
 put=(h,...bs)=>{if(!w||w.readyState!==1)return;let n=bs.reduce((a,b)=>a+b.length,0);const l=[h];do{const b=n%128;n=n/128|0;l.push(n?b|128:b)}while(n);const p=new Uint8Array(l.length+bs.reduce((a,b)=>a+b.length,0));p.set(l);let i=l.length;for(const b of bs){p.set(b,i);i+=b.length}w.send(p)},
 again=()=>{if(!dead){clearTimeout(tm);tm=setTimeout(open,gap=Math.min(gap*1.6,12000))}},
 open=()=>{if(dead||w)return;clearTimeout(tm);let me,buf=new Uint8Array(0);try{me=w=new WebSocket(url,"mqtt")}catch(e){w=null;return again()}me.binaryType="arraybuffer";rx=now();pw=0;
  const gone=()=>{clearTimeout(slow);clearInterval(beat);me.onclose=me.onmessage=me.onopen=null;try{me.close()}catch(e){}if(w!==me)return;w=off=null;if(L.ok){L.ok=0;news()}again()},slow=setTimeout(gone,8000),beat=setInterval(()=>{if(!L.ok)return;const t=now();if(pw>rx){if(t-pw>4500)gone()}else if(t-rx>9000||t-pw>25000)ping()},1500);off=gone;
  me.onopen=()=>put(0x10,str("MQTT"),[4,2,0,50],str("bs"+hex(nacl.randomBytes(8))));
  me.onmessage=e=>{rx=now();const a=new Uint8Array(e.data),b=new Uint8Array(buf.length+a.length);b.set(buf);b.set(a,buf.length);buf=b;for(;;){if(buf.length<2)return;let l=0,m=1,i=1,c;do{if(i>=buf.length)return;c=buf[i++];l+=(c&127)*m;m*=128}while(c&128&&i<5);if(buf.length<i+l)return;const h=buf[0],d=buf.subarray(i,i+l);buf=buf.subarray(i+l);
   const k=h>>4;if(k===2){if(d[1])return gone();put(0x82,[0,1],str(sub),[0])}else if(k===9){clearTimeout(slow);L.ok=1;gap=1200;news()}else if(k===3)try{hear(d.slice(2+(d[0]<<8|d[1])+(h>>1&3?2:0)),L)}catch(x){}}};
  me.onclose=gone};
 L.say=(topic,b)=>L.ok&&put(0x30,str(topic),b);L.end=()=>{dead=1;clearTimeout(tm);off?.()};
 /* the game is in front again. After a long sleep there is no point in asking the old connection */
 L.wake=long=>{if(dead)return;gap=500;if(!w)return open();if(!L.ok)return;if(long){off();clearTimeout(tm);return open()}ping();const q=off;setTimeout(()=>{if(off===q&&pw>rx)q()},1600)};open();return L};

/* numbered messages that are sent again until the other side has them, so it does not matter which way each one travels */
const netPipe=(raw,hear)=>{let next=1,exp=1,out=[],held={},buf=["",""],ackT=0,kT=0,kO=null,kAt=0;const now=()=>performance.now(),one=(q,slow)=>{q.at=now();raw({o:q.m,a:exp-1},slow)};
 const iv=setInterval(()=>{if(out.length&&now()-out[0].at>(P.direct()?450:1300))out.slice(0,5).forEach(q=>one(q,1))},150);
 const P={direct:()=>false,send(s,c=0){for(let i=0;i<s.length||!i;i+=5000){const q={m:[next++,s.slice(i,i+5000),i+5000>=s.length?1:0,c]};out.push(q);one(q)}},
  /* only the newest of these matters. The services are shared by everyone, so they get fewer */
  tick(o){if(P.direct())return raw({k:o});kO=o;if(kT)return;const f=()=>{kT=0;if(kO){kAt=now();raw({k:kO});kO=null}},d=110-(now()-kAt);d<=0?f():kT=setTimeout(f,d)},
  got(p){if(p.a)out=out.filter(q=>q.m[0]>p.a);if(p.k)hear(JSON.stringify(p.k),0);if(!Array.isArray(p.o))return 0;const n=p.o[0];let ne=0;if(n>=exp&&n<exp+400&&!held[n]){held[n]=p.o;ne=1}if(!ackT)ackT=setTimeout(()=>{ackT=0;raw({a:exp-1})},40);
   while(held[exp]){const[,s,l,c]=held[exp],i=c?1:0;delete held[exp++];buf[i]+=String(s);if(buf[i].length>4e5)buf[i]="";if(l){const t=buf[i];buf[i]="";hear(t,i)}}return ne},
  end(){clearInterval(iv);clearTimeout(ackT);clearTimeout(kT)}};return P};

const netLink=code=>{const me=du,host=me.host,H=s=>nacl.hash(u8(`bigsix/${s}/${code}`)),room="bigsix/"+hex(H("room").slice(0,12)),ck=H("key").slice(0,32),T_=[room+"/h",room+"/g"],now=()=>performance.now();
 let kp,my,ses,key=null,peer="",pid="",pses=0,P=null,pc=null,dc=null,dt=null,tries=0,over=0,born=now(),good=0,noT=0;
 const fresh=()=>{kp=nacl.box.keyPair();my=hex(kp.publicKey);ses=Date.now()};fresh();
 const seal=(k,o,t)=>{const n=nacl.randomBytes(24),c=nacl.secretbox(u8(JSON.stringify(o)),n,k),p=new Uint8Array(25+c.length);p[0]=t;p.set(n,1);p.set(c,25);return p},open=(k,p)=>{const m=nacl.secretbox.open(p.slice(25),p.slice(1,25),k);return m&&JSON.parse(s8(m))};
 const all=b=>mq.forEach(l=>l.say(T_[host?0:1],b)),hello=x=>all(seal(ck,{k:my,s:ses,id:me.id,...x},0));
 /* the way out: straight to the other device, or the two services that have been quickest to bring news from it */
 const raw=(o,slow)=>{if(!key)return;const b=seal(key,o,1),d=o.o?dc:dt;if(d&&d.readyState==="open"){try{d.send(b)}catch(e){slow=1}if(!slow)return}const l=mq.filter(q=>q.ok&&now()-q.at<9000).sort((a,b)=>b.n-a.n).slice(0,2);l.length?l.forEach(q=>q.say(T_[host?0:1],b)):all(b)};
 const reset=()=>{if(P)P.end();P=null;key=null;peer="";rtcOff();mq.forEach(q=>q.n=0);if(!host)fresh()};
 const join=(k,id,s)=>{me.f0=0;peer=k;pid=id;pses=s;good=now();key=nacl.box.before(Uint8Array.from(k.match(/../g),x=>parseInt(x,16)),kp.secretKey);P=netPipe(raw,(s_,c)=>{if(du!==me)return;c?sig(s_):duHear(s_)});const p=P;p.direct=()=>!!(dc&&dc.readyState==="open");tries=0;
  if(host)hello({to:k});me.tx={send:x=>p.send(x),tick:x=>p.tick(x),close(){if(P===p)reset()}};duUp();if(host)setTimeout(()=>P===p&&rtcGo(),400)};
 /* somebody talks to the host with a key it no longer has: that phone still believes it is connected. Tell it, so that it knocks again at once */
 const lost=()=>{if(host&&now()-noT>900){noT=now();hello({no:1})}};
 const take=(b,L)=>{if(over||du!==me)return;if(b[0]===1){const p=key&&open(key,b);if(!p)return lost();good=now();if(L)L.at=now();if(P.got(p)&&L)L.n++;return}
  const h=open(ck,b);if(!h||!/^[0-9a-f]{64}$/.test(h.k))return;if(L)L.at=now();
  if(!host){if(h.no){if(key&&now()-good>2200){me.up?duDown():reset();if(du===me)hello({})}return}if(h.to!==my||key)return;if(h.f){/* the place may be about to come free */me.f0=me.f0||now();return now()-me.f0<7000?0:duHear('{"t":"full"}')}return join(h.k,h.id,h.s)}
  if(h.k===peer&&key)return hello({to:peer});if(h.id===pid&&h.s<=pses)return;/* one friend only. But the same friend may come back in another browser: when the first one is in the background or has gone silent, the new one takes the place */if(key&&me.up&&h.id!==pid&&me.him.pz!==2&&now()-good<(me.on?15000:4500))return hello({to:h.k,f:1});
  if(key){if(me.up)duDown();if(P)reset()}if(du===me)join(h.k,h.id,h.s)};
 /* straight from device to device */
 const rtcOff=()=>{const c=pc;pc=dc=dt=null;me.way="";try{c&&c.close()}catch(e){}},
 rtcNew=()=>{rtcOff();const c=pc=new RTCPeerConnection({iceServers:[{urls:["stun:stun.l.google.com:19302","stun:stun.cloudflare.com:3478"]}]}),ch=(n,i,o)=>{const d=c.createDataChannel(n,{negotiated:true,id:i,...o});d.binaryType="arraybuffer";d.onmessage=e=>pc===c&&take(new Uint8Array(e.data),null);return d},a=ch("m",0,{}),b=ch("t",1,{ordered:false,maxRetransmits:0}),
   see=()=>{if(pc!==c)return;const good=a.readyState==="open"&&/^(connected|completed)$/.test(c.iceConnectionState);dc=good?a:null;dt=good&&b.readyState==="open"?b:null;me.way=good?"direct":"";if(good)tries=0;if(/failed|closed/.test(c.iceConnectionState)||/clos/.test(a.readyState)){rtcOff();if(host&&P&&tries<3){const p=P;setTimeout(()=>P===p&&!pc&&rtcGo(),4000*tries)}}};
  a.onopen=b.onopen=a.onclose=c.oniceconnectionstatechange=see;return c},
 /* send the whole offer at once, when this device knows its own addresses */
 told=async c=>{if(c.iceGatheringState!=="complete")await new Promise(r=>{const t=setTimeout(r,2500);c.addEventListener("icegatheringstatechange",()=>{if(c.iceGatheringState==="complete"){clearTimeout(t);r()}})});if(pc===c&&P)P.send(JSON.stringify(c.localDescription),1)},
 rtcGo=async()=>{if(!window.RTCPeerConnection||window.NetRelay)return;tries++;try{const c=rtcNew();await c.setLocalDescription(await c.createOffer());await told(c);setTimeout(()=>{if(pc===c&&!dc){rtcOff();if(P&&tries<2)rtcGo()}},14000)}catch(e){rtcOff()}},
 sig=async s=>{try{const d=JSON.parse(s);if(d.type==="offer"&&!host){if(!window.RTCPeerConnection||window.NetRelay)return;const c=rtcNew();await c.setRemoteDescription(d);await c.setLocalDescription(await c.createAnswer());await told(c)}else if(d.type==="answer"&&host&&pc&&pc.signalingState==="have-local-offer")await pc.setRemoteDescription(d)}catch(e){}};
 const news=()=>{const n=mq.some(q=>q.ok);if(n!==!!me.net){me.net=n;if(du===me&&me.st==="wait"&&scr==="duelp")duelV()}if(n&&!key)hello(host?{no:1}:{})};
 const mq=[];NET.forEach(u=>mq.push(mqLink(u,T_[host?1:0],take,()=>mq.length===NET.length&&news())));
 clearInterval(me.hb);me.hb=setInterval(()=>{if(du!==me)return;if(!host&&!key&&me.net)hello({});if(!me.net&&!me.slow&&now()-born>8000){me.slow=1;if(scr==="duelp"&&me.st==="wait")duelV()}if(!host&&!key&&!me.on){const t=now()-born;/* the friend who sent the code is often still in the app they sent it with */if(!me.late&&!me.again&&me.net&&t>9000){me.late=1;if(scr==="duelp")duelV()}if(t>(me.net?240000:30000)){me.again=0;duFail()}}},1100);
 me.wake=long=>{if(!key)born=now();mq.forEach(l=>l.wake(long));if(!host&&!key&&me.net)hello({})};me.fresh=()=>{born=now()};
 me.leave=()=>setTimeout(()=>{over=1;if(P)P.end();rtcOff();mq.forEach(q=>q.end())},700)};
