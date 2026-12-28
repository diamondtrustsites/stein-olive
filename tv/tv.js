/* Stein & Olive – Anzeige für einen Bildschirm.
   Läuft im Browser des Fernsehers (deshalb bewusst alte JS-Schreibweise).
   Merkt sich Nummer + letzte Anzeige und zeigt sie nach dem Einschalten sofort wieder. */
(function () {
  'use strict';
  var CFG = window.SO_CONFIG, N = 11, CACHE = 'so-tv-media';
  // schwere Originale -> leichte Fassung; Standbild erscheint sofort, solange das Video lädt
  var LIGHT = { 'media/metzgerei-show-v2.mp4': 'media/metzgerei-show-v3.mp4', '../menu/video/bildschirm-1.mp4': 'media/manakish-menu-v2.mp4', 'media/manakish-menu-l.mp4': 'media/manakish-menu-v2.mp4', 'media/manakish-show.mp4': 'media/manakish-show-v2.mp4', 'media/manakish-show-l.mp4': 'media/manakish-show-v2.mp4', '../menu/video/bildschirm-3.mp4': 'media/falafel-alle-v2.mp4', '../menu/video/bildschirm-4.mp4': 'media/falafel-alle-v2.mp4', 'media/falafel-show-l.mp4': 'media/falafel-alle-v2.mp4', 'media/falafel-menu-v2.mp4': 'media/falafel-alle-v2.mp4', 'media/falafel-show-v2.mp4': 'media/falafel-alle-v2.mp4' };
  // noch nichts ausgewählt: Bildschirm 1-3 zeigen von selbst Bäckerei 1, Bäckerei 2, Falafel
  var START = { 1: 'media/manakish-menu-v2.mp4', 2: 'media/manakish-show-v2.mp4', 3: 'media/falafel-alle-v2.mp4' };
  var POSTER = {
    'media/falafel-alle-v2.mp4': 'media/falafel-menu.jpg', 'media/falafel-alle-s.mp4': 'media/falafel-menu.jpg', 'media/manakish-menu-v2.mp4': 'media/manakish-menu.jpg', 'media/manakish-show-v2.mp4': 'media/manakish-show.jpg', 'media/falafel-menu-v2.mp4': 'media/falafel-menu.jpg', 'media/falafel-show-v2.mp4': 'media/falafel-show.jpg',
    'media/manakish-menu-s.mp4': 'media/manakish-menu.jpg', 'media/manakish-show-s.mp4': 'media/manakish-show.jpg', 'media/falafel-menu-s.mp4': 'media/falafel-menu.jpg', 'media/falafel-show-s.mp4': 'media/falafel-show.jpg',
    'media/metzgerei-show-v3.mp4': 'media/metzgerei-show.jpg', 'media/metzgerei-show-s3.mp4': 'media/metzgerei-show.jpg' };
  var $ = function (i) { return document.getElementById(i); };
  var ls = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var no = 0, state = null, sig = '', run = 0, timer = null, blobs = {}, info = '', stop = null, pollT = null, pickT = null;

  // Stufe je Fernseher: 0 = normales Video, 1 = leichtes Video, 2 = Bilder. Stockt ein Video, geht es automatisch eine Stufe runter.
  var TIER = 'so_tv_tier_8', isDark = false, off = 0, played = false;
  function tier() { return Math.min(1, parseInt(ls.get(TIER), 10) || 0); }
  function expand(items) {
    var out = [], t = tier();
    items.forEach(function (i) {
      var u = LIGHT[i.u] || i.u, m = /^media\/(manakish|falafel|metzgerei)-(menu|show|alle)-v[23]\.mp4$/.exec(u), n;
      if (!m || !t) return out.push({ t: i.t, u: u, d: i.d });
      if (t === 1) return out.push({ t: 'video', u: u.replace('-v2', '-s').replace('-v3', '-s3'), d: i.d });
      if (m[2] === 'menu') return out.push({ t: 'image', u: POSTER[u], d: i.d || 30 });
      for (n = 1; n <= 11; n++) { if (m[2] === 'alle' && (n === 1 || n === 6)) out.push({ t: 'image', u: POSTER[u], d: 30 }); out.push({ t: 'image', u: 'media/' + ({ manakish: 'm', falafel: 'f', metzgerei: 'z' })[m[1]] + 'show-' + n + '.jpg', d: 7 }); }
    });
    return out;
  }

  /* ---- Nachtruhe: 0 bis 7 Uhr (deutsche Zeit) schwarz ---- */
  var NIGHT = [0, 7];
  function hour() {
    var d = new Date(Date.now() + off);
    try { return parseInt(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', hour: '2-digit', hour12: false }).format(d), 10) % 24; } catch (e) { return d.getHours(); }
  }
  function night() { var h = hour(); return h >= NIGHT[0] && h < NIGHT[1]; }
  // Uhr des Fernsehers kann falsch gehen: Zeit vom Webserver nehmen
  function clock(done) {
    var x = new XMLHttpRequest(); x.open('HEAD', '../config.js?t=' + Date.now()); x.timeout = 15000;
    x.onload = function () { var t = Date.parse(x.getResponseHeader('Date') || ''); if (x.status === 200 && t) { off = Math.abs(t - Date.now()) > 120000 ? t - Date.now() : 0; if (state) apply(state); if (done) done(); } };
    x.send();
  }

  /* ---- Nummer ---- */
  function valid(v) { v = parseInt(v, 10); return v >= 1 && v <= N ? v : 0; }
  function setNo(v) {
    no = v; ls.set('so_tv_no', String(v));
    try { history.replaceState(null, '', '?s=' + v); } catch (e) {}
    $('pick').style.display = 'none'; clearTimeout(pickT);
    state = null; isDark = false; sig = ''; info = ''; clearStage(); message('شاشة رقم ' + v);
    var old = ls.get('so_tv_state_' + v); if (old) { try { old = JSON.parse(old); old.ident = false; apply(old); } catch (e) {} }
    poll();
  }
  function pick() {
    var h = '', i; for (i = 1; i <= N; i++) h += '<button data-n="' + i + '">' + i + '</button>';
    $('nums').innerHTML = h; $('nums').dir = 'ltr'; $('pick').style.display = 'block';
    var bs = $('nums').children;
    for (i = 0; i < bs.length; i++) bs[i].onclick = function (e) { e.stopPropagation(); setNo(+this.getAttribute('data-n')); full(); };
    bs[(no || 1) - 1].focus();
    clearTimeout(pickT); if (no) pickT = setTimeout(function () { $('pick').style.display = 'none'; }, 30000);
  }
  function full() { var d = document.documentElement, f = d.requestFullscreen || d.webkitRequestFullscreen; if (f && !document.fullscreenElement && !document.webkitFullscreenElement) { try { var p = f.call(d); if (p && p.catch) p.catch(function () {}); } catch (e) {} } wake(); }
  var typed = '', typeT = null;
  addEventListener('keydown', function (e) {
    var open = $('pick').style.display === 'block', k = e.key, c = e.keyCode;
    var dg = /^[0-9]$/.test(k) ? k : (c >= 48 && c <= 57 ? String(c - 48) : null);
    if (!open) { if (dg === '0') pick(); else full(); return; }
    if (dg !== null) { typed += dg; clearTimeout(typeT); typeT = setTimeout(function () { var v = valid(typed); typed = ''; if (v) setNo(v); }, 1200); return; }
    var bs = [].slice.call($('nums').children), at = bs.indexOf(document.activeElement), to = -1;
    if (k === 'ArrowRight' || c === 39) to = at + 1; else if (k === 'ArrowLeft' || c === 37) to = at - 1;
    else if (k === 'ArrowDown' || c === 40) to = at + 6; else if (k === 'ArrowUp' || c === 38) to = at - 6; else return;
    e.preventDefault(); if (at < 0) to = 0; if (bs[to]) bs[to].focus(); else if (c === 40 || k === 'ArrowDown') bs[bs.length - 1].focus();
  });
  addEventListener('click', full);

  /* ---- Fernseher wach halten ---- */
  function wake() {
    var w = $('wach'), p; if ($('stage').querySelector('video')) { try { w.pause(); } catch (e) {} } else try { p = w.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
    if (navigator.wakeLock && document.visibilityState === 'visible') navigator.wakeLock.request('screen').catch(function () {});
  }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') { wake(); poll(); } });

  /* ---- Server fragen ---- */
  function poll() {
    clearTimeout(pollT); if (!no) return;
    var me = no, x = new XMLHttpRequest();
    var next = function () { clearTimeout(pollT); pollT = setTimeout(poll, isDark ? 45000 : 20000); };
    x.open('POST', CFG.url + '/rest/v1/rpc/tv_state'); x.timeout = 15000;
    x.setRequestHeader('apikey', CFG.key); x.setRequestHeader('Content-Type', 'application/json');
    x.onload = function () {
      if (me !== no) return;
      if (x.status === 200) { try { var s = JSON.parse(x.responseText); if (s) { ls.set('so_tv_state_' + me, JSON.stringify(s)); apply(s); } } catch (e) {} }
      else if (!sig) message('النظام لسا مو جاهز (' + x.status + ')');
      next();
    };
    x.onerror = x.ontimeout = function () { if (me !== no) return; if (!sig) message('ما في انترنت، عم جرب من جديد…'); next(); };
    x.send(JSON.stringify({ p_id: no, p_info: info }));
  }
  function apply(s) {
    if ((!s.items || !s.items.length) && START[no]) s.items = [{ t: 'video', u: START[no] }];
    var was = isDark; state = s; isDark = !!s.dark || night();
    $('dark').style.display = isDark ? 'block' : 'none';
    $('ident').style.display = s.ident ? 'block' : 'none'; $('ident').textContent = no;
    var g = JSON.stringify([s.items, s.sec, s.fit]);
    if (isDark) { if (!was || $('stage').firstChild) { sig = ''; run++; clearStage(); } $('wait').style.display = 'none'; return; }
    if (g === sig) return; sig = g; info = '';
    $('stage').className = s.fit === 'cover' ? 'fill' : '';
    play(expand(s.items || []), Math.max(3, s.sec || 10));
  }
  function message(t) { $('msg').textContent = t; $('wait').style.display = 'flex'; }
  function clearStage() { clearTimeout(timer); if (stop) { stop(); stop = null; } var st = $('stage'); while (st.firstChild) drop(st.firstChild); for (var u in blobs) URL.revokeObjectURL(blobs[u]); blobs = {}; }
  function drop(el) { if (el.tagName === 'VIDEO') { el.onended = el.onerror = null; try { el.pause(); el.removeAttribute('src'); el.load(); } catch (e) {} } if (el.parentNode) el.parentNode.removeChild(el); }

  /* ---- Datei einmal laden, dann vom Gerät abspielen (spart Datenvolumen, läuft ohne Internet weiter) ---- */
  // Videos in kleinen Stücken holen: bricht das WLAN kurz weg, wird nur das eine Stück wiederholt
  function pieces(url) {
    var P = 393216, parts = [], got = 0, total = 0;
    function one(tries) {
      return new Promise(function (ok, no) {
        var x = new XMLHttpRequest(); x.open('GET', url); x.responseType = 'arraybuffer'; x.timeout = 30000;
        x.setRequestHeader('Range', 'bytes=' + got + '-' + (got + P - 1));
        x.onload = function () { if ((x.status === 206 || x.status === 200) && x.response && x.response.byteLength) ok(x); else no(new Error('HTTP ' + x.status)); };
        x.onerror = function () { no(new Error('net')); }; x.ontimeout = function () { no(new Error('langsam')); }; x.send();
      }).then(function (x) {
        if (x.status === 200) return new Blob([x.response], { type: 'video/mp4' });
        var cr = /\/(\d+)$/.exec(x.getResponseHeader('Content-Range') || ''); if (!cr) throw new Error('range');
        total = +cr[1]; parts.push(x.response); got += x.response.byteLength;
        if (!$('stage').querySelector('.on')) message('عم حمّل العرض… ' + Math.floor(got / total * 100) + '%');
        return got >= total ? new Blob(parts, { type: 'video/mp4' }) : one(0);
      }, function (e) {
        if (tries >= 6 || /HTTP 4/.test(e.message)) throw e;
        return new Promise(function (go) { setTimeout(go, 1500 * (tries + 1)); }).then(function () { return one(tries + 1); });
      });
    }
    return one(0);
  }
  function load(url) {
    if (/\.mp4$/.test(url) && !/^https?:/.test(url)) return pieces(url);
    return new Promise(function (ok, no) {
      var x = new XMLHttpRequest(), t = null, arm = function () { clearTimeout(t); t = setTimeout(function () { x.abort(); no(new Error('stall')); }, 45000); };
      x.open('GET', url); x.responseType = 'blob'; arm();
      x.onprogress = function (e) { arm(); if (e.lengthComputable && !$('stage').querySelector('.on')) message('عم حمّل العرض… ' + Math.floor(e.loaded / e.total * 100) + '%'); };
      x.onload = function () { clearTimeout(t); if (x.status === 200 && x.response) ok(x.response); else no(new Error('HTTP ' + x.status)); };
      x.onerror = function () { clearTimeout(t); no(new Error('net')); }; x.send();
    });
  }
  // Bild still im Hintergrund sichern, damit es auch ohne Internet kommt
  var kept = {}, imgs = {};
  function stash(url) {
    if (kept[url] || !window.caches) return; kept[url] = 1;
    setTimeout(function () { try { caches.open(CACHE).then(function (c) { return c.match(url).then(function (h) { if (!h) return fetch(url).then(function (r) { if (r.status === 200) return c.put(url, r); }); }); }).catch(function () {}); } catch (e) {} }, 4000);
  }
  function media(url) {
    if (blobs[url]) return Promise.resolve(blobs[url]);
    var store = window.caches ? caches.open(CACHE).catch(function () { return null; }) : Promise.resolve(null);
    return store.then(function (c) {
      return (c ? c.match(url).catch(function () { return null; }) : Promise.resolve(null)).then(function (hit) {
        if (hit) return hit.blob().catch(function () { return load(url); });
        return load(url).then(function (b) {
          if (!c) return b;
          var h = { 'Content-Type': b.type || 'application/octet-stream' };
          return c.put(url, new Response(b, { headers: h })).then(function () { return b; }, function () { return b; });
        });
      });
    }).then(function (b) { return (blobs[url] = URL.createObjectURL(b)); });
  }
  function tidy(items) {
    var keep = {}, use = {};
    items.concat(items.filter(function (i) { return POSTER[i.u]; }).map(function (i) { return { u: POSTER[i.u] }; })).forEach(function (i) { use[i.u] = 1; keep[new URL(i.u, location.href).href] = 1; });
    for (var u in blobs) if (!use[u]) { URL.revokeObjectURL(blobs[u]); delete blobs[u]; }
    for (var g in imgs) if (!use[g]) delete imgs[g];
    if (!window.caches) return;
    caches.open(CACHE).then(function (c) { return c.keys().then(function (ks) { ks.forEach(function (k) { if (!keep[k.url]) c.delete(k); }); }); }).catch(function () {});
  }

  /* ---- Abspielen ---- */
  function play(items, sec) {
    var id = ++run, i = 0, bad = 0, ready = false;
    if (!items.length) { clearStage(); message('شاشة رقم ' + no + ' جاهزة. اختار شو تعرض من موبايلك.'); return; }
    if (!$('stage').firstChild) message('عم حمّل العرض…');
    clearTimeout(timer);
    function show(el, after) {
      if (id !== run) { drop(el); return; }
      $('wait').style.display = 'none'; bad = 0; el.className = 'on'; if (info) { info = ''; }
      var st = $('stage'), old = []; for (var n = 0; n < st.children.length; n++) if (st.children[n] !== el) old.push(st.children[n]);
      old.forEach(drop); if (!ready) { ready = true; tidy(items); }
      info = '·' + (el.tagName === 'VIDEO' ? (/-s\.mp4$/.test(items[i].u) ? 'فيديو خفيف' : 'فيديو') : 'صورة') + (items[i].t === 'video' && ls.get('so_tv_noblob') === '1' ? ' مباشر' : '');
      if (after) after();
    }
    function go() { if (id !== run) return; i = (i + 1) % items.length; step(); }
    function fail(what) {
      if (id !== run) return; info = what; bad++; if (!$('stage').querySelector('.on')) message(what + '. عم جرب من جديد…');
      timer = setTimeout(go, bad >= items.length ? 15000 : 300);
    }
    function step() {
      if (id !== run) return; clearTimeout(timer); if (stop) { stop(); stop = null; }
      var it = items[i], one = items.length === 1, dur = (it.d || sec) * 1000;
      if (it.t === 'page') {
        var f = document.createElement('iframe'), d = 0; f.onload = function () { if (!d) { d = 1; show(f, function () { if (!one) timer = setTimeout(go, dur); }); } };
        f.src = it.u; $('stage').insertBefore(f, $('stage').firstChild); return;
      }
      if (it.t === 'video') {
        if (POSTER[it.u] && !played && !$('stage').querySelector('.on')) poster(POSTER[it.u], false);
        // erst komplett laden, dann abspielen: während das Video läuft, braucht es kein Internet
        if (ls.get('so_tv_noblob') === '1') video(it.u, one, it.u, true);
        else media(it.u).then(function (src) { if (id === run) video(src, one, it.u, false); }, function (e) { if (id === run) fail('ما قدر يحمّل الفيديو (' + ((e && e.message) || 'net') + ')'); });
      } else image(it.u, one, dur, it.u, false);
    }
    // Bild direkt laden; klappt das nicht (z. B. kein Internet), aus dem Speicher
    function pic(url, saved, ok, no) {
      if (imgs[url]) return ok(imgs[url]);   // schon geladen: nicht noch einmal übertragen
      var m = new Image(), end = false, t = setTimeout(function () { bad2('stall'); }, 40000);
      function bad2(w) { if (end) return; end = true; clearTimeout(t); m.onload = m.onerror = null; if (saved || id !== run) return no(w); media(url).then(function (src) { var n = new Image(); n.onload = function () { imgs[url] = n; ok(n); }; n.onerror = function () { no('img'); }; n.src = src; }, function (e) { no((e && e.message) || 'net'); }); }
      m.onload = function () { if (end) return; end = true; clearTimeout(t); imgs[url] = m; ok(m); stash(url); };
      m.onerror = function () { bad2('img'); }; m.src = url;
    }
    function poster(url) { pic(url, false, function (m) { if (id === run && !$('stage').querySelector('.on')) { m.className = 'on'; $('stage').appendChild(m); $('wait').style.display = 'none'; } }, function () {}); }
    function image(url, one, dur) {
      pic(url, false, function (m) { if (id !== run) return; $('stage').appendChild(m); show(m, function () { if (!one) timer = setTimeout(go, dur); }); }, function (w) { fail('ما قدر يفتح الصورة (' + w + ')'); });
    }
    // Spielt der Fernseher keine gespeicherten Videos (blob:), läuft es direkt von der Adresse -
    // dann aber verdeckt hinter dem Standbild, bis es ganz gepuffert ist. Stockt es, kommt das Standbild zurück.
    function video(src, one, url, direct) {
      try { $('wach').pause(); } catch (e) {}
      var v = document.createElement('video'), shown = false, over = false, last = 0, still = 0, smooth = 0, moved = false, cover = imgs[POSTER[url]], hangs = 0, win = 0, q0 = null, badWin = 0;
      v.muted = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.autoplay = true; v.loop = one; v.preload = 'auto';
      var kick = function () { var p = v.play(); if (p && p.catch) p.catch(function () {}); };
      var lose = function (t) {
        if (over || id !== run) return; over = true; if (stop) { stop(); stop = null; } drop(v);
        if (direct) return fail(t);
        if (!moved) ls.set('so_tv_noblob', '1');
        setTimeout(function () { if (id === run) video(url, one, url, true); }, 300);
      };
      // Fernseher schafft dieses Video nicht flüssig -> Standbild drüber und leichtere Stufe nehmen
      var lighter = function () {
        if (over || id !== run || !POSTER[url]) return false; over = true; if (stop) { stop(); stop = null; }
        if (tier() >= 1) { over = false; return false; } ls.set(TIER, '1');
        sig = ''; if (state) apply(state); return true;
      };
      var frames = function () { try { var q = v.getVideoPlaybackQuality(); return [q.totalVideoFrames, q.droppedVideoFrames]; } catch (e) { return null; } };
      var full = function () { try { var b = v.buffered; return b.length > 0 && v.duration > 0 && b.start(0) < .3 && b.end(b.length - 1) >= v.duration - .4 && b.length === 1; } catch (e) { return false; } };
      v.onended = function () { if (!over) go(); }; v.onerror = function () { lose('هالفيديو ما بيشتغل على هالشاشة'); };
      v.src = src; $('stage').insertBefore(v, $('stage').firstChild); kick();
      var t = setInterval(function () {
        if (v.currentTime !== last) { last = v.currentTime; still = 0; smooth += .5; moved = true; } else { still += .5; smooth = 0; if (still % 4 === 0) kick(); }
        cover = cover || imgs[POSTER[url]];
        var seam = v.duration > 0 && (last < 1 || last > v.duration - 1);
        if (shown && still === (seam ? 4 : 1.5)) { hangs++; if (hangs >= 2 && lighter()) return; }
        if (shown && ++win >= 30) {      // alle 15 s: wie viele Bilder wurden ausgelassen?
          win = 0; var q = frames(); if (q && q0 && q[0] - q0[0] > 100) { badWin = (q[1] - q0[1]) / (q[0] - q0[0]) > .3 ? badWin + 1 : 0; if (badWin >= 2 && lighter()) return; } q0 = q;
        }
        if (!shown && moved && still === 0 && true) { shown = true; played = true; show(v); }
        if (still >= (direct ? 60 : moved ? 20 : 12)) lose('الفيديو وقف على هالشاشة');
      }, 500);
      stop = function () { clearInterval(t); };
    }
    step();
  }

  /* ---- Start ---- */
  if ('serviceWorker' in navigator) { try { navigator.serviceWorker.register('sw.js').catch(function () {}); } catch (e) {} }
  setInterval(function () { if (state && night() !== isDark && !state.dark) apply(state); }, 10000);
  clock(); setInterval(clock, 3600 * 1000);
  // einmal pro Nacht frisch laden (nur im Dunkeln und nur, wenn die Seite erreichbar ist)
  var since = Date.now();
  setInterval(function () { if (night() && hour() >= 5 && Date.now() - since > 12 * 3600 * 1000) { since = Date.now() - 11.5 * 3600 * 1000; clock(function () { location.reload(); }); } }, 60000);
  wake(); setInterval(wake, 60000);
  var q = /[?&]s=(\d+)/.exec(location.search), first = valid(q && q[1]) || valid(ls.get('so_tv_no'));
  if (first) setNo(first); else pick();
})();
