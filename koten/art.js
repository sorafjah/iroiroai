/* 場面の絵。部品を組み合わせてSVGを作る（320×160） */
const ART=(()=>{
const ink='#2b2f33',skin='#f3d3b5';
const C={okina:'#8a9a5b',ouna:'#a9798a',hime:'#e58ea0',sou:'#5b5146',sou2:'#7a6a52',chigo:'#e39a3b',tada:'#2f5d8c',warawa:'#a4523f',warawa2:'#7d7f3f',ryo:'#6b4a86',hito:'#4f7f78',hito2:'#b0713f'};
// 人：x=中心 y=足もと k=種類 o={s大きさ,f向き,e目,m口,r腕}
function P(x,y,k,o={}){
 const s=o.s||1,f=o.f||1,rb=C[k],b=k.replace(/\d/,'');let h='',back='';
 if(b==='okina')h=`<path d="M-13-66q0-14 13-14t13 14q-4-7-13-7t-13 7Z" fill="#eee" stroke="${ink}"/><circle cy="-82" r="4" fill="#eee" stroke="${ink}"/><path d="M-6-53q6 14 12 0Z" fill="#eee" stroke="${ink}"/>`;
 if(b==='ouna'){back=`<path d="M-15-66q0-16 15-16t15 16v22h-30Z" fill="#ddd" stroke="${ink}"/>`;h=`<path d="M-13-66q0-14 13-14t13 14q-6-8-13-8t-13 8Z" fill="#ddd"/>`}
 if(b==='hime'){back=`<path d="M-16-66q0-17 16-17t16 17v40h-32Z" fill="${ink}"/>`;h=`<path d="M-13-64q0-16 13-16t13 16q-4-8-13-9q-9 1-13 9Z" fill="${ink}"/>`}
 if(b==='chigo'){back=`<path d="M-15-66q0-16 15-16t15 16v14h-30Z" fill="${ink}"/>`;h=`<path d="M-13-63q0-17 13-17t13 17v-3h-26Z" fill="${ink}"/>`}
 if(b==='tada')h=`<path d="M-13-68q0-8 13-9q13 1 13 9Z" fill="${ink}"/><path d="M-9-73l3-20q8-4 11 3l4 17Z" fill="${ink}"/>`;
 if(b==='warawa'||b==='hito')h=`<path d="M-13-65q-1-15 13-15t13 15q-5-7-13-7t-13 7Z" fill="${ink}"/><path d="M-3-79l1-9h5l0 9Z" fill="${ink}"/>`;
 if(b==='ryo')h=`<path d="M-15-52l-5 30h40l-5-30q-15 12-30 0Z" fill="#c9a24a" stroke="${ink}"/>`;
 const e=o.e==='z'?`<path d="M-8-64q3 3 6 0M2-64q3 3 6 0" fill="none" stroke="${ink}" stroke-width="1.6"/>`:o.e==='a'?`<path d="M-9-69l6 3M9-69l-6 3" stroke="${ink}" stroke-width="1.8"/><circle cx="-5" cy="-63" r="1.7"/><circle cx="5" cy="-63" r="1.7"/>`:o.e==='w'?`<circle cx="-5" cy="-64" r="3" fill="#fff" stroke="${ink}"/><circle cx="5" cy="-64" r="3" fill="#fff" stroke="${ink}"/><circle cx="-5" cy="-64" r="1"/><circle cx="5" cy="-64" r="1"/>`:o.e==='h'?`<path d="M-8-63q3-4 6 0M2-63q3-4 6 0" fill="none" stroke="${ink}" stroke-width="1.6"/>`:`<circle cx="-5" cy="-64" r="1.7"/><circle cx="5" cy="-64" r="1.7"/>`;
 const m=o.m==='o'?`<ellipse cy="-56" rx="3" ry="3.6" fill="#8c3b3b"/>`:o.m==='s'?`<path d="M-4-55q4-4 8 0" fill="none" stroke="${ink}" stroke-width="1.6"/>`:`<path d="M-4-57q4 4 8 0" fill="none" stroke="${ink}" stroke-width="1.6"/>`;
 const arm=o.r==='sword'?`<path d="M12-42l20-8" stroke="${rb}" stroke-width="9" stroke-linecap="round"/><path d="M33-51l8-34" stroke="#9fb0bb" stroke-width="3.5"/><circle cx="33" cy="-50" r="4" fill="${skin}"/>`:o.r==='out'?`<path d="M12-42l20 4" stroke="${rb}" stroke-width="9" stroke-linecap="round"/><circle cx="34" cy="-37" r="4" fill="${skin}"/>`:o.r==='up'?`<path d="M13-44l14-18M-13-44l-14-18" stroke="${rb}" stroke-width="9" stroke-linecap="round"/><circle cx="28" cy="-64" r="4" fill="${skin}"/><circle cx="-28" cy="-64" r="4" fill="${skin}"/>`:'';
 return `<g transform="translate(${x} ${y}) scale(${s*f} ${s}) rotate(${o.rot||0})" stroke-width="1.4">${back}<path d="M-12-52q12 8 24 0l10 52h-44Z" fill="${rb}" stroke="${ink}"/><path d="M-5-49l5 11 5-11" fill="none" stroke="#fff" stroke-width="2"/>${arm}<circle cy="-64" r="13" fill="${skin}" stroke="${ink}"/>${h}<g fill="${ink}">${e}</g>${m}</g>`}
const bam=(x,w=12,c='#7fa35a')=>`<g stroke="#4c6b34" stroke-width="1.3"><rect x="${x}" y="-5" width="${w}" height="150" fill="${c}"/>${[25,60,95].map(y=>`<path d="M${x} ${y}h${w}"/>`).join('')}<path d="M${x+w} 25q18-2 26 10q-16 2-26-10M${x} 60q-16-4-24 8q15 3 24-8" fill="#9dbf74"/></g>`;
const ground=c=>`<rect y="142" width="320" height="18" fill="${c}"/>`;
const sky=c=>`<rect width="320" height="160" fill="${c}"/>`;
const moon=(x,y)=>`<circle cx="${x}" cy="${y}" r="15" fill="#f6e7a8"/>`;
const glow=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff3b0" opacity=".55"/><circle cx="${x}" cy="${y}" r="${r*.65}" fill="#fff8d0" opacity=".9"/>`;
const mochi=(x,y,n=3)=>`<g stroke="${ink}" stroke-width="1.2"><path d="M${x-30} ${y}h60l-6 9h-48Z" fill="#8d3f34"/>${[-16,0,16].slice(0,n).map(d=>`<ellipse cx="${x+d}" cy="${y-6}" rx="10" ry="8" fill="#5a2f3a"/>`).join('')}</g>`;
const room=`${sky('#e9dcc3')}<g stroke="#a88d63" stroke-width="2"><path d="M0 22h320M60 22v120M130 22v120M200 22v120M270 22v120"/></g>${ground('#c9b07c')}`;
const wood=sky('#dfeccd')+bam(20)+bam(70,10,'#92b46b')+bam(285)+bam(235,10,'#92b46b');
const sleep=(x,y,e)=>`<g transform="translate(${x} ${y})"><rect x="-44" y="-7" width="112" height="9" rx="4" fill="#fff" stroke="${ink}"/><rect x="-40" y="-17" width="26" height="11" rx="5" fill="#a9b8a0" stroke="${ink}"/>${P(42,-21,'chigo',{e,rot:-90})}<path d="M-6-2V-30q0-17 16-17h18q38 2 40 43v2Z" fill="#c8745f" stroke="${ink}" stroke-width="1.4"/><path d="M-2-6V-30q0-12 9-13" fill="none" stroke="#fff" stroke-width="4"/></g>`;
const bubble=(x,y,t,w)=>`<g><rect x="${x}" y="${y}" width="${w}" height="26" rx="13" fill="#fff" stroke="${ink}" stroke-width="1.3"/><text x="${x+w/2}" y="${y+18}" text-anchor="middle" font-size="14" fill="${ink}">${t}</text></g>`;
const temple=`<g stroke="#5b2f22" stroke-width="1.5"><path d="M-6 34L70 8l84 26Z" fill="#5d6a70"/><rect x="4" y="34" width="136" height="42" fill="#d8b98a"/><path d="M0 76h156v8H0Z" fill="#b5523b"/><path d="M12 84v70M44 84v70M76 84v70M108 84v70M140 84v70M0 112h150" stroke="#8c4a35" stroke-width="5"/></g>`;
const hill='<path d="M150 160q60-50 170-34v34Z" fill="#8fae7a"/>';
const door=(x,y,r)=>`<g transform="translate(${x} ${y}) rotate(${r})" stroke="${ink}" stroke-width="1.4"><rect x="-44" y="-6" width="88" height="10" fill="#c69c5d"/><path d="M-22-6v10M0-6v10M22-6v10"/></g>`;
const enoki=`<g stroke="${ink}" stroke-width="1.4"><path d="M232 142q8-40 2-70h24q-4 34 6 70Z" fill="#8b6a45"/><path d="M190 66q-8-26 20-30q8-26 38-20q30-8 38 18q28 6 18 32q-10 18-38 12q-20 14-40 0q-28 6-36-12Z" fill="#7ea05b"/></g>`;
const stump=`<path d="M222 142q8-8 6-26h40q-2 18 6 26Z" fill="#8b6a45" stroke="${ink}" stroke-width="1.4"/><ellipse cx="248" cy="116" rx="20" ry="6" fill="#d9b98a" stroke="${ink}" stroke-width="1.4"/>`;
const hut=`<g stroke="${ink}" stroke-width="1.4"><rect x="16" y="74" width="72" height="68" fill="#e2cda2"/><path d="M4 76L52 42l50 34Z" fill="#75675a"/><rect x="40" y="98" width="26" height="44" fill="#f7f0de"/></g>`;
const yard=sky('#e6eef0')+ground('#b9c48f')+hut;
const S={
 take1:()=>wood+ground('#a8bd7d')+P(160,146,'okina',{r:'out'})+`<path d="M196 112l26-26" stroke="#6d5a3a" stroke-width="4"/><path d="M216 84q14-2 14 12q-10-2-14-12Z" fill="#9fb0bb" stroke="${ink}"/>`,
 take2:()=>wood+ground('#a8bd7d')+glow(206,112,38)+`<rect x="199" y="0" width="14" height="144" fill="#b9d37a" stroke="#4c6b34"/><rect x="199" y="95" width="14" height="36" fill="#fffbe0"/>`+P(120,146,'okina',{e:'w',m:'o',r:'out'}),
 take3:()=>sky('#cfe0b4')+glow(170,84,78)+`<path d="M110 160V58q60-30 120 0v102Z" fill="#a6c46f" stroke="#4c6b34" stroke-width="2"/><ellipse cx="170" cy="120" rx="48" ry="14" fill="#fff6c4"/>`+P(170,128,'hime',{s:.85,e:'h'}),
 take4:()=>sky('#f2dfbf')+`<path d="M210 142v-60l50-34 50 34v60Z" fill="#d9bd8a" stroke="${ink}"/><path d="M200 84l60-42 60 42" fill="none" stroke="#6b5138" stroke-width="7"/><rect x="246" y="100" width="28" height="42" fill="#7a5c3c"/>`+ground('#a8bd7d')+P(110,146,'okina',{r:'out',e:'h'})+glow(148,102,15)+P(148,112,'hime',{s:.24}),
 take5:()=>sky('#f0e3cd')+ground('#cdb887')+P(80,146,'okina',{e:'h'})+P(240,146,'ouna',{e:'h',f:-1})+glow(160,108,34)+P(160,134,'hime',{s:.5,e:'h'})+`<path d="M130 116h60l-8 28h-44Z" fill="#c69c5d" stroke="${ink}"/><path d="M133 124h54M136 133h48" stroke="${ink}"/>`,
 chigo1:()=>room+P(70,148,'sou',{e:'h',m:'o'})+P(125,148,'sou2',{e:'h'})+P(258,148,'chigo',{e:'w'})+bubble(88,30,'いざ、かいもちひせむ',160),
 chigo2:()=>room+P(196,146,'sou',{e:'h',m:'o'})+P(240,146,'sou2',{e:'h'})+P(284,146,'sou',{e:'h',m:'o'})+mochi(240,134)+sleep(72,146,''),
 chigo3:()=>room+P(222,148,'sou',{r:'out',f:-1,m:'o'})+sleep(92,146,'h')+bubble(174,30,'もしもし',84),
 chigo4:()=>room+P(210,148,'sou',{m:'o'})+P(268,148,'sou2',{m:'o',f:-1})+sleep(78,146,'z')+bubble(168,28,'な起こしそ',100),
 chigo5:()=>room+P(200,146,'sou',{m:'o',e:'h'})+P(284,146,'sou2',{m:'o',e:'h'})+mochi(242,136,2)+sleep(72,146,'w')+bubble(196,28,'むしゃむしゃ',108),
 chigo6:()=>room+P(74,148,'chigo',{m:'o',r:'up'})+P(190,148,'sou',{e:'h',m:'o'})+P(236,148,'sou2',{e:'h',m:'o'})+P(282,148,'sou',{e:'h',m:'o'})+bubble(98,28,'えい。',64),
 tada1:()=>sky('#d9e6ec')+hill+ground('#b5a27c')+`<path d="M0 142q160-36 320 0v18H0Z" fill="#b5523b"/>`+P(90,136,'tada',{e:'a',m:'s'})+P(198,132,'warawa',{e:'a',m:'o'})+P(244,138,'warawa2',{e:'a',m:'s'}),
 tada2:()=>sky('#d9e6ec')+ground('#b5a27c')+P(48,146,'warawa',{e:'a',r:'sword'})+P(160,146,'tada',{e:'a',m:'s',r:'sword'})+P(272,146,'warawa2',{e:'a',f:-1,r:'sword'})+P(232,140,'warawa',{e:'a',s:.8,f:-1}),
 tada3:()=>sky('#cfe3ee')+hill+temple+P(30,78,'warawa',{s:.5,e:'w',m:'o'})+P(66,78,'warawa2',{s:.5,e:'w',m:'o'})+P(102,78,'warawa',{s:.5,e:'w',m:'o'})+door(232,66,-10)+P(232,112,'tada',{s:.7,e:'a',m:'s',r:'up'}),
 tada4:()=>sky('#cfe3ee')+`<path d="M0 160V40q50 20 70 120ZM320 160V30q-50 30-70 130Z" fill="#8fae7a"/><path d="M90 60q30-14 60 0M180 40q24-12 50 0M120 34q14-8 28 0" fill="none" stroke="#fff" stroke-width="3"/>`+ground('#a8bd7d')+door(160,64,4)+P(160,118,'tada',{e:'h',r:'up'}),
 tada5:()=>sky('#cfe3ee')+hill+`<path d="M0 104h236v10H0Z" fill="#b5523b"/><path d="M20 114v46M80 114v46M140 114v46M200 114v46" stroke="#8c4a35" stroke-width="6"/>`+[36,86,136,186].map((x,i)=>P(x,104,i%2?'warawa2':'warawa',{e:'w',m:'o'})).join('')+P(290,152,'tada',{s:.35,e:'h'}),
 ryo0:()=>yard+enoki+P(150,148,'ryo'),
 ryo1:()=>yard+enoki+P(150,148,'ryo',{e:'a',m:'s'}),
 ryo2:()=>yard+enoki+P(130,148,'hito',{m:'o',e:'h'})+P(176,148,'hito2',{e:'h'})+bubble(92,12,'榎木の僧正',96),
 ryo3:()=>yard+stump+P(160,148,'ryo',{e:'a',m:'s',r:'out'})+`<path d="M194 118l20-34" stroke="#6d5a3a" stroke-width="4"/><path d="M206 80l18 8-4 10-18-8Z" fill="#9fb0bb" stroke="${ink}"/>`,
 ryo4:()=>yard+stump+P(132,148,'hito',{m:'o',e:'h'})+P(182,148,'hito2',{e:'h'})+bubble(100,14,'きりくひの僧正',122),
 ryo5:()=>yard+`<ellipse cx="248" cy="146" rx="58" ry="11" fill="#6fa3bd" stroke="${ink}"/><path d="M222 146h20M250 149h22" stroke="#fff" stroke-width="2"/>`+P(128,148,'ryo',{e:'a',m:'s'})+P(176,146,'hito',{s:.8,m:'o',e:'h'})+bubble(150,30,'堀池の僧正',96)
};
return{
 scene:(k,label)=>`<svg viewBox="0 0 320 160" ${label?`role="img" aria-label="${label}"`:'aria-hidden="true"'}>${S[k]()}</svg>`,
 face:k=>`<svg viewBox="-24 -96 48 60" aria-hidden="true">${P(0,0,k,{e:k==='warawa'?'a':''})}</svg>`
}})();
