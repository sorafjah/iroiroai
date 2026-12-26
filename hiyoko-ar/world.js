// ひよこ・ママ・ごはん・いけの世界。長さの単位は「カードの黒わくの1辺」
import * as T from './lib/three.js';import * as M from './models.js';import {snd} from './sound.js';import * as Z from './zoo.js';
const MIX=['chick','panda','sheep','corgi'],R=Math.random,ease=x=>x<0?0:x>1?1:1+2.2*(x-1)**3+1.2*(x-1)**2,cl=(v,a,b)=>v<a?a:v>b?b:v,ang=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const MAXC=12,POND=1.3;
export class World{
 constructor(scene){this.s=scene;this.root=new T.Group();scene.add(this.root);this.cards=[null,null,null,null];this.ch=[];this.eggs=[];this.fx=[];this.kind='chick';this.t=0;this.fing=null;this.eye=new T.Vector3(0,9,9);this.n=0;this.trail=[];this.L=1;
  this.props=[new T.Group(),new T.Group(),M.food('chick'),M.pond()];this.props.forEach(p=>{p.visible=false;this.root.add(p)});this.k=[0,0,0,0];this.foodN=1;
  this.sun=new T.DirectionalLight(0xfff3df,2.6);this.sun.castShadow=true;this.sun.shadow.mapSize.set(1024,1024);const c=this.sun.shadow.camera;c.left=c.bottom=-7;c.right=c.top=7;c.near=1;c.far=30;this.sun.shadow.bias=-.0006;this.sun.shadow.normalBias=.02;this.sun.shadow.radius=5;scene.add(this.sun,this.sun.target);
  this.hemi=new T.HemisphereLight(0xffffff,0xd8c6a8,1.7);scene.add(this.hemi);
  const f=new T.Mesh(new T.PlaneGeometry(60,60),new T.ShadowMaterial({opacity:.3}));f.rotation.x=-Math.PI/2;f.position.y=.002;f.receiveShadow=true;this.root.add(f)}
 light(v){this.L+=(cl(v,.55,1.15)-this.L)*.1;this.sun.intensity=2.6*this.L;this.hemi.intensity=1.7*this.L;this.props[3].userData.w.material.uniforms.L.value=this.L}
 // カードの置き場所を受けとる
 setCard(id,x,z,yaw){let c=this.cards[id];if(!c){c=this.cards[id]={x,z,yaw,t:0};snd.pop();if(id===0&&!this.ch.length&&!this.eggs.length)for(let i=0;i<3;i++)this.addEgg(.7+i*.35,i);if(id===1)this.makeMom()}c.x=x;c.z=z;c.yaw=yaw}
 dropCard(id){if(!this.cards[id])return;this.cards[id]=null;if(id===1&&this.mom){this.puff(this.mom.x,.5,this.mom.z,8);this.root.remove(this.mom.m.g);this.mom=null}if(id===0){for(const c of this.ch){this.puff(c.x,.3,c.z,4);this.root.remove(c.m.g)}for(const e of this.eggs)this.root.remove(e.m.g);this.ch=[];this.eggs=[]}}
 shift(f){for(const c of[...this.ch,...this.eggs,this.mom].filter(Boolean)){const p=f(c.x,c.z);c.x=p[0];c.z=p[1]}this.trail=[]}
 typeOf(i){return this.kind==='mix'?MIX[i%4]:this.kind}
 model(type,i){return type==='chick'?M.chick(i):Z.make(type,i)}
 voice(o,p=1,v=.09,force){snd.voice(o.type,p,v,force)}
 setKind(k){this.kind=k;this.root.remove(this.props[2]);this.props[2]=M.food(k);this.root.add(this.props[2]);
  for(const c of this.ch){this.root.remove(c.m.g);c.type=this.typeOf(c.i);c.m=this.model(c.type,c.i);this.root.add(c.m.g);c.hop=.001;this.puff(c.x,.35,c.z,8)}
  for(const e of this.eggs){this.root.remove(e.m.g);this.egg(e);this.root.add(e.m.g)}
  if(this.mom){const o=this.mom;this.root.remove(o.m.g);this.puff(o.x,.5,o.z,10);o.type=k==='mix'?'chick':k;o.m=o.type==='chick'?M.hen():Z.make(o.type,0,true);this.root.add(o.m.g)}
  if(this.ch[0])this.voice(this.ch[0],1,.1,true)}
 egg(e){e.type=this.typeOf(e.i);const c=e.type==='chick';e.m=c?M.egg():{g:new T.Group()};e.hatch=c?2.1+R()*1.4:.12;e.m.g.visible=false}
 clear(){for(let i=0;i<4;i++)this.dropCard(i)}
 full(){return this.ch.length+this.eggs.length>=MAXC}
 addEgg(delay=0,i=-1){if(this.full()||!this.cards[0])return false;const c=this.cards[0],a=i<0?R()*6.28:i*2.1+.5,r=i<0?.3+R()*.35:.42;const e={x:c.x+Math.cos(a)*r,z:c.z+Math.sin(a)*r,t:-delay,yaw:R()*6,lift:i<0?3:1.6,i:this.n++,s:0};this.egg(e);this.root.add(e.m.g);this.eggs.push(e);return true}
 makeMom(){const c=this.cards[1],type=this.kind==='mix'?'chick':this.kind,m=type==='chick'?M.hen():Z.make(type,0,true);this.mom={m,type,x:c.x,z:c.z,yaw:c.yaw||0,ph:0,v:0,mode:'sit',tm:5,t:0,tx:c.x,tz:c.z,hop:0,near:1,big:1};m.g.scale.setScalar(.01);this.root.add(m.g);this.voice(this.mom,.7,.12,true)}
 born(e){const c={m:this.model(e.type,e.i),type:e.type,i:e.i,x:e.x,z:e.z,y:0,yaw:Math.atan2(this.eye.x-e.x,this.eye.z-e.z),ph:R()*6,v:0,full:0,wet:0,t:0,hop:e.type==='chick'?0:.001,goal:'born',tm:1.6,wait:0,a:0,r:.5,shake:0,blink:R()*3,sit:0};this.root.add(c.m.g);this.ch.push(c);this.puff(e.x,.35,e.z,e.type==='chick'?6:12);this.voice(c,1.1,.12,true)}
 puff(x,y,z,n,c=0xfff6df){for(let i=0;i<n;i++){const o=new T.Mesh(this.pg??=new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.9}));o.position.set(x,y,z);this.root.add(o);const a=R()*6.28;this.fx.push({o,t:0,d:.5+R()*.4,vx:Math.cos(a)*(.5+R()*.7),vy:.6+R()*1.2,vz:Math.sin(a)*(.5+R()*.7),g:3,s:.03+R()*.03})}}
 love(x,y,z,n=1){for(let i=0;i<n;i++){const o=M.heart();o.position.set(x+(R()-.5)*.3,y,z+(R()-.5)*.3);this.root.add(o);this.fx.push({o,t:-i*.12,d:1.3,vx:(R()-.5)*.25,vy:.65,vz:0,g:0,s:.16,bill:1})}}
 ripple(x,z){const c=this.cards[3];if(!c)return;const u=this.props[3].userData,s=Math.sin(c.yaw),k=Math.cos(c.yaw),dx=x-c.x,dz=z-c.z,lx=dx*k-dz*s,lz=dx*s+dz*k;const v=u.w.material.uniforms.r.value[u.k=(u.k+1)%6];v.set(lx,-lz,0)}
 // 画面をさわった場所（机の上）
 finger(x,z,first){if(first){snd.call();const o=new T.Mesh(this.rg??=new T.RingGeometry(.85,1,40),new T.MeshBasicMaterial({color:0xffffff,transparent:true,side:T.DoubleSide,depthWrite:false}));o.rotation.x=-Math.PI/2;o.position.set(x,.03,z);this.root.add(o);this.fx.push({o,t:0,d:.6,vx:0,vy:0,vz:0,g:0,s:.1,grow:1.1})}
  this.fing={x,z,t:3};for(const c of this.ch)if(c.goal!=='finger'){c.goal='finger';c.tm=9;c.wait=R()*.5;if(first&&R()<.4)c.hop=.001}}
 pet(o){if(o===this.mom){o.hop=.001;this.voice(o,.7,.12,true);this.love(o.x,1.6,o.z,2);return}o.hop=.001;o.spin=R()<.35?1:0;this.voice(o,1.05-.02*(o.i%6),.12,true);this.love(o.x,.75,o.z,1)}
 pick(ray){let b=null,d=1e9;for(const c of[...this.ch,this.mom].filter(Boolean)){const p=new T.Vector3(c.x,c===this.mom?.65:.32+c.y,c.z),q=ray.ray.distanceToPoint(p),l=p.distanceTo(ray.ray.origin);if(q<(c===this.mom?.55:.34)&&l<d){d=l;b=c}}return b}
 choose(c){const o=[['home',2.2]],near=(k,m)=>{const q=this.cards[k];return q&&Math.hypot(q.x-c.x,q.z-c.z)<m};
  if(near(2,14)&&this.foodN>.1)o.push(['food',c.full<1?5:.6]);if(near(3,14))o.push(['pond',c.wet>0?.4:3]);if(this.mom)o.push(['mom',4]);
  const e=Math.hypot(this.eye.x-c.x,this.eye.y,this.eye.z-c.z);if(e<4.2)o.push(['look',6]);if(!this.mom&&R()<.25)o.push(['nap',1.2]);
  let s=o.reduce((q,v)=>q+v[1],0)*R();for(const v of o)if((s-=v[1])<=0){c.goal=v[0];break}
  c.tm=c.goal==='look'?3+R()*3:5+R()*6;c.a=R()*6.28;c.r=.3+R()*.8;c.wait=R()*.4;if(R()<.5)this.voice(c,.95+R()*.15,.05)}
 update(dt){this.t+=dt;dt=Math.min(dt,.05);
  this.cards.forEach((c,i)=>{const p=this.props[i];this.k[i]=cl(this.k[i]+(c?dt/.7:-dt/.3),0,1);p.visible=this.k[i]>0;if(c){c.t+=dt;p.position.set(c.x,0,c.z);p.rotation.y=c.yaw}p.scale.setScalar(Math.max(.001,ease(this.k[i])))});
  const w=this.props[3].userData.w.material.uniforms;w.t.value=this.t;w.r.value.forEach(v=>v.z+=dt);
  if(this.cards[2]){this.foodN=Math.min(1,this.foodN+dt*.03);const u=this.props[2].userData;u.I.count=Math.max(6,u.N*this.foodN|0)}
  let cx=0,cz=0,n=0;for(const c of this.cards)if(c){cx+=c.x;cz+=c.z;n++}if(n){cx/=n;cz/=n;this.sun.target.position.set(cx,0,cz);this.sun.position.set(cx-4,10,cz+2.5)}
  if(this.fing&&(this.fing.t-=dt)<0)this.fing=null;
  this.eggs=this.eggs.filter(e=>{e.t+=dt;const g=e.m.g;if(e.t<0)return true;if(e.type!=='chick'){if(e.t<e.hatch)return true;this.born(e);this.root.remove(g);return false}g.visible=true;let y=e.lift-.5*9*e.t*e.t*1.2;if(y<0){if(!e.land){e.land=e.t;snd.tone([180,120],.09,{v:.12});}const q=e.t-e.land;y=Math.abs(Math.sin(q*9))*.12*Math.exp(-q*6)}
   const q=e.t-e.hatch,sh=e.t>.9&&q<0?Math.sin(e.t*34)*.1*(Math.sin(e.t*5)>.1?1:0):0;g.position.set(e.x,y+.03,e.z);g.rotation.set(sh*.6,e.yaw,sh);
   if(q>0&&!e.s){e.s=1;snd.crack();this.born(e)}
   if(e.s){const u=q;e.m.top.position.set(-.45*Math.min(1,u*2),Math.max(.1,.244+1.8*u-4.5*u*u),.1*u);e.m.top.rotation.z=Math.min(2.7,u*6);const k=cl(1-(u-1.4)/.5,0,1);e.m.bot.scale.setScalar(.2*Math.max(.001,k));e.m.top.scale.setScalar(.2*Math.max(.001,k));if(k<=0){this.root.remove(g);return false}}return true});
  if(this.mom)this.upMom(this.mom,dt);this.ch.forEach((c,i)=>this.upChick(c,i,dt));
  this.fx=this.fx.filter(f=>{f.t+=dt;const o=f.o;if(f.t<0){o.visible=false;return true}o.visible=true;f.vy-=f.g*dt;o.position.x+=f.vx*dt;o.position.y=Math.max(.02,o.position.y+f.vy*dt);o.position.z+=f.vz*dt;const u=f.t/f.d;o.material.opacity=1-u*u;o.scale.setScalar(f.grow?f.s+f.grow*u:f.s*(f.bill?ease(u*3):1));if(f.bill)o.quaternion.copy(this.camQ||o.quaternion);if(u>=1){this.root.remove(o);o.material.dispose();return false}return true})}
 upMom(o,dt){o.t+=dt;o.tm-=dt;const c=this.cards[1]||{x:0,z:0,yaw:0};if(o.tm<0){if(o.mode==='sit'){o.mode='walk';o.tm=9+R()*6;const k=[0,2,3].filter(i=>this.cards[i]&&Math.hypot(this.cards[i].x-c.x,this.cards[i].z-c.z)<9);const q=k.length&&R()<.7?this.cards[k[R()*k.length|0]]:c,a=R()*6.28,r=q===this.cards[3]?2.1:q===c?1.9:1.5;o.tx=q.x+Math.cos(a)*r;o.tz=q.z+Math.sin(a)*r}else if(o.mode==='walk'){o.mode='back';o.tm=30}else{o.mode='sit';o.tm=6+R()*6}}
  if(o.mode==='back'){o.tx=c.x;o.tz=c.z}let d=Math.hypot(o.tx-o.x,o.tz-o.z);if(o.mode==='back'&&d<.12){o.mode='sit';o.tm=7+R()*5;this.voice(o,.7)}if(o.mode==='walk'&&d<.15){o.tm=Math.min(o.tm,1.2)}
  if(o.mode==='sit'&&Math.hypot(c.x-o.x,c.z-o.z)>.5)o.mode='back';this.walk(o,o.tx,o.tz,o.mode==='sit'||d<.12?0:.75,dt,2.6);
  const P=this.cards[3];if(P){const dx=o.x-P.x,dz=o.z-P.z,r=Math.hypot(dx,dz)||.01;if(r<1.95){const k=(1.95-r)*Math.min(1,dt*8),s=dx*(o.tz-o.z)-dz*(o.tx-o.x)<0?-1:1;o.x+=dx/r*k-dz/r*s*dt*.5;o.z+=dz/r*k+dx/r*s*dt*.5}}const l=this.trail,p=l[0];if(!p||Math.hypot(p[0]-o.x,p[1]-o.z)>.08){l.unshift([o.x,o.z]);if(l.length>90)l.pop()}
  o.sit=(o.sit||0)+((o.mode==='sit'?1:0)-(o.sit||0))*Math.min(1,dt*4);this.pose(o,dt,1.9,2.2);o.m.g.scale.setScalar(Math.max(.01,ease(o.t/.7)))}
 upChick(c,i,dt){c.t+=dt;c.tm-=dt;c.wait-=dt;c.wet=Math.max(0,c.wet-dt);c.full=Math.max(0,c.full-dt*.02);if(this.fing==null&&c.goal==='finger'){c.tm=0}if(c.tm<0)this.choose(c);
  const H=this.cards[0]||{x:0,z:0},F=this.cards[2],P=this.cards[3];let tx=c.x,tz=c.z,sp=0,stop=.12,face=null,sit=0,g=c.goal;
  if(g==='food'&&!F||g==='pond'&&!P||g==='mom'&&!this.mom)g=c.goal='home';
  if(g==='home'){tx=H.x+Math.cos(c.a)*c.r*1.7;tz=H.z+Math.sin(c.a)*c.r*1.7;sp=.75}
  else if(g==='finger'){const f=this.fing||c,a=i*2.4,r=.17*Math.sqrt(i+.6)*1.6;tx=f.x+Math.cos(a)*r;tz=f.z+Math.sin(a)*r;sp=1.75;face=f}
  else if(g==='food'){const a=c.a;tx=F.x+Math.cos(a)*.98;tz=F.z+Math.sin(a)*.98;sp=1.45;face=F}
  else if(g==='pond'){const a=c.a+c.t*.22;tx=P.x+Math.cos(a)*c.r*.85;tz=P.z+Math.sin(a)*c.r*.85;sp=1.2}
  else if(g==='mom'){const o=this.mom;if(o.mode==='sit'){const a=i*6.283/Math.max(5,this.ch.length)+.3;tx=o.x+Math.sin(a+o.yaw)*.66;tz=o.z+Math.cos(a+o.yaw)*.66;sp=1.3;face={x:o.x+(o.x-c.x)*-3,z:o.z+(o.z-c.z)*-3};sit=1;if(this.trailN!==this.trail.length);}else{const k=this.ch.filter(q=>q.goal==='mom').indexOf(c);const q=this.trail[Math.min(this.trail.length-1,Math.round((.75+k*.42)/.08))]||[o.x,o.z];tx=q[0];tz=q[1];sp=1.5}}
  else if(g==='look'){sp=0;face=this.eye}else if(g==='nap')sit=1;
  if(c.wait>0)sp=0;const inP=P&&Math.hypot(c.x-P.x,c.z-P.z)<POND;
  if(P&&g!=='pond'&&!inP){const vx=c.x-P.x,vz=c.z-P.z,r=Math.hypot(vx,vz);if(r<1.75&&sp){const s=Math.sign(vx*(tz-c.z)-vz*(tx-c.x))||1;if((tx-c.x)*vx+(tz-c.z)*vz<0){tx=c.x+(vx/r)*.4-(vz/r)*s;tz=c.z+(vz/r)*.4+(vx/r)*s}}}
  const d=Math.hypot(tx-c.x,tz-c.z);if(d<stop)sp=0;else sp*=cl(d/.5,.35,1);if(d>5)sp*=1.4;if(inP)sp*=.6;
  this.walk(c,tx,tz,sp,dt,7);if(!sp&&face)c.yaw+=ang(Math.atan2(face.x-c.x,face.z-c.z)-c.yaw)*Math.min(1,dt*6);
  for(const o of this.ch)if(o!==c){const dx=c.x-o.x,dz=c.z-o.z,q=Math.hypot(dx,dz)||.01;const need=c.type==='chick'&&o.type==='chick'?.4:.56;if(q<need){const f=(need-q)*Math.min(1,dt*9);c.x+=dx/q*f;c.z+=dz/q*f}}
  if(this.mom&&this.mom.mode!=='sit'){const o=this.mom,dx=c.x-o.x,dz=c.z-o.z,q=Math.hypot(dx,dz)||.01;if(q<.62){c.x+=dx/q*(.62-q)*.3;c.z+=dz/q*(.62-q)*.3}}
  const F2=F&&Math.hypot(c.x-F.x,c.z-F.z);if(F&&F2<.84){c.x+=(c.x-F.x)/(F2||1)*(.84-F2)*.3;c.z+=(c.z-F.z)/(F2||1)*(.84-F2)*.3}
  const now=P&&Math.hypot(c.x-P.x,c.z-P.z)<POND;if(now&&!c.in){c.in=1;c.hop=.001;setTimeout(()=>{snd.splash();this.ripple(c.x,c.z);this.puff(c.x,.1,c.z,6,0xbfeaf5)},260)}if(!now&&c.in){c.in=0;c.hop=.001;c.shake=1.6;c.wet=25}
  if(now&&(c.rp=(c.rp||0)+dt)>.8){c.rp=0;this.ripple(c.x,c.z)}c.sw=(c.sw||0)+((now?1:0)-(c.sw||0))*Math.min(1,dt*6);
  c.eat=g==='food'&&!sp&&d<.3;if(c.eat){c.full=Math.min(1.5,c.full+dt*.16);this.foodN=Math.max(.05,this.foodN-dt*.018);if(c.full>=1.2)c.tm=Math.min(c.tm,.3)}
  c.sit=(c.sit||0)+((sit&&!sp?1:0)-(c.sit||0))*Math.min(1,dt*5);c.look=g==='look';this.pose(c,dt,1,1);if(R()<dt*.035)this.voice(c,.92+R()*.2,.035)}
 walk(o,tx,tz,sp,dt,turn){o.v+=(sp-o.v)*Math.min(1,dt*7);if(sp>0){const a=ang(Math.atan2(tx-o.x,tz-o.z)-o.yaw);o.yaw+=cl(a,-turn*dt,turn*dt);const k=Math.max(0,Math.cos(a));o.x+=Math.sin(o.yaw)*o.v*k*dt;o.z+=Math.cos(o.yaw)*o.v*k*dt}o.ph+=o.v*dt*(turn<5?7:15)}
 pose(o,dt,sz,leg){if(o.m.anim)return this.poseZoo(o,dt);const {g,b,h,E,W,L}=o.m,mom=o===this.mom,wv=Math.min(1,o.v/.5),s=Math.sin(o.ph),t=this.t+(o.i||0)*1.7;let y=0,flap=0,sq=0;
  if(o.hop){o.hop+=dt/.48;const u=o.hop;y=Math.max(0,4*u*(1-u))*.5*sz**.5;flap=Math.sin(u*28)*.6+.7;if(u>=1){o.hop=0;o.spin=0;sq=.12}else if(o.spin)g.rotation.y=0}
  o.sq=(o.sq||0)*Math.exp(-dt*9)+(sq||0);const sw=o.sw||0,sit=o.sit||0;o.y=y;
  const by=(mom?.3:.13),pop=mom?1:ease(o.t/.35);g.position.set(o.x,y-sw*.13+sw*Math.sin(t*2.4)*.018+(o.t<.5&&!mom?.03:0),o.z);
  let yaw=o.yaw+(o.spin?o.hop*6.283:0);if(o.shake>0){o.shake-=dt;const q=Math.sin(o.t*46)*.32*Math.min(1,o.shake*2);yaw+=q*.5;b.rotation.z=q*.5;flap=.6+q;if(R()<dt*16)this.puff(o.x,.4,o.z,1,0xbfeaf5)}else b.rotation.z=s*.11*wv*(mom?.55:1);
  g.rotation.y=yaw;b.position.y=by*(1-sit*(mom?.78:.75))+Math.abs(Math.cos(o.ph))*.022*wv*sz+Math.sin(t*2.2)*.003*sz;const f=1+(o.full||0)*.09;
  if(!mom)b.scale.set(pop*(1+o.sq)*f,pop*(1-o.sq*1.3)*(1+sit*-.06),pop*(1+o.sq)*f);else b.scale.set(1+o.sq*.5+sit*.05,1-o.sq*.6-sit*.04,1+o.sq*.5+sit*.05);
  // 頭：えさをつつく、見上げる、きょろきょろ
  let hx=Math.sin(t*.9)*.08,hy=Math.sin(t*.53)*.45*(1-wv),hz=Math.sin(t*.37)*.12,bx=wv*.08;
  if(o.eat){const q=(o.t*2.6+(o.i%5)*.2)%1,k=q<.45?Math.sin(q/.45*Math.PI):0;bx=.18+k*.62;hx=k*.5;hy=0;if(q<.45&&!o.pk){o.pk=1;if(R()<.5)snd.peck()}if(q>=.45)o.pk=0}
  const ex=this.eye.x-o.x,ez=this.eye.z-o.z,ey=this.eye.y-.5*sz,ed=Math.hypot(ex,ez);if(o.look||(!o.eat&&sit<.5&&Math.hypot(ed,ey)<6.5&&Math.sin(t*.3)>.1)){hy=cl(ang(Math.atan2(ex,ez)-o.yaw),-1.05,1.05);hx=-cl(Math.atan2(ey,ed),-.2,.85);hz=o.look?Math.sin(t*1.1)*.28:.06}
  const nap=!mom&&o.goal==='nap'&&sit>.6||mom&&sit>.8&&Math.sin(t*.25)>.4;if(nap){hx=.32;hy=.2;hz=.1}
  const k=Math.min(1,dt*(o.eat?22:7));h.rotation.x+=(hx-h.rotation.x)*k;h.rotation.y+=(hy-h.rotation.y)*k;h.rotation.z+=(hz-h.rotation.z)*k;b.rotation.x+=(bx-b.rotation.x)*k;
  o.blink=(o.blink??2)-dt;if(o.blink<-.13)o.blink=1.5+R()*4;E.forEach(e=>e.scale.y=nap?.12:o.blink<0?.1:1);
  W.forEach((w,i)=>{const d=i?1:-1;w.rotation.z=d*(flap+wv*.12+Math.sin(o.ph*2)*.05*wv)});
  L.forEach((l,i)=>{const p=o.ph+(i?Math.PI:0);l.rotation.x=Math.sin(p)*.75*wv+(y>.02?.5:0)+sw*Math.sin(t*9+i*3)*.5;l.position.y=(mom?.31:.14)+Math.max(0,Math.cos(p))*.03*wv*leg;l.visible=sit<.6})}
 // ぱんだ・ひつじ・コーギーは、モデルに入っている動きを切りかえる
 poseZoo(o,dt){const a=o.m.anim,g=o.m.g,mom=o===this.mom,sw=o.sw||0,t=this.t+(o.i||0)*1.7;let y=0;
  if(o.hop){o.hop+=dt/.48;const u=o.hop;y=Math.max(0,4*u*(1-u))*.45;if(u>=1){o.hop=0;o.spin=0}}o.y=y;
  let yaw=o.yaw+(o.spin?o.hop*6.283:0);if(o.shake>0){o.shake-=dt;yaw+=Math.sin(o.t*46)*.16*Math.min(1,o.shake*2);if(R()<dt*16)this.puff(o.x,.4,o.z,1,0xbfeaf5)}
  g.position.set(o.x,y-sw*.14+sw*Math.sin(t*2.4)*.018,o.z);g.rotation.y=yaw;
  const move=o.v>.12,nap=!mom&&o.goal==='nap'&&o.sit>.6||mom&&(o.sit||0)>.8&&Math.sin(t*.25)>.4;
  if(move){a.play('Walk','Run');a.mixer.timeScale=Math.min(2,.6+o.v)}else{a.mixer.timeScale=1;if(o.eat)a.play('Eat','Stand');else if(nap)a.play('Sleep','Sit');else if((o.sit||0)>.5)a.play('Sit','Stand');else if(o.hop)a.play('Jump','Stand','Sit');else a.play(o.type==='panda'?'Sit':'Stand')}
  a.mixer.update(dt)}
}
