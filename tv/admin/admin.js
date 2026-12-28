/* Stein & Olive – Steuerung der Bildschirme (nur Verwaltungs-Konto). Rechte prüft der Server (RLS). */
(() => {
  'use strict';
  const CFG = window.SO_CONFIG;
  const sb = window.supabase.createClient(CFG.url, CFG.key, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'so-staff-auth' } });
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MAX = 45 * 1024 * 1024;
  // schon vorhandene Menü-Videos der Passage
  const BUILTIN = [
    { t: 'video', u: 'media/manakish-menu-v2.mp4', n: 'فرن 1 (القائمة)' },
    { t: 'video', u: 'media/manakish-show-v2.mp4', n: 'فرن 2 (عرض الأكل)' },
    { t: 'video', u: 'media/falafel-alle-v2.mp4', n: 'فلافل (قائمة وعرض)' },
    { t: 'video', u: 'media/metzgerei-show-v2.mp4', n: 'ملحمة (عرض اللحمة)' },
    { t: 'image', u: 'media/manakish-menu.jpg', n: 'فرن: صورة ثابتة' },
    { t: 'image', u: 'media/falafel-menu.jpg', n: 'فلافل: صورة ثابتة' }
  ];
  let screens = [], media = [], conf = {}, timer = null, tt = null;

  function toast(t, bad) { const e = $('#toast'); e.textContent = t; e.className = bad ? 'err' : ''; e.hidden = false; clearTimeout(tt); tt = setTimeout(() => { e.hidden = true; }, bad ? 6000 : 2500); }
  const oops = e => { console.error(e); toast(!navigator.onLine ? 'ما في انترنت.' : 'ما زبطت: ' + (e.message || e), 1); };
  const missing = e => e && (['42P01', 'PGRST205', 'PGRST202'].includes(e.code));

  async function start() {
    const { data } = await sb.auth.getSession(); if (!data.session) return login();
    const { data: st, error } = await sb.from('staff').select('role,active').eq('user_id', data.session.user.id).maybeSingle();
    if (error) { oops(error); $('#app').innerHTML = '<div class="login"><button class="main" id="re">جرب من جديد</button></div>'; $('#re').onclick = start; return; }
    if (!st || !st.active || st.role !== 'admin') return login('هالصفحة لحساب الإدارة بس.');
    if (await load()) home();
  }

  async function login(msg) {
    clearInterval(timer);
    $('#app').innerHTML = `<form class="login"><img src="../../logo.png" alt="Stein & Olive"><h1>التحكم بالشاشات</h1>
      <p class="note">${esc(msg || 'ادخل بحساب الإدارة تبع الموقع.')}</p>
      <label class="f" id="uw"><span>اسم المستخدم</span><input type="text" id="u" autocapitalize="off" autocomplete="username"></label>
      <label class="f"><span>كلمة السر</span><input type="password" id="p" autocomplete="current-password"></label>
      <button class="main">دخول</button></form>`;
    sb.rpc('staff_logins').then(({ data }) => { const a = (data || []).filter(x => x.r === 'admin'); if (a.length === 1 && $('#u') && !$('#u').value) { $('#u').value = a[0].u; $('#uw').hidden = true; } });
    $('form').onsubmit = async e => {
      e.preventDefault(); const u = $('#u').value.trim().toLowerCase(), b = $('form button');
      if (!u || !$('#p').value) return toast('اكتب كلمة السر.', 1);
      b.disabled = true; const { error } = await sb.auth.signInWithPassword({ email: u.includes('@') ? u : u + CFG.loginDomain, password: $('#p').value }); b.disabled = false;
      if (error) { $('#uw').hidden = false; return toast(error.status === 400 ? 'كلمة السر غلط.' : 'ما قدرت اوصل للنظام: ' + error.message, 1); }
      start();
    };
  }

  async function load() {
    const [a, b, c] = await Promise.all([sb.from('tv_screens').select('*').order('id'), sb.from('tv_media').select('*').order('id', { ascending: false }), sb.from('tv_config').select('*').eq('id', 1).maybeSingle()]);
    const er = a.error || b.error || c.error;
    if (er) {
      if (missing(er)) {
        const sql = await fetch('../setup.sql', { cache: 'no-cache' }).then(r => r.ok ? r.text() : '').catch(() => '');
        $('#app').innerHTML = `<div class="login"><img src="../../logo.png" alt=""><h1>ضايل خطوة وحدة</h1><p>لازم نجهز قاعدة البيانات مرة وحدة بس.</p>
          <button class="main" id="cp">1. انسخ الكود</button>
          <p><a href="https://supabase.com/dashboard/project/${new URL(CFG.url).hostname.split('.')[0]}/sql/new" target="_blank" rel="noopener">2. افتح Supabase</a>، الصق الكود واكبس Run</p>
          <button class="quiet" id="re">3. خلصت، كمّل</button></div>`;
        $('#cp').onclick = async () => { try { if (!sql) throw 0; await navigator.clipboard.writeText(sql); toast('انتسخ الكود.'); } catch (_) { toast('ما انتسخ. حدّث الصفحة وجرب من جديد.', 1); } };
      }
      else { oops(er); if (screens.length) return false; $('#app').innerHTML = '<div class="login"><button class="main" id="re">جرب من جديد</button></div>'; }
      if ($('#re')) $('#re').onclick = start; return false;
    }
    const FA = 'media/falafel-alle-v2.mp4', START = { 1: 'media/manakish-menu-v2.mp4', 2: 'media/manakish-show-v2.mp4', 3: FA };
    const light = { 'media/metzgerei-show-v3.mp4': 'media/metzgerei-show-v2.mp4', '../menu/video/bildschirm-1.mp4': 'media/manakish-menu-v2.mp4', 'media/manakish-menu-l.mp4': 'media/manakish-menu-v2.mp4', 'media/manakish-show.mp4': 'media/manakish-show-v2.mp4', 'media/manakish-show-l.mp4': 'media/manakish-show-v2.mp4', '../menu/video/bildschirm-3.mp4': FA, '../menu/video/bildschirm-4.mp4': FA, 'media/falafel-show-l.mp4': FA, 'media/falafel-menu-v2.mp4': FA, 'media/falafel-show-v2.mp4': FA };
    screens = a.data.map(s => ({ ...s, items: (s.items.length || !START[s.id] ? s.items : [{ t: 'video', u: START[s.id] }]).map(i => ({ ...i, u: light[i.u] || i.u })) })); media = b.data; conf = c.data || {}; return true;
  }

  // fertige Menüs zuerst, dann Hochgeladenes; Standbilder nur zeigen, wenn sie irgendwo benutzt werden
  const lib = () => [...BUILTIN.filter(b => b.t === 'video' || screens.some(s => s.items.some(i => i.u === b.u))), ...media.map(m => ({ t: m.kind, u: m.url, n: m.name, m }))];
  const nameOf = i => (lib().find(x => x.u === i.u) || {}).n || i.n || 'ملف';
  const COVER = { 'media/manakish-menu-v2.mp4': 'manakish-menu', 'media/manakish-show-v2.mp4': 'manakish-show', 'media/falafel-alle-v2.mp4': 'fshow-1', 'media/metzgerei-show-v2.mp4': 'metzgerei-show' };
  const thumb = i => COVER[i.u] ? `<img src="../media/${COVER[i.u]}.jpg" alt="" loading="lazy"><i>فيديو</i>` : i.t === 'image' ? `<img src="${esc(/^media\//.test(i.u) ? '../' + i.u : i.u)}" alt="" loading="lazy">` : `<span>${esc(nameOf(i))}<br>فيديو</span>`;
  function status(s) {
    const age = s.last_seen ? (Date.now() - new Date(s.last_seen)) / 1000 : Infinity;
    if (age === Infinity) return ['', 'لسا ما انوصلت'];
    if (age > 150) return ['', 'مو شغالة'];
    return !s.info ? ['on', 'شغالة'] : s.info[0] === '·' ? ['on', 'شغالة · ' + s.info.slice(1)] : ['err', s.info];
  }

  function home() {
    $('#app').innerHTML = `<header><img src="../../logo.png" alt=""><h1>التحكم بالشاشات</h1><button id="out">خروج</button></header>
      <div class="wrap"><div class="bar"><button id="dark"></button><button class="quiet" id="ident">فرجيني الأرقام</button></div>
      <p class="note" id="dn"></p><div class="grid" id="grid"></div></div>`;
    $('#out').onclick = async () => { await sb.auth.signOut({ scope: 'local' }); login(); };
    $('#dark').onclick = async () => {
      const d = !conf.dark; const { error } = await sb.from('tv_config').update({ dark: d }).eq('id', 1); if (error) return oops(error);
      conf.dark = d; draw(); toast(d ? 'رح تعتم كل الشاشات خلال ثواني.' : 'رح يرجع العرض خلال أقل من دقيقة.');
    };
    $('#ident').onclick = async () => { const { error } = await sb.from('tv_config').update({ ident_until: new Date(Date.now() + 60000).toISOString() }).eq('id', 1); if (error) return oops(error); toast('كل شاشة رح تفرجي رقمها حوالي دقيقة.'); };
    draw(); clearInterval(timer);
    timer = setInterval(async () => { if (document.visibilityState === 'visible' && $('#sheet').hidden && await load() && $('#grid')) draw(); }, 20000);
  }
  function draw() {
    $('#dark').className = conf.dark ? 'main' : 'quiet'; $('#dark').textContent = conf.dark ? 'رجّع العرض' : 'عتّم كل الشاشات';
    $('#dn').textContent = conf.dark ? 'الشاشات معتمة هلق.' : 'اكبس على شاشة لتختار شو تعرض. من 12 بالليل لـ 7 الصبح بتعتم كل الشاشات لحالها.'; $('#dn').className = 'note' + (conf.dark ? ' alert' : '');
    $('#grid').innerHTML = screens.map(s => { const [c, t] = status(s), i = s.items[0];
      return `<button class="scr" data-id="${s.id}"><span class="pic">${i ? thumb(i) + (s.items.length > 1 ? `<i>${s.items.length} ملفات</i>` : '') : 'فاضية'}</span><span class="cap"><b>${s.id}${s.name ? ' · ' + esc(s.name) : ''}</b><span class="st ${c}">${esc(t)}</span></span></button>`; }).join('');
    $$('.scr').forEach(b => b.onclick = () => edit(+b.dataset.id));
  }

  function edit(id) {
    const s = screens.find(x => x.id === id); let sel = s.items.map(i => ({ ...i })), dirty = false, busy = false, multi = sel.length > 1;
    const sh = $('#sheet'); sh.hidden = false; sh.scrollTop = 0; document.body.style.overflow = 'hidden';
    sh.innerHTML = `<div class="shd"><h2>شاشة ${id}</h2><button id="x">إغلاق</button></div><div class="wrap">
      <label class="f"><span>اسم الشاشة (مثلاً: الفرن يمين)</span><input type="text" id="nm" maxlength="60" value="${esc(s.name)}"></label>
      <h3>شو بدك تعرض؟</h3><p class="note" id="hint"></p>
      <input type="file" id="file" accept="image/*,video/mp4" multiple hidden><p class="note" id="prog"></p>
      <div class="lib" id="lib"></div>
      <label class="c"><input type="checkbox" id="multi" ${multi ? 'checked' : ''}><span>اعرض أكتر من ملف ورا بعض</span></label>
      <label class="f" id="sw"><span>كم ثانية تضل كل صورة</span><input type="number" id="sec" min="3" max="600" inputmode="numeric" value="${s.sec}"></label>
      <button id="up">ارفع صورة أو فيديو جديد</button>
      <label class="c"><input type="checkbox" id="fit" ${s.fit === 'cover' ? 'checked' : ''}><span>عبّي الشاشة كلها (ممكن ينقص من الأطراف)</span></label>
      <div class="foot"><button class="quiet" id="all">على كل الشاشات</button><button class="main" id="ok">احفظ واعرض</button></div></div>`;
    const list = () => {
      const all = lib(); sel = sel.filter(i => all.some(x => x.u === i.u));
      $('#lib').innerHTML = all.map((x, k) => { const at = sel.findIndex(i => i.u === x.u);
        return `<div class="it${at >= 0 ? ' on' : ''}">${at >= 0 ? `<span class="num">${multi ? at + 1 : '✓'}</span>` : ''}${x.m ? `<button class="del" data-del="${k}" aria-label="حذف ${esc(x.n)}"><svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round"><path d="M5 7h14M10 4h4M7 7l1 13h8l1-13"/></svg></button>` : ''}<button class="p" data-k="${k}" aria-pressed="${at >= 0}"><span class="pic">${thumb(x)}</span><span class="t">${esc(x.n)}</span></button></div>`; }).join('');
      $$('[data-k]', sh).forEach(b => b.onclick = () => { const x = all[+b.dataset.k], at = sel.findIndex(i => i.u === x.u); if (!multi) sel = [{ t: x.t, u: x.u }]; else if (at >= 0) sel.splice(at, 1); else if (sel.length >= 40) return toast('أكتر شي 40 ملف.', 1); else sel.push({ t: x.t, u: x.u }); dirty = true; list(); });
      $$('[data-del]', sh).forEach(b => b.onclick = () => del(all[+b.dataset.del].m));
      $('#hint').textContent = multi ? 'اكبس على الملفات بالترتيب يلي بدك ياه.' : 'اكبس على شي واحد، وبيبدّل القديم لحاله.';
      $('#sw').hidden = !(sel.length > 1 && sel.some(i => i.t === 'image'));
    };
    async function del(m) {
      const used = screens.filter(z => z.items.some(i => i.u === m.url)).map(z => z.id);
      if (!confirm(used.length ? `هالملف معروض على شاشة ${used.join(' و ')}. إذا حذفته رح يختفي منها. تحذفه؟` : 'تحذف هالملف نهائياً؟')) return;
      try {
        for (const n of used) { const z = screens.find(q => q.id === n), items = z.items.filter(i => i.u !== m.url); const r = await sb.from('tv_screens').update({ items }).eq('id', n); if (r.error) throw r.error; z.items = items; }
        const r1 = await sb.storage.from('tv').remove([m.path]); if (r1.error) throw r1.error;
        const r2 = await sb.from('tv_media').delete().eq('id', m.id); if (r2.error) throw r2.error;
        media = media.filter(q => q.id !== m.id); list(); toast('انحذف.');
      } catch (e) { oops(e); }
    }
    const close = () => { if (busy) return toast('استنى ليخلص الرفع.', 1); if (dirty && !confirm('ما حفظت التغييرات. تطلع؟')) return; sh.hidden = true; sh.innerHTML = ''; document.body.style.overflow = ''; draw(); };
    const save = async every => {
      if (busy) return toast('استنى ليخلص الرفع.', 1);
      if (every && !confirm('كل الشاشات رح تعرض نفس الشي، وبينمسح اختيار كل شاشة. أكيد؟')) return;
      const o = { items: sel, sec: Math.min(600, Math.max(3, parseInt($('#sec').value, 10) || 10)), fit: $('#fit').checked ? 'cover' : 'contain' }, name = $('#nm').value.trim();
      $('#ok').disabled = $('#all').disabled = true;
      let r = await sb.from('tv_screens').update({ ...o, name }).eq('id', id).select('id');
      if (!r.error && every) r = await sb.from('tv_screens').update(o).gte('id', 1).select('id');
      if ($('#ok')) $('#ok').disabled = $('#all').disabled = false;
      if (r.error || !r.data.length) return oops(r.error || new Error('ما في صلاحية'));
      screens.forEach(z => { if (every || z.id === id) Object.assign(z, JSON.parse(JSON.stringify(o))); if (z.id === id) z.name = name; });
      dirty = false; close(); toast(conf.dark ? 'انحفظ. الشاشات معتمة، اكبس «رجّع العرض».' : 'انحفظ. رح يطلع عالشاشة خلال نص دقيقة.');
    };
    $('#x').onclick = close; $('#ok').onclick = () => save(false); $('#all').onclick = () => save(true);
    ['nm', 'sec', 'fit'].forEach(i => { $('#' + i).oninput = () => { dirty = true; }; });
    $('#multi').onchange = e => { multi = e.target.checked; if (!multi && sel.length > 1) { sel = sel.slice(0, 1); dirty = true; } list(); };
    $('#up').onclick = () => $('#file').click();
    $('#file').onchange = async e => {
      const fs = [...e.target.files]; e.target.value = ''; if (!fs.length) return; busy = true; $('#up').disabled = true; let n = 0, bad = '';
      for (const f of fs) {
        $('#prog').textContent = `عم ارفع ${++n} من ${fs.length}…`;
        try { const m = await upload(f); media.unshift(m); if (!multi) sel = []; sel.push({ t: m.kind, u: m.url }); dirty = true; list(); } catch (er) { console.error(er); bad += (bad ? ' ' : '') + `${f.name}: ${er.message || er}.`; }
      }
      busy = false; $('#up').disabled = false; $('#prog').textContent = bad;
      toast(bad ? 'في ملف ما انرفع.' : 'انرفع. اكبس «احفظ واعرض».', bad ? 1 : 0);
    };
    list();
  }

  async function upload(f) {
    const vid = f.type.startsWith('video/'); let blob = f;
    if (vid) { if (f.type !== 'video/mp4') throw new Error('لازم يكون الفيديو MP4'); if (f.size > MAX) throw new Error('الفيديو أكبر من 45 ميغا، قصّره'); }
    else if (f.type.startsWith('image/')) blob = await shrink(f); else throw new Error('بس صور وفيديو');
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8), path = id + (vid ? '.mp4' : '.jpg');
    const up = await sb.storage.from('tv').upload(path, blob, { contentType: vid ? 'video/mp4' : 'image/jpeg', cacheControl: '31536000', upsert: false });
    if (up.error) throw up.error;
    const url = sb.storage.from('tv').getPublicUrl(path).data.publicUrl;
    const r = await sb.from('tv_media').insert({ kind: vid ? 'video' : 'image', name: f.name.replace(/\.[^.]+$/, '').slice(0, 120), path, url, size: blob.size }).select().single();
    if (r.error) { await sb.storage.from('tv').remove([path]); throw r.error; }
    return r.data;
  }
  // Fotos auf Full-HD verkleinern: lädt schnell und spart Speicher
  function shrink(f) {
    return new Promise((ok, no) => {
      const u = URL.createObjectURL(f), im = new Image();
      im.onerror = () => { URL.revokeObjectURL(u); no(new Error('ما بقدر افتح هالصورة')); };
      im.onload = () => {
        const k = Math.min(1, 1920 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
        c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
        const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
        c.toBlob(b => b ? ok(b) : no(new Error('ما بقدر افتح هالصورة')), 'image/jpeg', .86);
      };
      im.src = u;
    });
  }
  start();
})();
