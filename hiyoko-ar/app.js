import * as T from './lib/three.js';import {Detector} from './detect.js';import {Tracker} from './tracker.js';import {World,MAXC} from './world.js';import {markerSVG} from './codes.js';import {snd} from './sound.js';import {load} from './zoo.js';
const $=q=>document.querySelector(q),B=document.body,FK=.82;
const R=new T.WebGLRenderer({canvas:$('#c'),antialias:true,powerPreference:'high-performance'});R.setPixelRatio(Math.min(2,devicePixelRatio||1));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.NoToneMapping;
const S=new T.Scene(),cam=new T.PerspectiveCamera(45,1,.05,120);const W=new World(S);const trk=new Tracker();
let mode='demo',vc=null,vid=null,tex=null,det=null,dc=null,g2=null,stream=null,lastV=-1,ok=false,clock=performance.now(),T0=0,wake=null;
// ---- カードなしの机 ----
const desk=new T.Group();S.add(desk);const wood=(()=>{const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');g.fillStyle='#e3c092';g.fillRect(0,0,1024,1024);let s=5;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<4;i++){g.fillStyle=`rgba(${150+r()*50},${100+r()*40},50,.12)`;g.fillRect(0,i*256,1024,256);for(let k=0;k<46;k++){g.strokeStyle=`rgba(140,90,45,${.05+r()*.11})`;g.lineWidth=1+r()*2.5;const y=i*256+r()*256,a=r()*9;g.beginPath();for(let x=0;x<=1024;x+=32)g.lineTo(x,y+Math.sin(x/163+a)*a);g.stroke()}g.fillStyle='rgba(90,55,25,.45)';g.fillRect(0,i*256,1024,3)}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(5,5);t.anisotropy=8;return t})();
{const p=new T.Mesh(new T.PlaneGeometry(60,60),new T.MeshStandardMaterial({map:wood,roughness:.9}));p.rotation.x=-Math.PI/2;p.position.y=-.012;desk.add(p)}
const DC=[[0,.6,.05],[-2.75,-1.1,.3],[2.6,-.9,-.25],[.2,-3.5,.1]],dcard=DC.map((d,i)=>{const g=new T.Group(),m=new T.Mesh(new T.PlaneGeometry(1.333,1.75),new T.MeshStandardMaterial({color:0xffffff,roughness:.9})),t=new T.TextureLoader().load('data:image/svg+xml,'+encodeURIComponent(markerSVG(i,512)));t.colorSpace=T.SRGBColorSpace;const k=new T.Mesh(new T.PlaneGeometry(1.333,1.333),new T.MeshStandardMaterial({map:t,roughness:.9}));m.rotation.x=k.rotation.x=-Math.PI/2;m.position.set(0,0,.2);k.position.y=.0012;m.receiveShadow=k.receiveShadow=true;g.add(m,k);g.position.set(d[0],0,d[1]);g.rotation.y=d[2];desk.add(g);return {g,x:d[0],z:d[1],a:d[2],on:i<1}});
function demoOn(all){mode='demo';trk.reset();W.clear();desk.visible=true;S.background=new T.Color(0xf3dfc0);S.fog=new T.Fog(0xf3dfc0,16,34);const po=innerWidth<innerHeight;dcard.forEach((d,i)=>{[d.x,d.z]=po?[[.1,1.5],[-1.35,-.95],[1.4,-.7],[.05,-4]][i]:DC[i];d.at=T0+(all?i*1.1+.3:.2)});W.L=1;W.light(1.05)}
function demoCam(dt){const p=innerWidth<innerHeight,st=B.dataset.v==='start',a=Math.sin(T0*.13)*.28,D=p?(st?11.5:13.5):(st?9:9.8),e=p?.93:.74;const cx=0,cz=st?(p?2.7:-.6):(p?-1.1:-1);cam.fov=p?46:40;cam.position.set(cx+Math.sin(a)*Math.cos(e)*D,Math.sin(e)*D,cz+Math.cos(a)*Math.cos(e)*D);cam.lookAt(cx,0,cz);if(st&&!p){cam.setViewOffset(innerWidth,innerHeight,-innerWidth*.2,0,innerWidth,innerHeight)}else cam.clearViewOffset();cam.updateProjectionMatrix();cam.updateMatrixWorld()}
// ---- カメラ ----
async function startCam(){snd.start();say('カメラを じゅんびしています…');
 if(!navigator.mediaDevices?.getUserMedia)return fail('このブラウザでは カメラが つかえません。SafariかChromeで ひらいてください。');
 try{stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720},frameRate:{ideal:30}}})}
 catch(e){return fail(e.name==='NotAllowedError'?'カメラが「きょか」に なっていません。ブラウザの せっていで カメラを きょかして、もういちど ためしてください。':e.name==='NotFoundError'?'カメラが 見つかりませんでした。':'カメラを ひらけませんでした。ほかの アプリが カメラを つかっていないか 見てください。')}
 vid=document.createElement('video');vid.playsInline=vid.muted=true;vid.setAttribute('playsinline','');vid.srcObject=stream;try{await vid.play()}catch(e){}
 vc=document.createElement('canvas');vc.width=vc.height=2;tex=new T.CanvasTexture(vc);tex.colorSpace=T.SRGBColorSpace;tex.minFilter=T.LinearFilter;tex.generateMipmaps=false;
 W.clear();trk.reset();mode='ar';desk.visible=false;S.fog=null;S.background=null;det=null;lastV=-1;ok=false;view('ar');say('カードを うつしてね');try{wake=await navigator.wakeLock?.request('screen')}catch(e){}}
function stopCam(){stream?.getTracks().forEach(t=>t.stop());stream=null;wake?.release?.();wake=null;if(tex){tex.dispose();tex=null}vid=null}
function fail(m){stopCam();view('start');$('#err p').textContent=m;$('#err').hidden=false}
function cover(){const w=vid.videoWidth,h=vid.videoHeight,s=Math.max(innerWidth/w,innerHeight/h),rx=innerWidth/(w*s),ry=innerHeight/(h*s);tex.repeat.set(rx,ry);tex.offset.set((1-rx)/2,(1-ry)/2);tex.updateMatrix();return FK*Math.max(w,h)*s}
let est=.03;
function arFrame(){if(!vid||vid.readyState<2||!vid.videoWidth)return;const vw=vid.videoWidth,vh=vid.videoHeight;if(vid.currentTime===lastV)return;lastV=vid.currentTime;
 const k=(est>.028?480:640)/Math.max(vw,vh),w=Math.round(vw*k),h=Math.round(vh*k);if(!det||det.w!==w||det.h!==h){dc=document.createElement('canvas');dc.width=w;dc.height=h;g2=dc.getContext('2d',{willReadFrequently:true});det=new Detector(w,h)}
 const t0=performance.now();if(vc.width!==vw||vc.height!==vh){vc.width=vw;vc.height=vh;tex.dispose()}vc.getContext('2d').drawImage(vid,0,0);g2.drawImage(vc,0,0,w,h);const D=det.detect(g2.getImageData(0,0,w,h).data);est+=((performance.now()-t0)/1000-est)*.05;
 tex.needsUpdate=true;S.background=tex;const f=cover();W.light(.45+det.mean/190);
 ok=trk.update(D,FK*Math.max(w,h),w/2,h/2,T0);if(trk.moved){trk.moved=false;W.clear()}
 if(trk.view){cam.clearViewOffset();cam.fov=2*Math.atan(innerHeight/2/f)*57.29578;cam.updateProjectionMatrix();const m=trk.view.clone().invert();m.decompose(cam.position,cam.quaternion,cam.scale);cam.updateMatrixWorld()}
 for(let i=0;i<4;i++){const l=trk.lay[i];if(l)W.setCard(i,l.x,l.z,l.a);else W.dropCard(i)}}
// ---- 毎フレーム ----
function tick(dt){T0+=dt;if(mode==='ar'){arFrame();const lost=T0-trk.seen;W.root.visible=lost<.5;tips(lost)}else{demoCam(dt);dcard.forEach((d,i)=>{const on=T0>d.at&&(B.dataset.v!=='start'||i<2);d.g.visible=B.dataset.v!=='start'||i<2;d.g.position.set(d.x,d.lift||0,d.z);d.g.rotation.y=d.a;if(on)W.setCard(i,d.x,d.z,d.a);else W.dropCard(i)});W.root.visible=true;if(B.dataset.v==='demo')tips(0)}
 W.eye.copy(cam.position);W.camQ=cam.quaternion;if(W.root.visible)W.update(dt);R.render(S,cam)}
function loop(n){requestAnimationFrame(loop);const dt=Math.min(.1,(n-clock)/1000);clock=n;if(!hold&&dt>0)tick(dt)}let hold=false;
function size(){R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}addEventListener('resize',size);size();
// ---- ヒント ----
let tipT=0,tipI=0,cur='';const TIP={ar:['つくえを なぞると、みんなが ついてくるよ','さわってみてね','カメラを ちかづけてみてね','「ごはん」の カードを となりに おいてみてね','「いけ」の カードを おいてみてね','「ママ」の カードを おいてみてね'],demo:['カードを ゆびで うごかせるよ','つくえを なぞると、みんなが ついてくるよ','「どうぶつ」で ほかの子に かえられるよ']};
function say(s){if(s===cur)return;cur=s;const e=$('#tip');e.textContent=s;e.hidden=!s}
function tips(lost){if(lost>.6)return say(trk.view?'カードが 見えないよ。もういちど うつしてね':'カードを うつしてね');
 if(cur.includes('うつしてね')&&!cur.includes('「')){say('');tipT=T0+(W.ch.length?1:4)}if(T0<tipT)return;const L=TIP[mode].filter((s,i)=>mode!=='ar'||!(i>=3&&W.cards[{3:2,4:3,5:1}[i]]));if(tipI>=L.length+1){say('');return}say(L[tipI%L.length]);tipI++;tipT=T0+7}
// ---- ゆび ----
const ray=new T.Raycaster(),PL=new T.Plane(new T.Vector3(0,1,0),0),V=new T.Vector3();let drag=null,down=false;
const hit=e=>{ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);return ray.ray.intersectPlane(PL,V)};
$('#c').addEventListener('pointerdown',e=>{if(B.dataset.v==='start')return;snd.start();if(mode==='ar'&&!W.root.visible)return;$('#c').setPointerCapture?.(e.pointerId);const h=hit(e);const c=W.pick(ray);if(c)return W.pet(c);if(!h)return;
 if(mode==='demo'){let b=null,m=1.05;for(const d of dcard){const q=Math.hypot(d.x-h.x,d.z-h.z);if(q<m){m=q;b=d}}if(b){drag={d:b,x:b.x-h.x,z:b.z-h.z};return}}
 down=true;W.finger(h.x,h.z,true)});
$('#c').addEventListener('pointermove',e=>{const h=(down||drag)&&hit(e);if(!h)return;if(drag){const p=innerWidth<innerHeight;drag.d.x=Math.max(p?-3:-5.5,Math.min(p?3:5.5,h.x+drag.x));drag.d.z=Math.max(-6,Math.min(3.2,h.z+drag.z));return}if(Math.hypot(h.x,h.z)<20)W.finger(h.x,h.z)});
const up=()=>{down=false;drag=null};$('#c').addEventListener('pointerup',up);$('#c').addEventListener('pointercancel',up);
// ---- 画面 ----
function view(v){B.dataset.v=v;tipI=0;tipT=T0+(v==='ar'?6:1.5);if(v==='start')say('')}
$('#go').onclick=()=>{$('#err').hidden=true;startCam()};
const demo=()=>{snd.start();$('#err').hidden=true;view('demo');demoOn(true)};$('#try').onclick=demo;$('#try2').onclick=demo;$('#errx').onclick=()=>$('#err').hidden=true;
$('#back').onclick=()=>{stopCam();view('start');demoOn(false)};
$('#egg').onclick=()=>{if(!W.cards[0]){say('「ひよこ」の カードを うつしてね');tipT=T0+3;return}if(!W.addEgg()){say(`いちどに ${MAXC}まで`);tipT=T0+3}else snd.pop()};
// ---- どうぶつを えらぶ ----
const zoo=$('#zoo'),openZoo=o=>{zoo.hidden=!o;$('#zb').setAttribute('aria-expanded',o)};$('#zb').onclick=()=>openZoo(zoo.hidden);$('#c').addEventListener('pointerdown',()=>openZoo(false));
let want='chick';async function pick(k){want=k;openZoo(false);say('よんでいます…');tipT=T0+30;try{await load(k)}catch(e){say('よみこめませんでした。もういちど えらんでね');tipT=T0+4;return}if(want!==k)return;say('');tipT=T0+4;W.setKind(k);zoo.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));$('#egg span').textContent=k==='chick'?'たまご':'ふやす';try{localStorage.setItem('hiyoko-kind',k)}catch(e){}}
zoo.onclick=e=>{const k=e.target.dataset.k;if(k){snd.start();pick(k)}};
zoo.querySelector('[data-k=chick]').setAttribute('aria-pressed',true);try{const k=localStorage.getItem('hiyoko-kind');if(k&&k!=='chick'&&zoo.querySelector(`[data-k=${k}]`))pick(k)}catch(e){}
$('#snd').onclick=()=>{snd.set(!snd.on);$('#snd').classList.toggle('off',!snd.on);$('#snd').setAttribute('aria-pressed',snd.on)};
let shot=null;$('#cam').onclick=()=>{R.render(S,cam);R.domElement.toBlob(b=>{if(!b)return;shot=b;snd.shot();const i=$('#ph img');URL.revokeObjectURL(i.src);i.src=URL.createObjectURL(b);$('#ph').hidden=false},'image/jpeg',.92)};
$('#phx').onclick=()=>$('#ph').hidden=true;
$('#sv').onclick=async()=>{const f=new File([shot],'hiyoko.jpg',{type:'image/jpeg'});if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]})}catch(e){}return}const a=document.createElement('a');a.href=$('#ph img').src;a.download='hiyoko.jpg';a.click()};
addEventListener('pagehide',stopCam);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&vid)vid.play().catch(()=>{})});
view('start');demoOn(false);requestAnimationFrame(loop);
window.__ar={W,trk,cam,tick,set hold(v){hold=v},get mode(){return mode},get ok(){return ok},get est(){return est},R,S,dcard};
