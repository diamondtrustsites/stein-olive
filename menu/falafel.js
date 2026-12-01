/* Falafel Ala Kaifak (Restaurant bei Stein & Olive) – animierter Menü-Bildschirm (1920×1080)
   Aufruf: menu/falafel.html   Video-Aufnahme: menu/falafel.html?video=1&L=<Sekunden>
   Gleiche Bühne wie die Bäckerei (board.css), Farben Oliv/Beige.
   Bilder: menu/img/r-<id>.webp (freigestellt). Preise in Euro. */
(function () {
  'use strict';
  const MENU = {
    brand: 'STEIN & OLIVE bei Karam',
    title_de: 'Falafel Ala Kaifak', title_ar: 'فلافل على كيفك',
    sandwich: [
      { id: 'f-arabisch', ar: 'فلافل خبز عربي', de: 'Falafel Arabisches Brot', price: '5' },
      { id: 'f-saj', ar: 'فلافل خبز صاج', de: 'Falafel Saj-Brot', price: '6' },
      { id: 'f-smoon', ar: 'فلافل صمون', de: 'Falafel Smoon', price: '7' },
      { id: 'fh-arabisch', ar: 'فلافل حلومي خبز عربي', de: 'Falafel Halloumi Arab. Brot', price: '6' },
      { id: 'fh-saj', ar: 'فلافل حلومي خبز صاج', de: 'Falafel Halloumi Saj-Brot', price: '7' },
      { id: 'fried', ar: 'سندويش مقالي', de: 'Fried Sandwich', price: '7', sub: 'Blumenkohl, Aubergine, Kartoffeln & Sauce nach Wahl', sub_ar: 'بطاطا، زهرة، باذنجان والصوص حسب الرغبة' },
      { id: 'p-arabisch', ar: 'سندويش بطاطا خبز عربي', de: 'Pommes-Sandwich', price: '5' },
      { id: 'p-smoon', ar: 'بطاطا صمون', de: 'Pommes Smoon', price: '7' },
    ],
    teller: [
      { id: 'falafel-teller', ar: 'صحن فلافل', de: 'Falafel Teller', price: '10', sub: '5 Falafel mit Hummus, Pickles & Salat', sub_ar: '5 قطع فلافل مع حمص ومخلل وسلطة' },
      { id: 'halloumi-teller', ar: 'صحن حلومي', de: 'Halloumi Teller', price: '12', sub: '5 Halloumi mit Hummus, Pickles & Salat', sub_ar: '5 قطع حلومي مع حمص ومخلل وسلطة' },
      { id: 'mix-teller', ar: 'مكس', de: 'Mix Teller', price: '10', sub: '3 Halloumi, 4 Falafel, Pommes, Hummus & Salat', sub_ar: '3 قطع حلومي، 4 حبات فلافل، بطاطا، حمص وسلطة' },
      { id: 'mix-frittiert', ar: 'مكس مقالي', de: 'Mix Frittiert Teller', price: '12', sub: 'Pommes, Aubergine, Blumenkohl, 2 Halloumi, Hummus, Mutabbal & Rote Bete', sub_ar: 'بطاطا، باذنجان، زهرة، قطعتين حلومي، حمص، متبل وسلطة الشوندر' },
      { id: 'premium', ar: 'على كيفك بريميوم', de: 'Ala Kaifak Premium', price: '20', sub: '10 Falafel, 4 Halloumi, Pommes, Oliven, Salat, Rote Bete, Hummus, Mutabbal & Pickles', sub_ar: '10 قطع فلافل، 4 قطع حلومي، بطاطا، زيتون، سلطة، شوندر، حمص، متبل ومخللات' },
    ],
    box: [
      { id: 'pommes', ar: 'بوكس بطاطا', de: 'Pommes', price: '4', sub: 'mit Ketchup oder Mayo', sub_ar: 'مع كتشب أو مايو' },
      { id: 'chili-cheese', ar: 'بطاطا جبنة وهالابينو', de: 'Chili Cheese Fries', price: '5' },
      { id: 'cheese-fries', ar: 'بطاطا مع صوص الجبنة', de: 'Cheese Fries', price: '5' },
      { id: 'falafel-box', ar: 'بوكس فلافل', de: 'Falafel Box', price: '6', sub: 'Salat & 6 Falafel', sub_ar: 'سلطة و6 قطع فلافل' },
      { id: 'falafel-einzeln', ar: 'فلافل فرط · 10 حبات', de: 'Falafel einzeln · 10 Stück', price: '5', sub: '10 Falafel einzeln für 5 €', sub_ar: 'عشر حبات فلافل فرط بـ 5 يورو' },
    ],
    salad: [
      { id: 'rote-beete', ar: 'سلطة شوندر', de: 'Rote-Bete-Salat', price: '4' },
      { id: 'musabaha', ar: 'صحن حمص', de: 'Hummus Teller', price: '5' },
      { id: 'mutabbal', ar: 'صحن متبل', de: 'Mutabbal Teller', price: '5' },
      { id: 'oliven-salat', ar: 'سلطة زيتون', de: 'Oliven-Salat', price: '5' },
      { id: 'baba-ghanoush', ar: 'بابا غنوج', de: 'Baba Ghanoush', price: '6' },
      { id: 'tabouleh', ar: 'تبولة', de: 'Tabouleh', price: '5' },
      { id: 'caesar', ar: 'سلطة سيزار', de: 'Caesar Salat', price: '6' },
    ],
  };

  const $ = (q) => document.querySelector(q);
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const eur = (p, cls) => (p ? `<span class="pr ${cls || ''}">${esc(p)}<i>€</i></span>` : '');
  const Q = new URLSearchParams(location.search);
  const K = Math.max(1, +Q.get('slow') || 1); // nur für die Aufnahme: alle Zeiten K-mal langsamer
  const pic = (x, cls) => `<div class="pic ${cls || ''}" style="background-image:url('img/r-${esc(x.id)}.webp')"></div>`;
  const ALL = [...MENU.sandwich, ...MENU.teller, ...MENU.box, ...MENU.salad];
  const by = (id) => ALL.find((x) => x.id === id);

  /* ---------- Szenen ---------- */
  const row = (x, i) => `<div class="mr" style="--i:${i}">${pic(x, 'mt')}<div class="mn"><b>${esc(x.de)}</b><span>${esc(x.ar)}</span></div>${eur(x.price)}</div>`;
  const grp = (de, ar, list, o) => `<section class="mg"><h3>${esc(de)} <b>${esc(ar)}</b></h3>${list.map((x, i) => row(x, i + o)).join('')}</section>`;
  const cols = (a, b, c) => ({ t: 14, cls: 'menu fk', html: `<div class="mcols"><div class="mc">${a}</div><div class="mc">${b}</div><div class="mc">${c}</div></div>` });
  const S = MENU.sandwich;
  const menuA = () => cols(grp('Sandwiches', 'السندويش', S.slice(0, 4), 0), grp('Sandwiches', 'السندويش', S.slice(4), 4), grp('Pommes & Boxen', 'بوكسات', MENU.box, 8));
  const menuB = () => cols(grp('Teller', 'الصحون', MENU.teller, 0), grp('Salate', 'السلطات', MENU.salad.slice(0, 4), 5), grp('Salate', 'السلطات', MENU.salad.slice(4), 9));
  function heroScene(x, kick, kick_ar) {
    return { t: 7, cls: 'hero', html: `<div class="hz">
      <div class="hpic">${pic(x, 'hp')}<div class="steam"><i></i><i></i><i></i></div></div>
      <div class="htx"><span class="kk">${esc(kick)} · ${esc(kick_ar)}</span>
        <h2>${esc(x.de)}</h2><b class="ar">${esc(x.ar)}</b>
        ${x.sub ? `<p>${esc(x.sub)}</p>` : ''}${x.sub_ar ? `<p class="ar">${esc(x.sub_ar)}</p>` : ''}
        ${eur(x.price, 'badge')}</div></div>` };
  }
  function trioScene(de, ar, list) {
    return { t: 8, cls: 'trio', html: `<h2 class="tt">${esc(de)} <b>${esc(ar)}</b></h2>
      <div class="tr">${list.map((x, i) => `<div class="ti" style="--i:${i}">${pic(x, 'tp')}<b>${esc(x.de)}</b><span class="ar">${esc(x.ar)}</span>${x.sub ? `<small>${esc(x.sub)}</small>` : ''}${eur(x.price, 'badge sm')}</div>`).join('')}</div>` };
  }
  const brandScene = () => ({ t: 7, cls: 'brand', html: `<img src="img/r-logo.webp" alt=""><h2>Echter syrischer Geschmack</h2><b class="ar">طعم شامي أصيل · صحتين على كل لقمة</b><div class="url">stein-olive.de</div><p>Online bestellen · Lieferung zu dir · اطلب أونلاين ومنوصّلك</p>` });

  const H = (id, a, b) => heroScene(by(id), a, b);
  const seq = [
    menuA(),
    H('premium', 'Für die ganze Familie', 'للعيلة كلها'),
    trioScene('Sandwiches', 'السندويش', [by('f-saj'), by('fh-saj'), by('f-smoon')]),
    H('mix-frittiert', 'Unser Tipp', 'جرّبو'),
    menuB(),
    H('falafel-teller', 'Der Klassiker', 'الأصلي'),
    trioScene('Pommes & Boxen', 'بطاطا وبوكسات', [by('pommes'), by('chili-cheese'), by('falafel-box')]),
    H('halloumi-teller', 'Frisch vom Grill', 'حلومي مشوي'),
    menuA(),
    H('fried', 'Knusprig frittiert', 'مقالي مقرمشة'),
    trioScene('Salate', 'السلطات', [by('tabouleh'), by('baba-ghanoush'), by('mutabbal')]),
    H('falafel-einzeln', 'Frisch frittiert', 'طازة من المقلاية'),
    menuB(),
    H('mix-teller', 'Von allem etwas', 'شوي من كل شي'),
    brandScene(),
  ];
  let n = Q.has('scene') ? +Q.get('scene') : 0;

  document.body.classList.add('olive');
  document.body.innerHTML = `<div class="tv">
    <header class="hd"><img src="img/r-logo.webp" alt=""><div><span class="br">${esc(MENU.brand)}</span><h1>${esc(MENU.title_de)} <small>${esc(MENU.title_ar)}</small></h1></div><div class="bar" id="bar"><i></i></div></header>
    <main id="st"></main>
    <div class="tick"><div class="tk">${Array(3).fill('<span>طعم شامي أصيل</span><i>✦</i><span>Echter syrischer Geschmack</span><i>✦</i><span>Online bestellen · stein-olive.de</span><i>✦</i><span>صحتين .. على كل لقمة</span><i>✦</i>').join('')}</div></div>
  </div>`;
  if (Q.has('video')) {
    document.body.classList.add('vid');
    const LEN = +Q.get('L') || seq.reduce((a, s) => a + s.t, 0), fit = (d) => LEN / Math.max(1, Math.round(LEN / d));
    const rs = document.documentElement.style;
    rs.setProperty('--tkd', fit(40) + 's'); rs.setProperty('--swd', fit(9) + 's'); rs.setProperty('--mtd', fit(20) + 's');
    const fx = document.createElement('div'); fx.className = 'fx';
    fx.innerHTML = Array.from({ length: 26 }, (_, i) => `<i style="--x:${(i * 37) % 100};--d:${fit([8.6, 10.75, 14.3333, 21.5][i % 4])};--w:${(i * 13) % 10};--s:${0.5 + ((i * 17) % 10) / 10}"></i>`).join('') + '<b class="sw"></b>';
    document.querySelector('.tv').appendChild(fx);
  }
  const st = $('#st'), bar = $('#bar i');
  function show() {
    const sc = seq[n % seq.length]; n++;
    const old = st.firstElementChild; if (old) { old.classList.add('out'); setTimeout(() => old.remove(), 700 * K); }
    const el = document.createElement('section'); el.className = `sc ${sc.cls}`; el.innerHTML = sc.html; st.appendChild(el);
    if (Q.has('video')) { bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = `${n % 2 ? 'barp' : 'barq'} ${sc.t}s linear forwards`; }
    else { bar.style.transition = 'none'; bar.style.width = '0'; void bar.offsetWidth; bar.style.transition = `width ${sc.t}s linear`; bar.style.width = '100%'; }
    if (sc.cls.startsWith('menu')) { const rows = [...el.querySelectorAll('.mr')]; let k = 0; el._t = setInterval(() => { rows.forEach((r) => r.classList.remove('hl')); rows[k++ % rows.length].classList.add('hl'); }, 1100 * K); }
    if (old && old._t) clearInterval(old._t);
    if (!Q.has('hold')) setTimeout(show, sc.t * 1000 * K);
  }
  if (Q.has('wait')) window.__go = show; else show();
  if (!Q.has('video')) setTimeout(() => location.reload(), 3600 * 1000);
})();
