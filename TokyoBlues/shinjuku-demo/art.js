/* 画面：全部是 img/ 里的位图。这里只管哪个名字用哪张图、竖屏时对准哪里。 */
const Art = (() => {
  // 场景和特写在竖屏上只露出中间一段，这里写横向对准的位置（%）
  const FOCUS = { street: 50, konbini: 56 };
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
  const put = (el, name) => {
    if (name === 'cg-title' && innerHeight > innerWidth) name = 'cg-title-p'; // 标题另有一张竖版
    if (el.dataset.img === name) return;
    el.dataset.img = name;
    const im = new Image(); im.src = url(name); im.alt = ''; im.draggable = false;
    const f = FOCUS[name.slice(3)]; if (f) im.style.objectPosition = f + '% 50%';
    const go = () => { if (el.dataset.img === name) el.replaceChildren(im); };
    if (im.complete) go(); else im.decode().then(go, go);
  };
  const clear = el => { el.dataset.img = ''; el.replaceChildren(); };

  // 按剧本里出现的顺序，在后台把图一张张取好
  const preload = names => {
    const q = [...new Set(names)]; let run = 3;
    const next = () => { const n = q.shift(); if (!n) return; const i = new Image(); i.onload = i.onerror = next; i.src = url(n); };
    while (run--) next();
  };
  return { bg, cg, ch, put, clear, preload };
})();
