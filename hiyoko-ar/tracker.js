// 見つけたカードから、机とカメラの位置関係と、カードどうしのならびを出す
import * as T from './lib/three.js';import {solvePose} from './detect.js';
const FL=new T.Matrix4().makeScale(1,-1,-1);
const mat=(x,z,a)=>new T.Matrix4().makeRotationY(a).setPosition(x,0,z);
const mP=P=>new T.Matrix4().set(P.R[0][0],P.R[1][0],P.R[2][0],P.t[0],P.R[0][1],P.R[1][1],P.R[2][1],P.t[1],P.R[0][2],P.R[1][2],P.R[2][2],P.t[2],0,0,0,1);
const C4=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]];
export class Tracker{
 constructor(){this.reset()}
 reset(){this.lay={};this.last={};this.ref=-1;this.view=null;this.seen=-9;this.q=new T.Quaternion();this.t=new T.Vector3()}
 update(det,f,cx,cy,now){ // 返り値: カメラが決まったか
  for(const d of det){const p=d.p;let a=0;for(let i=0;i<4;i++)a+=p[i].x*p[(i+1)&3].y-p[(i+1)&3].x*p[i].y;d.a=Math.abs(a)/2;const l=this.last[d.id];d.P=solvePose(p,f,cx,cy,l&&now-l.at<.5?l.P:null);if(d.P&&d.P.err<3)this.last[d.id]={P:d.P,at:now};else d.P=null}
  det=det.filter(d=>d.P);if(!det.length)return false;
  let kn=det.filter(d=>this.lay[d.id]);
  if(!kn.length){if(Object.keys(this.lay).length&&now-this.seen<1.5)return false;this.lay={};this.moved=true;const d=det.find(o=>o.id===0)||det[0];this.lay[d.id]={x:0,z:0,a:0,at:now};kn=[d]}
  kn.sort((a,b)=>b.a-a.a);let r=kn[0];const cur=kn.find(d=>d.id===this.ref);if(cur&&cur.a*2.2>r.a)r=cur;this.ref=r.id;const L=this.lay[r.id];L.at=now;
  const wc=mP(r.P).multiply(mat(L.x,L.z,L.a).invert());// 世界→カメラ(OpenCVの向き)
  const pr=(m,x,z)=>{const v=new T.Vector3(x,0,z).applyMatrix4(m);return [v.x/v.z*f+cx,v.y/v.z*f+cy]};
  // ほかのカードは、机の面に投げおろして場所を出す
  const inv=wc.clone().invert(),o=new T.Vector3().setFromMatrixPosition(inv);
  for(const d of det){if(d===r)continue;const w=d.p.map(p=>{const v=new T.Vector3((p.x-cx)/f,(p.y-cy)/f,1).transformDirection(inv),k=-o.y/v.y;return k>0?[o.x+v.x*k,o.z+v.z*k]:null});if(w.some(v=>!v))continue;
   const x=(w[0][0]+w[1][0]+w[2][0]+w[3][0])/4,z=(w[0][1]+w[1][1]+w[2][1]+w[3][1])/4;if(Math.hypot(x,z)>25)continue;const a=Math.atan2(-(w[1][1]-w[0][1]+w[2][1]-w[3][1]),w[1][0]-w[0][0]+w[2][0]-w[3][0]);
   const l=this.lay[d.id];if(!l){this.lay[d.id]={x,z,a,at:now};continue}const e=Math.hypot(x-l.x,z-l.z),k=e>.25?.45:.1;l.x+=(x-l.x)*k;l.z+=(z-l.z)*k;const da=Math.atan2(Math.sin(a-l.a),Math.cos(a-l.a));l.a+=da*k;l.at=now}
  // ふるえをおさえる：ずれが小さいときはゆっくり、大きいときはすぐに合わせる
  const q=new T.Quaternion(),t=new T.Vector3(),s=new T.Vector3();wc.decompose(t,q,s);
  if(!this.view||now-this.seen>.35){this.q.copy(q);this.t.copy(t)}else{const m=new T.Matrix4().compose(this.t,this.q,s.set(1,1,1)),M=mat(L.x,L.z,L.a);let e=0;for(const c of C4){const v=new T.Vector3(c[0],0,c[1]).applyMatrix4(M),a=pr(m,v.x,v.z),b=pr(wc,v.x,v.z);e+=Math.hypot(a[0]-b[0],a[1]-b[1])/4}const k=Math.min(1,.1+e*.4);this.q.slerp(q,k);this.t.lerp(t,k)}
  this.seen=now;this.view=FL.clone().multiply(new T.Matrix4().compose(this.t,this.q,new T.Vector3(1,1,1)));
  // うつっているはずの場所にずっと見えないカードは、かたづけられたとみなす
  const M=new T.Matrix4().compose(this.t,this.q,new T.Vector3(1,1,1));for(const k in this.lay){const l=this.lay[k];if(now-l.at<.1)continue;const v=new T.Vector3(l.x,0,l.z).applyMatrix4(M),x=v.x/v.z*f+cx,y=v.y/v.z*f+cy,A=det[0].a;const inn=v.z>0&&v.z<16&&x>cx*.3&&x<cx*1.7&&y>cy*.3&&y<cy*1.7;l.miss=inn?(l.miss||0)+Math.min(.1,now-(l.mt||now)):0;l.mt=now;if(l.miss>5)delete this.lay[k]}
  return true}
}
