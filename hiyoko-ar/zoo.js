// ぱんだ・ひつじ・コーギー。モデルは sorafjah/threejs のモデル置き場のもの
import * as T from './lib/three.js';import {GLTFLoader} from './lib/GLTFLoader.js';import {clone} from './lib/SkeletonUtils.js';
const FILES={panda:['panda'],sheep:['sheep-moko','sheep-wataame','sheep-pyon','sheep-pokan','sheep-taisho'],corgi:['corgi']};
const lib={},wait={},L=new GLTFLoader();
const file=n=>wait[n]??=L.loadAsync(new URL(`./glb/${n}.glb`,import.meta.url).href).then(f=>{lib[n]=f},e=>{delete wait[n];throw e});
export const load=kind=>Promise.all((kind==='mix'?Object.values(FILES).flat():FILES[kind]||[]).map(file));
export function make(type,i,mom){const n=type==='sheep'?(mom?'sheep-taisho':FILES.sheep[i%4]):type,f=lib[n],s=clone(f.scene),g=new T.Group(),inner=new T.Group();
 s.traverse(x=>{if(x.isMesh){x.frustumCulled=false;x.castShadow=true}});
 const mixer=new T.AnimationMixer(s),acts={};f.animations.forEach(c=>acts[c.name]=mixer.clipAction(c));
 const first=acts.Sit&&type==='panda'?'Sit':'Stand';acts[first]?.play();mixer.update(0);s.updateMatrixWorld(true);
 const b=new T.Box3().setFromObject(s,true),h=(mom?1.25:.66)*(type==='corgi'?.88:1)*(mom?1:.92+((i*37)%10)/60);
 inner.add(s);inner.scale.setScalar(h/(b.max.y-b.min.y));g.add(inner);
 let cur=acts[first];
 return {g,type,anim:{mixer,inner,play(...names){const a=names.map(k=>acts[k]).find(Boolean);if(!a||a===cur)return;a.reset().play();if(cur)a.crossFadeFrom(cur,.25,false);cur=a}}}}
