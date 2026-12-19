(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const LS = { get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
             set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const ACC = [['Teal', '#1F6F6B', '#6FC9C1'], ['Blue', '#2C5DC2', '#8AB4FF'], ['Purple', '#6B3FA0', '#B79CFF'],
             ['Rose', '#B83A72', '#F29BBE'], ['Orange', '#B24E19', '#F5A66B'], ['Graphite', '#3F4756', '#C5CCD8']];
let cfg = Object.assign({ theme: 'auto', accent: 0, front: 'simp', py: true, trad: false }, LS.get('cfg', {}));
let deck = LS.get('deck', {}), log = LS.get('log', {});
const CATS = [['News', '#1B3A8C', '#2C5DC2'], ['Technology', '#0B5C5A', '#0F7773'], ['Business & Economy', '#9A4210', '#B24E19'], ['Science & Health', '#5B2C8E', '#7D45B8'],
              ['Culture & Lifestyle', '#9C2557', '#B83A72'], ['Sports', '#1B6B3A', '#2A8250'], ['Travel', '#9B2F2A', '#B9433B'], ['My texts', '#3F4756', '#586174']];
const slug = n => n.toLowerCase().replace(/[^a-z]+/g, '-').replace(/-$/, '');
const SAMPLES = [
  ['n1', '新闻里常见的说法', 'News', '阅读中文新闻时，你会经常看到一些固定的说法。比如，“据报道”表示消息来自媒体的报道，“有关部门表示”说明信息来自政府机构，“专家指出”则常常用来引出专业人士的看法。\n新闻的第一句话通常最重要，它会告诉读者发生了什么事、什么时候发生、在哪里发生。后面的段落再补充原因、影响和各方的反应。\n学会这些常用说法，再加上每天坚持阅读，你就能越来越快地抓住新闻的重点。'],
  ['n2', '手机支付与日常生活', 'Technology', '在中国的许多城市，人们出门不用带钱包，只要有一部手机就能完成付款。无论是在超市、饭馆，还是在街边的小摊，扫一下二维码就可以了。\n手机支付让生活变得方便，也改变了商家的经营方式。商家可以更快地收款，还能通过数据了解顾客的消费习惯。\n不过，专家提醒大家，使用手机支付时要注意保护个人信息，不要随便点击来历不明的链接，以免造成损失。'],
  ['n3', '网络购物与快递行业', 'Business & Economy', '近年来，网络购物已经成为许多人日常生活的一部分。人们只要在手机上点几下，几天甚至当天就能收到商品。\n快递行业的发展为网络购物提供了重要支持。每天都有大量包裹从仓库出发，经过分拣和运输，最后送到消费者手中。\n但是，这个行业也面临一些挑战，比如成本上涨、竞争激烈，以及如何减少包装材料对环境的影响。企业需要在速度、价格和环保之间找到平衡。'],
  ['n4', '睡眠与健康', 'Science & Health', '充足的睡眠对身体健康非常重要。研究表明，成年人每天需要大约七到九个小时的睡眠。长期睡眠不足会影响注意力和记忆力，还可能增加生病的风险。\n想要睡得更好，可以从一些小习惯做起：每天在固定的时间上床和起床，睡前一小时少看手机，晚上避免喝含有咖啡因的饮料。\n如果长期失眠，最好去医院咨询医生，不要自己随便服用药物。'],
  ['n5', '中秋节', 'Culture & Lifestyle', '中秋节在农历八月十五，是中国的传统节日之一。这一天的月亮又大又圆，象征着家人团圆。\n中秋节的传统习俗有很多。人们会和家人一起吃月饼，一边赏月，一边聊天。月饼的口味很丰富，有传统的豆沙、莲蓉，也有新式的水果和冰皮口味。\n如今，即使亲人不能在一起，人们也会通过电话或视频互相问候，表达对远方家人的思念。'],
].map(([id, title, cat, text]) => ({ id, title, cat, text, added: 0, read: false, mine: false, sample: true }));
SAMPLES.push({ id: 'zq', title: '郑钦文：从湖北走向世界的网球选手', cat: 'Sports', mine: true, read: false, added: 1, text: '郑钦文是一名来自中国湖北的网球选手。她从小练习网球，后来参加国际比赛，一步一步走上更大的赛场。\n2024年巴黎奥运会，郑钦文获得网球女子单打金牌。这是中国网球选手第一次获得奥运会女子单打金牌。她也在2024年澳大利亚网球公开赛打进女子单打决赛，是第二位进入网球大满贯女子单打决赛的中国选手。2026年，郑钦文在中国网球公开赛获得女子单打冠军，成为中国网球公开赛创办以来首位赢得女子单打冠军的本地选手。\n网球比赛需要速度、力量和耐心。郑钦文的发球很有力量，在比赛中也表现出不怕困难、努力坚持的一面。她的成绩让更多人开始关注网球，也让不少年轻人想试着打网球。\n比赛有胜有负，运动员也会遇到伤病和压力。郑钦文仍在继续参加比赛，努力提高自己的水平。她的经历说明，只要有目标，并愿意花时间练习，就有机会走得更远。' });
let lib = LS.get('lib', null) || SAMPLES;
let tomb = LS.get('tomb', {}), st = LS.get('sync', {}), syncing = false, syncTimer;
const persist = () => { LS.set('cfg', cfg); LS.set('deck', deck); LS.set('log', log); LS.set('lib', lib); LS.set('tomb', tomb); if (!syncing) sched(); };

{ // swap the old short samples / feed headlines for the new reading texts (deleted ones stay deleted)
  const gone = lib.filter(a => ['s1', 's2', 's3'].includes(a.id) || (a.id[0] === 'f' && a.url && a.text.split('\n').length <= 2));
  gone.forEach(a => { tomb['l:' + a.id] = Date.now(); });
  lib = lib.filter(a => !gone.includes(a));
  SAMPLES.forEach(x => { if (!lib.some(a => a.id === x.id) && !tomb['l:' + x.id]) lib.push(x); });
  LS.set('lib', lib); LS.set('tomb', tomb);
}
/* ---------- dictionary ---------- */
let S = {}, L = [], TR = {}, T1 = {}, RD = {};   // T1: traditional char -> simplified char, RD: how often each reading of a character occurs inside words
const zh = s => /[\u4e00-\u9fff]/.test(s);
const tl = p => p.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '');
const ready = (async () => {
  const D = await (await fetch('data/dictionary.json').then(r => (r.ok ? r : fetch('dictionary.json')))).json();
  for (const s in D) for (const e of D[s]) {
    const o = { s, t: e[0] || s, p: e[1], d: e[2], h: e[3] || 0, f: e[5] || 0, k: tl(e[1]) };
    L.push(o); (S[s] = S[s] || []).push(o);
    if (o.t !== s && !TR[o.t]) TR[o.t] = s;
    const cs = [...s], sy = o.p.split(' ');
    if (cs.length === 1 && o.t.length === 1 && o.t !== s && !(o.t in T1)) T1[o.t] = s;
    if (cs.length > 1 && sy.length === cs.length) cs.forEach((c, i) => { const r = RD[c] || (RD[c] = {}), k = sy[i].toLowerCase(); r[k] = (r[k] || 0) + 1; });
  }
  for (const k in T1) if (S[k]) delete T1[k];   // a character that is also a valid simplified character stays as it is
})();
const TN = { a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', 'ü': 'ǖǘǚǜ' };
const mark = (s, t) => { if (t >= 5) return s; let i = s.includes('a') ? s.indexOf('a') : s.includes('e') ? s.indexOf('e') : s.includes('ou') ? s.indexOf('o') : -1;
  if (i < 0) for (let k = s.length - 1; k >= 0; k--) if ('aeiouü'.includes(s[k])) { i = k; break; } return i < 0 ? s : s.slice(0, i) + TN[s[i]][t - 1] + s.slice(i + 1); };
const pyKey = q => { q = q.toLowerCase().replace(/u:|v/g, 'ü').replace(/[\s']/g, ''); const tonal = /[1-5āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/.test(q);
  return { tonal, key: /\d/.test(q) ? q.replace(/([a-zü]+)([1-5])/g, (m, s, t) => mark(s, +t)).replace(/\d/g, '') : q }; };
const BAD = /^(surname|variant of|old variant|archaic|abbr\. for|erhua variant|Japanese variant|see )/i;
const score = e => (e.h ? 0 : 100) + (BAD.test(e.d) ? 50 : 0) + (e.h ? e.f / 1e5 : 0);
const toSimp = t => [...t].map(c => T1[c] || c).join('');   // lets traditional or mixed text use the simplified dictionary
const best = w => {
  const a = S[w] || S[TR[w]]; if (!a) return;
  let b = a.reduce((m, e) => (score(e) < score(m) ? e : m));
  if (a.length > 1 && [...w].length === 1 && RD[w]) {      // pick the reading this character most often has in real words
    const pool = a.filter(e => !BAD.test(e.d)), p = pool.length ? pool : a, r = RD[w];
    b = p.reduce((m, e) => ((r[e.p.toLowerCase()] || 0) > (r[m.p.toLowerCase()] || 0) ? e : m));
  }
  return b;
};
const pyj = e => e.p.replace(/ /g, '');
const senses = e => e.d.split('/').filter(x => !/^CL:/.test(x));
const cl = e => (e.d.split('/').find(x => /^CL:/.test(x)) || '').slice(3);
const hsk = e => (e.h ? 'HSK ' + e.h + (e.h === 7 ? '+' : '') : '');

const SEG = new Intl.Segmenter('zh', { granularity: 'word' });
function seg(t) {
  const a = [...SEG.segment(toSimp(t))].map(x => x.segment), o = [];
  for (let i = 0; i < a.length;) {
    let n = 1;
    if (zh(a[i])) { let c = a[i]; for (let j = i + 1; j < a.length && j < i + 6 && zh(a[j]); j++) { c += a[j]; if (S[c]) n = j - i + 1; } }
    const w = a.slice(i, i + n).join(''); i += n;
    if (zh(w) && !S[w] && w.length > 1) {
      for (let k = 0; k < w.length;) { let m = 1; for (let l = Math.min(6, w.length - k); l > 1; l--) if (S[w.slice(k, k + l)]) { m = l; break; } o.push(w.slice(k, k + m)); k += m; }
    } else o.push(w);
  }
  return o;
}
const sents = t => (t.match(/[^。！？!?；;\n]+[。！？!?；;]*[”’」』）)]*/g) || []).map(s => s.trim()).filter(Boolean);
function rb(s, trad = cfg.trad) {
  return seg(s).map(w => {
    if (!zh(w)) return esc(w);
    const e = best(w);
    return `<ruby class="w${deck[w] ? ' sv' : ''}" data-w="${w}">${trad && e ? e.t : w}<rt>${e ? esc(pyj(e)) : ''}</rt></ruby>`;
  }).join('');
}
async function tr(s) {
  const k = 'tr2:' + s, c = LS.get(k); if (c) return c;
  if (s.length > 280) {
    const parts = []; let cur = '';
    for (const p of s.split(/(?<=[，、；：,;:])/)) { if (cur && (cur + p).length > 250) { parts.push(cur); cur = p; } else cur += p; }
    if (cur) parts.push(cur);
    const out = []; for (const p of parts) out.push(await tr(p)); const t = out.join(' '); LS.set(k, t); return t;
  }
  let t;
  try {
    const d = await (await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=zh-CN&tl=en&dt=t&q=' + encodeURIComponent(s))).json();
    t = d[0].map(x => x[0]).join('');
  } catch (e) {
    try { const d = await (await fetch('https://api.mymemory.translated.net/get?langpair=zh-CN|en&q=' + encodeURIComponent(s))).json(); t = d.responseData.translatedText.replace(/<[^>]*>/g, ''); }
    catch (e2) { return '(translation unavailable)'; }
  }
  LS.set(k, t); return t;
}
let VOICES = [];
if (window.speechSynthesis) { const lv = () => { VOICES = speechSynthesis.getVoices() || []; }; lv(); speechSynthesis.onvoiceschanged = lv; }
const toast = m => { let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.append(t); } t.textContent = m; t.hidden = false; clearTimeout(t.h); t.h = setTimeout(() => { t.hidden = true; }, 4500); };
const say = t => {
  const ss = window.speechSynthesis; if (!ss || !window.SpeechSynthesisUtterance) { toast('Audio is not supported in this browser.'); return; }
  VOICES = ss.getVoices() || VOICES;
  const v = VOICES.find(x => /^zh[-_]CN/i.test(x.lang)) || VOICES.find(x => /^zh/i.test(x.lang));
  if (VOICES.length && !v) { toast('No Chinese voice on this device. On iPhone: Settings > Accessibility > Spoken Content > Voices > Chinese.'); return; }
  const u = new SpeechSynthesisUtterance(t); u.lang = 'zh-CN'; u.rate = 0.9; if (v) u.voice = v;
  window._utt = u;                       // keep a reference: Safari can drop an utterance that gets garbage collected
  if (ss.speaking || ss.pending) ss.cancel();
  ss.resume(); ss.speak(u);
};
function save(w, sent) {
  if (deck[w]) { delete deck[w]; tomb['d:' + w] = Date.now(); persist(); return false; }
  const e = best(w); if (!e) return false;
  deck[w] = { w, t: e.t, p: e.p, d: e.d, h: e.h, sent: sent || '', due: Date.now(), iv: 0, reps: 0, added: Date.now(), mod: Date.now() };
  persist(); return true;
}


/* ---------- sync (private GitHub Gist, merged item by item) ---------- */
const GF = 'chinese-reader.json', API = 'https://api.github.com';
const gh = async (path, opt = {}) => {
  const r = await fetch(API + path, Object.assign({}, opt, { headers: { Authorization: 'token ' + st.token, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' } }));
  if (!r.ok) throw new Error(r.status === 401 ? 'GitHub rejected the token' : 'GitHub error ' + r.status);
  return r.json();
};
const setSS = t => { const el = $('#ss'); if (el) el.textContent = t; };
const sched = () => { if (!st.token) return; clearTimeout(syncTimer); syncTimer = setTimeout(syncNow, 8000); };
function mergeAll(R) {
  const T = Object.assign({}, R.tomb || {}); for (const k in tomb) T[k] = Math.max(T[k] || 0, tomb[k]);
  const m = (a, b, p) => {
    const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[k], y = b[k]; o[k] = !x ? y : !y ? x : ((y.mod || 0) > (x.mod || 0) ? y : x); }
    for (const k in o) if (T[p + k] && T[p + k] >= (o[k].mod || o[k].added || 0)) delete o[k];
    return o;
  };
  deck = m(deck, R.deck || {}, 'd:');
  const li = {}, rl = {}; lib.forEach(a => { li[a.id] = a; }); (R.lib || []).forEach(a => { rl[a.id] = a; });
  lib = Object.values(m(li, rl, 'l:'));
  for (const k in R.log || {}) log[k] = Math.max(log[k] || 0, R.log[k]);
  if (R.cfg && (R.cfg.at || 0) > (cfg.at || 0)) { cfg = Object.assign({}, cfg, R.cfg); applyCfg(); }
  tomb = T; persist();
}
async function syncNow() {
  if (!st.token || syncing) return; syncing = true; setSS('Syncing…');
  try {
    if (!st.gist) { const g = (await gh('/gists?per_page=100')).find(x => x.files && x.files[GF]); if (g) st.gist = g.id; }
    let rem = null;
    if (st.gist) { const f = (await gh('/gists/' + st.gist)).files[GF]; if (f) { try { rem = JSON.parse(f.truncated ? await (await fetch(f.raw_url)).text() : f.content); } catch (e) {} } }
    if (rem) mergeAll(rem);
    const key = o => JSON.stringify([o.deck, o.lib, o.log, o.cfg, o.tomb]), now = { v: 1, deck, lib, log, cfg, tomb }, body = JSON.stringify(now);
    if (!st.gist) st.gist = (await gh('/gists', { method: 'POST', body: JSON.stringify({ description: 'Chinese Reader sync data', public: false, files: { [GF]: { content: body } } }) })).id;
    else if (!rem || key(rem) !== key(now)) await gh('/gists/' + st.gist, { method: 'PATCH', body: JSON.stringify({ files: { [GF]: { content: body } } }) });
    st.at = Date.now(); LS.set('sync', st); setSS('Synced at ' + new Date(st.at).toLocaleTimeString());
    if (tab === 'library' && $('.tiles')) vLib(); else if (tab === 'flashcards' && $('#start')) go('flashcards');
  } catch (e) { setSS('Sync failed: ' + e.message); }
  syncing = false;
}

/* ---------- Wikipedia passage + HSK badge ---------- */
async function wikiArticle() {
  for (let i = 0; i < 6; i++) {
    const d = await (await fetch('https://zh.wikipedia.org/w/api.php?action=query&format=json&origin=*&variant=zh-cn&generator=random&grnnamespace=0&grnlimit=1&prop=extracts&explaintext=1&exchars=1200&exlimit=1')).json();
    const p = Object.values(d.query.pages)[0], t = (p.extract || '').replace(/\n*=+[^=\n]+=+\n*/g, '\n').trim();
    if ((t.match(/[\u4e00-\u9fff]/g) || []).length < 250) continue;
    const id = 'w' + p.pageid; if (!lib.some(a => a.id === id)) lib.push({ id, title: p.title, cat: 'Culture & Lifestyle', text: t, added: Date.now(), mod: Date.now(), read: false, mine: false, url: 'https://zh.wikipedia.org/wiki/' + encodeURIComponent(p.title), src: 'Wikipedia', lic: 'CC BY-SA 4.0' });
    persist(); return id;
  }
  return null;
}
const COVER = 0.93;   // reading level = lowest HSK level that covers this share of the HSK-listed words
const LVN = ['Beginner', 'Intermediate', 'Upper-intermediate', 'Advanced'], LVC = new Map();
function levelOf(text) {
  const ws = seg(text).filter(zh); if (!ws.length) return null;
  const c = [0, 0, 0, 0, 0, 0, 0, 0];                 // index = HSK 3.0 level (7 = 7-9), index 0 = not in the HSK lists
  ws.forEach(w => { const e = best(w); c[e && e.h ? e.h : 0]++; });
  const n = ws.length, listed = n - c[0]; let est = 7, acc = 0;
  for (let L = 1; L <= 7; L++) { acc += c[L]; if (listed && acc / listed >= COVER) { est = L; break; } }
  const band = est <= 2 ? 0 : est <= 4 ? 1 : est <= 6 ? 2 : 3, pct = [c[1] + c[2], c[3] + c[4], c[5] + c[6], c[7], c[0]].map(v => Math.round(v / n * 100));
  return { n, c, est, band, pct, legend: `HSK 1–2: ${pct[0]}% · 3–4: ${pct[1]}% · 5–6: ${pct[2]}% · 7+: ${pct[3]}% · not in HSK lists: ${pct[4]}%` };
}
const lvOf = a => { const k = a.id + ':' + a.text.length; if (!LVC.has(k)) LVC.set(k, levelOf(a.text)); return LVC.get(k); };
const lvHTML = l => (l ? `<span class="lvc l${l.band}" title="About ${Math.round(COVER * 100)}% of the HSK-listed words are at HSK ${l.est}${l.est === 7 ? '+' : ''} or below">HSK ≈${l.est}${l.est === 7 ? '+' : ''}</span><span class="lvbar" title="${esc(l.legend)}">${l.pct.map((p, i) => `<i class="b${i}" style="width:${p}%"></i>`).join('')}</span>` : '');


/* ---------- settings / theme ---------- */
const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255).map(v => (v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
function applyCfg() {
  const dark = cfg.theme === 'dark' || (cfg.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  const r = document.documentElement, a = ACC[cfg.accent] || ACC[0], c = dark ? a[2] : a[1];
  r.dataset.t = dark ? 'dark' : 'light'; r.style.setProperty('--ac', c); r.style.setProperty('--aci', lum(c) > .4 ? '#101418' : '#fff');
  document.body.classList.toggle('nopy', !cfg.py);
}

/* ---------- views ---------- */
const TABS = ['Library', 'Read', 'Dictionary', 'Flashcards', 'Translate', 'Settings'];
let tab = '', V = {};
function go(t) {
  t = TABS.map(x => x.toLowerCase()).includes(t) ? t : 'library';
  if (location.hash.slice(1) !== t) location.hash = t;
  tab = t; V = {}; $('#app').onclick = null; $('#app').onchange = null; document.body.classList.remove('sheet');
  $$('#nav a').forEach(a => a.setAttribute('aria-current', a.dataset.t === t ? 'page' : 'false'));
  ({ library: vLib, read: vRead, dictionary: vDict, flashcards: vCards, translate: vTrans, settings: vSet })[t]();
}
const entryHTML = (e, sent) => {
  const ch = [...e.s].length > 1 ? [...e.s].map(c => { const x = best(c); return x ? `<button class="row" style="width:auto" data-look="${c}"><span class="zh">${c}</span><span>${esc(pyj(x))}<br><span class="mut">${esc(senses(x)[0] || '')}</span></span></button>` : ''; }).join('') : '';
  return `<div class="card"><button class="back" data-back>← Results</button><div style="display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 16px"><span class="zh" style="font-size:4rem;line-height:1.2">${e.s}</span>${e.t !== e.s ? `<span class="zh mut" style="font-size:1.8rem">${e.t}</span>` : ''}</div>
  <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px"><span style="font-size:1.6rem">${esc(e.p)}</span><button aria-label="Play pronunciation" data-say="${e.s}">Play</button>${e.h ? `<span class="badge">${hsk(e)}</span>` : ''}<button class="${deck[e.s] ? 'p' : 't'}" data-save="${e.s}">${deck[e.s] ? 'In your deck' : 'Save word'}</button></div>
  <p class="lab" style="margin:16px 0 0">Meanings</p><ol class="m">${senses(e).map(x => `<li>${esc(x)}</li>`).join('')}</ol>${cl(e) ? `<p class="mut">Measure word: ${esc(cl(e))}</p>` : ''}
  ${ch ? `<p class="lab">Characters</p><div class="bar">${ch}</div>` : ''}</div>`;
};

function vRead() {
  const A = lib.find(x => x.id === LS.get('cur', null));
  if (!A) {
    const up = lib.filter(a => !a.read).sort((x, y) => y.added - x.added).slice(0, 6);
    $('#app').innerHTML = `<div class="card" style="max-width:720px;margin:12px auto"><h2 style="margin-top:0">Read</h2><p class="mut">Open a text from your library to read it here. Tap any word for its meaning and save it to your flashcards. To translate a passage you do not want to keep, use the Translate tab.</p><div class="bar"><button class="p" id="gl">Open library</button><button id="gt">Translate a passage</button></div></div>
    ${up.length ? `<p class="lab" style="max-width:720px;margin:16px auto 8px">Up next</p><div style="max-width:720px;margin:0 auto">${up.map(a => `<button class="row" data-open="${a.id}"><span style="flex:1"><span class="zh">${esc(a.zh || a.title)}</span><br><span class="mut">${esc(a.zh ? a.title : a.cat)}</span></span><span class="lvw" data-lvfor="${a.id}"></span></button>`).join('')}</div>` : ''}`;
    $('#gl').onclick = () => go('library'); $('#gt').onclick = () => go('translate');
    $('#app').onclick = e => { const b = e.target.closest('[data-open]'); if (b) openArticle(b.dataset.open); };
    ready.then(() => $$('[data-lvfor]').forEach(el => { el.innerHTML = lvHTML(lvOf(lib.find(x => x.id === el.dataset.lvfor))); })); return;
  }
  const mr = () => (A.read ? 'Read ✓ (tap to undo)' : 'Mark as read'); let SENT = [], cur = null;
  $('#app').innerHTML = `<div class="bar"><button id="bk">← Library</button><b>${esc(A.zh ? A.zh + ' · ' + A.title : A.title)}</b><span class="badge">${esc(A.cat)}</span>${A.url ? `<a href="${esc(A.url)}" target="_blank" rel="noopener">Original: ${esc(A.src || 'source')}</a>` : ''}${A.lic ? `<span class="mut">(${esc(A.lic)})</span>` : ''}<button class="t" id="et">${A.src ? 'Add full text' : 'Edit text'}</button></div>
  <div class="stick"><div class="bar tg"><button class="t" id="tp" aria-pressed="${cfg.py}">Pinyin <kbd>P</kbd></button><button class="t" id="tt" aria-pressed="${cfg.trad}">繁體 <kbd>T</kbd></button><span class="mut" id="st"></span></div><div id="panels"></div></div>
  <div class="card" id="ed" hidden style="margin:8px 0"><p class="mut" style="margin-top:0">${A.url ? `Open <a href="${esc(A.url)}" target="_blank" rel="noopener">the original</a>, copy the article text, and paste it below the summary. ` : ''}Whatever you paste here is saved with this article.</p><textarea id="ex" rows="10" aria-label="Article text" spellcheck="false"></textarea><div class="bar"><button class="p" id="sx">Save text</button><button id="cx">Cancel</button></div></div>
  <div class="card" id="lvcard" hidden style="max-width:820px;margin:8px auto"></div>
  <article id="art" class="art"></article>
  <div class="card bar" style="max-width:820px;margin:12px auto;justify-content:space-between"><span class="mut">Words you save are added to your flashcards.</span><button id="mr" class="${A.read ? 't' : 'p'}">${mr()}</button></div>`;
  const mark = () => {
    $$('.sel').forEach(x => x.classList.remove('sel')); $$('.ss').forEach(x => x.classList.remove('ss')); if (!cur) return;
    $$(`#art ruby[data-w="${cur.w}"]`).forEach(x => { if (+x.closest('.s').dataset.i === cur.i) x.classList.add('sel'); });
    const se = $(`#art .s[data-i="${cur.i}"]`); if (se) se.classList.add('ss');
  };
  const draw = async keep => {
    const prev = keep === true ? cur : null;
    $('#st').textContent = 'Loading dictionary…'; await ready; $('#st').textContent = ''; SENT = []; cur = null; panels();
    const lv = lvOf(A), lc = $('#lvcard');
    if (lv) { lc.hidden = false; lc.innerHTML = `<div class="bar" style="margin:0"><b>Text level</b>${lvHTML(lv)}<span class="mut">${LVN[lv.band]}</span></div><p class="mut" style="margin:6px 0 0">${esc(lv.legend)}. Estimated from the HSK 3.0 word lists (level 7 means 7–9): the lowest level that covers about ${Math.round(COVER * 100)}% of the HSK-listed words.</p>`; }
    $('#art').innerHTML = A.text.split(/\n+/).map(p => { const ss = sents(p); return ss.length ? '<p>' + ss.map(x => { SENT.push(x); return `<span class="s" data-i="${SENT.length - 1}">${rb(x)}</span>`; }).join('') + '</p>' : ''; }).join('');
    if (prev) { cur = prev; panels(); mark(); }   // keep the selected word and sentence translation when only the script changes
  };
  function panels() {
    document.body.classList.toggle('sheet', !!cur);
    if (!cur) { $('#panels').innerHTML = ''; return; }
    const e = cur.e, s = SENT[cur.i];
    $('#panels').innerHTML = `<div class="pn"><span class="lab">Sentence</span><span id="sen" style="flex:1">${esc(cur.en || 'Translating…')}</span><button data-say="${esc(s)}" aria-label="Play sentence">Play</button></div>
    <div class="pn w"><span class="zh" style="font-size:2rem">${cfg.trad && e ? e.t : cur.w}</span><span style="font-size:1.2rem">${e ? esc(pyj(e)) : ''}</span>${e && e.h ? `<span class="badge">${hsk(e)}</span>` : ''}
    <span style="flex:1;min-width:200px">${e ? esc(senses(e).slice(0, 3).join('; ')) : 'No dictionary entry found'}</span>
    <button data-say="${cur.w}" aria-label="Play word">Play</button>${e ? `<button class="p" data-save="${cur.w}">${deck[cur.w] ? 'Saved ✓' : 'Save word'}</button><a href="#dictionary" data-look="${cur.w}">Full entry</a>` : ''}<button data-close aria-label="Close">✕</button></div>`;
  }
  async function pick(w, i) {
    cur = { w, i, e: best(w), en: '' }; panels(); mark();
    const en = await tr(SENT[i]); if (cur && cur.i === i) { cur.en = en; const el = $('#sen'); if (el) el.textContent = en; }
  }
  $('#bk').onclick = () => go('library');
  $('#et').onclick = () => { const e = $('#ed'); e.hidden = !e.hidden; if (!e.hidden) { $('#ex').value = A.text; $('#ex').focus(); } };
  $('#cx').onclick = () => { $('#ed').hidden = true; };
  $('#sx').onclick = () => { const t = $('#ex').value.trim(); if (!t) return; A.text = t; A.mod = Date.now(); persist(); $('#ed').hidden = true; draw(); };
  $('#mr').onclick = () => { A.read = !A.read; A.readAt = A.mod = Date.now(); persist(); $('#mr').textContent = mr(); $('#mr').className = A.read ? 't' : 'p'; };
  $('#tp').onclick = () => { cfg.py = !cfg.py; cfg.at = Date.now(); persist(); applyCfg(); $('#tp').setAttribute('aria-pressed', cfg.py); };
  $('#tt').onclick = () => { cfg.trad = !cfg.trad; cfg.at = Date.now(); persist(); $('#tt').setAttribute('aria-pressed', cfg.trad); draw(true); };
  $('#art').onclick = e => { const r = e.target.closest('ruby.w'); if (r) pick(r.dataset.w, +r.closest('.s').dataset.i); };
  $('#panels').onclick = e => {
    const sv = e.target.closest('[data-save]'), cl_ = e.target.closest('[data-close]');
    if (sv) { save(sv.dataset.save, SENT[cur.i]); panels(); $$(`#art ruby[data-w="${sv.dataset.save}"]`).forEach(x => x.classList.toggle('sv', !!deck[sv.dataset.save])); }
    if (cl_) { cur = null; panels(); $$('.sel,.ss').forEach(x => x.classList.remove('sel', 'ss')); }
  };
  V.key = e => { if (e.key === 'p') $('#tp').click(); else if (e.key === 't') $('#tt').click(); else if (e.key === 'Escape') $('[data-close]') && $('[data-close]').click(); };
  draw();
}

const openArticle = id => { const a = lib.find(x => x.id === id); LS.set('text', a.text); LS.set('cur', id); go('read'); };
const inCat = (a, n) => (n === 'My texts' ? a.mine : a.cat === n);
const pasteHTML = def => `<div class="card" id="pf" hidden style="margin:12px 0"><div class="bar"><input id="pt" class="inp" placeholder="Title (optional)" aria-label="Title"><select id="pc" aria-label="Category">${CATS.map(c => `<option${c[0] === def ? ' selected' : ''}>${esc(c[0])}</option>`).join('')}</select></div>
  <textarea id="px" rows="6" aria-label="Chinese text" placeholder="Paste Chinese text here" spellcheck="false"></textarea><div class="bar"><button class="p" id="ps">Save and open</button><button id="pcx">Cancel</button></div></div>`;
function bindPaste() {
  $('#np').onclick = () => { const f = $('#pf'); f.hidden = !f.hidden; if (!f.hidden) $('#px').focus(); };
  $('#pcx').onclick = () => { $('#pf').hidden = true; };
  $('#ps').onclick = () => {
    const t = $('#px').value.trim(); if (!t) { $('#px').focus(); return; }
    const id = 'u' + Date.now().toString(36); lib.push({ id, title: $('#pt').value.trim() || [...t].slice(0, 12).join(''), cat: $('#pc').value, text: t, added: Date.now(), mod: Date.now(), read: false, mine: true });
    persist(); openArticle(id);
  };
}
function vLib() {
  $('#app').innerHTML = `<div class="bar" style="justify-content:space-between"><h1 style="margin:0;font-size:1.8rem">Library</h1><span class="bar" style="margin:0"><button id="rw">Random Wikipedia article</button><button class="p" id="np">+ Paste a text</button></span></div><p class="mut" id="fs"></p>${pasteHTML('My texts')}
  <div class="tiles">${CATS.map(([n, a, b], i) => { const it = lib.filter(x => inCat(x, n)), r = it.filter(x => x.read).length;
    return `<button class="tile t${i}" data-cat="${esc(n)}" style="--a:${a};--b:${b};--img:url(img/${slug(n)}.jpg)"><span class="sheen"></span><span class="tc"><span class="tn">${esc(n)}</span><span>${it.length} article${it.length === 1 ? '' : 's'} · ${it.length - r} unread</span><span class="pb"><i style="width:${it.length ? r / it.length * 100 : 0}%"></i></span></span><span class="arr" aria-hidden="true">↗</span></button>`; }).join('')}</div>`;
  bindPaste(); $('.tiles').onclick = e => { const t = e.target.closest('.tile'); if (t) vList(t.dataset.cat); };
  $('#rw').onclick = async () => { $('#fs').textContent = 'Fetching a Wikipedia article…'; try { const id = await wikiArticle(); id ? openArticle(id) : ($('#fs').textContent = 'No suitable article found, try again.'); } catch (e) { $('#fs').textContent = 'Wikipedia request failed.'; } };
}
function vList(name) {
  let f = 'all', lf = 'all', so = 'new';
  const draw = async () => {
    await ready; const est = a => (lvOf(a) || { est: 0 }).est;
    const it = lib.filter(a => inCat(a, name) && (f === 'all' || (f === 'read') === a.read) && (lf === 'all' || (lvOf(a) || { band: -1 }).band === +lf))
      .sort((x, y) => (so === 'new' ? y.added - x.added : so === 'easy' ? est(x) - est(y) : est(y) - est(x)));
    $('#app').innerHTML = `<div class="bar"><button id="bk">← Library</button><h1 style="margin:0;font-size:1.6rem;flex:1">${esc(name)}</h1>${['all', 'unread', 'read'].map(k => `<button class="t" data-f="${k}" aria-pressed="${f === k}">${k[0].toUpperCase() + k.slice(1)}</button>`).join('')}<select id="lvs" aria-label="Filter by level"><option value="all">All levels</option>${LVN.map((n, i) => `<option value="${i}"${String(lf) === String(i) ? ' selected' : ''}>${['HSK 1–2', 'HSK 3–4', 'HSK 5–6', 'HSK 7+'][i]} · ${n}</option>`).join('')}</select><select id="srt" aria-label="Sort"><option value="new"${so === 'new' ? ' selected' : ''}>Newest first</option><option value="easy"${so === 'easy' ? ' selected' : ''}>Easiest first</option><option value="hard"${so === 'hard' ? ' selected' : ''}>Hardest first</option></select><button class="p" id="np">+ Paste a text</button></div>${pasteHTML(name)}
    ${it.length ? it.map(a => `<div class="card ar" data-id="${a.id}"><button class="ttl" data-open="${a.id}"><span class="zh">${esc(a.zh || a.title)}</span><span class="mut">${a.zh ? esc(a.title) : esc([...(a.text.startsWith(a.title) ? a.text.slice(a.title.length) : a.text).trim()].slice(0, 36).join('')) + '…'}</span></button><span class="lvw">${lvHTML(lvOf(a))}</span>
      ${a.src ? `<span class="badge">${esc(a.src)}</span>` : a.sample ? '<span class="badge">Sample</span>' : a.mine ? '<span class="badge">Yours</span>' : ''}<button class="${a.read ? 'p' : 't'}" data-rd="${a.id}">${a.read ? 'Read ✓' : 'Mark read'}</button>
      <select data-mv="${a.id}" aria-label="Move to category">${CATS.filter(c => c[0] !== 'My texts').map(c => `<option${c[0] === a.cat ? ' selected' : ''}>${esc(c[0])}</option>`).join('')}</select><button data-del="${a.id}" aria-label="Delete ${esc(a.title)}">✕</button></div>`).join('') : '<p class="mut">Nothing here yet. Paste a text to add one.</p>'}`;
    bindPaste(); $('#bk').onclick = vLib; $('#lvs').onchange = e => { lf = e.target.value; draw(); }; $('#srt').onchange = e => { so = e.target.value; draw(); };
  };
  $('#app').onclick = e => {
    const g = k => { const t = e.target.closest(`[data-${k}]`); return t && t.dataset[k]; };
    if (g('f')) { f = g('f'); draw(); } else if (g('open')) openArticle(g('open'));
    else if (g('rd')) { const a = lib.find(x => x.id === g('rd')); a.read = !a.read; a.readAt = a.mod = Date.now(); persist(); draw(); }
    else if (g('del') && confirm('Delete this text?')) { tomb['l:' + g('del')] = Date.now(); lib = lib.filter(x => x.id !== g('del')); persist(); draw(); }
  };
  $('#app').onchange = e => { const t = e.target.closest('[data-mv]'); if (t) { const a = lib.find(x => x.id === t.dataset.mv); a.cat = t.value; a.mod = Date.now(); persist(); draw(); } };
  draw();
}

function vDict(w0) {
  $('#app').innerHTML = `<input type="search" id="q" placeholder="Search characters, pinyin or English" aria-label="Search the dictionary" autocomplete="off" autocapitalize="off" spellcheck="false">
  <p class="mut" id="cnt"></p><div class="grid" data-m="list"><div id="list"></div><div id="ent"></div></div>`;
  let res = [];
  const show = (e, open) => { $('#ent').innerHTML = entryHTML(e); $$('#list .row').forEach(r => r.classList.toggle('on', r.dataset.k === e.s + '|' + e.p)); if (open) { $('.grid').dataset.m = 'entry'; window.scrollTo(0, 0); } };
  let tok = 0;
  const search = async (q, open) => {
    const my = ++tok; $('.grid').dataset.m = 'list'; q = q.trim(); if (!q) { res = []; $('#list').innerHTML = ''; $('#ent').innerHTML = ''; $('#cnt').textContent = ''; return; }
    await ready; let r;
    if (zh(q)) { const s = S[q] || S[TR[q]] || []; r = [...s, ...L.filter(e => (e.s.startsWith(q) || e.t.startsWith(q)) && !s.includes(e))].sort((x, y) => score(x) - score(y) || x.s.length - y.s.length); }
    else {
      const by = (x, y) => score(x) - score(y) || x.s.length - y.s.length, g = [[], [], []];
      const { tonal, key } = pyKey(q), f = e => e.p.toLowerCase().replace(/ /g, '');
      if (/^[a-zü:v0-9\s'āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+$/i.test(q)) {
        if (tonal) { g[0] = L.filter(e => f(e) === key); g[2] = L.filter(e => f(e) !== key && f(e).startsWith(key)); }
        else { const k = tl(key); g[0] = L.filter(e => e.k === k); g[2] = L.filter(e => e.k !== k && e.k.startsWith(k)); }
      }
      if (!/\d/.test(q)) { const ql = q.toLowerCase(), ex = new RegExp('(^|/)(to )?' + ql.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(/|$| \\()', 'i');
        g[1] = L.filter(e => ex.test(e.d)).sort(by).concat(L.filter(e => !ex.test(e.d) && e.d.toLowerCase().includes(ql)).sort(by)); }
      r = [...new Set([...g[0].sort(by), ...g[1], ...g[2].sort(by)])];
    }
    if (my !== tok) return; res = r.slice(0, 40);
    $('#cnt').textContent = r.length ? `${r.length} result${r.length > 1 ? 's' : ''}` + (r.length > 40 ? ' (showing 40)' : '') : 'No results. Try characters, pinyin without tones, or an English word.';
    $('#list').innerHTML = res.map((e, i) => `<button class="row" data-i="${i}" data-k="${e.s}|${e.p}"><span style="flex:1"><span class="zh">${e.s}</span> <span class="mut">${esc(pyj(e))}</span><br><span class="mut">${esc(senses(e)[0] || '')}</span></span>${e.h ? `<span class="badge">${hsk(e)}</span>` : ''}${deck[e.s] ? '✓' : ''}</button>`).join('');
    if (res[0]) show(res[0], open); else $('#ent').innerHTML = '';
  };
  const q = $('#q'); q.oninput = () => search(q.value).catch(err => console.error('search', err));
  $('#list').onclick = e => { const b = e.target.closest('.row'); if (b) show(res[+b.dataset.i], true); };
  V.look = w => { q.value = w; search(w, true); };
  if (w0) V.look(w0); else q.focus();
  V.key = e => { if (e.key === '/') { e.preventDefault(); q.focus(); } };
}

function vCards() {
  const day = t => { const x = new Date(t); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); }, today = day(Date.now());
  let co = 0;
  const cal = off => {
    const now = new Date(), m = new Date(now.getFullYear(), now.getMonth() + off, 1), nd = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
    let cells = '<i></i>'.repeat((m.getDay() + 6) % 7);
    for (let d = 1; d <= nd; d++) {
      const x = new Date(m.getFullYear(), m.getMonth(), d), k = day(x), n = log[k] || 0, lv = x > now ? 'f' : n === 0 ? 0 : n <= 10 ? 1 : n <= 20 ? 2 : 3;
      cells += `<div class="cd l${lv}${k === today ? ' td' : ''}" title="${n} cards reviewed">${d}</div>`;
    }
    return `<div class="card"><div class="bar" style="justify-content:space-between;margin-top:0"><b style="font-size:1.2rem">${m.toLocaleString('en', { month: 'long', year: 'numeric' })}</b><span><button aria-label="Previous month" data-cm="-1">‹</button> <button aria-label="Next month" data-cm="1">›</button></span></div>
      <div class="cg">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(w => `<span class="lab" style="text-align:center">${w}</span>`).join('')}${cells}</div>
      <div class="mut" style="display:flex;align-items:center;gap:6px;margin-top:12px">Fewer <span class="cd l0 sq"></span><span class="cd l1 sq"></span><span class="cd l2 sq"></span><span class="cd l3 sq"></span> More</div></div>`;
  };
  const forecast = () => {
    const v = [...Array(7)].map((_, i) => { const x = new Date(); x.setDate(x.getDate() + i); const k = day(x);
      return [i ? x.toLocaleString('en', { weekday: 'short' }) : 'Today', Object.values(deck).filter(c => (i ? day(c.due) === k : c.due <= Date.now() || day(c.due) === k)).length]; }), mx = Math.max(1, ...v.map(a => a[1]));
    return `<div class="card"><p class="lab">Due over the next 7 days</p><div style="display:flex;gap:8px;align-items:flex-end;height:150px">${v.map(([l, n], i) => `<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:4px"><b>${n}</b><div style="width:100%;max-width:36px;height:${Math.max(4, n / mx * 90)}px;border-radius:8px 8px 3px 3px;background:${i ? 'color-mix(in srgb,var(--ac) 45%,var(--card))' : 'var(--ac)'}"></div><span class="mut">${l}</span></div>`).join('')}</div></div>`;
  };
  const due = () => Object.values(deck).filter(c => c.due <= Date.now()).sort((a, b) => a.due - b.due);
  const LAD = [1, 3, 7, 14, 30, 60, 120, 240], nextIv = c => LAD[Math.min(c.reps, LAD.length - 1)];
  const fmt = d => (d === 0 ? '10 min' : d + (d === 1 ? ' day' : ' days'));
  function home() {
    const all = Object.values(deck), n = due().length; let streak = 0, d = new Date();
    if (!log[day(d)]) d.setDate(d.getDate() - 1);
    while (log[day(d)]) { streak++; d.setDate(d.getDate() - 1); }
    $('#app').innerHTML = `<div class="card"><p class="lab">Ready to review</p><h2 style="margin:0">${n} due</h2><p class="mut">${all.length ? 'Cards you save from the reader or dictionary appear here.' : 'Your deck is empty. Save words from the Read or Dictionary tab.'}</p><button class="p" id="start" ${n ? '' : 'disabled'}>Start review <kbd>Enter</kbd></button></div>
    <div class="dash" style="margin-top:12px">${cal(co)}<div><div class="stats" style="grid-template-columns:1fr 1fr;margin-top:0"><div class="card"><span class="lab">Streak</span><b>${streak} day${streak === 1 ? '' : 's'}</b></div><div class="card"><span class="lab">Words in deck</span><b>${all.length}</b></div><div class="card"><span class="lab">Learning</span><b>${all.filter(c => c.iv < 21).length}</b></div><div class="card"><span class="lab">Reviewed today</span><b>${log[today] || 0}</b></div></div>${forecast()}</div></div>`;
    $('#app').onclick = e => { const t = e.target.closest('[data-cm]'); if (t) { co += +t.dataset.cm; home(); } };
    const b = $('#start'); if (b) b.onclick = () => review().catch(err => console.error('review', err)); V.key = e => { if (e.key === 'Enter' && b && !b.disabled) review(); };
  }
  async function review() {
    await ready; const q = due(); let i = 0, flip = false, sT = false, sS = false;
    const draw = () => {
      if (i >= q.length) { home(); return; }
      const c = q[i], e = best(c.w) || { p: c.p, d: c.d, h: c.h, s: c.w, t: c.t }, front = cfg.front === 'trad' ? c.t : c.w, other = cfg.front === 'trad' ? c.w : c.t;
      const ivs = [fmt(0), fmt(nextIv(c))];
      $('#app').innerHTML = `<div class="bar"><button id="end" aria-label="End session">✕</button><span class="mut">Card ${i + 1} of ${q.length}</span></div>
      <div class="card fc" id="card"><div style="width:100%;display:flex;justify-content:space-between">${c.h ? `<span class="badge">${hsk(c)}</span>` : '<span></span>'}<span class="mut">Review</span></div>
      <div class="zh big">${front}</div>
      ${flip ? `<div style="font-size:1.6rem">${esc(c.p)}</div><div style="width:100%;text-align:left"><ol class="m">${senses(c).map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>${other !== front ? `<div class="zh mut" style="font-size:1.6rem">${other}</div>` : ''}${c.sent ? `<div class="art" style="font-size:1.2rem;line-height:2.4;text-align:left">${rb(c.sent, false)}</div>` : ''}`
        : `${sT ? `<div class="zh" style="font-size:2.2rem">${other}</div>` : '<button id="bt" class="t">Show ' + (cfg.front === 'trad' ? 'simplified' : 'traditional') + ' <kbd>T</kbd></button>'}${c.sent ? (sS ? `<div class="art" style="font-size:1.2rem;line-height:2.4;text-align:left">${rb(c.sent, false)}</div>` : '<button id="bs" class="t">Show in a sentence <kbd>S</kbd></button>') : ''}<span class="mut" style="margin-top:auto">Space to flip</span>`}</div>
      ${flip ? `<div class="bar" style="justify-content:center"><button class="bad" data-g="0">Forgot · ${ivs[0]} <kbd>1</kbd></button><button class="p" data-g="1">Understood · ${ivs[1]} <kbd>2</kbd></button></div>` : '<div class="bar" style="justify-content:center"><button id="fl" class="p">Flip card</button></div>'}`;
      $('#end').onclick = home; if ($('#bt')) $('#bt').onclick = () => { sT = true; draw(); }; if ($('#bs')) $('#bs').onclick = () => { sS = true; draw(); };
      if ($('#fl')) $('#fl').onclick = () => { flip = true; draw(); }; $('#card').onclick = e => { if (!e.target.closest('button')) { flip = !flip; draw(); } };
      $$('[data-g]').forEach(b => b.onclick = () => grade(+b.dataset.g));
    };
    const grade = g => {
      const c = deck[q[i].w]; if (!c) return;
      if (g) { c.iv = nextIv(c); c.reps++; c.due = Date.now() + c.iv * 864e5; } else { c.reps = 0; c.iv = 0; c.due = Date.now() + 6e5; }
      c.mod = Date.now(); log[today] = (log[today] || 0) + 1; persist(); i++; flip = sT = sS = false; draw();
    };
    V.key = e => { if (e.key === ' ') { e.preventDefault(); flip = !flip; draw(); } else if (flip && e.key === '1') grade(0); else if (flip && e.key === '2') grade(1);
                   else if (e.key === 't' && !flip) { sT = true; draw(); } else if (e.key === 's' && !flip) { sS = true; draw(); } };
    draw();
  }
  home();
}

function vTrans() {
  $('#app').innerHTML = `<textarea id="in" rows="5" aria-label="Chinese text" placeholder="Paste simplified Chinese here" spellcheck="false"></textarea>
  <div class="bar"><button class="p" id="go">Translate <kbd>Ctrl+Enter</kbd></button><span class="mut" id="st"></span></div>
  <div class="stick"><div class="bar tg"><button class="t" id="tp" aria-pressed="${cfg.py}">Pinyin <kbd>P</kbd></button><button class="t" id="tt" aria-pressed="${cfg.trad}">繁體 <kbd>T</kbd></button><button class="t" id="te" aria-pressed="${cfg.en !== false}">English <kbd>E</kbd></button></div></div><div id="out"></div>`;
  const inp = $('#in'); inp.value = LS.get('ttext', ''); let run = 0;
  const flags = () => { $('#out').classList.toggle('noen', cfg.en === false); $('#te').setAttribute('aria-pressed', cfg.en !== false); };
  const draw = async () => {
    const my = ++run; $('#st').textContent = 'Loading dictionary…'; await ready; const t = inp.value; LS.set('ttext', t);
    const ss = t.split(/\n+/).flatMap(sents);
    $('#out').innerHTML = ss.map((x, i) => `<div class="card sc"><div class="art" style="margin:0;font-size:1.5rem;line-height:2.5">${rb(x)}</div><button data-say="${esc(x)}" aria-label="Play sentence">Play</button><p class="en" data-i="${i}">Translating…</p></div>`).join(''); flags();
    for (let i = 0; i < ss.length; i++) {
      if (my !== run) return; $('#st').textContent = `Translating ${i + 1} of ${ss.length}…`;
      const en = await tr(ss[i]); const el = $(`#out .en[data-i="${i}"]`); if (el) el.textContent = en;
    }
    if (my === run) $('#st').textContent = ss.length ? 'Done' : '';
  };
  $('#go').onclick = draw;
  $('#tp').onclick = () => { cfg.py = !cfg.py; cfg.at = Date.now(); persist(); applyCfg(); $('#tp').setAttribute('aria-pressed', cfg.py); };
  $('#tt').onclick = () => { cfg.trad = !cfg.trad; cfg.at = Date.now(); persist(); $('#tt').setAttribute('aria-pressed', cfg.trad); draw(); };
  $('#te').onclick = () => { cfg.en = cfg.en === false; cfg.at = Date.now(); persist(); flags(); };
  inp.onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); draw(); } };
  V.key = e => { if (e.key === 'p') $('#tp').click(); else if (e.key === 't') $('#tt').click(); else if (e.key === 'e') $('#te').click(); };
  flags(); if (inp.value) draw();
}

function vSet() {
  const dl = (name, data) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = name; a.click(); };
  $('#app').innerHTML = `<div class="card" style="max-width:640px"><h2 style="margin-top:0">Settings</h2>
  <p class="lab">Theme</p><div class="bar">${['auto', 'light', 'dark'].map(t => `<button class="t" data-th="${t}" aria-pressed="${cfg.theme === t}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div>
  <p class="lab">Accent colour</p><div class="bar">${ACC.map((a, i) => `<button class="sw" data-ac="${i}" aria-label="${a[0]}" aria-pressed="${cfg.accent === i}" style="background:${a[1]};border:3px solid ${cfg.accent === i ? 'var(--ink)' : 'transparent'}"></button>`).join('')}</div>
  <p class="lab">Flashcard front shows</p><div class="bar"><button class="t" data-fr="simp" aria-pressed="${cfg.front === 'simp'}">Simplified</button><button class="t" data-fr="trad" aria-pressed="${cfg.front === 'trad'}">Traditional</button></div>
  <p class="lab">Backup</p><div class="bar"><button id="ex">Export deck</button><label class="mut">Import <input type="file" id="im" accept=".json"></label></div>
  <p class="mut">Your deck is stored in this browser. Export a backup now and then, and to move it to another device.</p>
  <p class="mut">Dictionary: CC-CEDICT (CC BY-SA 4.0). HSK levels: complete-hsk-vocabulary (MIT).</p></div>
  <div class="card" style="max-width:640px;margin-top:16px"><h2 style="margin-top:0">Sync across devices</h2>
  <p class="mut">Free, using a private GitHub Gist. <a href="https://github.com/settings/tokens/new?scopes=gist&description=Chinese%20Reader" target="_blank" rel="noopener">Create a token</a>, tick only “gist”, and paste it here on each device. It stays in this browser only.</p>
  ${st.token ? '<p>Connected to GitHub.</p>' : '<div class="bar"><input id="tk" type="password" class="inp" placeholder="GitHub token (starts with ghp_)" autocomplete="off" aria-label="GitHub token"><button class="p" id="sv">Connect and sync</button></div>'}
  <div class="bar">${st.token ? '<button class="p" id="sn">Sync now</button><button id="dc">Disconnect</button>' : ''}<span class="mut" id="ss">${st.token ? (st.at ? 'Last sync ' + new Date(st.at).toLocaleString() : 'Not synced yet') : ''}</span></div></div>`;
  $('#app').onclick = e => {
    const t = e.target.closest('[data-th],[data-ac],[data-fr]'); if (!t) return;
    if (t.dataset.th) cfg.theme = t.dataset.th; if (t.dataset.ac) cfg.accent = +t.dataset.ac; if (t.dataset.fr) cfg.front = t.dataset.fr;
    cfg.at = Date.now(); persist(); applyCfg(); vSet();
  };
  if ($('#sv')) $('#sv').onclick = () => { const t = $('#tk').value.trim(); if (!t) { $('#tk').focus(); return; } st = { token: t }; LS.set('sync', st); syncNow().then(() => { if (st.at) vSet(); }); };
  if ($('#sn')) $('#sn').onclick = syncNow;
  if ($('#dc')) $('#dc').onclick = () => { st = {}; LS.set('sync', st); vSet(); };
  $('#ex').onclick = () => dl('chinese-reader-backup.json', JSON.stringify({ deck, log, cfg, lib }));
  $('#im').onchange = async e => { try { const d = JSON.parse(await e.target.files[0].text()); deck = Object.assign(deck, d.deck || {}); log = Object.assign(log, d.log || {}); (d.lib || []).forEach(a => { const i = lib.findIndex(x => x.id === a.id); if (i < 0) lib.push(a); else if ((a.mod || 0) > (lib[i].mod || 0)) lib[i] = a; }); persist(); alert('Imported ' + Object.keys(d.deck || {}).length + ' words and ' + (d.lib || []).length + ' texts.'); } catch (x) { alert('That file could not be read.'); } };
}

/* ---------- boot ---------- */
document.addEventListener('click', e => {
  const sy = e.target.closest('[data-say]'); if (sy) { say(sy.dataset.say); return; }
  if (e.target.closest('[data-back]')) { const g = $('.grid'); if (g) { g.dataset.m = 'list'; window.scrollTo(0, 0); } return; }
  const sv = e.target.closest('[data-save]');
  if (sv && tab === 'dictionary') { save(sv.dataset.save); const b = $('#q'); const e2 = best(sv.dataset.save); $('#ent').innerHTML = entryHTML(e2); return; }
  const lk = e.target.closest('[data-look]');
  if (lk) { e.preventDefault(); if (tab !== 'dictionary') { go('dictionary'); } V.look ? V.look(lk.dataset.look) : vDict(lk.dataset.look); }
});
document.addEventListener('keydown', e => {
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
  if (V.key) V.key(e);
});
const NI = { library: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
  read: '<path d="M4 5h6a2 2 0 012 2v12a2 2 0 00-2-2H4z"/><path d="M20 5h-6a2 2 0 00-2 2v12a2 2 0 012-2h6z"/>', dictionary: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4-4"/>',
  flashcards: '<rect x="4" y="7" width="13" height="11" rx="2"/><path d="M8 4h12v11"/>', translate: '<path d="M4 6h10M9 4v2M6 6c1 4 4 7 8 8M12 6c-1 4-4 7-8 8"/><path d="M14 20l4-9 4 9M15.5 17h5"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>' };
$('#nav').innerHTML = TABS.map(n => { const k = n.toLowerCase(); return `<a href="#${k}" data-t="${k}"><svg class="ni" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${NI[k]}</svg><span>${n}</span></a>`; }).join('');
window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h !== tab) go(h); });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyCfg);
applyCfg(); go(location.hash.slice(1));
document.addEventListener('visibilitychange', () => { if (!document.hidden) syncNow(); });
if (st.token) syncNow();
window.CR = { ready, go, levelOf, toSimp, seg, best, rb, deck: () => deck, lib: () => lib, log: () => log, cfg: () => cfg, save, syncNow, persist, tomb: () => tomb,
              set: (k, v) => { cfg[k] = v; cfg.at = Date.now(); persist(); } };
})();
