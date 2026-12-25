import * as T from './lib/three.js';
const col=c=>new T.Color(c);
export function fuzz(c,rim=.45,o={}){const m=new T.MeshStandardMaterial({color:c,roughness:1,...o});m.onBeforeCompile=s=>{s.uniforms.rim={value:rim};s.fragmentShader='uniform float rim;\n'+s.fragmentShader.replace('#include <opaque_fragment>','float rf=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.2);outgoingLight+=diffuseColor.rgb*rf*rim;\n#include <opaque_fragment>')};return m}
const std=(c,r=.7)=>new T.MeshStandardMaterial({color:c,roughness:r});
const SPH=new T.SphereGeometry(1,28,20),SPL=new T.SphereGeometry(1,14,10);
const mesh=(g,m,p=[0,0,0],s=[1,1,1],r=[0,0,0],sh=true)=>{const o=new T.Mesh(g,m);o.position.set(...p);typeof s==='number'?o.scale.setScalar(s):o.scale.set(...s);o.rotation.set(...r);o.castShadow=sh;return o};
const black=new T.MeshStandardMaterial({color:0x1a1210,roughness:.15}),white=new T.MeshBasicMaterial({color:0xffffff}),orange=std(0xf28a1c,.55),pink=new T.MeshStandardMaterial({color:0xff9d8a,roughness:1,transparent:true,opacity:.75});
const beakG=(()=>{const g=new T.ConeGeometry(1,1,14);g.rotateX(Math.PI/2);return g})();
function foot(sc=1){const g=new T.Group();g.add(mesh(new T.CylinderGeometry(.014,.014,.13,7),orange,[0,-.065,0]));for(const a of[-.55,0,.55])g.add(mesh(SPL,orange,[Math.sin(a)*.045,-.128,.012+Math.cos(a)*.045],[.013,.01,.045],[0,a,0]));g.scale.setScalar(sc);return g}
function eyes(h,x,y,z,r){const E=[];for(const s of[-1,1]){const e=new T.Group();e.position.set(x*s,y,z);e.add(mesh(SPL,black,[0,0,0],r,[0,0,0],false),mesh(SPL,white,[.32*r*s*-1+.25*r,.42*r,.78*r],r*.3,[0,0,0],false));h.add(e);E.push(e)}return E}
const TONES=[0xffd447,0xffdc63,0xffc933,0xf6bd4a,0xffe38a];
export function chick(i){const g=new T.Group(),b=new T.Group(),h=new T.Group(),m=fuzz(TONES[i%TONES.length]),m2=fuzz(col(TONES[i%TONES.length]).offsetHSL(-.008,0,-.06));
 g.add(b);b.position.y=.13;b.add(mesh(SPH,m,[0,.175,0],[.195,.18,.215]));b.add(mesh(SPH,m2,[0,.2,-.2],[.07,.06,.09],[.5,0,0]));
 h.position.set(0,.33,.07);b.add(h);h.add(mesh(SPH,m,[0,.09,0],[.158,.15,.155]));
 const E=eyes(h,.085,.115,.118,.026);h.add(mesh(beakG,orange,[0,.078,.175],[.034,.022,.075]));h.add(mesh(beakG,std(0xd9721a),[0,.064,.165],[.026,.012,.05]));
 for(const s of[-1,1])h.add(mesh(SPL,pink,[.105*s,.066,.108],[.028,.02,.012],[0,s*.75,0],false));
 for(const a of[-.5,0,.45])h.add(mesh(SPL,m,[Math.sin(a)*.028,.255,-.01],[.009,.034,.009],[0,0,-a]));
 const W=[];for(const s of[-1,1]){const w=new T.Group();w.position.set(.18*s,.23,.02);w.add(mesh(SPH,m2,[.012*s,-.055,-.035],[.03,.085,.105],[.35,0,s*.12]));b.add(w);W.push(w)}
 const L=[];for(const s of[-1,1]){const f=foot();f.position.set(.075*s,.14,.01);g.add(f);L.push(f)}
 g.scale.setScalar(.9+((i*37)%10)/50);return {g,b,h,E,W,L}}
export function hen(){const g=new T.Group(),b=new T.Group(),h=new T.Group(),m=fuzz(0xfffaf0,.22),m2=fuzz(0xf3e8d6,.2),red=std(0xe23b34,.6);g.add(b);b.position.y=.3;
 const pr=[[0,0],[.22,.03],[.36,.13],[.42,.28],[.38,.44],[.27,.58],[.18,.72],[.13,.84],[.0,.9]].map(p=>new T.Vector2(...p)),cv=new T.SplineCurve(pr).getPoints(28);
 b.add(mesh(new T.LatheGeometry(cv.map(p=>new T.Vector2(Math.max(0,p.x),p.y)),30),m,[0,0,-.04],[.92,.92,1.12],[.1,0,0]));
 for(const [a,l] of[[-.35,.27],[0,.33],[.35,.27],[-.18,.31],[.18,.31]])b.add(mesh(SPH,a?m2:m,[Math.sin(a)*.16,.44+Math.cos(a)*.05,-.47],[.06,l*.8,.1],[-.75,0,-a]));
 h.position.set(0,.74,.09);b.add(h);h.add(mesh(SPH,m,[0,.1,0],[.17,.18,.17]));
 for(const [y,z,s] of[[.29,.07,.055],[.32,-.01,.068],[.28,-.09,.055]])h.add(mesh(SPL,red,[0,y,z],[.028,s,s]));
 const E=eyes(h,.105,.13,.115,.027);h.add(mesh(beakG,orange,[0,.1,.205],[.042,.034,.1]));for(const s of[-1,1])h.add(mesh(SPL,red,[.03*s,.015,.165],[.022,.045,.02]));
 for(const s of[-1,1])h.add(mesh(SPL,pink,[.125*s,.075,.105],[.03,.022,.012],[0,s*.85,0],false));
 const W=[];for(const s of[-1,1]){const w=new T.Group();w.position.set(.35*s,.46,.02);w.add(mesh(SPH,m2,[.015*s,-.13,-.06],[.05,.17,.25],[.25,0,s*.1]));b.add(w);W.push(w)}
 const L=[];for(const s of[-1,1]){const f=foot(2.3);f.position.set(.14*s,.31,0);g.add(f);L.push(f)}
 return {g,b,h,E,W,L}}
// たまご：ギザギザに割れる上と下
export function egg(){const seg=40,ver=14,mk=(top)=>{const P=[],I=[],zig=j=>1.35+(Math.abs((j/seg*9)%1-.5)-.25)*.42;for(let j=0;j<=seg;j++){const e=zig(j);for(let i=0;i<=ver;i++){const t=top?e*i/ver:e+(Math.PI-e)*i/ver,p=j/seg*Math.PI*2,y=Math.cos(t),r=Math.sin(t)*(1-.13*y);P.push(r*Math.cos(p),y*1.22,r*Math.sin(p))}}for(let j=0;j<seg;j++)for(let i=0;i<ver;i++){const a=j*(ver+1)+i,b=a+ver+1;I.push(a,b,a+1,b,b+1,a+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g};
 egg.G??=[mk(true),mk(false)];const m=new T.MeshStandardMaterial({color:0xfff3dc,roughness:.75,side:T.DoubleSide}),g=new T.Group(),k=.2;const top=mesh(egg.G[0],m,[0,k*1.22,0],k),bot=mesh(egg.G[1],m,[0,k*1.22,0],k);g.add(top,bot);return {g,top,bot,m}}
function blob(r,n,amp,seed){const s=new T.Shape();for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,q=r*(1+amp*(Math.sin(a*3+seed)+.6*Math.sin(a*7+seed*2)));i?s.lineTo(Math.cos(a)*q,Math.sin(a)*q):s.moveTo(Math.cos(a)*q,Math.sin(a)*q)}return s}
const slab=(sh,h,c,bev=.03)=>{const g=new T.ExtrudeGeometry(sh,{depth:h,bevelSize:bev,bevelThickness:bev,bevelSegments:3,curveSegments:40});g.rotateX(-Math.PI/2);const m=new T.Mesh(g,c);m.receiveShadow=true;m.castShadow=true;return m};
const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
export function meadow(){const g=new T.Group(),R=rnd(11);const base=slab(blob(.98,90,.02,1),.03,std(0x7fb84a,1));g.add(base);
 const cg=new T.ConeGeometry(.018,.13,4);cg.translate(0,.06,0);const N=260,I=new T.InstancedMesh(cg,std(0xffffff,1),N),M=new T.Object3D();for(let i=0;i<N;i++){const a=R()*6.283,r=(.62+.38*R())*.97;M.position.set(Math.cos(a)*r,.05,Math.sin(a)*r);M.rotation.set((R()-.5)*.6,R()*6,(R()-.5)*.6);M.scale.setScalar(.6+R()*.7);M.updateMatrix();I.setMatrixAt(i,M.matrix);I.setColorAt(i,col(0x6fb53c).lerp(col(0xa8dc62),R()))}I.receiveShadow=true;g.add(I);
 for(let i=0;i<7;i++){const a=i*.9+.4,r=.78+.1*R(),f=new T.Group();f.position.set(Math.cos(a)*r,.1,Math.sin(a)*r);for(let k=0;k<5;k++){const q=k/5*6.283;f.add(mesh(SPL,std([0xffffff,0xffb7cf,0xffffff][i%3]),[Math.cos(q)*.04,0,Math.sin(q)*.04],[.03,.01,.03]))}f.add(mesh(SPL,std(0xffcf3a),[0,.008,0],.02));g.add(f)}return g}
export function nest(){const g=new T.Group(),R=rnd(5);g.add(slab(blob(.95,80,.015,2),.02,std(0xd9ae62,1)));const c=new T.CylinderGeometry(.013,.013,.55,5);c.rotateZ(Math.PI/2);const N=260,I=new T.InstancedMesh(c,std(0xffffff,1),N),M=new T.Object3D();for(let i=0;i<N;i++){const a=R()*6.283,r=.6+.3*R();M.position.set(Math.cos(a)*r,.05+.17*R()*(1-Math.abs(r-.75)*4),Math.sin(a)*r);M.rotation.set(0,-a+Math.PI/2+(R()-.5)*.9,(R()-.5)*.5);M.updateMatrix();I.setMatrixAt(i,M.matrix);I.setColorAt(i,col(0xc8923c).lerp(col(0xf0cf86),R()))}I.castShadow=I.receiveShadow=true;g.add(I);return g}
export function food(){const g=new T.Group(),R=rnd(9);const p=[[0,0],[.72,0],[.88,.13],[.93,.15],[.95,.12],[.8,-.0]].map(q=>new T.Vector2(...q));const m=new T.Mesh(new T.LatheGeometry(p,48),new T.MeshStandardMaterial({color:0xe9674f,roughness:.5,side:T.DoubleSide}));m.position.y=.02;m.receiveShadow=m.castShadow=true;g.add(m);
 const N=220,I=new T.InstancedMesh(SPL,std(0xffffff,.8),N),M=new T.Object3D();const seeds=[];for(let i=0;i<N;i++){const r=Math.sqrt(R())*.68,a=R()*6.283;M.position.set(Math.cos(a)*r,.04+.12*(1-r/.75)+.02*R(),Math.sin(a)*r);M.rotation.set(R(),R()*6,R());M.scale.set(.045,.028,.034);M.updateMatrix();I.setMatrixAt(i,M.matrix);I.setColorAt(i,col([0xf7cf5a,0xe8b13c,0xd9843a,0xfff0b8][i&3]))}I.castShadow=I.receiveShadow=true;g.add(I);g.userData={I,N};return g}
export function pond(){const g=new T.Group(),R=rnd(21);const w=new T.Mesh(new T.CircleGeometry(1.42,64),new T.ShaderMaterial({uniforms:{t:{value:0},r:{value:Array.from({length:6},()=>new T.Vector3(0,0,99))},L:{value:1}},vertexShader:'varying vec2 p;varying vec3 v;void main(){p=position.xy;vec4 m=modelViewMatrix*vec4(position,1.);v=(inverse(viewMatrix)*vec4(normalize(-m.xyz),0.)).xyz;gl_Position=projectionMatrix*m;}',
 fragmentShader:`varying vec2 p;varying vec3 v;uniform float t,L;uniform vec3 r[6];void main(){float d=length(p)/1.42;float h=sin(p.x*5.+t*1.3)+sin(p.y*6.-t*1.1+p.x*2.)+sin((p.x+p.y)*9.+t*1.9)*.5;for(int i=0;i<6;i++){float q=length(p-r[i].xy),a=r[i].z;h+=sin(q*34.-a*13.)*2.2*exp(-abs(q-a*.42)*9.)*exp(-a*1.7);}
 vec3 c=mix(vec3(.10,.52,.66),vec3(.36,.80,.82),smoothstep(.55,1.,d));c+=smoothstep(1.7,2.3,h)*.28;c+=h*.012;float f=pow(1.-abs(normalize(v).y),3.);c=mix(c,vec3(.80,.93,1.),f*.55);gl_FragColor=vec4(c*L,1.);
 #include <colorspace_fragment>
 }`}));w.rotation.x=-Math.PI/2;w.position.y=.045;g.add(w);
 for(let i=0;i<22;i++){const a=i/22*6.283,s=.13+.07*R();g.add(Object.assign(mesh(SPL,std([0xb9b4a8,0xa29d94,0xcfc8ba][i%3],.95),[Math.cos(a)*1.46,.05,Math.sin(a)*1.46],[s*1.15,s*.75,s],[0,-a,0]),{receiveShadow:true}))}
 for(const [x,z,s] of[[.85,.6,.25],[-.95,-.35,.21]]){const l=mesh(new T.CircleGeometry(1,24,.35,5.6),std(0x4ea04a,.7),[x,.056,z],s,[-Math.PI/2,0,x*2],false);l.receiveShadow=true;g.add(l)}
 g.userData={w,k:0};return g}
export function heart(c=0xff5f7e){const s=new T.Shape();s.moveTo(0,-.5);s.bezierCurveTo(-.9,.1,-.5,.75,0,.3);s.bezierCurveTo(.5,.75,.9,.1,0,-.5);return new T.Mesh(new T.ShapeGeometry(s,10),new T.MeshBasicMaterial({color:c,transparent:true,side:T.DoubleSide,depthWrite:false}))}
