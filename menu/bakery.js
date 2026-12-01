/* Stein & Olive – Bäckerei (Manakish & Backwaren): Menü-Bildschirme 1920×1080, Oliv dunkel & Beige
   menu/bakery.html?s=1 → Karte mit Preisen     menu/bakery.html?s=2 → Show mit Angeboten
   Video-Aufnahme: zusätzlich &video=1.  Bilder: menu/img/<id>.webp (freigestellt).
   Preise unten bei price eintragen ('3,50'). Leer = ohne Preis. */
(function () {
  'use strict';
  const M = {
    manakish: [
      { id: 'zaatar', ar: 'زعتر', de: 'Zaatar', price: '4,99' },
      { id: 'kaese', ar: 'جبنة', de: 'Käse', price: '4,99' },
      { id: 'zaatar-kaese', ar: 'زعتر وجبنة', de: 'Zaatar & Käse', price: '4,99' },
      { id: 'tomaten-zwiebeln', ar: 'بندورة وبصل', de: 'Tomaten & Zwiebeln', price: '2,99' },
      { id: 'muhammara', ar: 'محمرة', de: 'Muhammara', price: '4,99' },
      { id: 'muhammara-kaese', ar: 'محمرة وجبنة', de: 'Muhammara & Käse', price: '5,49' },
      { id: 'sucuk-kaese', ar: 'سجق وجبنة', de: 'Sucuk & Käse', price: '4,99' },
      { id: 'lahm-bi-ajin', ar: 'لحم بعجين', de: 'Lahm bi Ajin', price: '4,99' },
      { id: 'spinat', ar: 'سبانخ', de: 'Spinat', price: '4,99' },
    ],
    specials: [
      { id: 'beirut-961', ar: 'بيروت 961', de: 'Beirut 961', price: '6,99', sar: 'منقوشة زعتر مع لبنة كريمية، رمان وبقدونس', sde: 'Zaatar-Manoushe mit cremigem Labneh, Granatapfel & Petersilie' },
      { id: 'duplex', ar: 'دوبلكس', de: 'Duplex', price: '6,99', sar: 'منقوشة محشية جبنة بين طبقتين عجين وزعتر من فوق', sde: 'Gefüllt mit Käse zwischen zwei Teigschichten, Zaatar obendrauf' },
    ],
    pizza: [
      { id: 'lebanese-pizza', ar: 'بيتزا لبنانية', de: 'Lebanese Pizza', price: '8,99' },
      { id: 'istanbul-34', ar: 'إسطنبول 34', de: 'Istanbul 34', price: '8,99', sar: 'سجق وموزاريلا', sde: 'Sucuk & Mozzarella' },
      { id: 'margherita', ar: 'مارغريتا', de: 'Pizza Margherita', price: '8,99', sar: 'صلصة بندورة وموزاريلا', sde: 'Tomatensoße & Mozzarella' },
    ],
    sweet: [
      { id: 'arishe-honig', ar: 'قريشة وعسل', de: 'Qarisheh & Honig', price: '7,99', sar: 'جبنة قريشة وعسل', sde: 'Libanesischer Frischkäse & Honig' },
      { id: 'arishe-honig-nutella', ar: 'قريشة وعسل ونوتيلا', de: 'Qarisheh, Honig & Nutella', price: '7,99', sar: 'جبنة قريشة، عسل ونوتيلا', sde: 'Frischkäse, Honig & Nutella' },
      { id: 'nutella-banane', ar: 'نوتيلا وموز', de: 'Nutella & Banane', price: '8,99' },
    ],
    mini: [
      { id: 'mini-manakish', ar: 'ميني مناقيش', de: 'Mini-Manakish · pro Stück', price: '1,99', sar: 'بالقطعة' },
      { id: 'mini-fatayer', ar: 'ميني فطاير', de: 'Mini-Fatayer · pro Stück', price: '1,99', sar: 'بالقطعة' },
      { id: 'mini-pizza', ar: 'ميني بيتزا', de: 'Mini-Pizza · 12 Stück', price: '9,99', sar: '12 قطعة' },
    ],
    mini_ar: 'ميني مناقيش وفطاير بالقطعة · ميني بيتزا 12 قطعة', mini_de: 'Manakish & Fatayer pro Stück · Mini-Pizza 12 Stück',
  };
  // Angebote für Bildschirm 2. Leer = Szene entfällt.
  const OFFERS = [
    { id: 'lahm-bi-ajin', ar: '1 كيلو لحم بعجين', de: '1 kg Lahm bi Ajin', price: '29,99', k_ar: 'للعزايم والعيلة', k_de: 'Für Familie & Gäste', sar: '30 لـ 35 قطعة بـ 29,99 يورو بس', sde: '30–35 Stück für nur 29,99 €' },
  ];

  const Q = new URLSearchParams(location.search);
  const SCR = Q.get('s') === '2' ? 2 : 1;
  const VID = Q.has('video');
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pic = (x, cls) => `<div class="pic ${cls || ''}" style="background-image:url('img/${esc(x.id)}.webp')"></div>`;
  const price = (p) => (p ? `<span class="price"><span>€ ${esc(p)}</span></span>` : '');
  const rib = (ar, de) => `<span class="ribbon"><b>${esc(ar)}</b>${de ? `<i>${esc(de)}</i>` : ''}</span>`;
  const ALL = [...M.manakish, ...M.specials, ...M.pizza, ...M.sweet, ...M.mini];
  const by = (id) => ALL.find((x) => x.id === id);
  const wheat = (style, flip) => `<svg class="branch" style="${style}${flip ? ';transform:scaleX(-1)' : ''}" viewBox="0 0 260 150"><defs>
    <linearGradient id="wl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FBF3DF"/><stop offset=".5" stop-color="#E3CFA2"/><stop offset="1" stop-color="#9C8456"/></linearGradient>
    <radialGradient id="wo" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#C8D08A"/><stop offset=".6" stop-color="#6F7A2E"/><stop offset="1" stop-color="#3A4216"/></radialGradient></defs>
    <path d="M10 140 C70 110 150 70 250 20" stroke="#C9B388" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${[[40, 122, -50], [62, 104, 40], [92, 98, -45], [112, 78, 35], [142, 76, -40], [160, 56, 30], [192, 52, -35], [210, 34, 25], [238, 22, -20]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="30" ry="9" fill="url(#wl)" transform="rotate(${r} ${x} ${y})"/>`).join('')}
    <ellipse cx="88" cy="122" rx="15" ry="19" fill="url(#wo)"/><ellipse cx="114" cy="112" rx="13" ry="17" fill="url(#wo)"/><ellipse cx="176" cy="84" rx="13" ry="17" fill="url(#wo)"/></svg>`;

  /* ---------- Bildschirm 1: Karte ---------- */
  const row = (x) => `<div class="row">${pic(x)}<div class="nm"><b>${esc(x.ar)}</b><em>${esc(x.de)}</em>${x.sar ? `<small>${esc(x.sar)}</small>` : ''}</div>${price(x.price)}</div>`;
  const panel = (ar, de, list, cls, foot) => `<section class="panel frame ${cls || ''}">${rib(ar, de)}<div class="rows">${list.map(row).join('')}</div>${foot || ''}</section>`;
  function menuHTML() {
    return `<header class="m-head"><div class="logo bk"></div>
      <div class="tt"><h1 class="gt ar">مناقيش ومعجنات</h1><h2 class="gt">Manakish & Backwaren</h2>${rib('طازة من الفرن، كل يوم', 'Frisch aus dem Ofen')}</div>
      <div class="r-url gt">stein-olive.de</div></header>
      ${wheat('right:10px;top:8px', true)}${wheat('left:250px;top:120px;width:200px;height:115px')}
      <div class="m-grid bk3">
        <div class="col"><section class="panel frame m9">${rib('مناقيش', 'Manakish')}<div class="tiles">${M.manakish.map((x) => `<div class="row tile">${pic(x)}<b>${esc(x.ar)}</b><em>${esc(x.de)}</em>${price(x.price)}</div>`).join('')}</div></section></div>
        <div class="col">${panel('خاص من بيت كرم', 'Spezialitäten', M.specials, 'spec')}${panel('بيتزا', 'Pizza', M.pizza, 'nosub')}</div>
        <div class="col">${panel('مناقيش حلوة', 'Süße Manakish', M.sweet, 'nosub')}${panel('ميني معجنات', 'Mini-Gebäck', M.mini, 'mini nosub', `<div class="mnote"><b>${esc(M.mini_ar)}</b><span>${esc(M.mini_de)}</span></div>`)}</div>
      </div>
      <div class="m-foot">${rib('اطلب أونلاين ومنوصّلك', 'Online bestellen · stein-olive.de')}</div>`;
  }

  /* ---------- Bildschirm 2: Show ---------- */
  const medal = (p) => (p ? `<div class="medal${String(p).length > 4 ? ' long' : ''}">${esc(p)}<small>€</small></div>` : '');
  const hero = (x, k_ar, k_de, t) => ({ t: t || 6, cls: 'hero', html: `<div class="rays"></div><div class="glow"></div>${pic(x, 'hp spin')}<div class="steam"><i></i><i></i><i></i><i></i></div>
    <div class="tx">${rib(k_ar, k_de)}<h3 class="gt">${esc(x.ar)}</h3><h4 class="gt">${esc(x.de)}</h4>${x.sar ? `<p class="ar">${esc(x.sar)}</p>` : ''}${x.sde ? `<p class="l">${esc(x.sde)}</p>` : ''}</div>${medal(x.price)}` });
  const trio = (ar, de, list, note) => ({ t: 7, cls: 'trio', html: `<h3>${rib(ar, de)}</h3><div class="cards">${list.map((x, i) => `<div class="card frame" style="--i:${i}">${pic(x, 'spin')}<b>${esc(x.ar)}</b><em>${esc(x.de)}</em>${price(x.price)}</div>`).join('')}</div>${note ? `<div class="tnote">${note}</div>` : ''}` });
  const offer = (o) => { const s = hero(Object.assign({}, by(o.id), o), o.k_ar, o.k_de, 7); s.cls = 'hero offer'; s.html = `<div class="tag">${rib('عرض', 'Angebot')}</div>` + s.html; return s; };
  const brand = () => ({ t: 6, cls: 'brand', html: `<div class="rays"></div><div class="lg bk"></div><h3 class="gt ar">طازة من الفرن، كل يوم</h3>${rib('اطلب أونلاين ومنوصّلك', 'stein-olive.de')}<p>Frisch aus dem Ofen · Online bestellen · Lieferung zu dir</p>` });
  const H = (id, a, b) => hero(by(id), a, b);
  const SEQ = [
    ...OFFERS.map(offer),
    H('beirut-961', 'خاص من بيت كرم', 'Spezialität des Hauses'),
    trio('مناقيش', 'Die Klassiker', [by('zaatar'), by('kaese'), by('zaatar-kaese')]),
    H('duplex', 'خاص من بيت كرم', 'Spezialität des Hauses'),
    trio('بيتزا', 'Pizza', M.pizza),
    H('muhammara-kaese', 'حرّ ولذيذ', 'Würzig & lecker'),
    trio('مناقيش حلوة', 'Süße Manakish', M.sweet),
    H('arishe-honig-nutella', 'حلو وسخن', 'Süß & warm'),
    trio('ميني معجنات', 'Mini-Gebäck', M.mini, `<b>${esc(M.mini_ar)}</b><span>${esc(M.mini_de)}</span>`),
    trio('مناقيش', 'Manakish', [by('sucuk-kaese'), by('tomaten-zwiebeln'), by('spinat')]),
    brand(),
  ];
  const LEN = SCR === 1 ? (+Q.get('L') || 30) : SEQ.reduce((a, s) => a + s.t, 0);
  const fit = (d) => LEN / Math.max(1, Math.round(LEN / d));

  /* ---------- Aufbau ---------- */
  document.body.classList.add('olv');
  document.body.innerHTML = `<div class="stage" id="stg">${SCR === 1 ? menuHTML() : `<div class="s-frame"></div>
    <div class="s-top"><div class="logo bk"></div><div><b class="gt ar">مناقيش ومعجنات</b><em class="gt">Manakish & Backwaren</em></div></div>
    <main id="st"></main><div class="s-bot">${rib('طازة من الفرن', 'Online bestellen · stein-olive.de')}</div>
    ${wheat('right:30px;top:20px', true)}${wheat('left:-20px;bottom:-30px', false)}`}</div>`;
  const stg = document.getElementById('stg');
  const scale = () => { const k = Math.min(innerWidth / 1920, innerHeight / 1080); stg.style.transform = `translate(${(innerWidth - 1920 * k) / 2}px,${(innerHeight - 1080 * k) / 2}px) scale(${k})`; };
  scale(); addEventListener('resize', scale);
  const fx = document.createElement('div'); fx.className = 'fx';
  fx.innerHTML = Array.from({ length: VID ? 34 : 20 }, (_, i) => `<i style="--x:${(i * 37) % 100};--d:${fit([7.5, 10, 15, 30][i % 4])};--w:${(i * 13) % 10};--s:${0.4 + ((i * 17) % 10) / 12}"></i>`).join('');
  stg.appendChild(fx);
  const sh = document.createElement('div'); sh.className = 'shine'; sh.style.setProperty('--swd', fit(10) + 's'); stg.appendChild(sh);
  document.documentElement.style.setProperty('--rot', fit(30) + 's');

  if (SCR === 1) {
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
