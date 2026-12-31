/* Comment mode of the website preview. It loads only after a visitor opens a link that ends in #review=<name before @maknana.sa>.
   Comments stay in this browser until the visitor sends them by email. Nothing goes to any server. Never part of a release build. */
(function () {
  'use strict';
  var d = document, w = window, L = w.localStorage, KEY = 'mkReview', DOMAIN = '@maknana.sa';
  if (w.__mkReview) { return; } w.__mkReview = 1;
  var S; try { S = JSON.parse(L.getItem(KEY)) || {}; } catch (e) { S = {}; }
  S.items = S.items || []; S.n = S.n || 0; S.name = S.name || '';
  var m = /^#review(?:=([a-z0-9._-]{1,40}))?$/i.exec(w.location.hash);
  if (m) { S.off = 0; if (m[1]) { S.to = m[1].toLowerCase(); } try { w.history.replaceState(w.history.state, '', w.location.pathname + w.location.search); } catch (e) { } }
  function save() { try { L.setItem(KEY, JSON.stringify(S)); return true; } catch (e) { return false; } }
  save();
  var ar = d.documentElement.lang === 'ar', touch = w.matchMedia('(pointer: coarse)').matches, build = (d.currentScript && d.currentScript.getAttribute('data-build')) || S.build || ''; S.build = build;
  var T = ar ? {
    mode: 'وضع التعليق', add: 'إضافة تعليق', list: 'التعليقات', send: 'إرسال', pick: touch ? 'اضغط على النص أو الصورة أو الفيديو المطلوب تغييره.' : 'انقر على النص أو الصورة أو الفيديو المطلوب تغييره.',
    page: 'الصفحة كاملة', cancel: 'إلغاء', what: 'ما المطلوب تغييره؟', name: 'اسمك', keep: 'حفظ', edit: 'تعديل', del: 'حذف', go: 'فتح الصفحة', none: 'لا توجد تعليقات بعد.', yours: 'تعليقاتك',
    head: 'إرسال تعليقاتك', how: 'تُفتح رسالة بريد وفيها تعليقاتك. اضغط «إرسال» فيها.', gmail: 'فتح في Gmail', mail: touch ? 'فتح البريد' : 'تطبيق بريد آخر', copy: 'نسخ النص', copied: 'تم النسخ. الصقه في رسالة البريد.', nocopy: 'حدّد النص وانسخه.', stuck: 'إذا لم تُفتح رسالة، انسخ النص وأرسله بالبريد.',
    local: 'تبقى تعليقاتك على هذا الجهاز حتى ترسلها.', leave: 'إنهاء وضع التعليق', close: 'إغلاق', need: 'اكتب التعليق أولًا.', needn: 'اكتب اسمك أولًا.', full: 'تعذّر الحفظ على هذا الجهاز. أرسل التعليق الآن.', sure: 'حذف؟',
    kinds: { text: 'نص', picture: 'صورة', film: 'فيديو', model: 'نموذج ثلاثي الأبعاد', drawing: 'رسم', button: 'زر أو رابط', page: 'الصفحة كاملة' }
  } : {
    mode: 'Comment mode', add: 'Add a comment', list: 'Comments', send: 'Send', pick: touch ? 'Tap the text, picture or film that should change.' : 'Click the text, picture or film that should change.',
    page: 'Whole page', cancel: 'Cancel', what: 'What should change?', name: 'Your name', keep: 'Save', edit: 'Edit', del: 'Delete', go: 'Open the page', none: 'No comments yet.', yours: 'Your comments',
    head: 'Send your comments', how: 'An email opens with your comments in it. Press Send there.', gmail: 'Open in Gmail', mail: touch ? 'Open email' : 'Other mail app', copy: 'Copy the text', copied: 'Copied. Paste it into an email.', nocopy: 'Select the text and copy it.', stuck: 'If no email opens, copy the text and send it by email.',
    local: 'Your comments stay on this device until you send them.', leave: 'Leave comment mode', close: 'Close', need: 'Write your comment first.', needn: 'Write your name first.', full: 'This device could not save it. Please send it now.', sure: 'Delete it?',
    kinds: { text: 'Text', picture: 'Picture', film: 'Film', model: '3D model', drawing: 'Drawing', button: 'Button or link', page: 'Whole page' }
  };
  var EN = { text: 'text', picture: 'picture', film: 'film', model: '3D model', drawing: 'drawing', button: 'button or link', page: 'whole page' };

  // ---- the panel lives in its own shadow tree: the site's styles and scripts cannot touch it, and it cannot touch them
  var host = d.createElement('div'); host.id = 'mk-review'; host.style.cssText = 'position:static'; d.body.appendChild(host);
  var R = host.attachShadow({ mode: 'open' });
  R.innerHTML = '<style>' +
    ':host{all:initial}*{box-sizing:border-box;margin:0;font:inherit;letter-spacing:0}[hidden]{display:none!important}' +
    '.all{font:400 15px/1.45 "Helvetica Neue",Helvetica,"MK Inter",' + (ar ? '"MK Almarai","Almarai","SF Arabic",' : '') + 'Arial,sans-serif;color:#112A21;direction:' + (ar ? 'rtl' : 'ltr') + '}' +
    '.bar{position:fixed;z-index:2147483646;bottom:0;inset-inline:0;background:#fff;border-top:1px solid #112A21;display:flex;align-items:center;gap:8px;padding:8px 20px calc(8px + env(safe-area-inset-bottom));min-height:60px}' +
    '.bar b{font-weight:700;margin-inline-end:auto}button,.b{appearance:none;cursor:pointer;background:#fff;color:#112A21;border:1px solid #112A21;border-radius:0;min-height:44px;padding:0 16px;font-weight:500;text-decoration:none;display:inline-flex;align-items:center;white-space:nowrap}' +
    '.p{background:#0D7D50;border-color:#0D7D50;color:#fff}button:hover,.b:hover{background:#E1EAE4;color:#112A21}.p:hover{background:#112A21;border-color:#112A21;color:#fff}:focus-visible{outline:3px solid #0D7D50;outline-offset:2px}' +
    '.t{border:0;padding:0 8px;text-decoration:underline;text-underline-offset:3px;font-weight:400}button:disabled{opacity:.45;cursor:default;background:#fff}' +
    '.card{position:fixed;z-index:2147483647;bottom:76px;inset-inline-end:20px;width:min(420px,calc(100vw - 24px));max-height:calc(100vh - 100px);max-height:calc(100dvh - 100px);overflow:auto;background:#fff;border:1px solid #112A21;padding:20px}' +
    'h2{font-size:20px;line-height:1.25;font-weight:700;margin-bottom:6px}.s{color:#4C5753;font-size:14px;overflow-wrap:anywhere}label{display:block;font-weight:700;margin-top:14px}textarea,input{display:block;width:100%;border:1px solid #6B7772;border-radius:0;background:#fff;color:#112A21;padding:10px 12px;margin-top:6px;font-size:16px;font-weight:400}textarea{min-height:120px;resize:vertical}' +
    '.kb textarea{min-height:72px;height:72px}.kb label{margin-top:8px}.kb .r{margin-top:10px}.card.kb{padding-block:12px 70px}.r{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}.e{color:#A6461F;font-weight:700;margin-top:10px}ol{list-style:none;padding:0;margin-top:10px}li{border-top:1px solid #C9D1CC;padding:12px 0}li p{overflow-wrap:anywhere;white-space:pre-wrap}li .r{margin-top:4px;margin-inline-start:-8px}' +
    '.box{position:fixed;z-index:2147483644;pointer-events:none;border:3px solid #0D7D50;background:rgba(13,125,80,.10)}.pin{position:fixed;z-index:2147483645;min-width:28px;min-height:28px;height:28px;padding:0 6px;justify-content:center;background:#0D7D50;border:2px solid #fff;color:#fff;font-size:14px;font-weight:700}' +
    '@media(max-width:640px){.bar{padding-inline:12px;gap:6px}.bar b{display:none}.bar button{flex:1 1 auto;padding:0 10px;justify-content:center}.bar.k{flex-wrap:wrap}.bar.k span{flex-basis:100%}.card{inset-inline:0;width:100%;bottom:0;border-inline:0;border-bottom:0;padding-bottom:calc(20px + env(safe-area-inset-bottom));max-height:85vh;max-height:85dvh}}' +
    '@media print{.all{display:none}}</style><div class="all" lang="' + (ar ? 'ar' : 'en') + '"><div class="pins"></div><div class="box" hidden></div><div class="bar" role="region"></div><div class="card" role="dialog" aria-modal="false" tabindex="-1" hidden></div></div>';
  var $ = function (s) { return R.querySelector(s); }, bar = $('.bar'), card = $('.card'), box = $('.box'), pins = $('.pins'), picking = false, back = null;
  bar.setAttribute('aria-label', T.mode);
  function el(tag, cls, txt) { var e = d.createElement(tag); if (cls) { e.className = cls; } if (txt != null) { e.textContent = txt; } return e; }
  function btn(txt, cls, fn) { var b = el('button', cls, txt); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function row() { var r = el('div', 'r'); [].slice.call(arguments).forEach(function (x) { if (x) { r.appendChild(x); } }); return r; }
  // keys typed here must not start the site's own shortcuts
  ['keydown', 'keyup', 'keypress'].forEach(function (k) { host.addEventListener(k, function (e) { if (k === 'keydown' && e.key === 'Escape') { shut(); } e.stopPropagation(); }); });

  // ---- what was clicked
  var WANT = 'img,video,canvas,svg,picture,h1,h2,h3,h4,h5,h6,p,li,dt,dd,td,th,a,button,label,figcaption,summary,legend,blockquote,span,strong,time';
  function clean(s) { return (s || '').replace(/[\u2066-\u2069\u200e\u200f\u00ad]/g, '').replace(/\s+/g, ' ').trim(); }
  function words(e) {                                                          // the text as it is read: a space wherever a line or a box begins (Safari's innerText leaves it out)
    var o = '', q = d.createTreeWalker(e, 5, function (n) { return n.nodeType === 1 && w.getComputedStyle(n).display === 'none' ? 2 : 1; }), n;
    while ((n = q.nextNode())) { if (n.nodeType === 3) { o += n.data; } else if (n.tagName === 'BR' || w.getComputedStyle(n).display !== 'inline') { o += ' '; } }
    return clean(o);
  }
  function find(x, y) {
    var st = d.elementsFromPoint(x, y), i, e, c;
    for (i = 0; i < st.length; i++) {
      e = st[i]; if (e === host || e === d.body || e === d.documentElement) { continue; }
      c = e.closest(WANT); if (!c || (c.checkVisibility && !c.checkVisibility({ opacityProperty: true, visibilityProperty: true }))) { continue; }
      if (c.tagName === 'SPAN' || c.tagName === 'STRONG' || c.tagName === 'TIME') { c = c.closest('h1,h2,h3,h4,h5,h6,p,li,dt,dd,td,th,a,button,label,figcaption,summary,blockquote') || c; }
      if (c.ownerSVGElement) { c = c.ownerSVGElement; }
      if (/^(IMG|VIDEO|CANVAS|svg|PICTURE)$/.test(c.tagName) || clean(c.innerText)) { return c.tagName === 'PICTURE' ? c.querySelector('img') || c : c; }
    }
    return null;
  }
  function path(e) {
    var a = [], n;
    while (e && e !== d.body && e.nodeType === 1) {
      if (e.id && d.querySelectorAll('#' + w.CSS.escape(e.id)).length === 1) { a.unshift('#' + w.CSS.escape(e.id)); return a.join('>'); }
      n = 1; var s = e; while ((s = s.previousElementSibling)) { if (s.tagName === e.tagName) { n++; } }
      a.unshift(e.tagName.toLowerCase() + ':nth-of-type(' + n + ')'); e = e.parentElement;
    }
    return 'body>' + a.join('>');
  }
  function describe(e) {
    var t = e.tagName, k = t === 'IMG' ? 'picture' : t === 'VIDEO' ? 'film' : t === 'CANVAS' ? 'model' : t === 'svg' ? 'drawing' : t === 'A' || t === 'BUTTON' ? 'button' : 'text', src = '', lab = '';
    if (k === 'text') { lab = words(e); } else if (k === 'button') { lab = words(e) || e.getAttribute('aria-label') || ''; } else {
      var f = e.closest('figure'), c = f && f.querySelector('figcaption'); src = e.currentSrc || e.src || (e.querySelector && e.querySelector('source') || {}).src || '';
      lab = clean(e.alt || e.getAttribute('aria-label') || (e.querySelector && e.querySelector('title') || {}).textContent || (c && c.textContent));
    }
    src = /^https?:/.test(src) ? src.split(/[?#]/)[0].replace(/^.*?\/(assets\/)/, '$1') : '';
    if (!lab && src) { lab = src.replace(/^.*\//, ''); }
    return { kind: k, label: lab.length > 110 ? lab.slice(0, 107) + '…' : lab, file: src, path: path(e) };
  }
  function title() { return /\/(en|ar)\/$/.test(here()) ? (ar ? 'الرئيسية' : 'Home') : clean(d.title.split(/\s[|·–-]\s/)[0]) || d.title; }
  function here() { return w.location.pathname.replace(/index\.html$/, ''); }

  // ---- the bar, the cards
  function paint() {
    bar.textContent = ''; bar.className = 'bar' + (picking ? ' k' : '');
    if (picking) { bar.append(el('span', '', T.pick)); bar.append(btn(T.page, '', function () { stop(); form({ kind: 'page', label: '', file: '', path: '' }); }), btn(T.cancel, '', stop)); bar.firstChild.style.marginInlineEnd = 'auto'; return; }
    var s = btn(T.send, '', send); s.disabled = !S.items.length;
    bar.append(el('b', '', T.mode), btn(T.add, 'p', start), btn(T.list + ' (' + S.items.length + ')', '', list), s);
  }
  function open(title, sub) { back = R.activeElement; card.textContent = ''; card.appendChild(el('h2', '', title)); card.setAttribute('aria-label', title); if (sub) { card.appendChild(el('p', 's', sub)); } card.hidden = false; card.scrollTop = 0; fit(); }
  function fit() {                                                             // a phone's keyboard lies over the page: the card moves up above it
    if (card.hidden) { return; } card.style.bottom = card.style.maxHeight = ''; card.classList.remove('kb'); var v = w.visualViewport; if (!v) { return; }
    var over = card.getBoundingClientRect().bottom - (v.offsetTop + v.height);
    if (over > 2) { if (touch) { card.classList.add('kb'); } card.style.bottom = (parseFloat(w.getComputedStyle(card).bottom) || 0) + over + 'px'; card.style.maxHeight = v.height - 12 + 'px'; }
  }
  if (w.visualViewport) { w.visualViewport.addEventListener('resize', fit); w.visualViewport.addEventListener('scroll', fit); }
  function shut() { if (picking) { stop(); } if (!card.hidden) { card.hidden = true; box.hidden = true; card.textContent = ''; var a = bar.querySelector('button'); if (a) { a.focus({ preventScroll: true }); } } }
  function form(o, old) {
    open(old ? T.edit : T.add, T.kinds[o.kind] + (o.label ? ': ' + o.label : o.kind === 'page' ? ': ' + (old ? old.title : title()) : ''));
    var a = el('label', '', T.what), t = el('textarea'), n, i, er = el('p', 'e'); t.value = old ? old.text : ''; t.maxLength = 1500; t.dir = 'auto'; a.appendChild(t); card.appendChild(a); er.hidden = true; er.setAttribute('role', 'alert');
    if (!S.name) { n = el('label', '', T.name); i = el('input'); i.maxLength = 50; i.autocomplete = 'name'; i.dir = 'auto'; n.appendChild(i); card.appendChild(n); }
    card.appendChild(er);
    card.appendChild(row(btn(T.keep, 'p', function () {
      var v = t.value.trim(), q = i ? clean(i.value) : S.name;
      if (!v || !q) { er.textContent = v ? T.needn : T.need; er.hidden = false; (v ? i : t).focus(); return; }
      S.name = q;
      if (old) { old.text = v; } else { S.n++; S.items.push({ id: S.n, page: here(), lang: ar ? 'Arabic' : 'English', title: title(), kind: o.kind, label: o.label, file: o.file, path: o.path, text: v }); }
      var ok = save(); shut(); paint(); mark(); if (!ok) { send(T.full); }
    }), btn(T.cancel, '', shut)));
    t.focus({ preventScroll: true });
  }
  function list() {
    open(T.yours, S.items.length ? T.local : T.none); var o = el('ol');
    S.items.forEach(function (c) {
      var li = el('li'), x = btn(T.del, 't', function () { if (x.textContent === T.del) { x.textContent = T.sure; return; } S.items = S.items.filter(function (z) { return z !== c; }); save(); paint(); mark(); list(); });
      li.appendChild(el('p', 's', c.id + '. ' + c.title + ' · ' + T.kinds[c.kind] + (c.label ? ': ' + c.label : ''))); var p = el('p', '', c.text); p.dir = 'auto'; li.appendChild(p);
      var g = null; if (c.page !== here()) { g = el('a', 'b t', T.go); g.href = c.page; }
      li.appendChild(row(btn(T.edit, 't', function () { form(c, c); }), x, g)); o.appendChild(li);
    });
    card.appendChild(o);
    card.appendChild(row(btn(T.close, '', shut), btn(T.leave, 't', function () { try { if (S.items.length) { S.off = 1; save(); } else { L.removeItem(KEY); } } catch (e) { } host.remove(); quit(); })));
    card.focus({ preventScroll: true });
  }
  function subject() { return 'Website comments from ' + S.name + ' (' + S.items.length + ')'; }
  function text() {
    var by = S.items.slice().sort(function (a, b) { return a.page < b.page ? -1 : a.page > b.page ? 1 : a.id - b.id; }), o = [subject() + (build ? ', website of ' + build : ''), ''];
    by.forEach(function (c) {
      o.push('[' + c.id + '] ' + c.title + ' (' + c.lang + ')', 'Page: ' + w.location.origin + c.page, 'What: ' + EN[c.kind] + (c.label ? ' "' + c.label + '"' : ''));
      if (c.file) { o.push('File: ' + c.file); }
      o.push('Change: ' + c.text, '');
    });
    return o.join('\n').trim() + '\n';
  }
  function send(note) {
    if (!S.items.length) { return; }
    open(T.head, typeof note === 'string' ? note : T.how);
    var v = text(), area = el('textarea'), st = el('p', 's'), to = S.to ? S.to + DOMAIN : ''; area.readOnly = true; area.value = v; area.dir = 'auto'; area.setAttribute('aria-label', T.head); area.style.minHeight = '180px'; st.setAttribute('role', 'status'); st.style.marginTop = '10px';
    function copy(say) { function bad() { area.focus(); area.select(); var y = false; try { y = d.execCommand('copy'); } catch (e) { } if (say || !y) { st.textContent = y ? T.copied : T.nocopy; } } if (w.navigator.clipboard && w.isSecureContext) { w.navigator.clipboard.writeText(v).then(function () { if (say) { st.textContent = T.copied; } }, bad); } else { bad(); } }
    function mail(limit, make) {                                              // a long list does not fit into a link: it is copied, and the email asks for it
      var b = encodeURIComponent(v.replace(/\n/g, '\r\n')), long = b.length > limit; st.textContent = T.stuck; copy(long);
      return make(encodeURIComponent(to), encodeURIComponent(subject()), long ? encodeURIComponent('Paste the comments here (they are copied): ') : b);
    }
    var g = btn(T.gmail, 'p', function () { w.open(mail(6000, function (t, s, b) { return 'https://mail.google.com/mail/?view=cm&fs=1&to=' + t + '&su=' + s + '&body=' + b; }), '_blank', 'noopener'); });
    var o = btn(T.mail, touch ? 'p' : '', function () { w.location.href = mail(touch ? 12000 : 1800, function (t, s, b) { return 'mailto:' + (to || '') + '?subject=' + s + '&body=' + b; }); });
    card.append(row(touch ? o : g, touch ? null : o, btn(T.copy, '', function () { copy(true); })), st, area, row(btn(T.close, 't', shut)));
    card.focus({ preventScroll: true });
  }

  // ---- choosing a place on the page
  function mine(e) { return e.composedPath && e.composedPath().indexOf(host) >= 0; }
  function frame(e, r) { r = e.getBoundingClientRect(); box.hidden = false; box.style.left = r.left - 4 + 'px'; box.style.top = r.top - 4 + 'px'; box.style.width = r.width + 8 + 'px'; box.style.height = r.height + 8 + 'px'; }
  function hush(e) { if (!mine(e)) { e.stopImmediatePropagation(); if (e.cancelable && e.type !== 'pointerdown') { e.preventDefault(); } } }
  function move(e) { if (mine(e)) { box.hidden = true; return; } var f = find(e.clientX, e.clientY); if (f) { frame(f); } else { box.hidden = true; } }
  function take(e) { if (mine(e)) { return; } hush(e); var f = find(e.clientX, e.clientY); if (!f) { return; } var o = describe(f); stop(); frame(f); form(o); }
  var OFF = ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'dblclick'];
  var reach = el('style', '', 'img,video,canvas{pointer-events:auto!important}');           // films and pictures that let clicks through can be chosen too
  function start() { shut(); picking = true; paint(); d.head.appendChild(reach); OFF.forEach(function (k) { w.addEventListener(k, hush, true); }); w.addEventListener('click', take, true); if (!touch) { w.addEventListener('mousemove', move, true); } w.addEventListener('keydown', esc, true); d.documentElement.style.cursor = 'crosshair'; }
  function stop() { picking = false; box.hidden = true; reach.remove(); OFF.forEach(function (k) { w.removeEventListener(k, hush, true); }); w.removeEventListener('click', take, true); w.removeEventListener('mousemove', move, true); w.removeEventListener('keydown', esc, true); d.documentElement.style.cursor = ''; paint(); }
  function esc(e) { if (e.key === 'Escape') { e.stopImmediatePropagation(); stop(); } }

  // ---- numbered marks on the page
  function mark() {
    pins.textContent = ''; S.items.forEach(function (c) { if (c.page !== here() || !c.path) { return; } var e = null; try { e = d.querySelector(c.path); } catch (x) { } if (!e) { return; } var b = btn(String(c.id), 'pin', function () { form(c, c); }); b.setAttribute('aria-label', T.edit + ' ' + c.id); b._e = e; pins.appendChild(b); }); place();
  }
  function place() { [].forEach.call(pins.children, function (b) { var r = b._e.getBoundingClientRect(), v = r.width > 0 && r.bottom > 0 && r.top < w.innerHeight; b.hidden = !v; if (v) { b.style.top = Math.max(4, r.top - 10) + 'px'; b.style.left = Math.min(w.innerWidth - 40, Math.max(4, (ar ? r.right - 18 : r.left - 10))) + 'px'; } }); }
  var tick = 0; function soon() { if (!tick) { tick = w.requestAnimationFrame(function () { tick = 0; place(); }); } }
  w.addEventListener('scroll', soon, { passive: true, capture: true }); w.addEventListener('resize', soon); var iv = w.setInterval(soon, 700);
  function quit() { w.clearInterval(iv); if (w.visualViewport) { w.visualViewport.removeEventListener('resize', fit); w.visualViewport.removeEventListener('scroll', fit); } w.removeEventListener('scroll', soon, { capture: true }); w.removeEventListener('resize', soon); if (picking) { stop(); } d.documentElement.style.scrollPaddingBottom = d.body.style.paddingBottom = ''; }
  d.documentElement.style.scrollPaddingBottom = d.body.style.paddingBottom = '76px';
  paint(); mark();
}());
