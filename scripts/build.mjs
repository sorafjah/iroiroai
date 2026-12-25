// iroiroai 静的ページ生成スクリプト
// Cloudflare Worker からアプリ一覧を取得し、次のものを作る／更新する:
//   - index.html の title / meta / OGP / JSON-LD / 見出し / 一覧（マーカーの間だけ書き換える）
//   - llms.txt（AI向けのサイト紹介）
//   - sitemap.xml
// 取得に失敗したときは何も書き換えずに終了コード1で止まる（今のページはそのまま残る）。
//
// 使い方:  node scripts/build.mjs
// 試験用:  DATA_FILE=data.json ROOT_DIR=/tmp/copy node scripts/build.mjs

import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = process.env.ROOT_DIR || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WORKER_URL = 'https://sparkling-water-9d71.tofya17.workers.dev';
const SITE_URL = 'https://sorafjah.github.io/iroiroai/';
const SITE_NAME = 'いろいろAI';

// index.html の CATEGORIES / CAT_MAP と同じ内容にしておく
const CATEGORIES = [
  '国語・英語', '算数・数学', '理科', '社会', 'くらし', 'みる・まねる', 'ツール', '高校〜おとな', '素材・そのた', 'リンク', 'ゲーム',
];
const CAT_MAP = { 'ビジョン': 'みる・まねる', 'AI活用メモ': 'リンク', 'コツ・リンク': 'リンク', '国語・読解': '国語・英語', '計算': '算数・数学', 'グラフ・図形': '算数・数学', '時計・時間': '算数・数学', '社会・日常': 'くらし', '社会・生活': 'くらし', '社会・自活': 'くらし', '制作ツール': 'ツール', 'そのた・素材': '素材・そのた', '素材・その他': '素材・そのた' };

// 件数がこれより少なかったら、データがおかしいとみなして何も書き換えない
const MIN_ITEMS = 50;

// ---------- データ取得 ----------
async function fetchData() {
  if (process.env.DATA_FILE) {
    return JSON.parse(await readFile(process.env.DATA_FILE, 'utf8'));
  }
  let lastErr;
  for (let i = 1; i <= 3; i++) {
    try {
      const res = await fetch(WORKER_URL, { signal: AbortSignal.timeout(30000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (e) {
      lastErr = e;
      console.warn(`取得失敗 (${i}/3): ${e.message}`);
      await new Promise((r) => setTimeout(r, 3000 * i));
    }
  }
  throw lastErr;
}

// ---------- 文字の安全処理 ----------
const escHtml = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const oneLine = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();

const safeUrl = (u) => (typeof u === 'string' && /^https?:\/\//i.test(u.trim()) ? u.trim() : '');

function jsonLd(obj) {
  return JSON.stringify(obj)
    .replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

function isHidden(v) {
  if (v === true) return true;
  if (v === false || v == null) return false;
  return ['true', '1', 'yes', 'on', '✓', '☑', 'はい', '非表示'].includes(String(v).trim().toLowerCase());
}

// ---------- マーカー置換 ----------
function replaceBlock(html, name, inner) {
  const re = new RegExp(`(<!-- ${name}:START -->)[\\s\\S]*?(<!-- ${name}:END -->)`);
  if (!re.test(html)) throw new Error(`index.html に <!-- ${name}:START --> ... <!-- ${name}:END --> がありません`);
  return html.replace(re, (_, a, b) => `${a}\n${inner}\n${b}`);
}
function replaceInline(html, name, inner) {
  const re = new RegExp(`(<!-- ${name}:START -->)[\\s\\S]*?(<!-- ${name}:END -->)`);
  if (!re.test(html)) throw new Error(`index.html に <!-- ${name}:START --> ... <!-- ${name}:END --> がありません`);
  return html.replace(re, (_, a, b) => `${a}${inner}${b}`);
}

// ---------- 本体 ----------
async function main() {
  const raw = await fetchData();
  if (!Array.isArray(raw)) throw new Error('データが配列ではありません');
  if (raw.length < MIN_ITEMS) throw new Error(`件数が少なすぎます (${raw.length}件)。書き換えを中止します`);

  // hide の値を記録（Actionsのログで確認できるように）
  const hideValues = {};
  raw.forEach((a) => { const k = JSON.stringify(a.hide ?? null); hideValues[k] = (hideValues[k] || 0) + 1; });
  console.log('hide の値の内訳:', hideValues);

  const items = raw
    .filter((a) => a && a.title && !isHidden(a.hide))
    .map((a) => ({ ...a, cat: CAT_MAP[a.cat] || a.cat }));

  // 新しい順（index.html の並びと同じ）
  const ts = (a) => (a.date && !isNaN(new Date(a.date)) ? new Date(a.date).getTime() : 0);
  items.sort((a, b) => ts(b) - ts(a));

  const unknownCats = [...new Set(items.filter((a) => !CATEGORIES.includes(a.cat)).map((a) => a.cat))];
  if (unknownCats.length) console.warn('index.html のカテゴリ一覧にないカテゴリ（静的一覧には載せません）:', unknownCats);

  // 件数の基準：GitHub Pages（sorafjah.github.io）で公開している自作アプリのみ
  // （gem・GPTs・外部サイトへのリンク、および「リンク」「素材・そのた」「ゲーム」カテゴリは数えない）
  const NOT_APP_CATS = ['リンク', '素材・そのた', 'ゲーム'];
  const isOwnApp = (a) => {
    try {
      return new URL(a.url).hostname === 'sorafjah.github.io';
    } catch {
      return false;
    }
  };
  const appCount = items.filter((a) => !NOT_APP_CATS.includes(a.cat) && isOwnApp(a)).length;
  const round = appCount >= 100 ? Math.floor(appCount / 100) * 100 : Math.floor(appCount / 10) * 10;
  console.log(`表示対象 ${items.length}件（うちアプリ ${appCount}件 → 「${round}＋」）、非表示 ${raw.length - items.length}件`);

  const title = `AI 教育アプリ${round}＋`; // タブ・リンクのタイトル・h1 を同じ表記にそろえる
  const description =
    `特別支援学級の先生がAIで作った、無料・インストール不要の教育アプリ集。` +
    `時計・計算・グラフ・理科・国語・社会・ゲームなど、iPadやスマホで使えるアプリを${round}本以上公開しています。`;

  // ----- 一覧（カテゴリ別） -----
  const byCat = new Map(CATEGORIES.map((c) => [c, []]));
  items.forEach((a) => { if (byCat.has(a.cat)) byCat.get(a.cat).push(a); });

  const NEW_DAYS = 7; // index.html の NEW_DAYS と同じ
  const isNew = (a) => {
    const t = a.date ? new Date(a.date).getTime() : NaN;
    return !isNaN(t) && (Date.now() - t) / 86400000 <= NEW_DAYS;
  };

  const cardHtml = (a) => {
    const url = safeUrl(a.url);
    const marks = `${a.hebi ? '🌻' : ''}${a.star ? '⭐' : ''}`;
    const body =
      `<div class="card-body"><div class="card-top">` +
      (marks ? `<span class="marks">${marks}</span>` : '') +
      `<span class="card-title">${escHtml(oneLine(a.title))}</span></div>` +
      `<div class="card-desc">${escHtml(oneLine(a.desc))}</div>` +
      (a.tool || isNew(a)
        ? `<div class="card-footer">${a.tool ? `<span class="tag tool">${escHtml(oneLine(a.tool))}</span>` : ''}${isNew(a) ? '<span class="tag new">NEW</span>' : ''}</div>`
        : '') +
      `</div>`;
    return url
      ? `<a class="card${a.hebi ? ' is-hebi' : ''}" href="${escHtml(url)}" target="_blank" rel="noopener">${body}</a>`
      : `<div class="card${a.hebi ? ' is-hebi' : ''}">${body}</div>`;
  };

  const listHtml = [...byCat.entries()]
    .filter(([, apps]) => apps.length)
    .map(([cat, apps]) =>
      `<section class="cat-section"><div class="cat-header"><h2 class="cat-title">${escHtml(cat)}</h2>` +
      `<span class="cat-count">${apps.length}件</span></div>` +
      `<div class="cards">\n${apps.map(cardHtml).join('\n')}\n</div></section>`)
    .join('\n');

  // ----- head（title / meta / OGP / JSON-LD） -----
  const ldItems = items
    .filter((a) => safeUrl(a.url))
    .map((a, i) => ({ '@type': 'ListItem', position: i + 1, name: oneLine(a.title), url: safeUrl(a.url) }));
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: title,
    description,
    url: SITE_URL,
    inLanguage: 'ja',
    isAccessibleForFree: true,
    mainEntity: { '@type': 'ItemList', numberOfItems: ldItems.length, itemListElement: ldItems },
  };

  const seoHtml = [
    `<title>${escHtml(title)}</title>`,
    `<meta name="description" content="${escHtml(description)}">`,
    `<link rel="canonical" href="${SITE_URL}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="${SITE_NAME}">`,
    `<meta property="og:title" content="${escHtml(title)}">`,
    `<meta property="og:description" content="${escHtml(description)}">`,
    `<meta property="og:url" content="${SITE_URL}">`,
    `<meta property="og:locale" content="ja_JP">`,
    `<meta name="twitter:card" content="summary">`,
    `<meta name="twitter:title" content="${escHtml(title)}">`,
    `<meta name="twitter:description" content="${escHtml(description)}">`,
    `<script type="application/ld+json">${jsonLd(ld)}</script>`,
  ].join('\n');

  // ----- index.html -----
  const indexPath = path.join(ROOT, 'index.html');
  let html = await readFile(indexPath, 'utf8');
  html = replaceBlock(html, 'SEO', seoHtml);
  html = replaceInline(html, 'H1', `📚 AI 教育アプリ${round}＋`);
  // 見えるところ：NEWタブと同じ表示（JSの初期表示と一致させ、切り替わりのちらつきを防ぐ）
  // NEWが1件も無いときは、JSと同じく「すべて」を最初から見せる
  const newApps = items.filter(isNew);
  const newHtml = newApps.length
    ? `<section class="cat-section"><div class="cat-header"><span class="cat-title">新しいアプリ</span>` +
      `<span class="cat-count">${newApps.length}件</span></div>` +
      `<div class="cards">\n${newApps.map(cardHtml).join('\n')}\n</div></section>`
    : listHtml;
  html = replaceBlock(html, 'STATIC-LIST', newHtml);
  // 検索エンジン・AI向け：全アプリ分のリンク（ふだんは画面に出さない）
  html = replaceBlock(html, 'SEO-LIST', newApps.length ? listHtml : '');
  await writeFile(indexPath, html);

  // ----- llms.txt -----
  const llms = [
    `# ${SITE_NAME}（AI教育アプリ集）`,
    ``,
    `> ${description}`,
    ``,
    `特別支援教育の現場で、先生が授業用に作った単体のWebアプリを紹介するサイトです。` +
      `すべて無料で、インストール不要。ブラウザで開くだけで使えます。`,
    ``,
    `- サイト: ${SITE_URL}`,
    ``,
    ...[...byCat.entries()]
      .filter(([, apps]) => apps.length)
      .flatMap(([cat, apps]) => [
        `## ${cat}`,
        ``,
        ...apps.map((a) => {
          const url = safeUrl(a.url);
          const d = oneLine(a.desc);
          return url ? `- [${oneLine(a.title).replace(/[\[\]]/g, '')}](${url})${d ? `: ${d}` : ''}` : null;
        }).filter(Boolean),
        ``,
      ]),
  ].join('\n');
  await writeFile(path.join(ROOT, 'llms.txt'), llms);

  // ----- sitemap.xml（lastmod は最新アプリの公開日。毎日変わらないようにする） -----
  const latest = items.reduce((m, a) => Math.max(m, ts(a)), 0);
  const lastmod = latest ? new Date(latest + 9 * 3600 * 1000).toISOString().slice(0, 10) : null;
  const sitemap =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    `  <url>\n    <loc>${SITE_URL}</loc>\n` +
    (lastmod ? `    <lastmod>${lastmod}</lastmod>\n` : '') +
    `  </url>\n</urlset>\n`;
  await writeFile(path.join(ROOT, 'sitemap.xml'), sitemap);

  console.log('完了: index.html / llms.txt / sitemap.xml を更新しました');
}

main().catch((e) => {
  console.error('失敗:', e.message);
  process.exit(1);
});
