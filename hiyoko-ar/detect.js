// カメラの画像から、黒わくのカードを見つける。外部の部品は使っていない
import {CODES} from './codes.js';
const rot=c=>{let r=0;for(let y=0;y<4;y++)for(let x=0;x<4;x++)if(c>>(y*4+x)&1)r|=1<<(x*4+(3-y));return r};
const pc=n=>{let c=0;while(n){n&=n-1;c++}return c};
const TAB=CODES.map(c=>{const a=[c];for(let i=0;i<3;i++)a.push(rot(a[i]));return a});
export function homography(p){ // 単位正方形→4点
 const [a,b,c,d]=p,dx1=b.x-c.x,dx2=d.x-c.x,dx3=a.x-b.x+c.x-d.x,dy1=b.y-c.y,dy2=d.y-c.y,dy3=a.y-b.y+c.y-d.y,den=dx1*dy2-dx2*dy1;
 const g=(dx3*dy2-dx2*dy3)/den,h=(dx1*dy3-dx3*dy1)/den;
 return [b.x-a.x+g*b.x,d.x-a.x+h*d.x,a.x,b.y-a.y+g*b.y,d.y-a.y+h*d.y,a.y,g,h,1]}
export class Detector{
 constructor(w,h){this.w=w;this.h=h;const n=w*h;this.g=new Uint8Array(n);this.I=new Uint32Array((w+1)*(h+1));this.b=new Uint8Array(n);this.st=new Int32Array(n);this.mean=128}
 detect(rgba){const {w,h,g,I,b}=this;const W1=w+1;let sum=0;
  for(let y=0,i=0;y<h;y++){let s=0;for(let x=0;x<w;x++,i++){const j=i*4,v=(rgba[j]*77+rgba[j+1]*150+rgba[j+2]*29)>>8;g[i]=v;s+=v;I[(y+1)*W1+x+1]=I[y*W1+x+1]+s}sum+=s}
  this.mean=sum/(w*h);let out=[];
  for(const [div,off] of [[14,8],[5,12]]){out=this.pass(Math.round(Math.max(w,h)/div/2),off,out);}
  return out}
 pass(r,off,out){const {w,h,g,I,b,st}=this,W1=w+1;
  for(let y=0,i=0;y<h;y++){const y0=Math.max(0,y-r),y1=Math.min(h,y+r+1);for(let x=0;x<w;x++,i++){const x0=Math.max(0,x-r),x1=Math.min(w,x+r+1),m=(I[y1*W1+x1]-I[y0*W1+x1]-I[y1*W1+x0]+I[y0*W1+x0])/((x1-x0)*(y1-y0));b[i]=g[i]<m-off?1:0}}
  for(let x=0;x<w;x++)b[x]=b[(h-1)*w+x]=0;for(let y=0;y<h;y++)b[y*w]=b[y*w+w-1]=0;
  for(let i=w;i<w*h-w;i++){if(b[i]!==1)continue;
   let sp=0,n=0,x0=w,x1=0,y0=h,y1=0;st[sp++]=i;b[i]=2;
   while(sp){const p=st[--sp],x=p%w,y=(p/w)|0;n++;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
    if(b[p-1]===1){b[p-1]=2;st[sp++]=p-1}if(b[p+1]===1){b[p+1]=2;st[sp++]=p+1}if(b[p-w]===1){b[p-w]=2;st[sp++]=p-w}if(b[p+w]===1){b[p+w]=2;st[sp++]=p+w}}
   const bw=x1-x0,bh=y1-y0;if(bw<14||bh<14||n<70||x0<2||y0<2||x1>w-3||y1>h-3)continue;
   if(n<.12*bw*bh)continue;
   const c=this.trace(i);if(!c||c.length<50)continue;
   const q=this.quad(c);if(!q)continue;
   const m=this.read(q);if(m&&!out.some(o=>o.id===m.id))out.push(m)}
  return out}
 trace(s){const {w,b}=this,D=[1,w+1,w,w-1,-1,-w-1,-w,-w+1],P=[];let p=s,d=7,k=0; // sは一番上の左はし。外まわりを時計回りにたどる
  do{P.push(p);let f=0;let e=(d+5)&7;for(let j=0;j<8;j++){const dd=(e+j)&7;if(b[p+D[dd]]>=1&&this.same(p+D[dd])){p+=D[dd];d=dd;f=1;break}}if(!f)return null;if(++k>6000)return null}while(p!==s);
  return P.map(q=>({x:q%w,y:(q/w)|0}))}
 same(p){return this.b[p]===2}
 quad(c){const n=c.length;let cx=0,cy=0;for(const p of c){cx+=p.x;cy+=p.y}cx/=n;cy/=n;
  const far=(x,y)=>{let m=-1,k=0;for(let i=0;i<n;i++){const d=(c[i].x-x)**2+(c[i].y-y)**2;if(d>m){m=d;k=i}}return k};
  const i0=far(cx,cy),i1=far(c[i0].x,c[i0].y),eps=n*.022+1,V=[];
  const dp=(a,b2)=>{const A=c[a%n],B=c[b2%n],dx=B.x-A.x,dy=B.y-A.y,L=Math.hypot(dx,dy)||1;let m=0,k=-1;for(let i=a+1;i<b2;i++){const p=c[i%n],d=Math.abs((p.x-A.x)*dy-(p.y-A.y)*dx)/L;if(d>m){m=d;k=i}}if(m>eps){dp(a,k);V.push(k%n);dp(k,b2)}};
  let a=i0,e=i1<=i0?i1+n:i1;V.push(a);dp(a,e);V.push(e%n);dp(e,a+n);
  if(V.length!==4)return null;
  let q=V.map(i=>c[i]),ar=0;for(let i=0;i<4;i++){const p=q[i],r=q[(i+1)&3];ar+=p.x*r.y-p.y*r.x}
  if(Math.abs(ar)<250)return null;
  // 辺を直線であてはめ、その交点をかどにする（1画素より細かい位置を出す）
  const {g,w,h}=this,smp=(x,y)=>{if(x<0||y<0||x>=w-1||y>=h-1)return 0;const X=x|0,Y=y|0,fx=x-X,fy=y-Y,i=Y*w+X;return (g[i]*(1-fx)+g[i+1]*fx)*(1-fy)+(g[i+w]*(1-fx)+g[i+w+1]*fx)*fy};
  if(ar<0)q.reverse();const Ls=[];
  for(let i=0;i<4;i++){const A=q[i],B=q[(i+1)&3],dx=B.x-A.x,dy=B.y-A.y,L=Math.hypot(dx,dy);if(L<9)return null;const nx=dy/L,ny=-dx/L,m=Math.min(40,Math.max(6,L/2|0));let S=0,X=0,Y=0,XX=0,XY=0,YY=0;
   for(let j=0;j<m;j++){const t=.1+.8*j/(m-1),px=A.x+dx*t,py=A.y+dy*t;let bg=0,bk=0,v=[];for(let k=-7;k<=7;k++)v.push(smp(px+nx*k*.5,py+ny*k*.5));
    const G=v.map((_,k)=>k<1||k>13?0:v[k+1]-v[k-1]);for(let k=1;k<14;k++)if(G[k]>bg){bg=G[k];bk=k}
    if(bg<12)continue;const l=G[bk-1],r=G[bk+1]||0,o=(l-r)/(2*(l-2*bg+r)||1),s=(bk-7+Math.max(-1,Math.min(1,o)))*.5,x=px+nx*s,y=py+ny*s;S++;X+=x;Y+=y;XX+=x*x;XY+=x*y;YY+=y*y}
   if(S<m*.6)return null;X/=S;Y/=S;const a=XX/S-X*X,bb=XY/S-X*Y,cc=YY/S-Y*Y,th=.5*Math.atan2(2*bb,a-cc);Ls.push([X,Y,Math.cos(th),Math.sin(th)])}
  const R=[];for(let i=0;i<4;i++){const a=Ls[(i+3)&3],b2=Ls[i],d=a[2]*b2[3]-a[3]*b2[2];if(Math.abs(d)<.05)return null;const t=((b2[0]-a[0])*b2[3]-(b2[1]-a[1])*b2[2])/d;const x=a[0]+a[2]*t,y=a[1]+a[3]*t;if(Math.hypot(x-q[i].x,y-q[i].y)>6+n*.01)return null;R.push({x,y})}
  R.smp=smp;return R}
 read(q){const H=homography(q),at=(u,v)=>{const z=H[6]*u+H[7]*v+1;return q.smp((H[0]*u+H[1]*v+H[2])/z,(H[3]*u+H[4]*v+H[5])/z)};
  const C=[];let lo=255,hi=0;for(let y=0;y<6;y++)for(let x=0;x<6;x++){let s=0;for(const [a,b] of [[.5,.5],[.32,.32],[.68,.32],[.32,.68],[.68,.68]])s+=at((x+a)/6,(y+b)/6);s/=5;C.push(s);if(s<lo)lo=s;if(s>hi)hi=s}
  if(hi-lo<30)return null;const t=(lo+hi)/2;let bad=0,c=0;for(let y=0;y<6;y++)for(let x=0;x<6;x++){const v=C[y*6+x]>t;if(x<1||y<1||x>4||y>4){if(v)bad++}else if(v)c|=1<<((y-1)*4+x-1)}
  if(bad>1)return null;
  for(let id=0;id<TAB.length;id++)for(let r=0;r<4;r++)if(pc(TAB[id][r]^c)<=(bad?0:1)){const p=[];for(let i=0;i<4;i++)p.push({x:q[(i+r)&3].x,y:q[(i+r)&3].y});return {id,p}}
  return null}
}
// ---- 4つのかどから、カメラとカードの位置関係を出す（カードは y=0 の面、1辺=1） ----
const OBJ=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],nrm=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)};
function rodr(R,w){const a=Math.hypot(...w);if(a<1e-9)return R;const k=w.map(v=>v/a),c=Math.cos(a),s=Math.sin(a);return R.map(v=>{const x=cross(k,v),d=dot(k,v);return v.map((q,i)=>q*c+x[i]*s+k[i]*d*(1-c))})} // Rは列ベクトル3本
function resid(P,n){const [X,Y,Z]=P.R,t=P.t,o=[];for(let i=0;i<4;i++){const [a,b]=OBJ[i],z=X[2]*a+Z[2]*b+t[2];o.push((X[0]*a+Z[0]*b+t[0])/z-n[i].x,(X[1]*a+Z[1]*b+t[1])/z-n[i].y)}return o}
const step=(P,d)=>({R:rodr(P.R,d.slice(0,3)),t:P.t.map((v,i)=>v+d[3+i])});
function refine(P,n){let r=resid(P,n),e=r.reduce((s,v)=>s+v*v,0),lam=1e-4;
 for(let it=0;it<12;it++){const J=[];for(let k=0;k<6;k++){const d=[0,0,0,0,0,0];d[k]=1e-5;const q=resid(step(P,d),n);J.push(q.map((v,i)=>(v-r[i])/1e-5))}
  const M=[];for(let a=0;a<6;a++){M.push([]);for(let b=0;b<6;b++)M[a].push(J[a].reduce((s,v,i)=>s+v*J[b][i],0)*(a===b?1+lam:1));M[a].push(-J[a].reduce((s,v,i)=>s+v*r[i],0))}
  for(let a=0;a<6;a++){let p=a;for(let b=a+1;b<6;b++)if(Math.abs(M[b][a])>Math.abs(M[p][a]))p=b;[M[a],M[p]]=[M[p],M[a]];if(Math.abs(M[a][a])<1e-15)return {P,e};for(let b=0;b<6;b++)if(b!==a){const f=M[b][a]/M[a][a];for(let c=a;c<7;c++)M[b][c]-=f*M[a][c]}}
  const d=M.map((m,i)=>m[6]/m[i]),Q=step(P,d),q=resid(Q,n),f=q.reduce((s,v)=>s+v*v,0);if(f<e&&Q.t[2]>0){const g=e-f;P=Q;r=q;e=f;lam*=.3;if(g<1e-14)break}else{lam*=10;if(lam>1e4)break}}
 return {P,e}}
export function solvePose(p,f,cx,cy,prev){const n=p.map(q=>({x:(q.x-cx)/f,y:(q.y-cy)/f})),H=homography(n);
 // 0..1 の座標から -0.5..0.5 へ
 const h1=[H[0],H[3],H[6]],h2=[H[1],H[4],H[7]],h3=[H[2]+.5*(H[0]+H[1]),H[5]+.5*(H[3]+H[4]),1+.5*(H[6]+H[7])];
 const s=2/(Math.hypot(...h1)+Math.hypot(...h2)),t=h3.map(v=>v*s);let X=nrm(h1),Z=nrm(h2);const Y=nrm(cross(Z,X)),m=nrm(X.map((v,i)=>v+Z[i])),k=nrm(cross(m,Y));
 const q=Math.SQRT1_2,sg=dot(X,k)>0?1:-1;X=m.map((v,i)=>q*v+sg*q*k[i]);Z=m.map((v,i)=>q*v-sg*q*k[i]);
 const A={R:[X,nrm(cross(Z,X)),Z],t},c=[refine(A,n)];
 // もう1つの答え（面のかたむきが逆に見える）も試して、合うほうをとる
 const v=nrm(t),N=c[0].P.R[1],ax=cross(N,v),sn=Math.hypot(...ax);if(sn>.03){const side=dot(N,v)<0?-1:1,ang=2*Math.atan2(sn,side*dot(N,v))*side;c.push(refine({R:rodr(c[0].P.R,nrm(ax).map(q=>q*ang)),t:t.slice()},n))}
 if(prev)c.push(refine({R:prev.R.map(a=>a.slice()),t:prev.t.slice()},n));
 let best=null,bs=1e9;for(const o of c){if(dot(o.P.R[1],o.P.t)>0)continue;let sc=Math.sqrt(o.e/4)*f;if(prev)sc+=.5*(1-dot(o.P.R[1],prev.R[1]));if(sc<bs){bs=sc;best=o}}
 if(!best)return null;best.P.err=Math.sqrt(best.e/4)*f;return best.P}
