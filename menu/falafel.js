/* Falafel Ala Kaifak – Menü-Bildschirme (1920×1080) im Stil der gedruckten Karte (Schwarz & Gold)
   menu/falafel.html?s=1 → ganze Karte mit Preisen
   menu/falafel.html?s=2 → Essen-Show mit Angeboten
   Video-Aufnahme: zusätzlich &video=1 (mehr Animation). Bilder: menu/img/r-<id>.webp (freigestellt). */
(function () {
  'use strict';
  const M = {
    sandwich: [
      { id: 'f-arabisch', ar: 'فلافل خبز عربي', de: 'Falafel Arabisches Brot', price: 5 },
      { id: 'f-saj', ar: 'فلافل خبز صاج', de: 'Falafel Saj Brot', price: 6 },
      { id: 'f-smoon', ar: 'فلافل صمون', de: 'Falafel Smoon', price: 7 },
      { id: 'fh-arabisch', ar: 'فلافل حلومي خبز عربي', de: 'Falafel Halloumi Arab. Brot', price: 6 },
      { id: 'fh-saj', ar: 'فلافل حلومي خبز صاج', de: 'Falafel Halloumi Saj Brot', price: 7 },
      { id: 'fried', ar: 'سندويش مقالي', de: 'Fried Sandwich', price: 7, sar: 'بطاطا، زهرة، باذنجان والصوص حسب الرغبة', sde: 'Blumenkohl, Aubergine, Kartoffeln & Sauce nach Wahl' },
      { id: 'p-arabisch', ar: 'سندويش بطاطا خبز عربي', de: 'Pommes Sandwich Arab. Brot', price: 5 },
      { id: 'p-smoon', ar: 'بطاطا صمون', de: 'Pommes Smoon', price: 7 },
    ],
    teller: [
      { id: 'falafel-teller', ar: 'صحن فلافل', de: 'Falafel Teller', price: 10, sar: '5 قطع فلافل مع حمص ومخلل وسلطة', sde: '5 Falafel mit Hummus, Pickles und Salat' },
      { id: 'halloumi-teller', ar: 'صحن حلومي', de: 'Halloumi Teller', price: 12, sar: '5 قطع حلومي مع حمص ومخلل وسلطة', sde: '5 Halloumi mit Hummus, Pickles und Salat' },
      { id: 'mix-teller', ar: 'مكس', de: 'Mix Teller', price: 10, sar: '3 حلومي، 4 فلافل، بطاطا، حمص وسلطة', sde: '3 Halloumi, 4 Falafel, Pommes, Hummus und Salat' },
      { id: 'mix-frittiert', ar: 'مكس مقالي', de: 'Mix Frittiert Teller', price: 12, sar: 'بطاطا، باذنجان، زهرة، 2 حلومي، حمص، متبل وشوندر', sde: 'Pommes, Aubergine, Blumenkohl, 2 Halloumi, Hummus, Mutabbal, Rote Bete' },
      { id: 'premium', ar: 'على كيفك بريميوم', de: 'Ala Kaifak Premium', price: 20, sar: '10 فلافل، 4 حلومي، بطاطا، حمص، متبل، زيتون وسلطات', sde: '10 Falafel, 4 Halloumi, Pommes, Oliven, Salat, Rote Bete, Hummus, Pickles' },
    ],
    box: [
      { id: 'pommes', ar: 'بوكس بطاطا', de: 'Pommes Ketchup / Mayo', price: 4 },
      { id: 'chili-cheese', ar: 'بطاطا جبنة وهالابينو', de: 'Chili Cheese Fries', price: 5 },
      { id: 'cheese-fries', ar: 'بطاطا صوص الجبنة', de: 'Cheese Fries', price: 5 },
      { id: 'falafel-box', ar: 'بوكس فلافل', de: 'Falafel Box', price: 6, sar: 'سلطة و6 قطع فلافل' },
      { id: 'falafel-einzeln', ar: 'فلافل فرط', de: '10 Falafel einzeln', price: 5, sar: 'عشر حبات فلافل' },
    ],
    salad: [
      { id: 'rote-beete', ar: 'سلطة شوندر', de: 'Rote Beete Salat', price: 4 },
      { id: 'musabaha', ar: 'حمص', de: 'Musabaha Teller', price: 5 },
      { id: 'mutabbal', ar: 'صحن متبل', de: 'Mouttabal Teller', price: 5 },
      { id: 'oliven-salat', ar: 'سلطة زيتون', de: 'Oliven Salat', price: 5 },
      { id: 'baba-ghanoush', ar: 'بابا غنوج', de: 'Baba Ghanoush', price: 6 },
      { id: 'tabouleh', ar: 'تبولة', de: 'Tabouleh', price: 5 },
      { id: 'caesar', ar: 'سلطة سيزار', de: 'Caesar Salat', price: 6 },
    ],
  };
  // Angebote für Bildschirm 2 (Text + Preis). Leer lassen = Szene entfällt.
  const OFFERS = [
    { id: 'premium', ar: 'على كيفك بريميوم', de: 'Ala Kaifak Premium', k_ar: 'للعيلة كلها', k_de: 'Für die ganze Familie', price: 20, sar: '10 فلافل · 4 حلومي · بطاطا · حمص · متبل · سلطات', sde: '10 Falafel · 4 Halloumi · Pommes · Hummus · Mutabbal · Salate' },
  ];

  const Q = new URLSearchParams(location.search);
  const SCR = Q.get('s') === '2' ? 2 : 1;
  const VID = Q.has('video');
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pic = (x, cls) => `<div class="pic ${cls || ''}" style="background-image:url('img/f-${esc(x.id)}.webp')"></div>`;
  const price = (p) => `<span class="price"><span>€ ${esc(p)}</span></span>`;
  const rib = (ar, de) => `<span class="ribbon"><b>${esc(ar)}</b>${de ? `<i>${esc(de)}</i>` : ''}</span>`;
  const ALL = [...M.sandwich, ...M.teller, ...M.box, ...M.salad];
  const by = (id) => ALL.find((x) => x.id === id);
  // Oliven-Zweig (Gold-Blätter, grüne Oliven)
  const branch = (style, flip) => `<svg class="branch" style="${style}${flip ? ';transform:scaleX(-1)' : ''}" viewBox="0 0 260 150"><defs>
    <linearGradient id="lf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF0B5"/><stop offset=".45" stop-color="#D9A23A"/><stop offset="1" stop-color="#7A4E12"/></linearGradient>
    <radialGradient id="ol" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#E7E79A"/><stop offset=".55" stop-color="#9AA03A"/><stop offset="1" stop-color="#4E5414"/></radialGradient></defs>
    <path d="M10 140 C70 110 150 70 250 20" stroke="#B88330" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${[[40, 122, -50], [62, 104, 40], [92, 98, -45], [112, 78, 35], [142, 76, -40], [160, 56, 30], [192, 52, -35], [210, 34, 25], [238, 22, -20]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="30" ry="9" fill="url(#lf)" transform="rotate(${r} ${x} ${y})"/>`).join('')}
    <ellipse cx="88" cy="122" rx="15" ry="19" fill="url(#ol)"/><ellipse cx="114" cy="112" rx="13" ry="17" fill="url(#ol)"/><ellipse cx="176" cy="84" rx="13" ry="17" fill="url(#ol)"/></svg>`;

  /* ---------- Bildschirm 1: Karte ---------- */
  const row = (x) => `<div class="row">${pic(x)}<div class="nm"><b>${esc(x.ar)}</b><em>${esc(x.de)}</em>${x.sar ? `<small>${esc(x.sar)}</small>` : ''}</div>${price(x.price)}</div>`;
  const panel = (ar, de, list, cls) => `<section class="panel frame ${cls || ''}">${rib(ar, de)}<div class="rows">${list.map(row).join('')}</div></section>`;
  function menuHTML() {
    return `<header class="m-head"><div class="logo"></div>
      <div class="tt"><h1 class="gt ar">فلافل على كيفك</h1><h2 class="gt">Falafel Ala Kaifak</h2>${rib('طعم شامي أصيل', '')}</div>
      <div class="r-url gt">stein-olive.de</div></header>
      ${branch('right:10px;top:8px', true)}${branch('left:250px;top:120px;width:200px;height:115px')}
      <div class="m-grid">${panel('السندويش', 'Sandwiches', M.sandwich)}${panel('الصحون', 'Teller', M.teller, 'tall')}${panel('بطاطا وبوكسات', 'Pommes & Boxen', M.box, 'tall')}${panel('السلطات', 'Salate', M.salad, 'sm')}</div>
      <div class="m-foot">${rib('صحتين .. على كل لقمة', 'Online bestellen · stein-olive.de')}</div>
`;
  }

  /* ---------- Bildschirm 2: Essen-Show ---------- */
  const hero = (x, k_ar, k_de, t) => ({ t: t || 6, cls: 'hero', html: `<div class="glow"></div>${pic(x, 'hp')}
    <div class="tx">${rib(k_ar, k_de)}<h3 class="gt">${esc(x.ar)}</h3><h4 class="gt">${esc(x.de)}</h4>${x.sar ? `<p class="ar">${esc(x.sar)}</p>` : ''}${x.sde ? `<p class="l">${esc(x.sde)}</p>` : ''}</div>
    <div class="medal">${esc(x.price)}<small>€</small></div>` });
  const trio = (ar, de, list) => ({ t: 7, cls: 'trio', html: `<h3>${rib(ar, de)}</h3><div class="cards">${list.map((x, i) => `<div class="card frame" style="--i:${i}">${pic(x)}<b>${esc(x.ar)}</b><em>${esc(x.de)}</em>${price(x.price)}</div>`).join('')}</div>` });
  const offer = (o) => { const s = hero(Object.assign({}, by(o.id), o), o.k_ar, o.k_de, 7); s.cls = 'hero offer'; s.html = `<div class="tag">${rib('عرض', 'Angebot')}</div>` + s.html; return s; };
  const brand = () => ({ t: 6, cls: 'brand', html: `<div class="lg"></div><h3 class="gt ar">طعم شامي أصيل</h3>${rib('اطلب أونلاين ومنوصّلك', 'stein-olive.de')}<p>Online bestellen · Lieferung zu dir</p>` });
  const H = (id, a, b) => hero(by(id), a, b);
  const SEQ = [
    H('mix-frittiert', 'جرّبو', 'Unser Tipp'),
    trio('السندويش', 'Sandwiches', [by('f-saj'), by('fh-saj'), by('f-smoon')]),
    ...OFFERS.map(offer),
    H('falafel-teller', 'الأصلي', 'Der Klassiker'),
    trio('بطاطا وبوكسات', 'Pommes & Boxen', [by('pommes'), by('chili-cheese'), by('falafel-box')]),
    H('halloumi-teller', 'حلومي مشوي', 'Vom Grill'),
    H('fried', 'مقالي مقرمشة', 'Knusprig frittiert'),
    trio('السلطات', 'Salate', [by('tabouleh'), by('baba-ghanoush'), by('mutabbal')]),
    H('mix-teller', 'شوي من كل شي', 'Von allem etwas'),
    H('falafel-einzeln', 'طازة من المقلاية', 'Frisch frittiert'),
    brand(),
  ];
  const LEN = SCR === 1 ? (+Q.get('L') || 30) : SEQ.reduce((a, s) => a + s.t, 0);
  const fit = (d) => LEN / Math.max(1, Math.round(LEN / d));

  /* ---------- Aufbau ---------- */
  document.body.innerHTML = `<div class="stage" id="stg">${SCR === 1 ? menuHTML() : `<div class="s-frame"></div>
    <div class="s-top"><div class="logo"></div><div><b class="gt ar">فلافل على كيفك</b><em class="gt">Falafel Ala Kaifak</em></div></div>
    <main id="st"></main><div class="s-bot">${rib('صحتين .. على كل لقمة', 'Online bestellen · stein-olive.de')}</div>
    ${branch('right:30px;top:20px', true)}${branch('left:-20px;bottom:-30px', false)}`}</div>`;
  const stg = document.getElementById('stg');
  const scale = () => { const k = Math.min(innerWidth / 1920, innerHeight / 1080); stg.style.transform = `translate(${(innerWidth - 1920 * k) / 2}px,${(innerHeight - 1080 * k) / 2}px) scale(${k})`; };
  scale(); addEventListener('resize', scale);
  // Goldstaub + Glanz (Dauer passend zur Schleifenlänge → nahtloses Video)
  const fx = document.createElement('div'); fx.className = 'fx';
  fx.innerHTML = Array.from({ length: VID ? 30 : 18 }, (_, i) => `<i style="--x:${(i * 37) % 100};--d:${fit([7.5, 10, 15, 30][i % 4])};--w:${(i * 13) % 10};--s:${0.4 + ((i * 17) % 10) / 12}"></i>`).join('');
  stg.appendChild(fx);
  const sh = document.createElement('div'); sh.className = 'shine'; sh.style.setProperty('--swd', fit(10) + 's'); stg.appendChild(sh);

  if (SCR === 1) {
    // Hervorhebung wandert durch die Zeilen
    const rows = [...stg.querySelectorAll('.row')]; let k = 0;
    const step = (LEN * 1000) / rows.length;
    const hl = () => { rows.forEach((r) => r.classList.remove('hl')); rows[k++ % rows.length].classList.add('hl'); };
    const go = () => { hl(); setInterval(hl, step); };
    if (Q.has('wait')) window.__go = go; else go();
  } else {
    const st = document.getElementById('st'); let n = 0;
    const show = () => {
      const sc = SEQ[n % SEQ.length]; n++;
      const old = st.firstElementChild; if (old) { old.classList.add('out'); setTimeout(() => old.remove(), 800); }
      const el = document.createElement('section'); el.className = `sc ${sc.cls}`; el.innerHTML = sc.html; st.appendChild(el);
      setTimeout(show, sc.t * 1000);
    };
    if (Q.has('wait')) window.__go = show; else show();
  }
  if (!VID) setTimeout(() => location.reload(), 3600 * 1000);
})();
