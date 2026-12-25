{
const $ = i => document.getElementById(i);
const KEY = 'half-bread-v1', calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- 把剧本变成一条条指令 ---------- */
const compile = src => {
  const out = [], stack = [];
  const push = o => out.push(o) - 1;
  let letter = null;
  for (const raw of src.split('\n')) {
    const s = raw.trim(); if (!s) continue;
    let m;
    if (letter && !/^@(if|else|\/if|\/letter)/.test(s)) { push({ op: 'lt', v: s }); continue; }
    if (s.startsWith('## ')) push({ op: 'chap', v: s.slice(3) });
    else if (s === '?') { stack.push({ k: '?', at: push({ op: 'choice', opts: [] }), ends: [], open: false }); }
    else if (s === '/?') { const c = stack.pop(); if (c.open) c.ends.push(push({ op: 'jump' })); c.ends.forEach(i => out[i].to = out.length); }
    else if (stack.at(-1)?.k === '?' && (m = s.match(/^([-~!])\s*(.+)$/))) {
      const c = stack.at(-1); if (c.open) c.ends.push(push({ op: 'jump' })); c.open = m[1] !== '~';
      out[c.at].opts.push({ t: m[2], k: m[1], to: out.length });
    }
    else if ((m = s.match(/^@if (\w+)/))) stack.push({ k: 'if', at: push({ op: 'if', v: m[1] }) });
    else if (s === '@else') { const c = stack.at(-1); c.j = push({ op: 'jump' }); out[c.at].to = out.length; }
    else if (s === '@/if') { const c = stack.pop(); out[c.j ?? c.at].to = out.length; }
    else if (s === '@letter') { letter = 1; push({ op: 'letter' }); }
    else if (s === '@/letter') { letter = null; push({ op: 'endletter' }); }
    else if (s[0] === '@') { const [op, ...a] = s.slice(1).split(' '); push({ op, v: a.join(' ') }); }
    else if ((m = s.match(/^([^:\s「」]{1,4})(?:\((\w+)\))?:\s*(.+)$/)) && CAST[m[1]]) push({ op: 'say', who: m[1], face: m[2] || 'normal', v: m[3] });
    else push({ op: 'say', who: '', v: s });
  }
  return out;
};
const code = compile(STORY), chapters = code.filter(c => c.op === 'chap').map(c => c.v);
const GAP = (() => { const i = code.findIndex(c => c.op === 'gap'); return i / code.length * 100; })();

/* ---------- 状态与存档 ---------- */
const fresh = () => ({ pc: 0, vars: {}, clues: [], log: [], bg: 'room', cg: '', show: [], faces: {}, cat: false, amb: 'none', mus: 'off', chap: '', gap: 0, knit: 0, infer: [], place: '' });
let S = fresh(), opt = { vol: 80, speed: 30 }, waiting = null, typing = 0, full = '', auto = false, autoT = 0, busy = false, waitT = 0, letterAt = 0, letterText = [], who = '', playing = false;
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ s: S, opt, v: code.length })); } catch (e) { /* 存不了也能玩 */ } };
// 剧本改过以后，旧存档的位置对不上，就回到当时那一章的开头
const revive = o => {
  if (!o.s) return null; if (o.v === code.length) return o.s;
  const i = code.findIndex(c => c.op === 'chap' && c.v === o.s.chap);
  return i < 0 ? null : { ...fresh(), ...o.s, pc: i, cg: '', show: [], faces: {}, gap: i / code.length * 100 > GAP ? 1 : 0 };
};
const saved = load(); if (saved.opt) opt = { ...opt, ...saved.opt };

/* ---------- 画面 ---------- */
let rainOn = false;
const setBg = n => { S.bg = n; Art.put($('bg'), Art.bg(n)); };
const setCg = n => { S.cg = n === 'off' ? '' : n; $('cg').hidden = !S.cg; if (S.cg) Art.put($('cg'), Art.cg(S.cg)); else Art.clear($('cg')); $('cast').hidden = $('cat').hidden = !!S.cg; if (!S.cg) drawCat(); };
const spriteFor = c => S.show.find(n => n.split('-')[0] === c) || '';
const drawCast = active => {
  const box = $('cast'), names = S.show;
  for (const d of [...box.children]) if (!names.includes(d.dataset.n)) d.remove();
  names.forEach((n, i) => {
    let d = [...box.children].find(x => x.dataset.n === n);
    const f = S.faces[n] || 'normal';
    if (!d) { d = document.createElement('div'); d.dataset.n = n; box.append(d); }
    if (d.dataset.f !== f) { d.dataset.f = f; Art.put(d, Art.ch(n, f)); }
    const w = innerWidth, off = names.length < 2 ? (w > 900 ? 0 : w > 640 ? 40 : 0) : Math.min(w * .235, 250) * (i ? 1 : -1);
    d.style.setProperty('--x', off + 'px');
    d.classList.toggle('dim', names.length > 1 && !!active && active !== n);
    d.style.zIndex = active === n ? 2 : 1;
  });
};
const drawCat = (face = 'normal', on = false) => { const c = $('cat'); c.hidden = !S.cat || !!S.cg; if (!S.cat) return; if (c.dataset.f !== face) { c.dataset.f = face; Art.put(c, Art.ch('cat', face)); } c.classList.toggle('on', on); };
const thread = () => {
  const p = Math.min(100, S.pc / code.length * 100), g0 = GAP, g1 = GAP + 5;
  $('ta').style.width = (S.gap ? g0 : p) + '%';
  $('tb').style.left = g1 + '%'; $('tb').style.width = S.gap ? Math.max(0, p - g1) + '%' : 0;
  $('tk').style.left = g0 + '%'; $('tk').style.width = S.knit ? g1 - g0 + '%' : 0;
  $('needle').style.left = `calc(${S.gap && p < g1 ? g1 : p}% - ${p > 97 ? 30 : 0}px)`;
};
const measure = () => { if (!$('box').hidden) $('game').style.setProperty('--boxh', $('box').offsetHeight + 'px'); };
const stage = () => { setBg(S.bg); drawCast(); setCg(S.cg || 'off'); drawCat(); Sound.amb(S.amb); Sound.music(S.mus); rainOn = S.amb === 'rain'; $('place').textContent = S.chap; $('bar').hidden = false; thread(); };

const cv = $('rain'), cx = cv.getContext('2d'); let drops = [];
const size = () => { cv.width = innerWidth; cv.height = innerHeight; drops = Array.from({ length: Math.min(120, innerWidth / 7 | 0) }, () => [Math.random() * cv.width, Math.random() * cv.height, 9 + Math.random() * 9]); measure(); if (playing) drawCast(who); };
let rained = false;
const rain = () => {
  if (rainOn && !S.cg) { cx.clearRect(0, 0, cv.width, cv.height); cx.strokeStyle = 'rgba(214,232,236,.34)'; cx.lineWidth = 1.4; cx.beginPath(); for (const d of drops) { cx.moveTo(d[0], d[1]); cx.lineTo(d[0] - d[2] * .16, d[1] + d[2] * 1.7); if (!calm) { d[1] += d[2]; d[0] -= d[2] * .1; if (d[1] > cv.height) { d[1] = -30; d[0] = Math.random() * cv.width * 1.1; } } } cx.stroke(); rained = true; }
  else if (rained) { cx.clearRect(0, 0, cv.width, cv.height); rained = false; }
  requestAnimationFrame(rain);
};

/* ---------- 文字 ---------- */
let toastT; const toast = (a, b) => { const t = $('toast'); t.textContent = ''; const h = document.createElement('b'); h.textContent = a; t.append(h, b || ''); t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3600); };
const finish = () => { clearInterval(typing); typing = 0; $('text').textContent = full; $('next').classList.add('on'); if (auto) autoT = setTimeout(advance, 900 + full.length * 85); };
const type = t => {
  clearInterval(typing); clearTimeout(autoT); full = t; $('next').classList.remove('on');
  if (opt.speed >= 60 || calm) return finish();
  // 先占好整段的位置，字一个个显出来，换行不会跳
  const p = $('text'), a = document.createElement('span'), b = document.createElement('span'); b.style.opacity = 0; b.textContent = t; p.replaceChildren(a, b);
  let i = 0, last = performance.now();
  typing = setInterval(() => { const n = performance.now(); i += (n - last) / 1000 * opt.speed * 1.2; last = n; if (i >= t.length) return finish(); a.textContent = t.slice(0, i | 0); b.textContent = t.slice(i | 0); }, 24);
};
const log = (n, t) => { S.log.push([n, t]); if (S.log.length > 400) S.log.shift(); };

/* ---------- 执行 ---------- */
const run = () => {
  waiting = null;
  while (S.pc < code.length) {
    const c = code[S.pc++];
    switch (c.op) {
      case 'chap': S.chap = c.v; $('place').textContent = c.v; break;
      case 'bg': setBg(c.v); break;
      case 'cg': setCg(c.v); break;
      case 'show': S.show = c.v ? c.v.split(' ') : []; who = ''; S.show.forEach(n => delete S.faces[n]); drawCast(); break;
      case 'cat': S.cat = c.v === 'on'; drawCat(); break;
      case 'amb': S.amb = c.v; Sound.amb(c.v); rainOn = c.v === 'rain'; break;
      case 'mus': S.mus = c.v; Sound.music(c.v); break;
      case 'snd': Sound.sfx(c.v); break;
      case 'set': S.vars[c.v] = 1; break;
      case 'gap': S.gap = 1; break;
      case 'knit': S.knit = 1; thread(); Sound.sfx('clue'); break;
      case 'clue': if (!S.clues.includes(c.v)) S.clues.push(c.v); toast('记下了：' + CLUES[c.v][0], CLUES[c.v][1]); Sound.sfx('clue'); break;
      case 'jump': S.pc = c.to; break;
      case 'if': if (!S.vars[c.v]) S.pc = c.to; break;
      case 'letter': letterText = []; letterAt = S.pc - 1; break;
      case 'lt': letterText.push(c.v); break;
      case 'endletter': return showLetter();
      case 'wait': if (calm) break; busy = true; $('who').textContent = $('text').textContent = ''; $('next').classList.remove('on'); drawCat(); waitT = setTimeout(() => { busy = false; run(); }, 1500); return;
      case 'card': $('box').hidden = true; $('bar').hidden = true; $('card').hidden = false; { const p = $('card').firstElementChild, q = p.cloneNode(); q.textContent = c.v; p.replaceWith(q); } log('', c.v); hold('card'); if (auto) autoT = setTimeout(advance, 1500 + c.v.length * 110); return;
      case 'choice': return showChoice(c);
      case 'logic': return showLogic();
      case 'end': return showEnd();
      case 'say': return say(c);
    }
  }
};
// 停在某一步：存档时退回一条，读档就会重放它
const hold = w => { waiting = w; S.pc--; save(); S.pc++; };
const say = c => {
  $('card').hidden = true; $('box').hidden = false; $('bar').hidden = false; measure();
  const [name, ch] = CAST[c.who] || ['', ''];
  $('who').textContent = name; $('text').className = c.who ? '' : 'nar';
  if (ch === 'cat') drawCat(c.face, true);
  else {
    drawCat();
    const n = ch && spriteFor(ch); who = n || '';
    if (n) S.faces[n] = c.face;
    drawCast(who);
  }
  thread(); log(name, c.v); type(c.v); hold('say');
};
const advance = () => {
  if (busy || !waiting || waiting === 'choice' || waiting === 'sheet') return;
  clearTimeout(autoT);
  if (waiting === 'say' && typing) return finish();
  if (waiting === 'card') $('card').hidden = code[S.pc]?.op !== 'card';
  run();
};
const showChoice = c => {
  $('card').hidden = true; $('box').hidden = false; $('bar').hidden = false; $('next').classList.remove('on'); measure(); hold('choice');
  $('choices').replaceChildren(...c.opts.map((o, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.style.animationDelay = i * 70 + 'ms'; b.append(o.t);
    if (o.k === '~') { b.className = 'grey'; const s = document.createElement('small'); s.textContent = '说不出口'; b.append(s); b.onclick = () => { Sound.sfx('no'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); toast('话到嘴边，又咽了回去。'); }; return b; }
    if (o.k === '!') b.className = 'lit';
    b.onclick = () => { $('choices').replaceChildren(); log('你的选择', o.t); S.pc = o.to; run(); $('say').focus({ preventScroll: true }); };
    return b;
  }));
};
const showLetter = () => { waiting = 'sheet'; const at = S.pc; S.pc = letterAt; save(); S.pc = at; $('ltext').replaceChildren(...letterText.map(t => { const p = document.createElement('p'); p.textContent = t; return p; })); $('letter').hidden = false; log('美美的信', letterText.join(' ')); };

/* ---------- 推理 ---------- */
let pick = [];
const showLogic = () => {
  hold('sheet'); pick = []; $('logic').hidden = false; $('logic').scrollTop = 0;
  $('cards').replaceChildren(...Object.keys(CLUES).map(k => { const b = document.createElement('button'), h = document.createElement('b'); b.type = 'button'; b.dataset.k = k; b.setAttribute('aria-pressed', false); h.textContent = CLUES[k][0]; b.append(h, CLUES[k][1]); b.onclick = () => choose(k); return b; }));
  $('places').replaceChildren(...PLACES.map(([k, t]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = '去' + t; b.onclick = () => { S.vars[k] = 1; S.place = t; $('logic').hidden = true; log('你的选择', '去' + t); run(); }; return b; }));
  drawInfer();
};
const choose = k => {
  pick = pick.includes(k) ? pick.filter(x => x !== k) : [...pick, k];
  if (pick.length === 2) {
    const c = [...pick].sort().join('+'); pick = [];
    if (COMBOS[c]) { if (!S.infer.includes(c)) S.infer.push(c); Sound.sfx('clue'); drawInfer(); }
    else { Sound.sfx('no'); drawInfer('这两件事放在一起，暂时想不出什么。'); }
  } else drawInfer();
  document.querySelectorAll('#cards button').forEach(b => b.setAttribute('aria-pressed', pick.includes(b.dataset.k)));
};
const drawInfer = no => {
  $('infer').replaceChildren(...S.infer.map(c => { const l = document.createElement('li'); l.textContent = COMBOS[c]; return l; }));
  if (no || S.infer.length < 2) { const l = document.createElement('li'); l.className = 'no'; l.textContent = no || (S.infer.length ? '再想到一件事，就可以出发。' : '想到两件事，就可以出发。'); $('infer').append(l); }
  document.querySelectorAll('#places button').forEach(b => b.disabled = S.infer.length < 2);
};

/* ---------- 记录、设置、结尾 ---------- */
const panel = (t, fill) => { clearTimeout(autoT); $('ptitle').textContent = t; $('pbody').replaceChildren(); fill($('pbody')); $('panel').hidden = false; $('bClose').focus(); };
const closePanel = () => { $('panel').hidden = true; if (auto && !typing) autoT = setTimeout(advance, 900); };
$('bLog').onclick = () => panel('记录', b => { S.log.forEach(([n, t]) => { const p = document.createElement('p'); if (n) { const h = document.createElement('b'); h.textContent = n; p.append(h); } p.append(t); b.append(p); }); requestAnimationFrame(() => $('panel').scrollTop = 1e7); });
const CREDITS = [
  ['歌舞伎町', 'Walking in Kabukichō, Shinjuku', 'Walking_in_Kabukich%C5%8D,_Shinjuku_(53417100205).jpg', 'Stephen Kelly', 'CC BY 2.0', 'licenses/by/2.0/'],
  ['便利店', 'Convenience store at night in Osaka', '7-Eleven_convenience_store_at_night_in_Osaka,_Japan.jpg', 'Wiki.cullin', 'CC0 1.0', 'publicdomain/zero/1.0/'],
  ['自动贩卖机', 'Three Vending Machines Japan Night', 'Three_Vending_Machines_Japan_Night.jpg', 'mrhayata', 'CC BY-SA 2.0', 'licenses/by-sa/2.0/'],
  ['团地', '団地生活', '%E5%9B%A3%E5%9C%B0%E7%94%9F%E6%B4%BB_(4577606223).jpg', 'mxmstryo', 'CC BY 2.0', 'licenses/by/2.0/'],
  ['美裕家', 'ダイニング キッチン', '%E3%83%80%E3%82%A4%E3%83%8B%E3%83%B3%E3%82%B0_%E3%82%AD%E3%83%83%E3%83%81%E3%83%B3_(28587209928).jpg', 'Steve Watkins', 'CC BY 2.0', 'licenses/by/2.0/'],
];
$('bSet').onclick = () => panel('设置', b => {
  const range = (id, t, v, max, f) => { const l = document.createElement('label'), i = document.createElement('input'); i.type = 'range'; i.id = id; i.min = id === 'speed' ? 10 : 0; i.max = max; i.value = v; i.oninput = () => { f(+i.value); save2(); }; l.append(t, i); b.append(l); };
  range('vol', '音量', opt.vol, 100, v => { opt.vol = v; Sound.volume(v / 100); });
  range('speed', '文字速度，拉到最右为立即显示', opt.speed, 60, v => opt.speed = v);
  const r = document.createElement('div'); r.className = 'row'; const t = document.createElement('button'); t.type = 'button'; t.textContent = '回到标题画面'; t.onclick = toTitle; r.append(t); b.append(r);
  const d = document.createElement('details'); d.className = 'credits'; const sm = document.createElement('summary'); sm.textContent = '美术来源'; d.append(sm);
  const line = (...x) => { const p = document.createElement('p'); p.append(...x); d.append(p); };
  line('插画由开源模型 Stable Diffusion XL 生成。下面几处以真实照片作底稿重画，改动了店名、品牌和行人：');
  CREDITS.forEach(([what, name, url, by, lic, licUrl]) => {
    const a = (txt, href) => { const e = document.createElement('a'); e.textContent = txt; e.href = href; e.target = '_blank'; e.rel = 'noopener'; return e; };
    line(what + '：', a(name, 'https://commons.wikimedia.org/wiki/File:' + url), '，' + by + '，', a(lic, 'https://creativecommons.org/' + licUrl));
  });
  line('自动贩卖机一图沿用 CC BY-SA 2.0。');
  b.append(d);
});
const save2 = () => { try { const o = load(); o.opt = opt; localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* 同上 */ } };
$('bClose').onclick = closePanel;
$('bAuto').onclick = () => { auto = !auto; $('bAuto').setAttribute('aria-pressed', auto); clearTimeout(autoT); if (auto && !typing) advance(); };
$('bLetter').onclick = () => { $('letter').hidden = true; run(); };
const showEnd = () => {
  waiting = 'sheet'; Sound.amb('none'); const v = S.vars, r = [];
  r.push(v.told ? '美美住下的那晚，你给早川打了电话。早川来得及做的事，多了两天。' : '美美住下的那晚，你没有告诉早川。你说过两天，后来没有过两天。');
  r.push(v.right ? '你猜到了她会去哪里。赶到的时候，店长还没有报警。' : `你先去了${S.place}，多走了三个小时。`);
  r.push(v.bro ? '你说你是她哥哥，可是答不出她姓什么。' : '你说你认识她，可是答不出她叫什么。');
  $('recap').replaceChildren(...r.map(t => { const p = document.createElement('p'); p.textContent = t; return p; }));
  Art.put($('endpic'), Art.cg('title')); $('end').hidden = false; playing = false;
  try { localStorage.setItem(KEY, JSON.stringify({ opt })); } catch (e) { /* 同上 */ }
};

/* ---------- 开始 ---------- */
const reset = () => { clearInterval(typing); clearTimeout(autoT); clearTimeout(waitT); typing = 0; ['title', 'end', 'panel', 'letter', 'logic', 'card'].forEach(i => $(i).hidden = true); $('choices').replaceChildren(); $('cast').replaceChildren(); $('box').hidden = true; busy = false; };
const begin = st => { reset(); S = st || fresh(); playing = true; Sound.start(); Sound.volume(opt.vol / 100); stage(); if (!st) $('bar').hidden = true; if (st && ['say', 'card'].includes(code[S.pc].op)) S.log.pop(); run(); };
const toTitle = () => { const o = load(); reset(); playing = false; waiting = null; auto = false; $('bAuto').setAttribute('aria-pressed', false); Sound.amb('none'); Sound.music('off'); rainOn = false; $('title').hidden = false; $('bCont').hidden = !revive(o); };
$('bGo').onclick = () => begin();
$('bCont').onclick = () => begin(revive(load()));
$('bAgain').onclick = () => begin();
$('say').onclick = advance; $('card').onclick = advance;
['bg', 'cg', 'cast', 'cat'].forEach(i => $(i).onclick = advance);
addEventListener('keydown', e => {
  if (!playing || e.repeat) return;
  if (!$('panel').hidden) { if (e.key === 'Escape') closePanel(); return; }
  if (e.target.closest?.('button,input') && (e.key === 'Enter' || e.key === ' ')) return;
  if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') { e.preventDefault(); advance(); }
  else if (/^[1-9]$/.test(e.key)) $('choices').children[e.key - 1]?.click();
  else if (e.key === 'h' || e.key === 'H') $('bLog').click();
  else if (e.key === 'a' || e.key === 'A') $('bAuto').click();
});
addEventListener('resize', size);
Art.put($('poster'), Art.cg('title'));

/* 按出场顺序预先取图 */
{
  const want = []; let show = [];
  for (const c of code) {
    if (c.op === 'bg') want.push(Art.bg(c.v));
    else if (c.op === 'cg' && c.v !== 'off') want.push(Art.cg(c.v));
    else if (c.op === 'show') { show = c.v ? c.v.split(' ') : []; show.forEach(n => want.push(Art.ch(n, 'normal'))); }
    else if (c.op === 'say' && c.who) { const k = CAST[c.who][1], n = k === 'cat' ? 'cat' : show.find(x => x.split('-')[0] === k); if (n) want.push(Art.ch(n, c.face)); }
  }
  addEventListener('load', () => Art.preload(want));
}
$('bCont').hidden = !revive(saved);
size(); rain();
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ on: playing }));
hot?.ready?.(d => { if (d?.on && !$('bCont').hidden) $('bCont').click(); });
}
