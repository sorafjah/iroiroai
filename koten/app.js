const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const app=$('#app');
const KEY='koten1';
let st={done:{},big:false,ruby:true,who:false};
try{Object.assign(st,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
// 本文の記号をHTMLに
function html(t,ans){return t
 .replace(/\[((?:[^\[\]#])+)#([^\]]+)\]/g,(m,w,g)=>`<span class="w" role="button" tabindex="0" data-g="${g}">${w}</span>`)
 .replace(/\{([^|{}]+)\|([^{}]+)\}/g,'<ruby>$1<rt>$2</rt></ruby>')
 .replace(/«(\??)([^»]+)»/g,(m,q,w)=>`<span class="who">${q&&!ans?'？が':w}</span>`)
 .replace(/\*([^*]+)\*/g,'<span class="ask">$1</span>')}
const noWho=t=>t.replace(/«[^»]+»/g,'').replace(/\*/g,'');
const plain=t=>noWho(t).replace(/\[([^#\]]+)#[^\]]+\]/g,'$1').replace(/\{([^|{}]+)\|[^{}]+\}/g,'$1');
const yomi=t=>noWho(t).replace(/\[([^#\]]+)#[^\]]+\]/g,'$1').replace(/\{[^|{}]+\|([^{}]+)\}/g,'$1');
const quit=()=>{try{speechSynthesis.cancel()}catch(e){}};
const label=s=>s.test?'力だめし':'第'+(STORIES.indexOf(s)+1)+'話';
function show(h,c){quit();app.dataset.c=c||'';app.innerHTML=h;scrollTo(0,0)}
function bar(t,back){return `<div class="bar"><button data-back>もどる</button><div class="ttl">${t}</div><button data-ruby aria-pressed="${st.ruby}">ふりがな</button><button data-big aria-pressed="${st.big}">文字 大</button></div>`}
function wireBar(back){$('[data-back]').onclick=back;
 $('[data-ruby]').onclick=e=>{st.ruby=!st.ruby;save();e.target.setAttribute('aria-pressed',st.ruby);look()};
 $('[data-big]').onclick=e=>{st.big=!st.big;save();e.target.setAttribute('aria-pressed',st.big);look()};look()}
function look(){$$('.tate').forEach(t=>{t.classList.toggle('nor',!st.ruby);t.style.fontSize=st.big?'calc(var(--fs) * 1.25)':'';
 const m=t.parentNode.querySelector('.more');if(m)m.hidden=t.scrollWidth<=t.clientWidth+4})}
addEventListener('resize',look);
const steps=(i,n)=>`<div class="steps" role="img" aria-label="${n}のうち${i+1}">${Array.from({length:n},(_,k)=>`<i class="${k<=i?'on':''}"></i>`).join('')}</div>`;

function home(){
 const next=STORIES.find(s=>!st.done[s.id]);
 show(`<div class="hero"><div><div class="pic">${ART.scene('chigo2')}</div>
 <p>全部忘れていても、初めてでも大丈夫。<br>「だれが、何をした？」だけを考えて、短い話を読みます。</p>
 <button class="go" id="start">${!st.done.basic?'はじめる':next?'つづきを読む':'もう一度読む'}</button></div><h1 class="vt">はじめての<br>古典</h1></div>
 <div class="list"><button class="item" data-basic data-c="take"><span class="pic">${ART.scene('take2')}</span><span class="tx"><b>はじめに</b>古文を読む3つのコツ<br>${st.done.basic?'<span class="done">✓ 読んだ</span>':'<span class="sub">約2分</span>'}</span></button>
 ${STORIES.map(s=>`<button class="item" data-s="${s.id}" data-c="${s.color}"><span class="pic">${ART.scene(s.cover)}</span><span class="tx"><span class="sub">${label(s)}　${s.book}</span><b>${s.title}</b>${st.done[s.id]?`<span class="done">✓ 読んだ${s.test?`（${st.done[s.id]}／5問）`:''}</span>`:'<span class="sub">約5分</span>'}</span></button>`).join('')}</div>
 <p class="note">本文は、教科書などで広く使われている形にそろえています。もとの本（写本）によって、言葉が少しちがうことがあります。記録はこの端末の中だけに残ります。</p>`);
 $('[data-basic]').onclick=()=>basic(0);
 $$('[data-s]').forEach(b=>b.onclick=()=>open(STORIES.find(s=>s.id===b.dataset.s)));
 $('#start').onclick=()=>!st.done.basic?basic(0):open(next||STORIES[0]);
}
// 問いの部品。done(最初の1回で当たったか)
function quiz(box,x,done){
 box.innerHTML=`<h3>${x.q}</h3><div class="opts">${x.o.map((o,i)=>`<button data-i="${i}">${o}</button>`).join('')}</div><div class="res" aria-live="polite"></div>`;
 let first=true;const res=$('.res',box);
 $$('.opts button',box).forEach(b=>b.onclick=()=>{
  if(+b.dataset.i===x.a){b.classList.add('ok');$$('.opts button',box).forEach(c=>c.disabled=true);
   res.innerHTML=`<b class="g">そのとおり！</b>${x.s?`<div class="pic">${ART.scene(x.s,'答えの場面の絵')}</div>`:''}<p>${x.why}</p>`;done(first)}
  else{first=false;b.classList.add('ng');b.disabled=true;res.innerHTML='<b class="b">おしい。もう一度見てみましょう</b><p>黄色いところの前と後ろを読んで、その場にいる人を思いうかべてください。</p>'.replace(x.s?'':'黄色いところの前と後ろを読んで、その場にいる人を思いうかべてください。','上の説明が手がかりです。')}
 })}
function basic(i){
 const x=BASICS[i],last=i===BASICS.length-1;
 show(bar('はじめに')+steps(i,BASICS.length)+`<div class="two"><div class="panel"><h2>${x.h}</h2>${x.b}</div><div><div class="quiz"></div><div class="nav"><span></span><button class="go" id="nx" hidden>${last?'第1話へ':'次へ'}</button></div></div></div>`,'take');
 wireBar(()=>i?basic(i-1):home());
 quiz($('.quiz'),x,()=>{$('#nx').hidden=false});
 $('#nx').onclick=()=>{if(last){st.done.basic=1;save();open(STORIES[0])}else basic(i+1)};
}
function open(s){
 show(bar(`${label(s)}<span class="t2">　${s.book}</span>`)+`<div class="cover" style="max-width:620px;margin-inline:auto">${ART.scene(s.cover)}</div>
 <div class="two"><div class="panel"><h2>${s.title}</h2><p class="sub">${s.book}${s.bookY?`（${s.bookY}）`:''}・${s.era}</p><p>${s.intro}</p>
 ${s.outline.length?`<h3 style="margin-top:12px">あらすじ</h3><ol>${s.outline.map(o=>`<li>${o}</li>`).join('')}</ol>`:''}</div>
 <div><div class="panel"><h2>出てくる人</h2><div class="ppl">${s.people.map(p=>`<div>${ART.face(p[0])}<span><b>${p[1]}</b><br><span class="sub">${p[2]}</span></span></div>`).join('')}</div></div>
 <div class="nav"><span></span><button class="go" id="nx">本文を読む</button></div></div></div>`,s.color);
 wireBar(home);score=0;$('#nx').onclick=()=>seg(s,0);
}
let score=0;
function gloss(root,box){root.addEventListener('click',e=>{const w=e.target.closest('.w');if(!w)return;
  $$('.w.on',root).forEach(o=>o.classList.remove('on'));w.classList.add('on');
  const c=w.cloneNode(true);$$('rt,.who',c).forEach(r=>r.remove());
  box.hidden=false;box.innerHTML='<b></b><span></span>';box.firstChild.textContent=c.textContent;box.lastChild.textContent=w.dataset.g});
 root.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList.contains('w')){e.preventDefault();e.target.click()}})}
function speak(t){quit();const u=new SpeechSynthesisUtterance(t);u.lang='ja-JP';u.rate=.8;speechSynthesis.speak(u)}
function seg(s,i){
 const x=s.segs[i],n=s.segs.length;let ans=false;
 show(bar(`${label(s)}<span class="t2">　${s.title}</span>`)+steps(i,n)+`<div class="read"><div class="txt"><div class="tate" tabindex="0" role="region" aria-label="古文の本文" lang="ja">${html(x.t,false)}</div><p class="more">← 左へ動かすと、つづきがあります</p>
 <div class="gloss" aria-live="polite">点線の言葉をタップすると、意味が出ます。</div>
 <div class="tools"><button id="who" aria-pressed="false">だれが</button><button id="yk" aria-pressed="false">今の言葉</button>${'speechSynthesis' in window?'<button id="sp">音で聞く</button>':''}<button id="ai">AIに聞く</button></div>
 <div class="yaku" hidden>${x.y}</div></div>
 <div><div class="quiz"></div><div class="nav"><button id="pv">${i?'前へ':'はじめへ'}</button><button id="nx">とばす</button></div></div></div>`,s.color);
 wireBar(()=>open(s));
 const t=$('.tate');gloss(t,$('.gloss'));
 const lock=()=>s.test&&!ans;
 const tw=()=>{t.classList.toggle('showwho',st.who&&!lock());$('#who').setAttribute('aria-pressed',st.who&&!lock());look()};
 $('#who').hidden=$('#yk').hidden=lock();tw();
 $('#who').onclick=()=>{st.who=!st.who;save();tw()};
 $('#yk').onclick=e=>{const y=$('.yaku');y.hidden=!y.hidden;e.target.setAttribute('aria-pressed',!y.hidden)};
 if($('#sp'))$('#sp').onclick=()=>speak(yomi(x.t));
 $('#ai').onclick=()=>ask(s,x);
 quiz($('.quiz'),x,first=>{ans=true;if(first)score++;t.innerHTML=html(x.t,true);
  $('#who').hidden=$('#yk').hidden=false;tw();
  if(s.test){$('.yaku').hidden=false;$('#yk').setAttribute('aria-pressed',true)}
  $('#nx').className='go';$('#nx').textContent=i<n-1?'次へ':'まとめへ'});
 $('#nx').onclick=()=>i<n-1?seg(s,i+1):end(s);
 $('#pv').onclick=()=>i?seg(s,i-1):open(s);
}
function end(s){
 st.done[s.id]=s.test?Math.max(score,+st.done[s.id]||0)||'0':1;save();
 const all=s.segs.map(x=>x.t).join(''),k=STORIES.indexOf(s),nx=STORIES[k+1];
 const words=[...all.matchAll(/\[((?:[^\[\]#])+)#([^\]]+)\]/g)].map(m=>[plain(m[1]),m[2]]).filter((w,i,a)=>a.findIndex(v=>v[0]===w[0])===i);
 show(bar(`${label(s)}　まとめ`)+`<div class="panel"><h2>${s.test?`${score}／${s.segs.length}問、1回で正解`:'読みおわりました'}</h2><p>${s.test?(score>=4?'初めて見る文章を、自分の力で読めました。':'むずかしい文章に、最後まで取り組めました。もう一度読むと、見え方が変わります。'):'今度は、止まらずに全部読んでみましょう。さっきより、場面がうかぶはずです。'}</p></div>
 <div class="read"><div class="txt"><div class="tate" tabindex="0" role="region" aria-label="通しの本文">${html(noWho(all),true)}</div><p class="more">← 左へ動かすと、つづきがあります</p><div class="gloss" hidden></div>
 <div class="tools">${'speechSynthesis' in window?'<button id="sp">音で聞く</button>':''}<button id="ai">AIに聞く</button></div></div>
 <div class="quiz"><h3>出てきた言葉</h3><dl style="max-height:300px;overflow:auto">${words.map(w=>`<dt>${w[0]}</dt><dd>${w[1]}</dd>`).join('')}</dl></div></div>
 <div class="nav"><button id="hm">一覧へ</button>${nx?`<button class="go" id="nx">${nx.test?'力だめしへ':'次の話へ'}</button>`:'<button class="go" id="nx">一覧へ</button>'}</div>`,s.color);
 wireBar(()=>seg(s,s.segs.length-1));gloss($('.tate'),$('.gloss'));
 if($('#sp'))$('#sp').onclick=()=>speak(yomi(all));
 $('#ai').onclick=()=>ask(s,{t:all});$('#hm').onclick=home;$('#nx').onclick=()=>nx?open(nx):home();
}
// AIに聞く文を作ってコピー（通信はしない）
function ask(s,x){
 const d=$('#dlg');
 d.innerHTML=`<h2>AIに聞く</h2><p class="sub">聞きたいことを入れてコピーし、ChatGPT・Gemini・Claudeなど、いつも使っているAIに貼りつけてください。AIはまちがえることもあります。</p>
 <div class="chips">${['「だれが」がわからない','文法をやさしく教えて','昔の暮らしを知りたい','似た文で練習したい'].map(t=>`<button>${t}</button>`).join('')}</div>
 <textarea rows="3" aria-label="聞きたいこと" placeholder="例：なぜここで敬語を使うの？"></textarea><p aria-live="polite" id="cm" class="sub"></p>
 <div class="nav"><button id="cl">とじる</button><button class="go" id="cp">コピーする</button></div>`;
 const ta=$('textarea',d);$$('.chips button',d).forEach(b=>b.onclick=()=>{ta.value=b.textContent;$('#cm').textContent=''});
 $('#cl').onclick=()=>d.close();
 $('#cp').onclick=async()=>{const m=$('#cm');if(!ta.value.trim()){m.textContent='聞きたいことを、えらぶか入力してください。';ta.focus();return}
  const txt=`古典を初めて学ぶ人です。専門用語はなるべく使わず、短くやさしく教えてください。\n\n【作品】${s.book}\n【本文】${plain(x.t)}\n【聞きたいこと】${ta.value.trim()}`;
  try{await navigator.clipboard.writeText(txt);m.textContent='コピーしました。AIの画面に貼りつけてください。'}
  catch(e){ta.value=txt;ta.rows=8;ta.select();m.textContent='自動でコピーできませんでした。上の文を選んでコピーしてください。'}};
 d.showModal();
}
home();
if(document.fonts)document.fonts.ready.then(look);
window.__K={html,plain,yomi,seg,open,end,home,STORIES};
