/* 画面：全部是 img/ 里的位图。这里只管哪个名字用哪张图、竖屏时对准哪里。 */
const Art = (() => {
  // 画面比图更窄或更扁时会裁掉一部分，这里写对准哪里（横 竖，%）。没写的对准正中
  const FOCUS = { 'bg-konbini': '56% 50%', 'bg-room': '34% 50%', 'bg-room-dawn': '34% 50%', 'cg-bread': '37% 25%', 'cg-door': '70% 50%',
    'cg-title': '50% 70%', 'cg-curb': '50% 45%', 'cg-curb-two': '50% 45%', 'cg-curb-cat': '50% 45%',
    'cg-title-p': '44% 60%', 'cg-curb-p': '50% 92%', 'cg-curb-two-p': '50% 92%', 'cg-curb-cat-p': '50% 92%' };
  // 这几张人物排开坐，横图在竖屏上会切掉人，另有一张竖版（名字后面加 -p）
  const TALL = ['cg-title', 'cg-curb', 'cg-curb-two', 'cg-curb-cat'], portrait = matchMedia('(orientation:portrait)');
  const pick = n => portrait.matches && TALL.includes(n) ? n + '-p' : n;
  // 没有单独画的表情，用最接近的一张代替
  const FACES = {
    miyu: ['normal', 'smile', 'fake', 'side', 'down', 'shock', 'angry', 'cry'], koha: ['normal', 'smile', 'shock'],
    rin: ['normal', 'smile', 'down', 'shock', 'closed'], 'rin-coat': ['normal', 'down'], boss: ['normal', 'down', 'shock'],
    desk: ['normal', 'down'], mom: ['normal', 'smile', 'down', 'shock', 'cry'], 'miyu-work': ['normal', 'smile', 'side'],
    'miyu-back': ['normal'], cat: ['normal', 'closed', 'down', 'shock']
  };
  const url = n => `img/${n}.webp`;
  const bg = n => 'bg-' + n, cg = n => 'cg-' + n;
  const ch = (n, f) => `${n}_${(FACES[n] || ['normal']).includes(f) ? f : 'normal'}`;

  // 先把新图解码好再换上去，切换时不闪；换得太快时只认最后一次
  const put = (el, want) => {
    const name = pick(want); el.dataset.want = want;
    if (el.dataset.img === name) return;
    el.dataset.img = name;
    const im = new Image(); im.src = url(name); im.alt = ''; im.draggable = false;
    if (FOCUS[name]) im.style.objectPosition = FOCUS[name];
    const go = () => { if (el.dataset.img === name) el.replaceChildren(im); };
    if (im.complete) go(); else im.decode().then(go, go);
  };
  const clear = el => { el.dataset.img = el.dataset.want = ''; el.replaceChildren(); };
  portrait.addEventListener('change', () => document.querySelectorAll('[data-want]').forEach(el => el.dataset.want && put(el, el.dataset.want))); // 手机转了方向

  // 按剧本里出现的顺序，在后台把图一张张取好
  const preload = names => {
    const q = [...new Set(names.map(pick))]; let run = 3;
    const next = () => { const n = q.shift(); if (!n) return; const i = new Image(); i.onload = i.onerror = next; i.src = url(n); };
    while (run--) next();
  };
  return { bg, cg, ch, put, clear, preload };
})();
