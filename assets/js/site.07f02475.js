(function () {
  "use strict";
  if (window.MKFilm) return;
  var calm = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  var net = navigator.connection, saving = !!(net && net.saveData), seen = [], hushed = false;
  function vid(b) { return b.querySelector("video"); }
  function say(b, on) {
    var k = b.querySelector("[data-pause]"); b.classList.toggle("is-paused", !on);
    if (!k) return;
    var a = k.getAttribute("data-l-pause"), p = k.getAttribute("data-l-play"), s = k.querySelector("span");
    if (!k.__mk) k.__mk = k.getAttribute("aria-label") || "";
    k.setAttribute("aria-label", on ? k.__mk : k.__mk.replace(a, p));
    if (s) s.textContent = on ? a : p;
  }
  function play(b) {
    var v = vid(b); if (!v) return;
    if (hushed) return;
    v.muted = true; b.__want = true; say(b, true);
    var r = v.play(); if (r && r.catch) r.catch(function () { if (b.__want) { b.__want = false; say(b, false); } });
  }
  function pause(b, byUser) { var v = vid(b); if (!v) return; b.__want = false; if (byUser) b.__held = true; v.pause(); if (byUser) say(b, false); }
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (list) {
    list.forEach(function (e) {
      var b = e.target; b.__near = e.isIntersecting;
      if (b.getAttribute("data-mk-mode") !== "auto" || b.__held) return;
      if (e.isIntersecting && !document.hidden) play(b); else pause(b);
    });
  }, { rootMargin: "15% 0px", threshold: 0.01 }) : null;
  function scan(root) {
    [].forEach.call((root || document).querySelectorAll("[data-mk-film]"), function (b) {
      if (b.__mkfilm) return; b.__mkfilm = true; seen.push(b);
      var v = vid(b), k = b.querySelector("[data-pause]"); if (!v) return;
      v.addEventListener("playing", function () { b.classList.add("is-on"); b.dispatchEvent(new CustomEvent("mkfilm:play", { bubbles: true })); });
      v.addEventListener("pause", function () { b.dispatchEvent(new CustomEvent("mkfilm:pause", { bubbles: true })); });
      v.addEventListener("error", function () { setTimeout(function () { if (v.error || v.networkState === 3) { b.__want = false; b.__held = true; b.classList.add("is-none"); } }, 60); }, true);
      if (k) k.addEventListener("click", function (ev) {
        ev.preventDefault(); ev.stopPropagation();
        if (v.paused) { b.__held = false; b.__mine = true; play(b); } else { b.__mine = false; pause(b, true); }
      });
      if (b.getAttribute("data-mk-mode") === "auto" && (calm.matches || saving)) { b.__held = true; say(b, false); }
      if (io) io.observe(b);
    });
  }
  function start() {
    var go = function () { scan(document); };
    if (document.readyState === "complete") go(); else window.addEventListener("load", go);    
  }
  document.addEventListener("visibilitychange", function () {
    seen.forEach(function (b) { if (b.getAttribute("data-mk-mode") !== "auto" || b.__held) return; if (document.hidden) pause(b); else if (b.__near) play(b); });
  });
  if (calm.addEventListener) calm.addEventListener("change", function () {
    seen.forEach(function (b) { if (b.getAttribute("data-mk-mode") === "auto" && calm.matches && !b.__mine) { pause(b, true); } });
  });
  window.MKFilm = { play: function (b) { b.__held = false; play(b); }, pause: function (b) { pause(b, true); }, scan: scan,
    hush: function (on) {             
      hushed = on; seen.forEach(function (b) { if (b.getAttribute("data-mk-mode") !== "auto" || b.__held) return; if (on) pause(b); else if (b.__near && !document.hidden) play(b); });
    } };
  start();
})();
;
(function () {
  "use strict";
  var MK = window.MK = window.MK || {}, doc = document, root = doc.documentElement;
  MK.root = root; MK.rtl = root.dir === "rtl"; MK.ar = root.lang === "ar";
  MK.$ = function (s, c) { return (c || doc).querySelector(s); };
  MK.$$ = function (s, c) { return [].slice.call((c || doc).querySelectorAll(s)); };
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)"), fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  MK.calm = function () { return calm.matches; };
  MK.fine = function () { return fine.matches; };
  MK.L = function (en, ar) { return MK.ar ? ar : en; };
  MK.trap = function (box, extra) {
    function list() {
      return (extra || []).concat(MK.$$('a[href], button:not([disabled]), summary, input:not([type="hidden"]), select, textarea', box)).filter(function (e) { return (e.offsetParent !== null || e.getClientRects().length) && !(e.type === "radio" && !e.checked && MK.$$('input[type="radio"]', box).some(function (r) { return r.name === e.name && r.checked; })); });       
    }
    function key(e) {
      if (e.key !== "Tab") return;
      var l = list(), i = l.indexOf(doc.activeElement); if (!l.length) return;
      if (i < 0) { e.preventDefault(); l[0].focus(); return; }
      if (e.shiftKey && i === 0) { e.preventDefault(); l[l.length - 1].focus(); } else if (!e.shiftKey && i === l.length - 1) { e.preventDefault(); l[0].focus(); }
    }
    doc.addEventListener("keydown", key); return function () { doc.removeEventListener("keydown", key); };
  };
  function entrances() {
    var all = MK.$$(".rise, .draw"); if (!all.length || calm.matches || !("IntersectionObserver" in window)) return;
    var h = window.innerHeight, wait = all.filter(function (e) { return e.getBoundingClientRect().top > h * .94; });
    wait.forEach(function (e) { e.classList.add("is-wait"); });
    var io = new IntersectionObserver(function (l) { l.forEach(function (x) { if (x.isIntersecting || x.boundingClientRect.top < 0) { x.target.classList.remove("is-wait"); io.unobserve(x.target); } }); }, { rootMargin: "0px 0px -7% 0px", threshold: 0 });
    wait.forEach(function (e) { io.observe(e); });
    window.addEventListener("beforeprint", function () { wait.forEach(function (e) { e.classList.remove("is-wait"); }); });
  }
  var layer = null, gone = false;
  MK.layer = function (close) {
    var under = layer, me = layer = { close: close };
    if (under) me.bare = under.bare;                                 
    else try { window.history.pushState({ mkLayer: 1 }, ""); } catch (e) { me.bare = true; }         
    return function () {
      if (layer !== me) return; layer = null;
      if (!me.bare && !gone && window.history.state && window.history.state.mkLayer) window.history.back();
    };
  };
  MK.goto = function (href) { if (layer && !layer.bare) { gone = true; window.location.replace(href); } else window.location.href = href; };
  MK.inLayer = function () { return !!layer && !layer.bare; };
  window.addEventListener("popstate", function () { var l = layer; layer = null; if (l) l.close(); });
  window.addEventListener("pageshow", function (e) { if (e.persisted) gone = false; });
  var opened = [];
  window.addEventListener("beforeprint", function () { MK.$$("main details:not([open])").forEach(function (d) { opened.push([d, d.getAttribute("name")]); d.removeAttribute("name"); d.open = true; }); });
  if (/Apple/.test(window.navigator.vendor || "")) doc.addEventListener("keydown", function (e) {
    if (!(e.metaKey || e.ctrlKey) || e.shiftKey || e.altKey || !(/^p$/i.test(e.key) || (e.code === "KeyP" && !/^[a-z]$/i.test(e.key)))) return;
    var l = MK.$$("main img[loading=lazy]").filter(function (i) { return !i.complete || !i.naturalWidth; }), out = false;
    function go() { if (!out) { out = true; window.print(); } }
    if (!l.length) return;
    e.preventDefault(); l.forEach(function (i) { i.loading = "eager"; });
    Promise.all(l.map(function (i) { return i.decode ? i.decode()["catch"](function () {}) : 0; })).then(go); setTimeout(go, 6000);
  });
  window.addEventListener("afterprint", function () { opened.forEach(function (x) { x[0].open = false; if (x[1]) x[0].setAttribute("name", x[1]); }); opened = []; });
  (function () {
    var W = window.innerWidth, at = null, t = 0, wait = 0, H = window.innerHeight;
    function spreads() { return MK.$$("main > *, body > footer"); }
    function note() {
      wait = 0; if (window.innerWidth !== W) return; H = window.innerHeight; at = null; if (window.scrollY < 40) return;
      spreads().some(function (s) { var r = s.getBoundingClientRect(); if (r.height && r.top <= H / 2 && r.bottom > H / 2) { at = [s, (H / 2 - r.top) / r.height]; return true; } return false; });
    }
    window.addEventListener("scroll", function () { if (!wait) wait = setTimeout(note, 90); }, { passive: true });
    window.addEventListener("resize", function () {
      if (window.innerWidth === W) return; clearTimeout(t);
      t = setTimeout(function () {
        W = window.innerWidth; if (!at) return; var r = at[0].getBoundingClientRect();
        window.scrollTo({ top: window.scrollY + r.top + at[1] * r.height - window.innerHeight / 2, behavior: "instant" }); note();
      }, 280);       
    }, { passive: true });
  })();
  MK.ready = function (f) { if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", f); else f(); };
  MK.ready(entrances);
})();
;
(function () {
  "use strict";
  var MK = window.MK, $ = MK.$, $$ = MK.$$, root = MK.root, hd = $("[data-hd]"); if (!hd) return;
  var veil = $("[data-veil]"), tops = $$("[data-menu]", hd), panels = {}, open = null, tIn = 0, tOut = 0, wide = window.matchMedia("(min-width: 1240px) and (min-width: 62.6em), (min-width: 1390px) and (min-width: 58em)");
  $$("[data-mn]", hd).forEach(function (m) { panels[m.getAttribute("data-mn")] = m; });
  var last = window.scrollY, tick = false;
  function scrolled() {
    tick = false; var y = window.scrollY, busy = open || dr.on || hd.contains(document.activeElement) && document.activeElement.matches(":focus-visible");
    hd.classList.toggle("is-paper", y > 12);
    if (Math.abs(y - last) > 6) { hd.classList.toggle("is-away", !busy && y > last && y > window.innerHeight * .7); last = y; }
  }
  window.addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(scrolled); } }, { passive: true });
  hd.addEventListener("focusin", function () { hd.classList.remove("is-away"); });
  function fill(m) {
    var box = $(".mn-p", m), t = $("template", box); if (!t) return;
    var f = t.content.cloneNode(true); $$("img", f).forEach(function (i) { i.removeAttribute("loading"); });
    box.appendChild(f); t.remove();
  }
  function pick(m, row) {
    var n = row && row.getAttribute("data-fig"); $$(".mn-r", m).forEach(function (r) { r.classList.toggle("is-cur", r === row); });
    if (n === null || n === undefined) return;
    $$(".mn-p figure", m).forEach(function (f, i) { f.classList.toggle("is-on", i === +n); });
  }
  function show(id, focus) {
    clearTimeout(tOut); clearTimeout(tIn); if (!panels[id] || !wide.matches) return;
    var m = panels[id], swap = !!open && open !== id;
    if (open === id) { if (focus) first(m); return; }
    fill(m);
    if (swap) { m.classList.add("is-swap"); panels[open].classList.add("is-swap"); panels[open].classList.remove("is-on"); state(open, false); }
    open = id; hd.classList.remove("is-away"); hd.classList.add("is-open"); veil.classList.add("is-on"); m.classList.add("is-on"); state(id, true);
    pick(m, $('.mn-r[aria-current="page"]', m) || $(".mn-r", m)); $$(".mn-r", m).forEach(function (r) { r.classList.remove("is-cur"); });
    if (swap) requestAnimationFrame(function () { requestAnimationFrame(function () { $$(".is-swap", hd).forEach(function (x) { x.classList.remove("is-swap"); }); }); });
    if (focus) first(m);
  }
  function first(m) { var a = $(".mn-r", m); if (a) setTimeout(function () { a.focus(); }, 60); }
  function state(id, on) { tops.forEach(function (t) { if (t.getAttribute("data-menu") === id) t.setAttribute("aria-expanded", on ? "true" : "false"); }); }
  function hide(back) {
    clearTimeout(tIn); clearTimeout(tOut); if (!open) return; var id = open; open = null;
    panels[id].classList.remove("is-on"); state(id, false); hd.classList.remove("is-open"); veil.classList.remove("is-on"); scrolled();
    if (back) tops.forEach(function (t) { if (t.getAttribute("data-menu") === id) t.focus(); });
  }
  MK.closeMenus = function () { hide(false); drawer(false); };
  window.addEventListener("pagehide", function () { root.classList.add("mn-still"); hide(false); });
  window.addEventListener("pageshow", function (e) {
    if (!e.persisted) return; hide(false); void hd.offsetWidth; requestAnimationFrame(function () { root.classList.remove("mn-still"); });
  });
  tops.forEach(function (t) {
    var id = t.getAttribute("data-menu"); if (!panels[id]) return;
    function role() { if (wide.matches) { t.setAttribute("aria-expanded", open === id ? "true" : "false"); t.setAttribute("aria-controls", "mn-" + id); t.setAttribute("role", "button"); } else { ["aria-expanded", "aria-controls", "role"].forEach(function (a) { t.removeAttribute(a); }); } }
    role(); if (wide.addEventListener) wide.addEventListener("change", role);
    var byMouse = false;
    t.addEventListener("pointerdown", function (e) { byMouse = e.pointerType === "mouse" && MK.fine(); });
    t.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !wide.matches) return;
      if (byMouse && e.detail > 0) { clearTimeout(tIn); return; }
      e.preventDefault(); if (open === id) hide(false); else show(id, e.detail === 0);
    });
    t.addEventListener("keydown", function (e) { if (e.key === " " || e.key === "ArrowDown") { e.preventDefault(); show(id, true); } });
    t.addEventListener("pointerenter", function (e) { if (e.pointerType !== "mouse" || !MK.fine()) return; clearTimeout(tOut); clearTimeout(tIn); tIn = setTimeout(function () { show(id); }, open ? 70 : 130); });
    t.addEventListener("pointerleave", function () { clearTimeout(tIn); });
  });
  hd.addEventListener("pointerleave", function (e) { if (open && e.pointerType === "mouse") { clearTimeout(tOut); tOut = setTimeout(function () { hide(false); }, 320); } });
  hd.addEventListener("pointerenter", function () { clearTimeout(tOut); });
  if (veil) veil.addEventListener("click", function () { hide(false); });
  Object.keys(panels).forEach(function (id) {
    var m = panels[id];
    m.addEventListener("pointerover", function (e) { var r = e.target.closest(".mn-r"); if (r) pick(m, r); });
    m.addEventListener("focusin", function (e) { var r = e.target.closest(".mn-r"); if (r) pick(m, r); });
    m.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return; var l = $$("a", m), i = l.indexOf(document.activeElement); if (i < 0) return;
      e.preventDefault(); (l[i + (e.key === "ArrowDown" ? 1 : -1)] || tops.filter(function (t) { return t.getAttribute("data-menu") === id; })[0]).focus();
    });
    m.addEventListener("focusout", function (e) { if (open === id && e.relatedTarget && !hd.contains(e.relatedTarget)) hide(false); });
  });
  var dr = { el: $("[data-dr]"), on: false, free: null, left: null }, bg = $(".hd-bg", hd), lab = bg && bg.getAttribute("aria-label");
  function drawer(on, back) {
    if (!dr.el || dr.on === on) return; dr.on = on; dr.el.classList.toggle("is-on", on); hd.classList.toggle("is-open", on); root.classList.toggle("no-scroll", on);
    bg.setAttribute("aria-expanded", on ? "true" : "false"); bg.setAttribute("aria-label", on ? bg.getAttribute("data-l-close") : lab);
    if (dr.free) { dr.free(); dr.free = null; }
    if (on) dr.left = MK.layer(function () { dr.left = null; drawer(false, true); }); else if (dr.left) { dr.left(); dr.left = null; }
    $$("main, footer").forEach(function (x) { x.inert = on; });       
    if (on) dr.free = MK.trap(dr.el, [bg]); else { scrolled(); if (back) bg.focus(); }
  }
  if (bg) bg.addEventListener("click", function () { drawer(!dr.on, true); });
  if (dr.el) dr.el.addEventListener("click", function (e) { var a = e.target.closest("a"); if (a) setTimeout(function () { drawer(false); }, 30); });
  if (dr.el) $$("details", dr.el).forEach(function (d) { d.addEventListener("toggle", function () { if (d.open) $$("details", dr.el).forEach(function (o) { if (o !== d) o.open = false; }); }); });
  if (wide.addEventListener) wide.addEventListener("change", function () { hide(false); drawer(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { if (open) hide(true); else if (dr.on) drawer(false, true); } });
  var ftc = $("[data-fold]"), thin = window.matchMedia("(max-width: 47.9375em)");
  function fold() {
    var on = thin.matches; if (ftc.classList.contains("is-fold") === on) return; ftc.classList.toggle("is-fold", on);
    [].slice.call(ftc.children).forEach(function (d) {
      var h = $("h2", d), u = $("ul", d), b; if (d.classList.contains("big")) return;
      if (!on) { h.textContent = h.firstChild.textContent; u.hidden = false; return; }
      b = document.createElement("button"); b.type = "button"; b.className = "ft-f"; b.textContent = h.textContent; h.textContent = ""; h.appendChild(b);
      b.setAttribute("aria-expanded", "false"); u.hidden = true;
      b.addEventListener("click", function () { u.hidden = !u.hidden; b.setAttribute("aria-expanded", u.hidden ? "false" : "true"); });
    });
  }
  if (ftc) { fold(); if (thin.addEventListener) thin.addEventListener("change", fold); }
  $$("[data-lang]").forEach(function (a) {
    var base = a.getAttribute("href").split("#")[0];
    function aim() {
      var y = window.innerHeight * .4, cur = "";
      $$("main > [id], main section[id]").forEach(function (s) { var r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > 0 && window.scrollY > 60) cur = s.id; });
      var own = MK.langHash ? MK.langHash() : "";       
      a.setAttribute("href", base + (own || cur ? "#" + (own || cur) : ""));
    }
    ["pointerenter", "pointerdown", "focus", "click"].forEach(function (t) { a.addEventListener(t, aim, true); });
  });
  scrolled();
})();
;
(function () {
  "use strict";
  var MK = window.MK;
  MK.ready(function () {
    MK.$$("[data-stages]").forEach(function (box) {
      var it = MK.$$("[data-stage]", box), t = 0;
      function open(x) { it.forEach(function (i) { i.classList.toggle("is-open", i === x); }); }
      it.forEach(function (x) {
        x.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse" && window.matchMedia("(min-width: 48em)").matches) { clearTimeout(t); t = setTimeout(function () { open(x); }, 90); } });
        x.addEventListener("pointerleave", function () { clearTimeout(t); });
        x.addEventListener("focusin", function () { open(x); });
        x.addEventListener("click", function (e) { if (!e.target.closest("a")) open(x); });
      });
    });
  });
})();
;
(function () {
  "use strict";
  var MK = window.MK, root = MK.root, doc = document, OUT = 240, IN = 340, KEY = "mk-turn", busy = 0;
  var NATIVE = "onpagereveal" in window && "onpageswap" in window && /^https?:$/.test(location.protocol) && !!doc.startViewTransition;
  var names = null;
  function panel() {                       
    var p = doc.querySelector("[data-panel]"), W = root.clientWidth, H = window.innerHeight;
    if (p) { var r = p.getBoundingClientRect(); if (r.bottom > 40 && r.top < H - 40 && r.width) return [r.top, W - r.right, H - r.bottom, r.left].map(function (v) { return Math.max(0, Math.round(v)); }); }
    return MK.rtl ? [0, 0, 0, W] : [0, W, 0, 0];    
  }
  function put(a) { ["--pt", "--pr", "--pb", "--pl"].forEach(function (k, i) { root.style.setProperty(k, a[i] + "px"); }); }
  function clip(a) { return "inset(" + a.map(function (v) { return v + "px"; }).join(" ") + ")"; }
  function clear() { root.classList.remove("turn-go", "turn-full", "turn-in", "turn-open", "turn-vt"); root.removeAttribute("data-turn"); ["--pt", "--pr", "--pb", "--pl"].forEach(function (k) { root.style.removeProperty(k); }); busy = 0; }
  function keyOf(u) { var m = u.pathname.match(/\/(en|ar)\/(.*)$/); return m ? m[2].replace(/index\.html$/, "").replace(/\/$/, "") || "." : null; }
  function known() { if (names === null) { try { names = JSON.parse(doc.getElementById("mk-names").textContent); } catch (e) { names = {}; } } return names; }
  function nameOf(a, u) {
    var n = a.getAttribute("data-turn-name"); if (n !== null) return n;
    var k = keyOf(u); if (k && known()[k]) return known()[k];
    var h = a.querySelector("h2,h3,h4,.t,b"), t = ((h || a).textContent || "").replace(/\s+/g, " ").trim();
    return t.length <= 48 ? t : "";
  }
  function remember(n, vt, from) {
    var s = JSON.stringify({ t: Date.now(), n: n, vt: vt ? 1 : 0, from: from });
    try { sessionStorage.setItem(KEY, s); if (location.protocol === "file:") window.name = KEY + ":" + s; } catch (e) { window.name = KEY + ":" + s; }
  }
  function forget() { try { sessionStorage.removeItem(KEY); } catch (e) {} if (/^mk-turn:/.test(window.name)) window.name = ""; }
  function leave(a, u, e) {
    var n = nameOf(a, u); if (NATIVE) { remember(n, true, panel()); if (MK.inLayer()) { e.preventDefault(); MK.goto(u.href); } return; }
    e.preventDefault(); if (busy) { MK.goto(u.href); return; } busy = 1;
    put(panel()); root.setAttribute("data-turn", n); void root.offsetWidth;
    root.classList.add("turn-go"); void root.offsetWidth; root.classList.add("turn-full");
    remember(n, false);
    setTimeout(function () { MK.goto(u.href); }, OUT);
    setTimeout(function () { if (busy) { forget(); clear(); } }, 5000);       
  }
  doc.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest("a[href]"); if (!a || a.hasAttribute("download") || (a.target && a.target !== "_self") || a.hasAttribute("data-no-turn") && !MK.inLayer()) return;
    var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
    if (u.protocol !== location.protocol || u.host !== location.host || !/\/(en|ar)\/|\/$|\.html$/.test(u.pathname) || /\.(pdf|mp4|jpg|png|webp|zip|xml|txt)$/i.test(u.pathname)) return;
    if (u.pathname === location.pathname && u.search === location.search) return;         
    if (MK.calm() || a.hasAttribute("data-no-turn")) { if (MK.inLayer()) { e.preventDefault(); MK.goto(u.href); } return; }
    leave(a, u, e);
  });
  window.addEventListener("pageshow", function (e) { if (e.persisted) { forget(); clear(); } });      
  window.addEventListener("pagehide", function () { setTimeout(clear, 0); });
  function arrive() {
    if (!root.classList.contains("turn-in")) return;
    if (MK.calm()) { clear(); return; }
    var im = doc.querySelector(".cover-m img"), done = false;
    function open() {
      if (done) return; done = true; put(panel()); void root.offsetWidth;
      requestAnimationFrame(function () { root.classList.add("turn-open"); setTimeout(clear, IN + 20); });
    }
    if (location.hash.length > 1 || !im || im.complete) open(); else { (im.decode ? im.decode() : Promise.resolve()).then(open, open); setTimeout(open, 160); }
  }
  MK.ready(arrive);
  function quiet(v) { [v.ready, v.finished, v.updateCallbackDone].forEach(function (p) { if (p) p.catch(function () {}); }); }    
  if (NATIVE) window.addEventListener("pageswap", function (e) { if (e.viewTransition) quiet(e.viewTransition); if (e.viewTransition && (MK.calm() || (e.activation && e.activation.navigationType === "traverse"))) e.viewTransition.skipTransition(); });
})();
;
(function () {
  "use strict";
  var doc = document, win = window;
  var RM = win.matchMedia ? win.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  var each = function (l, f) { Array.prototype.forEach.call(l, f); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var out = function (p) { return 1 - Math.pow(1 - p, 3); };
  var all = [], state = new WeakMap(), io = null;
  function emit(el, name, detail) { el.dispatchEvent(new CustomEvent(name, { bubbles: true, detail: detail || {} })); }
  function finish(el) {
    var s = state.get(el); if (!s) { return; }
    if (s.raf) { cancelAnimationFrame(s.raf); s.raf = 0; }
    if (io && s.tgt) { io.unobserve(s.tgt); }
    if (s.map) { s.map.jump(4); return; }
    el.style.removeProperty("--t"); el.classList.remove("is-playing");
  }
  function play(el) {
    var s = state.get(el); if (!s) { return; }
    if (io && s.tgt) { io.unobserve(s.tgt); }
    if (RM.matches) { finish(el); return; }
    if (s.map) { s.map.run(); return; }
    if (!s.end) { return; }
    if (s.raf) { cancelAnimationFrame(s.raf); }
    var p = 0, last = 0;
    el.style.setProperty("--t", 0); el.classList.add("is-playing"); emit(el, "xd:start");
    s.raf = requestAnimationFrame(function step(now) {
      if (last) { p += Math.min(50, now - last) / s.ms; } last = now;
      if (p >= 1) { s.raf = 0; finish(el); emit(el, "xd:done"); return; }
      el.style.setProperty("--t", ((s.out ? out(p) : p) * s.end).toFixed(4));
      s.raf = requestAnimationFrame(step);
    });
  }
  function makeMap(el) {
    var plot = el.querySelector(".xd-map__plot"), svg = plot.querySelector("svg"), cv = plot.querySelector("canvas");
    var g = cv.getContext && cv.getContext("2d"); if (!g) { return null; }
    var btns = el.querySelectorAll("[data-xd-year]"), pin = false, inner = el.querySelector(".xd-in"), track = el.querySelector(".xd-track"), may = el.hasAttribute("data-xd-scroll");
    function fits() {
      var ok = false; el.classList.remove("no-pin");
      if (!RM.matches && win.innerHeight >= 540) { el.classList.add("is-pin"); ok = inner.scrollHeight <= inner.clientHeight + 2 && plot.clientHeight >= 10.6 * parseFloat(getComputedStyle(doc.documentElement).fontSize); }       
      el.classList.toggle("is-pin", ok); el.classList.toggle("no-pin", !ok); return ok;
    }
    if (may) { pin = fits(); }
    function again() {
      var was = pin, low = el.getBoundingClientRect().bottom; pin = fits(); if (pin === was) { return; }
      if (low < 0) { win.scrollBy({ top: el.getBoundingClientRect().bottom - low, behavior: "instant" }); }
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      s = goal = 4; if (pin) { follow(); s = goal; } size();
    }
    var pts = [], n1 = 0, n2 = 0, W = 0, H = 0, dpr = 1, col = {}, s = pin ? 0 : 4, raf = 0, year = 0, k = 1, ox = 0, oy = 0;
    each(svg.querySelectorAll("path:not(.in)"), function (p, i) {
      var re = /M([\d.]+) ([\d.]+)/g, m, d = p.getAttribute("d");
      while ((m = re.exec(d))) { pts.push({ x: +m[1], y: +m[2] }); }
      if (i === 0) { n1 = pts.length; } if (i === 1) { n2 = pts.length; }
    });
    var N = pts.length, seed = 7, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    var cells = []; for (var i = 0; i < N; i += 1) { cells.push(i); }
    for (i = N - 1; i > 0; i -= 1) { var j = Math.floor(rnd() * (i + 1)), t = cells[i]; cells[i] = cells[j]; cells[j] = t; }
    pts.forEach(function (p, i) { p.c = cells[i]; p.jx = rnd() - .5; p.jy = rnd() - .5; p.w = rnd() * .35; });
    function size() {
      var r = plot.getBoundingClientRect(), cs = getComputedStyle(el);
      if (!r.width || !r.height) { return; }
      W = r.width; H = r.height; dpr = Math.min(2, win.devicePixelRatio || 1);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ["--d0", "--d1", "--d2", "--d3"].forEach(function (v) { col[v] = cs.getPropertyValue(v).trim(); });
      k = Math.min(W / 27.7, H / 21.98); ox = (W - 26.5 * k) / 2; oy = (H - 20.78 * k) / 2;
      var cols = Math.max(1, Math.round(Math.sqrt(N * W / H))), rows = Math.ceil(N / cols);
      pts.forEach(function (p) {
        p.fx = ((p.c % cols) + .5 + p.jx * .8) * W / cols; p.fy = (Math.floor(p.c / cols) + .5 + p.jy * .8) * H / rows;
      });
      draw();
    }
    function draw() {
      if (!W) { return; }
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      var gather = clamp(s, 0, 1), f1 = clamp(s - 1, 0, 1) * n1, f2 = n1 + clamp(s - 2, 0, 1) * (n2 - n1), f3 = n2 + clamp(s - 3, 0, 1) * (N - n2);
      var r = .37 * k, TAU = Math.PI * 2;
      for (var i = 0; i < N; i += 1) {
        var p = pts[i], q = clamp((gather - p.w) / .65, 0, 1); q = q * q * (3 - 2 * q);
        var x = p.fx + (ox + p.x * k - p.fx) * q, y = p.fy + (oy + p.y * k - p.fy) * q;
        var c = i < n1 ? clamp(f1 - i, 0, 1) : i < n2 ? clamp(f2 - i, 0, 1) : clamp(f3 - i, 0, 1);
        if (c < 1) { g.fillStyle = col["--d0"]; g.beginPath(); g.arc(x, y, r * .62, 0, TAU); g.fill(); }
        if (c > 0) {
          g.globalAlpha = c; g.beginPath();
          if (i < n2) { g.fillStyle = col[i < n1 ? "--d1" : "--d2"]; g.arc(x, y, r * (.6 + .4 * c), 0, TAU); g.fill(); }
          else { g.clearRect(x - r * .7, y - r * .7, r * 1.4, r * 1.4); g.lineWidth = Math.max(1, .075 * k); g.strokeStyle = col["--d3"]; g.arc(x, y, r * .82, 0, TAU); g.stroke(); }
          g.globalAlpha = 1;
        }
      }
      var y1 = s >= 3.5 ? 3 : s >= 2.5 ? 2 : s >= 1.5 ? 1 : 0;
      if (y1 !== year) { year = y1; mark(year); }
    }
    function mark(y) {
      each(btns, function (b) { b.setAttribute("aria-pressed", String(+b.getAttribute("data-xd-year") === y)); });
      if (y) { emit(el, "xd:year", { year: y }); }
    }
    function to(target, ms) {
      if (raf) { cancelAnimationFrame(raf); } if (RM.matches || !ms) { s = target; raf = 0; draw(); return; }
      var a = s, p = 0, last = 0;
      raf = requestAnimationFrame(function step(now) {
        if (last) { p = Math.min(1, p + Math.min(50, now - last) / ms); } last = now;
        s = a + (target - a) * p; draw(); raf = p < 1 ? requestAnimationFrame(step) : 0;
      });
    }
    var stops = [[0, 0], [.03, 0], [.2, 1], [.32, 2], [.44, 2], [.57, 3], [.69, 3], [.84, 4], [1, 4]], near = false, goal = 0;
    function progress() {
      var r = track.getBoundingClientRect(), box = inner.getBoundingClientRect(), top = parseFloat(getComputedStyle(inner).top) || 0;
      return clamp((top - r.top) / Math.max(1, r.height - box.height), 0, 1);
    }
    function follow() {
      var q = progress(), i = 1; while (i < stops.length - 1 && q > stops[i][0]) { i += 1; }
      var a = stops[i - 1], b = stops[i]; goal = a[1] + (b[1] - a[1]) * clamp((q - a[0]) / (b[0] - a[0]), 0, 1);
      if (!raf) { raf = requestAnimationFrame(chase); }
    }
    function chase() {
      s += (goal - s) * .2; if (Math.abs(goal - s) < .002) { s = goal; }
      draw(); raf = s === goal ? 0 : requestAnimationFrame(chase);
    }
    function year_(y) {
      if (pin) {
        var r = track.getBoundingClientRect(), box = inner, top = parseFloat(getComputedStyle(box).top) || 0;
        win.scrollTo({ top: win.pageYOffset + r.top - top + (r.height - box.offsetHeight) * [.38, .63, .92][y - 1], behavior: "smooth" });
      } else { if (io) { io.unobserve(plot); } to(y + 1, 260 + 420 * Math.abs(y + 1 - s)); }
    }
    each(btns, function (b) { b.addEventListener("click", function () { year_(+b.getAttribute("data-xd-year")); }); });
    cv.hidden = false; el.classList.add("is-live");
    if (may) {
      var vw = win.innerWidth, mouse = win.matchMedia("(hover: hover) and (pointer: fine)");
      win.addEventListener("scroll", function () { if (pin && near) { follow(); } }, { passive: true });
      if ("IntersectionObserver" in win) { new IntersectionObserver(function (e) { near = e[e.length - 1].isIntersecting; if (pin) { follow(); } }, { rootMargin: "20% 0px" }).observe(el); } else { near = true; }
      win.addEventListener("resize", function () { if (win.innerWidth !== vw || mouse.matches) { vw = win.innerWidth; again(); } }, { passive: true });       
      if (doc.fonts && doc.fonts.ready) { doc.fonts.ready.then(again); }
    }
    size();
    if ("ResizeObserver" in win) { new ResizeObserver(function () { if (pin) { again(); } size(); }).observe(plot); } else { win.addEventListener("resize", size); }
    if (pin) { s = goal; follow(); }
    return {
      pin: pin,
      arm: function () { s = 0; draw(); },
      run: function () { if (!pin) { s = 0; to(4, 4800); emit(el, "xd:start"); } },
      jump: function (v) { if (raf) { cancelAnimationFrame(raf); raf = 0; } s = goal = v; draw(); },
      year: year_
    };
  }
  function makeSteps(el) {
    var heads = el.querySelectorAll(".xd-step__h"), narrow = null;
    function open(i) {
      each(heads, function (h, j) {
        var b = h.firstElementChild; b.setAttribute("aria-expanded", String(i === j)); h.nextElementSibling.hidden = i !== j;
      });
    }
    function set() {
      var n = el.getBoundingClientRect().width < 760; if (n === narrow) { return; } narrow = n;
      each(heads, function (h, i) {
        if (n) {
          var b = doc.createElement("button"); b.type = "button"; while (h.firstChild) { b.appendChild(h.firstChild); }
          h.appendChild(b);
          b.addEventListener("click", function () {
            var was = b.getAttribute("aria-expanded") === "true", y = b.getBoundingClientRect().top;
            open(was ? -1 : i); win.scrollBy(0, b.getBoundingClientRect().top - y);     
          });
        } else if (h.firstElementChild && h.firstElementChild.tagName === "BUTTON") {
          var o = h.firstElementChild; while (o.firstChild) { h.insertBefore(o.firstChild, o); } h.removeChild(o); h.nextElementSibling.hidden = false;
        }
      });
      if (n) { open(0); }
    }
    set(); if ("ResizeObserver" in win) { new ResizeObserver(set).observe(el); }
  }
  function makeCustomers(el) {
    var front = null;
    function set(li) {
      if (li === front) { return; }
      if (front) { front.classList.remove("is-front"); front.parentNode.classList.remove("is-on"); }
      front = li; if (li) { li.classList.add("is-front"); li.parentNode.classList.add("is-on"); }
    }
    var at = function (e) { return e.target.closest ? e.target.closest(".xd-cust") : null; };
    el.addEventListener("pointerover", function (e) { if (e.pointerType !== "touch") { set(at(e)); } });
    el.addEventListener("pointerleave", function (e) { if (e.pointerType !== "touch") { set(null); } });
    el.addEventListener("click", function (e) { var li = at(e); set(li === front && !e.target.closest("a") ? (e.pointerType === "touch" ? null : li) : li); });
    el.addEventListener("focusin", function (e) { set(at(e)); });
    el.addEventListener("focusout", function (e) { if (!el.contains(e.relatedTarget)) { set(null); } });
  }
  function init(root) {
    var motion = !RM.matches && "IntersectionObserver" in win;
    if (motion && !io) {
      io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting && e.intersectionRect.height + 1 >= Math.min(e.boundingClientRect.height * .4, win.innerHeight * .5)) { play(e.target.closest(".xd")); }
        });
      }, { threshold: [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1] });
    }
    each((root || doc).querySelectorAll("[data-xd]"), function (el) {
      if (state.has(el)) { return; }
      var kind = el.getAttribute("data-xd"), s = { end: +el.getAttribute("data-xd-t") || 0, ms: +el.getAttribute("data-xd-ms") || 0, out: el.getAttribute("data-xd-ease") === "out", raf: 0 };
      state.set(el, s); all.push(el);
      if (kind === "steps") { makeSteps(el); } else if (kind === "customers") { makeCustomers(el); }
      if (kind === "map") { s.map = makeMap(el); if (!s.map || s.map.pin) { return; } } else { el.classList.add("is-live"); }
      var rb = el.querySelector("[data-xd-replay]");
      if (rb && !RM.matches) { rb.hidden = false; rb.addEventListener("click", function () { play(el); }); }
      if (!motion || (!s.end && !s.map)) { return; }
      if (s.map) { s.map.arm(); } else { el.style.setProperty("--t", 0); }
      s.tgt = el.querySelector(".xd-race__plot, .xd-dials__pair, .xd-map__plot, .xd-rows, .xd-cols, .xd-steps__t") || el; io.observe(s.tgt);      
    });
  }
  function finishAll() { all.forEach(finish); }
  if (RM.addEventListener) { RM.addEventListener("change", function () { if (RM.matches) { finishAll(); } }); }
  win.addEventListener("beforeprint", finishAll);
  win.MKData = { init: init, play: play, finish: finish, year: function (el, y) { var s = state.get(el); if (s && s.map) { s.map.year(y); } } };
  if (doc.readyState === "loading") { doc.addEventListener("DOMContentLoaded", function () { init(); }); } else { init(); }
}());
;
(function (win) {
  'use strict';
  var AR_MARKS = /[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640\u200b-\u200f\u202a-\u202e\u2066-\u2069\u061c\ufeff\u00ad]/g;
  var LATIN_EXT = /[\u00c0-\u024f\u1e00-\u1eff]/g;
  var AR_DIGITS = /[\u0660-\u0669\u06f0-\u06f9\u066b\u066c]/g;
  var AR_BLOCK = '\u0600-\u06ff\u0750-\u077f\u08a0-\u08ff';
  var SPLIT1 = new RegExp('([' + AR_BLOCK + '])([a-z0-9])', 'g');
  var SPLIT2 = new RegExp('([a-z0-9])([' + AR_BLOCK + '])', 'g');
  var IS_AR = new RegExp('[' + AR_BLOCK + ']');
  var DIGIT_GROUP = /(\d),(?=\d{3}(?!\d))/g;
  var TOKEN_RE = /[\p{L}\p{N}]+(?:[.\-\/_][\p{L}\p{N}]+)*/gu;
  var WORD_RE = /[\p{L}\p{N}\p{M}\u0640]+/gu;
  var DECIMAL_RE = /^\d+(?:\.\d+)+$/;
  var PART_SPLIT = /[.\-\/_]/;
  var LETTER_MAP = {
    'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا',
    'ٲ': 'ا', 'ٳ': 'ا', 'ؤ': 'و', 'ئ': 'ي',
    'ى': 'ي', 'ة': 'ه', 'ک': 'ك', 'ی': 'ي',
    'ې': 'ي', 'ە': 'ه', 'ۀ': 'ه'
  };
  var LETTER_RE = /[أإآٱٲٳؤئىةکیېەۀ]/g;
  var AR_PREFIXES = ['وال', 'بال', 'كال', 'فال', 'لل', 'ال'];
  var AR_SUFFIXES = ['ها', 'ان', 'ات', 'ون', 'ين', 'يه', 'ه', 'ي'];
  var AR_PROCLITICS = 'بلفك';
  var UK_IZE = /^(.{3,})is(e|ed|es|ing|ation|ations|er|ers)$/;
  var UK_TRE = /^(.{3,})tre(s?)$/;
  function prep(s) {
    s = String(s == null ? '' : s).normalize('NFKC').replace(AR_MARKS, '');
    s = s.replace(LATIN_EXT, function (c) { return c.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); });
    s = s.replace(AR_DIGITS, function (c) {
      var k = c.charCodeAt(0);
      if (k === 0x066B) { return '.'; }
      if (k === 0x066C) { return ','; }
      return String.fromCharCode(48 + (k >= 0x06F0 ? k - 0x06F0 : k - 0x0660));
    });
    return s.toLowerCase();
  }
  function letters(s) { return s.replace(LETTER_RE, function (c) { return LETTER_MAP[c]; }); }
  function keepDigit(m, d) { return d; }
  function spaced(m, a, b) { return a + ' ' + b; }
  function rawTokens(text) {
    var t = text.replace(DIGIT_GROUP, keepDigit).replace(SPLIT1, spaced).replace(SPLIT2, spaced);
    var toks = [], comps = [], m, raw, parts, i;
    TOKEN_RE.lastIndex = 0;
    while ((m = TOKEN_RE.exec(t)) !== null) {
      raw = m[0];
      if (DECIMAL_RE.test(raw)) { toks.push(raw); continue; }
      parts = raw.split(PART_SPLIT).filter(Boolean);
      for (i = 0; i < parts.length; i++) { toks.push(parts[i]); }
      if (parts.length > 1) { comps.push(parts.join('')); }
    }
    return { toks: toks, comps: comps };
  }
  function undouble(w) {
    if (w.length >= 3 && w[w.length - 1] === w[w.length - 2] && 'bdgmnprt'.indexOf(w[w.length - 1]) >= 0) { return w.slice(0, -1); }
    return w;
  }
  function ends(w, s) { return w.length >= s.length && w.slice(w.length - s.length) === s; }
  function stemEn(w, spell) {
    if (spell && Object.prototype.hasOwnProperty.call(spell, w)) { w = spell[w]; }
    if (w.length <= 3 || !/^[a-z]+$/.test(w)) { return w; }
    var m = UK_IZE.exec(w);
    if (m) { w = m[1] + 'iz' + m[2]; }
    m = UK_TRE.exec(w);
    if (m) { w = m[1] + 'ter' + m[2]; }
    if (ends(w, 'ies') && w.length > 4) { w = w.slice(0, -3) + 'y'; }
    else if (ends(w, 'sses')) { w = w.slice(0, -2); }
    else if (ends(w, 'ches') || ends(w, 'shes') || ends(w, 'xes')) { w = w.slice(0, -2); }
    else if (ends(w, 's') && !ends(w, 'ss') && !ends(w, 'us') && !ends(w, 'is') && w.length > 3) { w = w.slice(0, -1); }
    if (ends(w, 'ation') && w.length >= 8) {
      w = w.slice(0, -3);
      if (ends(w, 'izat')) { w = w.slice(0, -2); }
    } else if (ends(w, 'ing') && w.length - 3 >= 3) {
      w = undouble(w.slice(0, -3));
    } else if (ends(w, 'ed') && w.length - 2 >= 3 && !ends(w, 'eed')) {
      w = undouble(w.slice(0, -2));
    }
    if (ends(w, 'er') && w.length >= 6 && !ends(w, 'eer')) { w = undouble(w.slice(0, -2)); }
    if (w.length >= 4 && ends(w, 'e') && !ends(w, 'ee')) { w = w.slice(0, -1); }
    return w;
  }
  function arSuffix(w) {
    for (var i = 0; i < AR_SUFFIXES.length; i++) {
      var s = AR_SUFFIXES[i];
      if (w.length > s.length + 1 && ends(w, s)) { w = w.slice(0, -s.length); }
    }
    return w;
  }
  function arForms(t) {
    var forms = [], f = t, stripped = false, i, p;
    if (f.length > 3 && f[0] === 'و') { forms.push([f, 0.85]); f = f.slice(1); }
    for (i = 0; i < AR_PREFIXES.length; i++) {
      p = AR_PREFIXES[i];
      if (f.indexOf(p) === 0 && f.length - p.length >= 2) { forms.push([f, 0.85]); f = f.slice(p.length); stripped = true; break; }
    }
    forms.unshift([f, 1.0]);
    if (!stripped && f.length >= 5 && AR_PROCLITICS.indexOf(f[0]) >= 0) { forms.push([f.slice(1), 0.7]); }
    return forms;
  }
  function Lex(raw) {
    raw = raw || {};
    this.stop = new Set(raw.stop || []);
    this.spell = raw.spell || {};
    this.lemma = raw.lemma || {};
    this.rel = new Map();
    var groups = raw.rel || [], g, i, j, w, a, b, list;
    for (g = 0; g < groups.length; g++) {
      w = groups[g][0];
      for (i = 1; i < groups[g].length; i++) {
        for (j = 1; j < groups[g].length; j++) {
          if (i === j) { continue; }
          a = groups[g][i]; b = groups[g][j];
          list = this.rel.get(a);
          if (!list) { list = []; this.rel.set(a, list); }
          list.push([b, w]);
        }
      }
    }
  }
  Lex.prototype.isStop = function (tok) { return tok.charAt(0) !== '\u0622' && this.stop.has(letters(tok)); };
  Lex.prototype.keys = function (tok) {
    var lemma = this.lemma, out, order, forms, i, k, q;
    if (IS_AR.test(tok)) {
      out = {}; order = [];
      forms = arForms(tok);
      for (i = 0; i < forms.length; i++) {
        k = arSuffix(letters(forms[i][0]));
        if (Object.prototype.hasOwnProperty.call(lemma, k)) { k = lemma[k]; }
        if (k.length < 2) { continue; }
        q = forms[i][1];
        if (!Object.prototype.hasOwnProperty.call(out, k)) { order.push(k); out[k] = q; }
        else if (out[k] < q) { out[k] = q; }
      }
      if (!order.length) { return [[letters(tok), 1]]; }
      return order.map(function (x) { return [x, out[x]]; });
    }
    k = stemEn(tok, this.spell);
    if (Object.prototype.hasOwnProperty.call(lemma, k)) { k = lemma[k]; }
    return [[k, 1]];
  };
  var F_TITLE = 0, F_H1 = 1, F_EXTRA = 2, F_SLUG = 3, F_DESC = 4, F_HEADS = 5, F_EXCERPT = 6, F_KW = 7;
  var FIELD_W = [10, 7, 6, 5, 4, 3, 2, 1.5];
  var SCATTERED = 0.6, NAMED = 1.8;       
  var SUMMARY = (1 << F_TITLE) | (1 << F_H1) | (1 << F_EXTRA) | (1 << F_SLUG) | (1 << F_DESC);
  var TYPE_PRIOR = [1.3, 1.25, 1.12, 1.0, 0.9, 1.0];    
  function okToken(t) { return t.length >= 2 || /^\d+$/.test(t); }
  function Db(index) {
    var lex = this.lex = new Lex(index.lex);
    this.lang = index.lang;
    this.types = index.types;
    this.hash = index.hash;
    var post = this.post = new Map();          
    var surf = this.surfKeys = new Map();      
    var docs = this.docs = [];
    var dfSets = new Map();
    var self = this;
    index.docs.forEach(function (d, i) {
      var doc = {
        i: i, path: d[0], type: d[1], title: d[2], desc: d[3], h1: d[4],
        heads: d[5] || [], kw: d[6] || '', ex: d[7] || '', extra: d[8] || ''
      };
      docs.push(doc);
      var fieldQ = new Map();                  
      function add(text, field, withComps, keySet) {
        var rt = rawTokens(prep(text)), seq = [], j, t, ks, kk, f, cur;
        for (j = 0; j < rt.toks.length; j++) {
          t = rt.toks[j];
          if (!okToken(t) || lex.isStop(t)) { continue; }
          ks = lex.keys(t);
          seq.push(ks[0][0]);
          self.addSurface(letters(t), ks);
          for (kk = 0; kk < ks.length; kk++) {
            if (keySet) { keySet.add(ks[kk][0]); }
            f = fieldQ.get(ks[kk][0]);
            if (!f) { f = new Map(); fieldQ.set(ks[kk][0], f); }
            cur = f.get(field);
            if (cur === undefined || cur < ks[kk][1]) { f.set(field, ks[kk][1]); }
          }
        }
        if (withComps) {
          for (j = 0; j < rt.comps.length; j++) {
            t = rt.comps[j];
            if (keySet) { keySet.add(t); }
            self.addSurface(t, [[t, 1]]);
            f = fieldQ.get(t);
            if (!f) { f = new Map(); fieldQ.set(t, f); }
            if (!f.has(field)) { f.set(field, 1); }
          }
        }
        return seq;
      }
      doc.seqTitle = add(doc.title, F_TITLE, true);
      doc.seqH1 = add(doc.h1, F_H1, true);
      doc.seqExtra = add(doc.extra, F_EXTRA, true);
      var slug = doc.path.replace(/\/$/, '').split('/').pop() || '';
      add(slug.replace(/-/g, ' '), F_SLUG, false);
      doc.seqDesc = add(doc.desc, F_DESC, true);
      doc.headSets = doc.heads.map(function (h) { var ks = new Set(); add(h[0], F_HEADS, true, ks); return ks; });
      add(doc.ex, F_EXCERPT, true);
      add(doc.kw, F_KW, true);
      doc.titleKeys = new Set(doc.seqTitle);
      fieldQ.forEach(function (fields, key) {
        var arr = post.get(key);
        if (!arr) { arr = []; post.set(key, arr); }
        fields.forEach(function (q, field) { arr.push(i, field, q); });
        var s = dfSets.get(key);
        if (!s) { dfSets.set(key, 1); } else { dfSets.set(key, s + 1); }
      });
    });
    this.n = docs.length;
    this.df = dfSets;
    this.keyList = Array.from(post.keys()).sort();
    this.surfList = Array.from(surf.keys()).sort();
  }
  Db.prototype.addSurface = function (s, ks) {
    if (s.length < 2) { return; }
    var set = this.surfKeys.get(s);
    if (!set) { set = new Set(); this.surfKeys.set(s, set); }
    for (var i = 0; i < ks.length; i++) { set.add(ks[i][0]); }
  };
  Db.prototype.idf = function (key) {
    var df = this.df.get(key) || 1;
    return Math.log(1 + this.n / df);
  };
  function lowerBound(arr, s) {
    var lo = 0, hi = arr.length, mid;
    while (lo < hi) { mid = (lo + hi) >> 1; if (arr[mid] < s) { lo = mid + 1; } else { hi = mid; } }
    return lo;
  }
  function slip(a, b) { return within1(a, b) && (IS_AR.test(a) || a.charAt(0) === b.charAt(0)); }
  function within1(a, b) {
    var la = a.length, lb = b.length, i = 0;
    if (Math.abs(la - lb) > 1) { return false; }
    if (a === b) { return true; }
    while (i < la && i < lb && a[i] === b[i]) { i++; }
    if (la === lb) {
      if (a.slice(i + 1) === b.slice(i + 1)) { return true; }
      return i + 1 < la && a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2);
    }
    if (la > lb) { return a.slice(i + 1) === b.slice(i); }
    return a.slice(i) === b.slice(i + 1);
  }
  function parseQuery(db, query) {
    var p = prep(query), rt = rawTokens(p), toks = [], i, t, stop;
    var trailing = /\s$/.test(query);
    for (i = 0; i < rt.toks.length; i++) {
      t = rt.toks[i];
      var isLast = (i === rt.toks.length - 1) && !trailing;
      stop = db.lex.isStop(t);
      if (!okToken(t)) { continue; }
      if (stop && !isLast) { continue; }
      toks.push({ raw: t, surface: letters(t), keys: db.lex.keys(t), last: isLast, optional: stop });
    }
    return toks;
  }
  function candidates(db, tk) {
    var c = new Map(), i, j, k, q, rel;
    function put(key, qq, kind) {
      var cur = c.get(key);
      if (!cur || cur.q < qq) { c.set(key, { q: qq, kind: kind }); }
    }
    if (!tk.optional) {
      for (i = 0; i < tk.keys.length; i++) {
        k = tk.keys[i][0]; q = tk.keys[i][1];
        put(k, q, 'exact');
        rel = db.lex.rel.get(k);
        if (rel) { for (j = 0; j < rel.length; j++) { put(rel[j][0], q * rel[j][1], rel[j][1] >= 0.85 ? 'near' : 'rel'); } }
      }
    }
    var exact = false;
    c.forEach(function (v, key) { if (db.post.has(key)) { exact = true; } });
    var s = tk.surface, pre = 0;
    var minPrefix = IS_AR.test(s) ? 2 : 2;
    if (s.length >= minPrefix) {
      var factor = tk.last ? 1 : 0.8, idx, term, kq;
      idx = lowerBound(db.keyList, s);
      for (; idx < db.keyList.length && db.keyList[idx].indexOf(s) === 0; idx++) {
        term = db.keyList[idx];
        if (term === s) { continue; }
        kq = (0.55 + 0.35 * s.length / term.length) * factor;
        put(term, kq, 'prefix'); pre++;
      }
      idx = lowerBound(db.surfList, s);
      for (; idx < db.surfList.length && db.surfList[idx].indexOf(s) === 0; idx++) {
        term = db.surfList[idx];
        kq = (term === s ? 0.95 : (0.55 + 0.35 * s.length / term.length)) * factor;
        db.surfKeys.get(term).forEach(function (key) { put(key, kq, 'prefix'); });
        pre++;
      }
    }
    var minTypo = IS_AR.test(s) ? 4 : 5;
    if (!exact && !pre && !tk.optional && s.length >= minTypo) {
      var primary = tk.keys[0][0];
      for (i = 0; i < db.surfList.length; i++) {
        term = db.surfList[i];
        if (term.length >= 4 && slip(s, term)) {
          db.surfKeys.get(term).forEach(function (key) { put(key, 0.6, 'typo'); });
        }
      }
      for (i = 0; i < db.keyList.length; i++) {
        term = db.keyList[i];
        if (term.length >= 4 && slip(primary, term)) { put(term, 0.6, 'typo'); }
      }
    }
    return c;
  }
  function headTogether(doc, reqCands) {
    var most = 0;
    doc.headSets.forEach(function (ks) {
      var n = 0;
      reqCands.forEach(function (cands) {
        var hit = false;
        ks.forEach(function (k) { if (!hit && cands.has(k)) { hit = true; } });
        if (hit) { n++; }
      });
      if (n > most) { most = n; }
    });
    return most;
  }
  function phraseIn(seq, keys) {
    if (!seq || keys.length < 2 || seq.length < keys.length) { return false; }
    for (var i = 0; i + keys.length <= seq.length; i++) {
      var ok = true;
      for (var j = 0; j < keys.length; j++) { if (seq[i + j] !== keys[j]) { ok = false; break; } }
      if (ok) { return true; }
    }
    return false;
  }
  function blockIn(seq, keys) {
    if (!seq || keys.length < 2 || seq.length < keys.length) { return false; }
    var want = keys.slice().sort().join('\u0001');
    for (var i = 0; i + keys.length <= seq.length; i++) {
      if (seq.slice(i, i + keys.length).sort().join('\u0001') === want) { return true; }
    }
    return false;
  }
  function nearIn(seq, keys) {
    if (!seq || keys.length < 2) { return false; }
    for (var i = 0; i < seq.length; i++) {
      if (seq[i] !== keys[0]) { continue; }
      var pos = i, ok = true;
      for (var j = 1; j < keys.length && ok; j++) {
        ok = false;
        for (var k = pos + 1; k <= pos + 3 && k < seq.length; k++) { if (seq[k] === keys[j]) { pos = k; ok = true; break; } }
      }
      if (ok) { return true; }
    }
    return false;
  }
  function search(db, query, opts) {
    opts = opts || {};
    var toks = parseQuery(db, query);
    var out = { query: query, tokens: toks, results: [], hlKeys: new Set(), hlPrefixes: [] };
    if (!toks.length) { return out; }
    var acc = new Map(), required = 0, strong = new Set(), totalW = 0, reqCands = [];
    toks.forEach(function (tk) {
      var cands = candidates(db, tk);
      if (!tk.optional) { required++; reqCands.push(cands); }
      var perDoc = new Map(), qDoc = new Map(), mDoc = new Map();
      var baseIdf = 0, anyIdf = 0;
      cands.forEach(function (cv, key) {
        if (!db.post.has(key)) { return; }
        if (cv.kind === 'exact') { baseIdf = Math.max(baseIdf, db.idf(key)); }
        anyIdf = Math.max(anyIdf, db.idf(key));
      });
      var tokW = baseIdf || anyIdf || 1;
      if (!tk.optional) { totalW += tokW; }
      cands.forEach(function (cv, key) {
        var arr = db.post.get(key);
        if (!arr) { return; }
        if (cv.kind === 'exact' || cv.kind === 'near' || cv.kind === 'typo') { out.hlKeys.add(key); }
        if (cv.q >= 0.85) { strong.add(key); }
        var idf = db.idf(key);
        if (cv.kind !== 'exact' && baseIdf > 0 && idf > baseIdf) { idf = baseIdf; }
        for (var i = 0; i < arr.length; i += 3) {
          var doc = arr[i], field = arr[i + 1];
          var sc = FIELD_W[field] * cv.q * arr[i + 2] * idf;
          var fs = perDoc.get(doc);
          if (!fs) { fs = [0, 0, 0, 0, 0, 0, 0, 0]; perDoc.set(doc, fs); }
          if (sc > fs[field]) { fs[field] = sc; }
          if (cv.q > (qDoc.get(doc) || 0)) { qDoc.set(doc, cv.q); }
          mDoc.set(doc, (mDoc.get(doc) || 0) | (1 << field));
        }
      });
      if (tk.surface.length >= 2) { out.hlPrefixes.push(tk.surface); }
      perDoc.forEach(function (fs, doc) {
        var peak = 0, sum = 0, f;
        for (f = 0; f < fs.length; f++) { sum += fs[f]; if (fs[f] > peak) { peak = fs[f]; } }
        var a = acc.get(doc);
        if (!a) { a = { s: 0, hit: 0, hitW: 0, opt: 0, inTitle: 0, inSum: 0, inEx: 0, inHeads: 0 }; acc.set(doc, a); }
        a.s += peak + 0.3 * Math.min(peak, sum - peak);
        if (tk.optional) { a.opt++; } else {
          a.hit++; a.hitW += tokW * Math.min(1, qDoc.get(doc) || 1);
          if (fs[F_TITLE] > 0) { a.inTitle++; }
          var m = mDoc.get(doc) || 0;
          if (m & SUMMARY) { a.inSum++; }
          if (m & (1 << F_EXCERPT)) { a.inEx++; }
          if (m & (1 << F_HEADS)) { a.inHeads++; }
        }
      });
    });
    var keys = toks.filter(function (t) { return !t.optional; }).map(function (t) { return t.keys[0][0]; });
    var res = [], full = false;
    acc.forEach(function (a, di) {
      var doc = db.docs[di];
      var cov = required ? a.hit / required : (a.opt ? 1 : 0);
      if (cov === 1) { full = true; }
      var covW = required ? Math.min(1, a.hitW / totalW) : cov;
      var score = a.s * (0.2 + 0.8 * covW * covW);
      var tHit = 0;
      doc.titleKeys.forEach(function (k) { if (strong.has(k)) { tHit++; } });
      if (doc.titleKeys.size) { score *= 1 + 0.35 * tHit / doc.titleKeys.size; }
      if (required && a.inTitle === required && tHit === doc.titleKeys.size) { score *= 1.6; }
      if (keys.length >= 2) {
        if (phraseIn(doc.seqTitle, keys) || phraseIn(doc.seqH1, keys)) { score *= 1.3; }
        else if (phraseIn(doc.seqExtra, keys)) { score *= NAMED; }
        else if (blockIn(doc.seqTitle, keys) || blockIn(doc.seqH1, keys)) { score *= 1.2; }
        else if (nearIn(doc.seqTitle, keys) || nearIn(doc.seqH1, keys)) { score *= 1.12; }
        else if (phraseIn(doc.seqDesc, keys)) { score *= 1.1; }
      }
      if (required >= 2) {
        var together = Math.max(a.inSum, a.inEx);
        if (together < 2 && a.inHeads >= 2) { together = headTogether(doc, reqCands); }
        if (together < 2) { score *= SCATTERED; }
      }
      score *= TYPE_PRIOR[doc.type] || 1;
      res.push({ doc: doc, score: score, cov: cov, covW: covW });
    });
    res.sort(function (x, y) { return y.score - x.score || (x.doc.path < y.doc.path ? -1 : 1); });
    if (res.length) {
      var top = res[0].score, minCov = (full && required >= 2) ? 0.5 : 0;
      var fullN = 0;
      res.forEach(function (r) { if (r.cov === 1) { fullN++; } });
      var minW = (required >= 2 && fullN >= 3) ? 0.5 : 0;
      res = res.filter(function (r) {
        return r.score >= top * (opts.cutoff || 0.12) && r.cov >= minCov && (r.cov === 1 || r.covW >= minW);
      });
    }
    out.results = res.slice(0, opts.limit || 100);
    return out;
  }
  function groupResults(results) {
    var map = new Map(), groups = [];
    results.forEach(function (r) {
      var g = map.get(r.doc.type);
      if (!g) { g = { type: r.doc.type, top: r.score, items: [] }; map.set(r.doc.type, g); groups.push(g); }
      g.items.push(r);
    });
    groups.sort(function (a, b) { return b.top - a.top || a.type - b.type; });
    return groups;
  }
  function pickSuggestions(results, opts) {
    opts = opts || {};
    var max = opts.max || 10, per = opts.per || 4, tail = opts.tail || 0.4, floor = opts.floor || 0.4,
      gmin = opts.group || 0.2;
    var groups = groupResults(results), top = results.length ? results[0].score : 0, out = [], n = 0;
    groups.forEach(function (g) {
      if (n >= max || g.top < top * gmin) { return; }
      var items = g.items.filter(function (r, i) {
        return i === 0 || r.score >= g.top * tail || r.score >= top * floor;
      }).slice(0, Math.min(per, max - n));
      n += items.length;
      out.push({ type: g.type, top: g.top, items: items });
    });
    return out;
  }
  var LTR_RUN = /[A-Za-z0-9](?:[A-Za-z0-9.,%+×\/\u2013\- ]*[A-Za-z0-9%])?/g;
  var NOWRAP = /\b[A-Z][A-Za-z]{0,3}\d*(?:-[A-Za-z0-9]+)+\b|\d[\d,.]*\s?[\u2013-]\s?\d[\d,.]*(?:\s?(?:kg|mm|cm|m|t|h|min|kW|%))?|\d[\d,.]*\s(?:kg|mm|cm|m|t|h|min|kW)\b/g;
  function Highlighter(db, found) {
    this.db = db;
    this.rtl = db.lang === 'ar';
    this.keys = found.hlKeys;
    this.prefixes = found.hlPrefixes.filter(function (p) { return p.length >= 2; });
  }
  Highlighter.prototype.wordMatches = function (word) {
    var p = prep(word), rt = rawTokens(p), i, j, t, ks, s;
    for (i = 0; i < rt.toks.length; i++) {
      t = rt.toks[i];
      if (!okToken(t) || this.db.lex.isStop(t)) { continue; }
      ks = this.db.lex.keys(t);
      for (j = 0; j < ks.length; j++) { if (this.keys.has(ks[j][0])) { return true; } }
      s = letters(t);
      for (j = 0; j < this.prefixes.length; j++) {
        if (s.indexOf(this.prefixes[j]) === 0 || ks[0][0].indexOf(this.prefixes[j]) === 0) { return true; }
      }
    }
    return false;
  };
  Highlighter.prototype.has = function (text) {
    if (!text) { return false; }
    var m; WORD_RE.lastIndex = 0;
    while ((m = WORD_RE.exec(text)) !== null) { if (this.wordMatches(m[0])) { return true; } }
    return false;
  };
  Highlighter.prototype.render = function (text, doc) {
    var frag = doc.createDocumentFragment();
    text = text || '';
    if (!this.rtl) { this.segments(text, doc, frag); return frag; }
    var last = 0, m, span, re = new RegExp(LTR_RUN.source, 'g');
    while ((m = re.exec(text)) !== null) {
      if (m.index > last) { this.marks(text.slice(last, m.index), doc, frag); }
      span = doc.createElement('span');
      span.className = 'ltr';
      span.setAttribute('dir', 'ltr');
      this.segments(m[0], doc, span);
      frag.appendChild(span);
      last = m.index + m[0].length;
    }
    if (last < text.length) { this.marks(text.slice(last), doc, frag); }
    return frag;
  };
  Highlighter.prototype.segments = function (text, doc, host) {
    var last = 0, m, span, re = new RegExp(NOWRAP.source, 'g');
    while ((m = re.exec(text)) !== null) {
      if (m.index > last) { this.marks(text.slice(last, m.index), doc, host); }
      span = doc.createElement('span');
      span.className = 'mk-search__nowrap';
      this.marks(m[0], doc, span);
      host.appendChild(span);
      last = m.index + m[0].length;
    }
    if (last < text.length) { this.marks(text.slice(last), doc, host); }
  };
  Highlighter.prototype.marks = function (text, doc, host) {
    var last = 0, m, mk, re = new RegExp(WORD_RE.source, 'gu');
    while ((m = re.exec(text)) !== null) {
      if (this.wordMatches(m[0])) {
        if (m.index > last) { host.appendChild(doc.createTextNode(text.slice(last, m.index))); }
        mk = doc.createElement('mark');
        mk.className = 'mk-search__mark';
        mk.textContent = m[0];
        host.appendChild(mk);
        last = m.index + m[0].length;
      }
    }
    if (last < text.length) { host.appendChild(doc.createTextNode(text.slice(last))); }
  };
  function snippet(hl, r) {
    var d = r.doc, i;
    if (hl.has(d.title) || hl.has(d.desc)) { return { text: d.desc || d.ex, anchor: '' }; }
    if (hl.has(d.h1)) { return { text: d.h1, anchor: '' }; }
    for (i = 0; i < d.heads.length; i++) {
      if (hl.has(d.heads[i][0])) { return { text: d.heads[i][0].length < 28 && d.desc ? d.desc : d.heads[i][0], anchor: d.heads[i][1] || '', heading: true }; }
    }
    if (hl.has(d.ex)) { return { text: d.ex, anchor: '' }; }
    return { text: d.desc || d.ex || d.h1, anchor: '' };
  }
  var GLOBAL = 'MK_SEARCH';
  var dbs = {}, loading = {};
  function getDb(lang) {
    if (dbs[lang]) { return dbs[lang]; }
    var all = win[GLOBAL];
    if (all && all[lang]) { dbs[lang] = new Db(all[lang]); return dbs[lang]; }
    return null;
  }
  function loadIndex(lang, src, cb) {
    var db = getDb(lang);
    if (db) { cb(db); return; }
    if (!src || typeof document === 'undefined') { cb(null); return; }
    if (loading[src]) { loading[src].push(cb); return; }
    loading[src] = [cb];
    var s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = s.onerror = function () {
      var list = loading[src] || [];
      delete loading[src];
      var d = getDb(lang);
      list.forEach(function (f) { f(d); });
    };
    document.head.appendChild(s);
  }
  win.MKSearchCore = { loadIndex: loadIndex, search: search, groupResults: groupResults, Highlighter: Highlighter, snippet: snippet };
}(window));
(function (w, d) {
  'use strict';
  if (w.MKTools) { return; }
  var AR = (d.documentElement.lang || 'en').slice(0, 2) === 'ar';
  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
  function on(el, ev, fn, cap) { if (el) { ev.split(' ').forEach(function (e) { el.addEventListener(e, fn, !!cap); }); } }
  function el(tag, cls, text) { var e = d.createElement(tag); if (cls) { e.className = cls; } if (text != null) { e.textContent = text; } return e; }
  function fill(s, o) { return String(s).replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }
  function data(e, k) { try { return JSON.parse(e.getAttribute('data-' + k)); } catch (x) { return {}; } }
  function fmt(n, dp) { return n.toLocaleString('en-US', { maximumFractionDigits: dp || 0 }); }
  function own(n) { return n.toLocaleString('en-US', { maximumFractionDigits: 10 }); }
  function iso(s) { return AR ? '\u2066' + s + '\u2069' : s; }
  var NOUN = AR ? { h: ['ساعة واحدة', 'ساعتان', 'ساعات', 'ساعة'], min: ['دقيقة واحدة', 'دقيقتان', 'دقائق', 'دقيقة'], s: ['ثانية واحدة', 'ثانيتان', 'ثوانٍ', 'ثانية'], part: ['قطعة واحدة', 'قطعتان', 'قطع', 'قطعة'] }
    : { h: ['hour', 'hours'], min: ['minute', 'minutes'], s: ['second', 'seconds'], part: ['part', 'parts'] };
  function amount(n, u, txt) {
    var s = txt == null ? own(n) : txt, r = n % 100, w = NOUN[u];
    if (!AR) { return s + ' ' + w[n === 1 ? 0 : 1]; }
    return n === 1 ? w[0] : n === 2 ? w[1] : iso(s) + ' ' + w[n % 1 === 0 && r >= 3 && r <= 10 ? 2 : 3];
  }
  function west(raw) { return String(raw == null ? '' : raw).replace(/[\u0660-\u0669\u06f0-\u06f9]/g, function (c) { return c.charCodeAt(0) & 15; }); }
  function whole(raw) { var s = west(raw).trim(); return /^[1-9]\d{0,2}(\.\d{3})+$/.test(s) ? s.replace(/\./g, '') : raw; }
  function num(raw) {
    var s = west(raw).replace(/\u066b/g, '.').replace(/[\u066c\u060c]/g, ',')
      .replace(/[\s\u00a0\u202f\u2009\u200e\u200f\u061c\u2066-\u2069']/g, '');
    if (!s) { return null; }
    if (/^[1-9]\d{0,2}(,\d{3})+(\.\d+)?$/.test(s)) { s = s.replace(/,/g, ''); } else if (/^\d+,\d{1,2}$/.test(s)) { s = s.replace(',', '.'); }
    return /^(\d+\.?\d*|\.\d+)$/.test(s) ? parseFloat(s) : NaN;
  }
  var UNIT = { kg: /\s*(?:kgs?|kilos?|كجم|كغم?|كيلو(?:جرام|غرام)?)\.?\s*$/i, mm: /\s*(?:mm|مم|ملم|مليمتر)\.?\s*$/i, min: /\s*(?:min(?:ute)?s?|دقيقة|دقائق|د)\.?\s*$/i, h: /\s*(?:h|hrs?|hours?|ساعة|ساعات)\.?\s*$/i };
  var UNITS = { weight: 'kg', thick: 'mm', height: 'mm' };       
  function bare(raw, u) { return String(raw == null ? '' : raw).replace(/[\u200e\u200f\u2066-\u2069]/g, '').replace(UNIT[u] || /$^/, ''); }
  function setErr(input, box, msg) {
    var f = input.closest('.xt-f');
    if (box) { box.textContent = msg || ''; box.hidden = !msg; }
    if (msg) { input.setAttribute('aria-invalid', 'true'); } else { input.removeAttribute('aria-invalid'); }
    if (f) { f.classList.toggle('is-bad', !!msg); }
  }
  function later(ms) { var t; return function (fn) { clearTimeout(t); t = setTimeout(fn, ms); }; }
  function carry(href, o) {
    var i = href.indexOf('#'), q = Object.keys(o).filter(function (k) { return o[k] != null && o[k] !== ''; }).map(function (k) { return k + '=' + encodeURIComponent(o[k]); }).join('&');
    var id = i < 0 ? 'brief' : href.slice(i + 1).split('&')[0];
    return (i < 0 ? href : href.slice(0, i)) + '#' + id + (q ? '&' + q : '');
  }
  function weight(root) {
    var stops = data(root, 'stops'), classes = data(root, 'classes'), t = data(root, 't'), inp = $('.xt-wf-num', root), rng = $('.xt-wf-range', root), err = $('.xt-err', root),
      reach = $('[data-reach]', root), say = $('[data-say]', root), tip = $('[data-tip]', root), stage = $('.xt-wf-stage', root), go = $$('[data-brief]', root), base = go[0].getAttribute('href'), cls = $('[data-class]', root), wait = later(600), cur = null, last = +root.getAttribute('data-start') || 25, touch = null, top = classes[classes.length - 1],       
      does = $('[data-does]', root), lift = $('[data-lift]', root), torch = $('[data-torch]', root), weld = false;
    function side() { return 'mr6-' + $('input[type=radio]:checked', reach).value; }
    function band(v) { return v <= 6 ? 'mr6' : v <= 50 ? 'mr50' : v <= 80 ? 'mr80' : 'order'; }
    function near(v) {
      var b = band(v), best = 0, gap = Infinity;
      stops.forEach(function (s, i) { if (band(s) !== b) { return; } var g = Math.abs(Math.log(s / v)); if (g < gap) { gap = g; best = i; } });
      return best;
    }
    function bad(msg) { err.textContent = msg; err.hidden = !msg; if (msg) { inp.setAttribute('aria-invalid', 'true'); } else { inp.removeAttribute('aria-invalid'); } }
    function light(b, key) {
      root.classList.toggle('is-out', !b); reach.hidden = b !== 'mr6';
      $$('.xt-wf-bay', root).forEach(function (x) { x.classList.toggle('is-on', x.getAttribute('data-bay') === b); });
      $$('.xt-wf-pick', root).forEach(function (x) { x.setAttribute('aria-pressed', String(x.closest('.xt-wf-bay').getAttribute('data-bay') === b)); });
      $$('.xt-wf-ans', root).forEach(function (x) { x.classList.toggle('is-on', x.getAttribute('data-ans') === key); });
    }
    function none(v, msg) {
      cur = null; light('', v ? 'over' : 'none'); bad(msg || '');
      if (v) { rng.value = stops.length - 1; }
      rng.setAttribute('aria-valuetext', $('.xt-wf-ans.is-on .xt-wf-name', root).textContent);
      go.forEach(function (x) { x.setAttribute('href', v ? carry(base, { weight: v }) : base); });
      wait(function () { say.textContent = v ? $('.xt-wf-ans.is-on .xt-wf-name', root).textContent : ''; });
    }
    function show(v, from) {
      var b = band(v), a, next;
      cur = last = v; root.classList.remove('is-flat'); light(b, b === 'mr6' ? side() : b);
      next = classes.filter(function (c) { return c >= v; })[0];
      cls.hidden = b !== 'order'; cls.textContent = b === 'order' ? fill(t.cls, { w: iso(fmt(next)) }) : '';
      a = $('.xt-wf-ans.is-on', root);
      if (from !== 'type') { inp.value = own(v); }
      if (from !== 'range') { rng.value = near(v); }
      rng.setAttribute('aria-valuetext', own(v) + ' ' + t.kg + ', ' + $('.xt-wf-name', a).textContent);
      go.forEach(function (x) { x.setAttribute('href', carry(base, { weight: v })); });
      bad('');
      if (from !== 'start' && from !== 'range') { wait(function () { say.textContent = fill(t.say, { w: own(v), st: $('.xt-state', a).textContent, m: $('.xt-wf-name', a).textContent }); }); }
    }
    function torchwork() {
      root.classList.remove('is-flat'); light('mr6', side()); bad('');
      var a = $('.xt-wf-ans.is-on', root);
      go.forEach(function (x) { x.setAttribute('href', carry(base, { job: 'welding' })); });
      wait(function () { say.textContent = fill(t.weld, { st: $('.xt-state', a).textContent, m: $('.xt-wf-name', a).textContent }); });
    }
    function task(v) {
      weld = v; root.classList.toggle('is-weld', v); lift.hidden = rng.hidden = v; torch.hidden = !v; $('input[value=' + (v ? 'weld' : 'lift') + ']', does).checked = true;
      if (v) { torchwork(); } else { typed(); }
    }
    function tell() {
      if (!tip) { return; } stage.style.setProperty('--p', (rng.value / (stops.length - 1) * 100).toFixed(1)); tip.textContent = '';
      tip.appendChild(el('span', '', cur === null ? $('.xt-wf-ans.is-on .xt-wf-name', root).textContent : iso(own(cur)) + ' ' + t.kg + (AR ? '، ' : ', ') + $('.xt-wf-ans.is-on .xt-wf-name', root).textContent));
    }
    function keyed() { return d.activeElement === rng && rng.matches(':focus-visible'); }
    on(rng, 'input', function () { show(stops[+rng.value], 'range'); tell(); });
    on(rng, 'focus', function () { if (keyed()) { tell(); } });
    on(rng, 'change', function () { if (tip && !keyed()) { tip.textContent = ''; } });
    on(rng, 'blur', function () { if (tip) { tip.textContent = ''; } });
    on(rng, 'pointerdown', function (e) { touch = e.pointerType === 'mouse' ? null : { v: cur, s: inp.value }; });
    on(rng, 'pointercancel', function () { var o = touch; touch = null; if (tip) { tip.textContent = ''; } if (!o) { return; } if (o.v !== null) { show(o.v); } else { inp.value = o.s; typed(); } });
    function typed() {
      var v = num(bare(inp.value, 'kg'));
      if (v === null) { none(0, ''); } else if (v !== v || v <= 0) { none(0, t.err); } else if (v > top) { none(v, ''); } else { show(v, 'type'); }
    }
    on(inp, 'input', typed);
    on(inp, 'change blur', function () { var v = num(bare(inp.value, 'kg')); if (v > 0) { inp.value = own(v); } root.classList.toggle('is-flat', v !== null && !(v > 0 && v <= top)); });
    on(inp, 'focus', function () { inp.select(); });
    on(inp, 'keydown', function (e) {
      var k = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0;
      if (k) { e.preventDefault(); show(stops[Math.max(0, Math.min(stops.length - 1, near(cur || last) + k))]); }
    });
    $$('.xt-wf-pick', root).forEach(function (b) { on(b, 'click', function () { var v = +b.getAttribute('data-set'); if (weld) { if (v === 6) { return; } task(false); } show(v); }); });
    on(reach, 'change', function () { if (weld) { torchwork(); } else { show(cur); } });
    on(does, 'change', function (e) { task(e.target.value === 'weld'); });
    show(last, 'start'); if ($('input:checked', does).value === 'weld') { task(true); }
  }
  function reachTool(root) {
    var svg = $('.xt-rc-svg', root), rows = $$('tr[data-row]', root);
    function g(m) { return $('[data-m="' + m + '"]', svg); }
    function cur(m) {
      $$('.xt-rc-m', svg).forEach(function (x) { x.classList.toggle('is-cur', x.getAttribute('data-m') === m); });
      rows.forEach(function (r) { r.classList.toggle('is-cur', r.getAttribute('data-row') === m); });
    }
    function shown(m) { return $('input', rows.filter(function (r) { return r.getAttribute('data-row') === m; })[0]).checked; }
    rows.forEach(function (r) {
      var m = r.getAttribute('data-row'), c = $('input', r);
      on(c, 'change', function () {
        g(m).classList.toggle('is-off', !c.checked);
        if (c.checked) { cur(m); } else if (g(m).classList.contains('is-cur')) {
          var left = rows.map(function (x) { return x.getAttribute('data-row'); }).filter(shown); cur(left[left.length - 1] || '');
        }
      });
      on(r, 'pointerenter', function () { if (c.checked) { cur(m); } });
      on(c, 'focus', function () { if (c.checked) { cur(m); } });
    });
    cur('MR50-2185');
  }
  function hours(root) {
    var ex = data(root, 'ex'), t = data(root, 't'), f = {}, out = $('.xt-hr-out', root), src = $('[data-src]', root), say = $('[data-say]', root), go = $('[data-brief]', root),
      base = go.getAttribute('href'), rules = { parts: [1, 5e6, 'e_parts'], now: [0.01, 1e4, 'e_min'], cell: [0.01, 1e4, 'e_min'], cost: [1, 1e4, 'e_cost'] }, wait = later(800), figs = $$('[data-figs]', root), idle = $('[data-idle]', root), plural;
    try { plural = new Intl.PluralRules(AR ? 'ar' : 'en'); } catch (e) { plural = null; }
    $$('.xt-f', root).forEach(function (x) { f[x.getAttribute('data-f')] = { i: $('input', x), e: $('.xt-err', x), echo: $('[data-echo]', x) }; });
    function read(k, quiet) {
      var v = num(k === 'parts' ? whole(f[k].i.value) : f[k].i.value), r = rules[k], msg = '';
      if (v === null) { msg = k === 'cost' || quiet ? '' : t[r[2]]; if (k === 'cost') { setErr(f[k].i, f[k].e, ''); return null; } }
      else if (v !== v || v < r[0] || v > r[1] || (k === 'parts' && v % 1)) { msg = t[r[2]]; }
      setErr(f[k].i, f[k].e, msg);
      return msg || v === null ? NaN : v;
    }
    function dur(m) { return AR ? amount(m, 'min') : own(m) + ' min'; }
    function hrs(h) { return h < 1 ? h.toLocaleString('en-US', { maximumSignificantDigits: 2 }) : fmt(h, h < 100 ? 1 : 0); }
    function calc(quiet) {
      var p = read('parts', quiet), a = read('now', quiet), b = read('cell', quiet), c = read('cost', true), h, cat, big;
      ['now', 'cell'].forEach(function (k) {
        var v = k === 'now' ? a : b;
        f[k].echo.textContent = v >= 60 ? '= ' + amount(num(fmt(v / 60, 2)), 'h') : v < 1 ? '= ' + amount(num(fmt(v * 60, 1)), 's') : '';
      });
      if (a === a && b === b && b >= a) { setErr(f.cell.i, f.cell.e, t.e_less); b = NaN; }
      var none = p !== p || a !== a || b !== b;
      figs.forEach(function (x) { x.hidden = none; }); idle.hidden = !none;
      say.textContent = '';
      if (none) {       
        $('[data-cost]', root).hidden = true; go.setAttribute('href', base);
        wait(function () { say.textContent = ['parts', 'now', 'cell'].map(function (k) { return f[k].e.textContent; }).filter(Boolean)[0] || idle.textContent; }); return;
      }
      h = p * (a - b) / 60; h = num(hrs(h));
      var word = AR && (h === 1 || h === 2);       
      big = $('[data-hours]', root); big.textContent = word ? amount(h, 'h') : hrs(h); big.classList.toggle('is-long', !word && big.textContent.length > 6); big.classList.toggle('is-word', word);
      cat = plural ? plural.select(h) : (h === 1 ? 'one' : 'other');
      $('[data-unit]', root).textContent = word ? t.year : cat === 'one' ? t.one : cat === 'few' ? t.few : t.many;
      $('[data-bar=cell]', root).style.inlineSize = (b / a * 100).toFixed(1) + '%';
      $('[data-val=now]', root).textContent = dur(a); $('[data-val=cell]', root).textContent = dur(b);
      $('[data-sum]', root).textContent = fill(t.sum, { p: amount(p, 'part'), a: iso(own(a)), b: iso(own(b)), d: dur(Math.round((a - b) * 1e8) / 1e8), h: amount(h, 'h', hrs(h)) });
      var cost = $('[data-cost]', root), has = typeof c === 'number' && c === c;
      cost.hidden = !has;
      if (has) { var min = Math.round(p * (a - b) * 1e6) / 1e6, r = min / 60 * c; cost.textContent = fill(t.cost, { m: amount(min, 'min'), c: iso(fmt(c, 2)), r: iso(fmt(r, r < 100 ? 2 : 0)) }); }
      go.setAttribute('href', carry(base, { parts: p, time: a, unit: 'min' }));
      wait(function () { say.textContent = [fill(t.say, { h: amount(h, 'h', hrs(h)) }), has ? cost.textContent : '', f.cost.e.textContent].filter(Boolean).join(' ').replace(/[\u2066-\u2069]/g, ''); });
    }
    function press(k) { $$('[data-ex-b]', root).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-ex-b') === k)); }); src.textContent = k ? ex[k].src : ''; src.hidden = !k; }
    ['parts', 'now', 'cell', 'cost'].forEach(function (k) {
      on(f[k].i, 'input', function () { if (k !== 'cost') { press(''); } calc(true); });
      on(f[k].i, 'change', function () { var v = num(k === 'parts' ? whole(f[k].i.value) : f[k].i.value); if (v === v && v !== null) { f[k].i.value = own(v); } calc(false); });
    });
    $$('[data-ex-b]', root).forEach(function (b) {
      on(b, 'click', function () { var k = b.getAttribute('data-ex-b'), e = ex[k]; f.parts.i.value = fmt(e.parts); f.now.i.value = own(e.now); f.cell.i.value = own(e.cell); press(k); calc(false); });
    });
    on($('form', root), 'submit', function (e) { e.preventDefault(); calc(false); });
    press('pump'); calc(true); wait(function () {});       
  }
  function brief(root) {
    var t = data(root, 't'), mail = root.getAttribute('data-mail'), form = $('.xt-pb-form', root), nav = $('[data-nav]', root), back = $('[data-back]', root), next = $('[data-next]', root),
      done = $('[data-done]', root), sheet = $('[data-sheet]', root), raw = $('[data-raw]', root), msg = $('[data-msg]', root), side = $('.xt-pb-side', root), wipe = $('[data-wipe]', root), names = data(root, 'machines'), at = 1, top = 1,
      NUMS = ['weight', 'thick', 'joints', 'parts', 'time', 'rate', 'height'], KEEP = 'mk-brief';
    function fld(n) { return form.elements[n]; }
    function val(n) { return String((fld(n) || {}).value || '').replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '').trim().replace(/[ \t]+/g, ' '); }
    function phone() { return west(val('phone')).replace(/[\u2010-\u2015]/g, '-'); }
    function picked(n) { return $$('input[name="' + n + '"]:checked', form); }
    function figure(n) { var s = bare(val(n), UNITS[n]); return num(n === 'time' ? bare(bare(s, 'min'), 'h') : n === 'parts' || n === 'joints' || n === 'height' ? whole(s) : s); }       
    function label(n) { return picked(n).map(function (x) { return x.getAttribute('data-label'); }).join(t.sep); }
    function box(n) { return $('.xt-f[data-f="' + n + '"] .xt-err', form); }
    function err(n, m) {
      var i = n === 'job' ? $('input[name=job]', form) : fld(n);
      setErr(i, box(n), m); return m ? i : null;
    }
    function on_(n) { var i = fld(n), h = i && i.closest('[data-for],[data-not]'); return !h || !h.hidden; }       
    function number(n) {
      if (!on_(n)) { return null; }
      var v = figure(n); return err(n, v === null ? '' : v !== v || v <= 0 ? t.e_num : (n === 'parts' || n === 'joints') && v % 1 ? t.e_whole : n === 'height' && v < 100 ? t.e_high : v > 1e9 ? t.e_big : '');       
    }
    function check(n) {
      var bad = [];
      if (n === 1) { bad.push(err('job', picked('job').length ? '' : t.e_job)); }
      if (n === 2) { bad = NUMS.map(number); }
      if (n === 4) {
        bad.push(err('name', val('name') ? '' : t.e_name), err('company', val('company') ? '' : t.e_company));
        var em = val('email'), ph = phone();
        bad.push(err('email', !em && !ph ? t.e_reach : em && !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]{2,}$/.test(em) ? t.e_email : ''));
        bad.push(err('phone', !ph ? '' : !/^[+\d\s().\-]+$/.test(ph) ? t.e_phone : ph.replace(/\D/g, '').length < 7 ? t.e_short : ''));
      }
      return bad.filter(Boolean)[0] || null;
    }
    function n2(name) { var v = on_(name) && figure(name); return v ? own(v) : ''; }
    function unit(x, u) { return x && iso(x) + ' ' + u; }
    function machine() { return names[fld('machine').value] || ''; }
    function rows() {
      var tm = n2('time'), sz = west(val('size')), job = picked('job')[0], pal = job && job.value === 'palletizing';
      return { 1: [[t.machine, machine()], [t.job, machine() && job && job.value === 'unsure' ? '' : label('job')]],
        2: [[t.material, pal ? '' : label('material')], [t.pack, pal ? label('pack') : ''], [t.thick, unit(n2('thick'), t.mm)], [pal ? t.weight1 : t.weight, unit(n2('weight'), t.kg)], [t.size, sz && iso(sz) + (/[a-z\u0621-\u064a\u0671-\u06d3]/i.test(sz.replace(/x/gi, '')) ? '' : ' ' + t.mm)], [t.joints, n2('joints') && iso(n2('joints'))],
          [t.parts, n2('parts') && iso(n2('parts'))], [t.time, tm && amount(figure('time'), picked('unit')[0].value)], [t.rate, n2('rate') && iso(n2('rate'))], [t.height, unit(n2('height'), t.mm)]],
        3: [[t.goal, label('goal')], [t.note, String(fld('note').value).trim()]],
        4: [[t.name, val('name')], [t.company, val('company')], [t.city, val('city')], [t.email, val('email') && iso(val('email'))], [t.phone, phone() && iso(phone())]] };
    }
    function sums() {
      var r = rows();
      [1, 2, 3, 4].forEach(function (k) {
        var s = r[k].slice(0, k === 3 ? 1 : k === 4 ? 2 : 10).map(function (x) { return x[1]; }).filter(Boolean).slice(0, 3).map(function (x) { return '\u2068' + x + '\u2069'; }).join(t.sep);
        $('[data-sum="' + k + '"]', nav).textContent = k === 4 && at !== 5 ? '' : s;
      });
    }
    function paint(focus) {
      var end = at === 5;
      $$('.xt-step', form).forEach(function (s) { s.classList.toggle('is-on', +s.getAttribute('data-step') === at); });
      form.hidden = end; done.hidden = !end;
      back.hidden = at === 1; next.textContent = at === 4 ? t.show : t.next;
      $$('button[data-go]', nav).forEach(function (b) {
        var n = +b.getAttribute('data-go');
        if (n === at) { b.setAttribute('aria-current', 'step'); } else { b.removeAttribute('aria-current'); }
        b.setAttribute('aria-disabled', String(n > top));
      });
      forJob(form); sums();
      if (focus) {
        var h = end ? $('[data-done-h]', root) : $('.xt-step.is-on .xt-pb-q', form);
        h.focus({ preventScroll: true });
        var y = root.getBoundingClientRect().top;
        if (y < 0 || y > w.innerHeight * .6) { root.scrollIntoView({ block: 'start', behavior: 'instant' }); }
      }
    }
    function text() {
      var r = rows(), L = [t.intro, ''];
      [1, 2, 3, 4].forEach(function (k) { r[k].forEach(function (x) { if (x[1]) { L.push(x[0] + ': ' + x[1]); } }); if (k < 4) { L.push(''); } });
      L.push('', fld('secret').checked ? t.draw_c : t.draw);
      return L.join('\n').replace(/\n{3,}/g, '\n\n').replace(/[\u2066\u2069]/g, '');
    }
    function note(first) { try { if (first) { w.history.replaceState({ xtpb: at }, '', first === true ? undefined : first); } else { w.history.pushState({ xtpb: at, from: was }, ''); } } catch (e) {   } was = at; }
    var was = 1;
    function finish(quiet) {
      var r = rows(), dl = el('dl');
      sheet.textContent = ''; sheet.appendChild(el('h4', '', t.head));
      [1, 2, 3, 4].forEach(function (k) {
        r[k].forEach(function (x) { if (!x[1]) { return; } var q = el('div'); q.appendChild(el('dt', '', x[0])); q.appendChild(el('dd', '', x[1])); dl.appendChild(q); });
      });
      sheet.appendChild(dl); sheet.appendChild(el('p', '', fld('secret').checked ? t.draw_c : t.draw)); sheet.appendChild(el('p', 'xt-lab', fill(t.to, { m: iso(mail) })));
      raw.value = text(); raw.hidden = true; msg.textContent = ''; $('[data-draw]', root).textContent = fld('secret').checked ? t.how_c : t.how;
      $('[data-mailto]', root).setAttribute('href', mailto(raw.value));
      at = 5; if (!quiet) { note(); } save(); paint(true);
    }
    function subject() { return fill(t.subject, { job: machine() || label('job'), company: val('company') }); }
    function mailto(body) { return 'mailto:' + mail + '?subject=' + encodeURIComponent(subject()) + '&body=' + encodeURIComponent(body.replace(/\n/g, '\r\n')); }
    function copy(ok, no) {
      function old() {
        raw.hidden = false; raw.focus(); raw.select(); var y = false;
        try { y = d.execCommand('copy'); } catch (e) { y = false; }
        if (y) { raw.hidden = true; ok(); } else { no(); }
      }
      if (w.navigator.clipboard && w.isSecureContext) { w.navigator.clipboard.writeText(raw.value).then(ok, old); } else { old(); }
    }
    function go(n) { if (n >= 1 && n <= top && n <= 4) { at = n; note(); save(); paint(true); } }
    function kept() { try { return JSON.parse(w.sessionStorage.getItem(KEEP)) || {}; } catch (e) { return {}; } }
    function save() {
      var o = { at: at, top: top, link: kept().link, v: {}, c: {} };
      $$('input[name],textarea[name]', form).forEach(function (i) { if (/radio|checkbox/.test(i.type)) { if (i.checked) { (o.c[i.name] = o.c[i.name] || []).push(i.value); } } else if (i.value) { o.v[i.name] = i.value; } });
      try { w.sessionStorage.setItem(KEEP, JSON.stringify(o)); } catch (e) {   }
      wipe.hidden = !picked('job').length && !Object.keys(o.v).length;
    }
    function restore() {
      var o = kept(); if (!o.v) { return 0; }
      Object.keys(o.v).forEach(function (n) { if (fld(n)) { fld(n).value = o.v[n]; } });
      ['job', 'material', 'pack', 'unit', 'goal', 'secret'].forEach(function (n) { var x = (o.c || {})[n]; $$('input[name="' + n + '"]', form).forEach(function (i) { if (x || n !== 'unit') { i.checked = (x || []).indexOf(i.value) >= 0; } }); });
      forJob(form); at = Math.min(o.at || 1, 4); top = Math.max(o.top || 1, at);
      return o.at;
    }
    on(form, 'submit', function (e) {
      e.preventDefault();
      var bad = check(at);
      if (bad) { bad.focus(); return; }
      if (at < 4) { top = Math.max(top, at + 1); go(at + 1); return; }
      for (var k = 1; k < 4; k++) { bad = check(k); if (bad) { at = k; note(); paint(false); bad.focus(); return; } }
      finish();
    });
    on(back, 'click', function () { var h = w.history.state; if (h && h.xtpb === at && h.from === at - 1) { w.history.back(); } else { go(at - 1); } });
    on(w, 'popstate', function (e) {
      var n = e.state && e.state.xtpb; if (!n || n === at) { return; }
      if (n === 5 && ![1, 2, 3, 4].some(check)) { finish(true); } else { at = Math.min(n, top, 4); paint(true); }
      was = at;
    });
    $$('button[data-go]', nav).forEach(function (b) { on(b, 'click', function () { var n = +b.getAttribute('data-go'); if (n <= top && n !== at) { go(n); } }); });
    on(form, 'input change', function (e) {
      var f = e.target.closest('.xt-f[data-f]');
      if (f && f.classList.contains('is-bad')) { var n = f.getAttribute('data-f'); if (n === 'email' || n === 'phone' || n === 'name' || n === 'company') { if (e.target.value.trim()) { err(n, ''); if (n === 'phone' && box('email').textContent === t.e_reach) { err('email', ''); } } } else { err(n, ''); } }
      else if (e.target.name === 'phone' && box('email').textContent === t.e_reach) { err('email', ''); }
      if (e.target.name === 'job') { forJob(form); }
      if (e.type === 'change' && NUMS.indexOf(e.target.name) >= 0) { tidy(e.target.name); }
      sums(); save();
    });
    function tidy(n) {
      var i = fld(n), s = val(n), v = figure(n), u; if (!(v > 0) || String(num(s)) === String(v)) { return; }
      if (n === 'time') { u = bare(s, 'min') !== s ? 'min' : 'h'; picked('unit')[0].checked = false; $('input[name=unit][value=' + u + ']', form).checked = true; }
      i.value = own(v);
    }
    on($('[data-edit]', root), 'click', function () { go(1); });
    on(wipe, 'click', function () {
      form.reset(); fld('machine').value = ''; NUMS.concat('name', 'company', 'email', 'phone').forEach(function (n) { err(n, ''); }); err('job', '');
      $$('input[type=radio],input[type=checkbox]', form).forEach(function (i) { i.checked = i.defaultChecked; }); $('[data-pre]', root).hidden = true;
      try { w.sessionStorage.removeItem(KEEP); } catch (e) {   }
      at = top = 1; note(true); paint(true); wipe.hidden = true;
    });
    on($('[data-addr]', root), 'click', function () {
      function ok() { msg.textContent = t.addr; }
      function old() { var i = el('input'), y = false; i.value = mail; i.readOnly = true; root.appendChild(i); i.select(); try { y = d.execCommand('copy'); } catch (e) { y = false; } root.removeChild(i); msg.textContent = y ? t.addr : fill(t.to, { m: mail }); }
      if (w.navigator.clipboard && w.isSecureContext) { w.navigator.clipboard.writeText(mail).then(ok, old); } else { old(); }
    });
    on($('[data-copy]', root), 'click', function () { copy(function () { msg.textContent = t.copied; }, function () { msg.textContent = t.nocopy; raw.hidden = false; raw.focus(); raw.select(); }); });
    on($('[data-mailto]', root), 'click', function (e) {
      var a = e.currentTarget;
      if (/Windows/.test(w.navigator.userAgent) && a.getAttribute('href').length > 1900) {
        e.preventDefault();
        copy(function () { msg.textContent = fld('secret').checked ? t.pasted_c : t.pasted; w.location.href = mailto(t.paste); }, function () { msg.textContent = t.nocopy; raw.hidden = false; });
      } else { msg.textContent = fld('secret').checked ? t.opened_c : t.opened; }
    });
    on($('[data-print]', root), 'click', function () {
      var p = el('div', 'xt xt-print'); p.appendChild(sheet.cloneNode(true)); d.body.appendChild(p); d.documentElement.classList.add('xt-printing');
      function off() { w.removeEventListener('afterprint', off); d.documentElement.classList.remove('xt-printing'); if (p.parentNode) { p.parentNode.removeChild(p); } }
      w.addEventListener('afterprint', off); w.print();
    });
    function incoming(force) {
      var s = w.location.hash.replace(/^#/, ''), id = s.split('&')[0], q = id === root.id ? s.slice(id.length) : '', got = false, clean = true, o = {};
      q = (w.location.search || '').replace(/^\?/, '&') + q;
      q.split('&').forEach(function (kv) { var i = kv.indexOf('='); if (i > 0) { try { o[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1).replace(/\+/g, ' ')).slice(0, 60); } catch (e) {   } } });
      if (o.unit && !(num(o.time) > 0 && (force || !val('time')))) { delete o.unit; }
      ['job', 'material', 'pack', 'unit'].forEach(function (k) {
        if (!o[k] || (k !== 'unit' && !force && picked(k).length)) { return; }
        $$('input[name="' + k + '"]', form).forEach(function (r) { if (r.value === o[k]) { r.checked = true; got = true; } });
      });
      NUMS.forEach(function (k) { if (num(o[k]) > 0 && (force || !val(k))) { fld(k).value = own(num(o[k])); got = true; } });
      if (o.size && /^[\d\s.,x×*]+$/i.test(west(o.size)) && (force || !val('size'))) { fld('size').value = west(o.size); got = true; }
      if (o.machine && Object.prototype.hasOwnProperty.call(names, o.machine)) { fld('machine').value = o.machine; got = true; }
      if (force && q && !o.machine) { fld('machine').value = ''; }
      if (got) {
        forJob(form); var p = $('[data-pre]', root); p.textContent = (machine() ? t.machine + ': ' + machine() + '. ' : '') + (o.from === 'lang' ? t.kept : t.prefilled); p.hidden = false;
        at = picked('job').length ? 2 : 1; top = Math.max(top, at); clean = (w.location.search ? w.location.pathname : '') + '#' + root.id;
      }
      note(clean); paint(false); if (got) { save(); }
      if (id === root.id) { w.requestAnimationFrame(function () { root.scrollIntoView({ block: 'start', behavior: 'instant' }); }); }
    }
    if (w.MK) {
      w.MK.langHash = function () {
        var o = { machine: fld('machine').value, from: 'lang' };
        ['job', 'material', 'pack'].forEach(function (k) { var x = picked(k)[0]; if (x) { o[k] = x.value; } });
        NUMS.concat('size').forEach(function (k) { var v = on_(k) ? val(k) : ''; if (v && k !== 'size') { v = figure(k); v = v > 0 ? v : ''; } if (v) { o[k] = v; } });
        if (o.time) { o.unit = picked('unit')[0].value; }
        return Object.keys(o).some(function (k) { return k !== 'from' && o[k]; }) ? carry('#' + root.id, o).slice(1) : '';
      };
    }
    nav.hidden = false; root.classList.add('xt-on'); side.hidden = false;
    var last = restore(), link = w.location.hash.indexOf('=') > 0 ? w.location.hash : '', fresh = link && !/[&]from=lang/.test(link) && link !== kept().link;
    incoming(!!(last && fresh)); if (link) { try { var k0 = kept(); k0.link = link; w.sessionStorage.setItem(KEEP, JSON.stringify(k0)); } catch (e) {   } }
    if (last === 5 && !link && ![1, 2, 3, 4].some(check)) { finish(true); note(true); } else if (last) { sums(); wipe.hidden = false; }
    on(w, 'hashchange', function () { if (w.location.hash.split('&')[0] === '#' + root.id && w.location.hash.indexOf('=') > 0) { incoming(true); } });
  }
  function forJob(form) {
    var j = $('input[name=job]:checked', form), k = j ? j.value : '';
    $$('[data-for],[data-not]', form).forEach(function (x) { var f = x.getAttribute('data-for'); x.hidden = f ? f !== k : x.getAttribute('data-not') === k; });
  }
  function start(form) {
    on(form, 'change', function () { forJob(form); }); forJob(form);
    on(form, 'submit', function (e) {
      e.preventDefault();
      var j = $('input[name=job]:checked', form), bad = null, o = { job: j && j.value };
      $$('input[type=text]', form).forEach(function (i) { var h = i.closest('[data-for],[data-not]'); if (h && h.hidden) { return; } var v = num(bare(i.value, UNITS[i.name])), x = v === null || v > 0; setErr(i, $('.xt-err', i.closest('.xt-f')), x ? '' : (AR ? 'أدخلوا رقمًا أكبر من 0، مثل 40.' : 'Use a number above 0, for example 40.')); if (!x) { bad = bad || i; } else if (v) { o[i.name] = v; } });
      if (bad) { bad.focus(); return; }
      w.location.href = carry(form.getAttribute('action'), o);
    });
  }
  function cell(root) {
    var lock = 0;
    function show(n) {
      $$('[data-n]', root).forEach(function (x) { if (x.tagName !== 'LI') { x.classList.toggle('is-on', +x.getAttribute('data-n') === n); } });
      $$('button[data-n]', root).forEach(function (x) { x.setAttribute('aria-pressed', String(+x.getAttribute('data-n') === lock)); });
    }
    function held() { var a = d.activeElement; return a && root.contains(a) && a.matches(':focus-visible') ? +a.getAttribute('data-n') || 0 : 0; }
    $$('button[data-n]', root).forEach(function (b) {
      var n = +b.getAttribute('data-n');
      on(b, 'pointerenter', function (e) { if (e.pointerType === 'mouse') { show(n); } });
      on(b, 'pointerleave', function (e) { if (e.pointerType === 'mouse') { show(held() || lock); } });
      on(b, 'focus', function () { show(n); }); on(b, 'blur', function () { show(lock); });
      on(b, 'click', function () {
        lock = lock === n ? 0 : n; show(lock);
        if (lock && w.matchMedia('(max-width: 62.5em)').matches) {
          var o = $((b.classList.contains('xt-mark') ? '.xt-cp-row' : '.xt-mark') + '[data-n="' + n + '"]', root), r = o.getBoundingClientRect();
          if (r.top < 80 || r.bottom > w.innerHeight - 20) { o.scrollIntoView({ block: 'center', behavior: w.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
        }
      });
    });
    show(0);
  }
  var opener = null, free = null, left = null;
  function openDialog(dlg, from) { opener = from || d.activeElement; d.documentElement.classList.add('xt-lock'); if (w.MKFilm && w.MKFilm.hush) { w.MKFilm.hush(true); } if (!dlg.open) { dlg.showModal(); } if (!free && w.MK && w.MK.trap) { free = w.MK.trap(dlg); } if (!left && w.MK && w.MK.layer) { left = w.MK.layer(function () { left = null; dlg.close(); }); } }
  function wireDialog(dlg, onclose) {
    on($('[data-close]', dlg), 'click', function () { dlg.close(); });
    on(dlg, 'close', function () { if (free) { free(); free = null; } if (left) { left(); left = null; } d.documentElement.classList.remove('xt-lock'); if (w.MKFilm && w.MKFilm.hush) { w.MKFilm.hush(false); } if (onclose) { onclose(); } var o = opener; opener = null; if (o && o.isConnected && o.focus) { o.focus({ preventScroll: true }); } });
    on(dlg, 'click', function (e) { if (e.target === dlg) { dlg.close(); } });
  }
  function playerTool(dlg) {
    var t = data(dlg, 't'), films = {}, v = $('[data-video]', dlg), stage = $('[data-stage]', dlg), cue = $('[data-cue]', dlg), play = $('[data-play]', dlg), seek = $('[data-seek]', dlg), bar = seek.parentNode, time = $('[data-time]', dlg),
      snd = $('[data-sound]', dlg), full = $('[data-full]', dlg), chs = $('[data-chapters]', dlg), ccs = $('[data-cc]', dlg), fail = $('[data-fail]', dlg), film = null, cc = AR ? 'ar' : 'en', pref = cc;       
    JSON.parse($('[data-films]', dlg).textContent).forEach(function (f) { films[f.id] = f; });
    function clock(s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
    function tick() {
      var D = v.duration || 0, c = v.currentTime || 0, p = D ? c / D : 0, txt = '', i, q = (film && film.captions && film.captions[cc]) || [];
      if (d.activeElement !== seek || !seek.matches(':active')) { seek.value = Math.round(p * 1000); }
      bar.style.setProperty('--p', (p * 100).toFixed(2) + '%');
      time.textContent = clock(c) + ' / ' + clock(D); seek.setAttribute('aria-valuetext', fill(t.at, { a: clock(c), b: clock(D) }));
      for (i = 0; i < q.length; i++) { if (c >= q[i][0] && c < q[i][1]) { txt = q[i][2]; } }
      if (cue.textContent !== txt) { cue.textContent = txt; cue.hidden = !txt; cue.lang = cc || 'en'; cue.dir = cc === 'ar' ? 'rtl' : 'ltr'; }
      var on_ = -1; (film ? film.chapters : []).forEach(function (h, k) { if (c >= h[0] - .05) { on_ = k; } });
      $$('button', chs).forEach(function (b, k) { if (k === on_) { b.setAttribute('aria-current', 'true'); } else { b.removeAttribute('aria-current'); } });
    }
    function state() { var p = !v.paused && !v.ended; dlg.classList.toggle('is-playing', p); play.setAttribute('aria-label', p ? t.pause : t.play); snd.classList.toggle('is-on', !v.muted); snd.setAttribute('aria-label', v.muted ? t.snd_on : t.snd_off); }
    function toggle() { if (v.paused || v.ended) { var p = v.play(); if (p && p.catch) { p.catch(state); } } else { v.pause(); } }
    function to(s) { if (v.duration) { v.currentTime = Math.max(0, Math.min(v.duration - .05, s)); tick(); } }
    function ticks() { var h = $('[data-ticks]', dlg); h.textContent = ''; (film.chapters || []).forEach(function (c) { if (c[0] > 0 && v.duration) { var i = el('i'); i.style.left = (c[0] / v.duration * 100) + '%'; h.appendChild(i); } }); }
    var tracks = {};
    function track(f) {
      if (!v.addTextTrack || !w.VTTCue) { return; }
      Object.keys(tracks).forEach(function (k) { var c = tracks[k].cues; while (c && c.length) { tracks[k].removeCue(c[0]); } tracks[k].mode = 'disabled'; });
      Object.keys(f.captions || {}).forEach(function (k) {
        var tr = tracks[k] || (tracks[k] = v.addTextTrack('captions', k === 'ar' ? 'العربية' : 'English', k)); tr.mode = 'hidden';
        f.captions[k].forEach(function (q) { tr.addCue(new w.VTTCue(q[0], q[1], q[2])); });
      });
    }
    on(v, 'webkitbeginfullscreen', function () { Object.keys(tracks).forEach(function (k) { if (k === cc) { tracks[k].mode = 'showing'; } }); });
    on(v, 'webkitendfullscreen', function () { Object.keys(tracks).forEach(function (k) { if (tracks[k].mode === 'showing') { tracks[k].mode = 'hidden'; } }); state(); });
    function setCC(x) { cc = x; $$('input[name=xt-cc]', dlg).forEach(function (r) { r.checked = r.value === x; }); cue.textContent = '\u200b'; tick(); }
    function open(id, from) {
      film = films[id]; if (!film) { return false; }
      var langs = Object.keys(film.captions || {});
      $('[data-title]', dlg).textContent = film.title; $('[data-note]', dlg).textContent = [film.note, film.sound ? '' : t.nosound].filter(Boolean).join(' ');
      fail.hidden = true; snd.hidden = !film.sound; ccs.hidden = !langs.length;
      chs.textContent = ''; (film.chapters || []).forEach(function (c) { var li = el('li'), b = el('button'); b.type = 'button'; b.appendChild(el('span', '', clock(c[0]))); var nm = el('b', '', c[1]); nm.setAttribute('data-t', c[1]); b.appendChild(nm); on(b, 'click', function () { to(c[0] + .01); if (v.paused) { toggle(); } }); li.appendChild(b); chs.appendChild(li); });
      v.muted = true; if (film.poster) { v.poster = film.poster; } else { v.removeAttribute('poster'); }
      v.src = film.src_m && w.innerWidth <= 700 ? film.src_m : film.src; v.load(); track(film);
      setCC(!langs.length ? '' : pref === '' || langs.indexOf(pref) >= 0 ? pref : langs[0]);
      openDialog(dlg, from); play.focus(); toggle(); state();
      return true;
    }
    on(v, 'timeupdate seeked durationchange', tick); on(v, 'play pause ended volumechange', state); on(v, 'loadedmetadata', function () { ticks(); tick(); });
    on(v, 'error', function () { if (!film || !v.getAttribute('src')) { return; } fail.textContent = ''; var a = el('a', '', t.fail); a.href = film.src; fail.appendChild(a); fail.hidden = false; });
    on(v, 'click', toggle); on(play, 'click', toggle);
    on(snd, 'click', function () { v.muted = !v.muted; });
    on(seek, 'input', function () { if (v.duration) { v.currentTime = seek.value / 1000 * v.duration; tick(); } });
    on(ccs, 'change', function (e) { pref = e.target.value; setCC(pref); });
    if (!stage.requestFullscreen && !v.webkitEnterFullscreen) { full.hidden = true; }
    var early = false;
    function big() { early = false; try { v.webkitEnterFullscreen(); } catch (e) { early = v.readyState < 1; } }
    on(v, 'loadedmetadata', function () { if (early) { big(); } });
    on(full, 'click', function () { if (d.fullscreenElement) { d.exitFullscreen(); } else if (stage.requestFullscreen) { stage.requestFullscreen(); } else { big(); } });
    on(dlg, 'keydown', function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey) { return; }
      var tag = e.target.tagName, k = e.key, c = e.code, radio = e.target.type === 'radio', langs = [''].concat(Object.keys(film.captions || {}));
      if ((k === ' ' && tag !== 'BUTTON' && !radio) || c === 'KeyK') { e.preventDefault(); toggle(); }
      else if ((k === 'ArrowLeft' || k === 'ArrowRight') && !radio) { e.preventDefault(); to(v.currentTime + (k === 'ArrowRight' ? 5 : -5)); }
      else if (c === 'KeyM' && film.sound) { v.muted = !v.muted; } else if (c === 'KeyF' && !full.hidden) { full.click(); }
      else if (c === 'KeyC' && langs.length > 1) { pref = langs[(langs.indexOf(cc) + 1) % langs.length]; setCC(pref); }
      else if (/^[1-9]$/.test(k) && film.chapters[+k - 1]) { to(film.chapters[+k - 1][0] + .01); }
    });
    wireDialog(dlg, function () { early = false; v.pause(); v.removeAttribute('src'); v.load(); cue.hidden = true; film = null; });
    on(d, 'click', function (e) {
      var a = e.target.closest && e.target.closest('[data-xt-film]');
      if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey && open(a.getAttribute('data-xt-film'), a)) { e.preventDefault(); }
    }, true);
    api.openFilm = open;
  }
  var BESIDE = /^(co-?bots?|collaborative robots?|(ال)?كوبوت(ات)?|(ال)?روبوت(ات)? (ال)?(تعاوني(ة)?|متعاون(ة)?))$/i, L_ROBOTS = AR ? 'الروبوتات' : 'robots';
  function searchTool(root) {
    var C = w.MKSearchCore, t = data(root, 't'), lang = AR ? 'ar' : 'en', inline = root.hasAttribute('data-inline'), form = $('form', root), q = $('input', form), out = $('[data-out]', root), count = $('[data-count]', root),
      quick = $('[data-quick]', root), base = root.getAttribute('data-base'), page = root.getAttribute('data-page'), file = /index\.html(#|\?|$)/.test(page) || w.location.protocol === 'file:', wait = later(90), tell = later(700), per = inline ? 12 : 4, plural;
    try { plural = new Intl.PluralRules(lang); } catch (e) { plural = null; }
    function n_(n) { var c = plural ? plural.select(n) : n === 1 ? 'one' : 'other'; return fill(c === 'one' ? t.one : c === 'two' ? t.two : c === 'few' ? t.few : t.many, { n: n }); }
    function link(p, a) { if (file && (p === '' || p.slice(-1) === '/')) { p += 'index.html'; } return base + p + (a ? '#' + a : ''); }
    function run() {
      var s = q.value.trim();
      if (!s) { out.textContent = ''; count.textContent = ''; quick.hidden = false; return; }
      C.loadIndex(lang, root.getAttribute('data-index'), function (db) {
        if (q.value.trim() !== s) { return; }
        out.textContent = '';
        if (!db) { count.textContent = t.fail; quick.hidden = false; return; }
        var side = BESIDE.test(s), f = C.search(db, side ? L_ROBOTS : q.value), hl = new C.Highlighter(db, f), n; if (side) { f.results = f.results.filter(function (r) { return r.doc.path === 'robots/'; }); } n = f.results.length; quick.hidden = n > 0;
        var line = n ? n_(n) : fill(t.none, { q: s }); if (n) { count.textContent = line; } else { tell(function () { if (q.value.trim() === s) { count.textContent = line; } }); count.textContent = ''; }
        if (!n && t.other && (AR ? /[a-z]{2}/i : /[\u0621-\u064a]/).test(s)) {       
          var ph = el('p', 'xt-se-other'), ao = el('a', 'xt-link', t.other); ao.href = root.getAttribute('data-other') + '#q=' + encodeURIComponent(s); ao.lang = AR ? 'en' : 'ar'; ao.dir = AR ? 'ltr' : 'rtl'; ph.appendChild(ao); out.appendChild(ph);
        }
        C.groupResults(f.results).forEach(function (g) {
          var sec = el('section', 'xt-se-g'), h = el('h3', '', t[db.types[g.type]] || ''), ul = el('ul'), c = el('span', '', ' ' + g.items.length);
          h.appendChild(c); sec.appendChild(h);
          g.items.forEach(function (r, i) {
            var li = el('li'), a = el('a'), b = el('b'), sn = C.snippet(hl, r); a.href = link(r.doc.path, sn.anchor); b.appendChild(hl.render(r.doc.title, d)); a.appendChild(b);
            if (sn.text) { var x = el('span'); x.appendChild(hl.render(sn.text, d)); a.appendChild(x); }
            li.hidden = i >= per && g.items.length > per + 1; li.appendChild(a); ul.appendChild(li);
          });
          var hold = el('div'); hold.appendChild(ul);
          if (g.items.length > per + 1) {
            var m = el('button', 'xt-link', fill(t.more, { n: g.items.length - per })); m.type = 'button'; hold.appendChild(m);
            on(m, 'click', function () { var x = $$('li', ul), first = x[per]; x.forEach(function (y) { y.hidden = false; }); hold.removeChild(m); $('a', first).focus(); });
          }
          sec.appendChild(hold); out.appendChild(sec);
        });
      });
    }
    function links() { return $$('.xt-se-out a, .xt-se-quick a', root).filter(function (a) { return a.offsetParent !== null; }); }
    on(q, 'input', function () { wait(run); });
    on(form, 'submit', function (e) {
      e.preventDefault(); if (!q.value.trim()) { return; }
      if (inline) { run(); keep(); } else { var u = page.split('#')[0] + '#q=' + encodeURIComponent(q.value.trim()); if (w.MK && w.MK.goto) { w.MK.goto(u); } else { w.location.href = u; } }
    });
    on(root, 'keydown', function (e) {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') { return; }
      var l = links(), i = l.indexOf(d.activeElement), n = i + (e.key === 'ArrowDown' ? 1 : -1);
      if (i < 0 && d.activeElement !== q) { return; }
      e.preventDefault(); if (n < 0 || !l.length) { q.focus(); } else { l[Math.min(n, l.length - 1)].focus(); }
    });
    function keep() { try { w.history.replaceState(w.history.state, '', (w.location.search ? w.location.pathname : '') + '#q=' + encodeURIComponent(q.value.trim())); } catch (x) {   } }
    if (inline) {
      var take = function () {
        var m = /^#q=([^&]*)/.exec(w.location.hash) || /[?&]q=([^&#]*)/.exec(w.location.search); if (!m) { return; }       
        try { q.value = decodeURIComponent(m[1].replace(/\+/g, ' ')).slice(0, 80); } catch (e) { q.value = ''; }
        run(); if (w.location.search) { keep(); }
      };
      take(); on(w, 'hashchange', take);
      if (w.MK) { w.MK.langHash = function () { var x = q.value.trim(); return x ? 'q=' + encodeURIComponent(x) : ''; }; }
      return;
    }
    function open(from) { openDialog(root, from); q.focus(); q.select(); C.loadIndex(lang, root.getAttribute('data-index'), function () {}); }
    wireDialog(root);
    on(root, 'keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); root.close(); } });
    on(root, 'click', function (e) { var a = e.target.closest('a'); if (a && a.href.split('#')[0] === w.location.href.split('#')[0] && a.hash) { opener = null; root.close(); } });
    on(d, 'click', function (e) { var a = e.target.closest && e.target.closest('[data-xt-search-open]'); if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); open(a); } }, true);
    on(d, 'keydown', function (e) {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || !(e.key === '/' || (e.code === 'Slash' && !e.shiftKey && /[\u0600-\u06ff]/.test(e.key)))) { return; }
      var a = d.activeElement; if (a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && !/^(checkbox|radio|range|button)$/.test(a.type) || a.isContentEditable)) { return; }
      if ($('dialog[open]')) { return; }
      e.preventDefault(); open(a && a !== d.body ? a : null);
    });
    api.openSearch = open;
  }
  var kinds = { weight: weight, reach: reachTool, hours: hours, brief: brief, start: start, cell: cell, player: playerTool, search: searchTool };
  var api = w.MKTools = { init: function (r) {
    $$('[data-xt]', r || d).forEach(function (x) {
      if (x.__xt) { return; } x.__xt = 1; x.classList.add('xt-on');
      try { kinds[x.getAttribute('data-xt')](x); } catch (e) { x.classList.remove('xt-on'); if (w.console) { console.error('MKTools ' + x.getAttribute('data-xt'), e); } }
    });
  }, num: num };
  if (d.readyState === 'loading') { d.addEventListener('DOMContentLoaded', function () { api.init(); }); } else { api.init(); }
}(window, document));
;
(function () {
  "use strict";
  var MK = window.MK; if (!MK) return;
  MK.$$("[data-tour]").forEach(function (root) {
    var frame = MK.$(".tr-f", root), layer = MK.$(".tr-l", root), steps = MK.$$(".tr-s", root), views = MK.$$(".tr-v", root), marks = MK.$$(".tr-mk", root), words = MK.$(".tr-v--main .plate", root), now = -1, last = [50, 50, 1], tick = 0;
    if (!layer || !steps.length || MK.calm() || !("IntersectionObserver" in window)) return;
    root.classList.add("tr-on", "is-still");
    var paper = window.matchMedia("print");                                                           
    function place() {
      if (paper.matches) { layer.style.width = layer.style.height = layer.style.transform = ""; return; }
      var W = frame.clientWidth, H = frame.clientHeight - (words && words.offsetWidth > W * .9 ? words.offsetHeight : 0), b = Math.max(W, H), z = Math.max(1, last[2]), S = b * z; if (!W) return;
      if (W < H * 1.15 && z > 1) S = b * (z = Math.max(1, z * .86));                                    
      var x = Math.min(0, Math.max(W - S, W / 2 - last[0] / 100 * S)), y = Math.min(0, Math.max(H - S, H / 2 - last[1] / 100 * S));
      layer.style.width = layer.style.height = b + "px"; layer.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) scale(" + z.toFixed(3) + ")"; layer.style.setProperty("--k", (1 / z).toFixed(4));
    }
    function go(i) {
      if (i === now) return; now = i; var s = steps[i], v = s.getAttribute("data-v"), f = s.getAttribute("data-f");
      steps.forEach(function (e, k) { e.classList.toggle("is-on", k === i); }); marks.forEach(function (e, k) { e.classList.toggle("is-on", k === i); });
      views.forEach(function (e) { e.classList.toggle("is-on", e.getAttribute("data-v") === v); });
      if (f) { last = f.split(",").map(Number); place(); }
    }
    function wide() { return window.matchMedia("(min-width: 64em) and (min-aspect-ratio: 1/1), (min-width: 40em) and (min-aspect-ratio: 1/1) and (min-height: 521px)").matches; }       
    function pick() {
      tick = 0; var line = window.innerHeight * (wide() ? .62 : .8), i = 0;
      steps.forEach(function (e, k) { if (e.getBoundingClientRect().top <= line) i = k; }); go(i);
    }
    function ask() { if (!tick) tick = requestAnimationFrame(pick); }
    new IntersectionObserver(function (l) { var on = l[l.length - 1].isIntersecting; window[on ? "addEventListener" : "removeEventListener"]("scroll", ask, { passive: true }); if (on) ask(); }, { rootMargin: "20% 0px" }).observe(root);
    if ("ResizeObserver" in window) new ResizeObserver(place).observe(frame); else window.addEventListener("resize", place);
    marks.forEach(function (m, k) { m.addEventListener("click", function () { var r = steps[k].getBoundingClientRect(), h = window.innerHeight; window.scrollTo({ top: window.scrollY + r.top - (wide() ? Math.max(90, (h - r.height) / 2) : frame.offsetHeight + 8), behavior: "smooth" }); }); });
    pick(); place(); requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.remove("is-still"); }); });
  });
})();
;
(function () {
  "use strict";
  var MK = window.MK;
  MK.ready(function () {
    var nav = MK.$("[data-rail]"); if (!nav) return;
    var wide = window.matchMedia("(min-width: 80em)"), cover = MK.$("[data-cover]"), foot = MK.$("body > footer"), tick = 0, was = "";
    var links = MK.$$("a", nav), secs = MK.$$("main > section, main > .spread").filter(function (s) { return s !== cover; });
    var names = links.map(function (a) { return a.getAttribute("href").slice(1); });
    var dark = secs.map(function (s) { return /spread--(ink|glass|field)|x3-build/.test(s.className); }), photo = MK.$(".sg-m");
    function draw() {
      tick = 0; if (!wide.matches) return;
      var h = window.innerHeight, box = secs.map(function (s) { return s.getBoundingClientRect(); }), end = foot ? foot.getBoundingClientRect().top : 1e9;
      var on_ = (!cover || cover.getBoundingClientRect().bottom < h * .3) && end > h * .55;
      nav.classList.toggle("is-on", on_); nav.inert = !on_ && !nav.contains(document.activeElement);       
      var cur = names[0], line = h * .45;
      secs.forEach(function (s, i) { if (box[i].top <= line && names.indexOf(s.id) >= 0) cur = s.id; });
      if (cur !== was) { was = cur; links.forEach(function (a, i) { if (names[i] === cur) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); }); }
      var p = photo && photo.getBoundingClientRect();
      links.forEach(function (a) {
        var r = a.getBoundingClientRect(), y = r.top + r.height / 2, on = y > end;
        if (cover && y < cover.getBoundingClientRect().bottom) on = true; else if (!on) box.forEach(function (b, i) { if (y >= b.top && y < b.bottom) on = dark[i]; });
        a.classList.toggle("on-d", !!on); a.classList.toggle("on-p", !!p && y >= p.top && y < p.bottom);
      });
    }
    function ask() { if (!tick) tick = requestAnimationFrame(draw); }
    window.addEventListener("scroll", ask, { passive: true }); window.addEventListener("resize", ask, { passive: true });
    if (wide.addEventListener) wide.addEventListener("change", ask);
    draw();
  });
})();
;
(function () {
  "use strict";
  var norm = function (s) { return s.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/[^\w\u0600-\u06FF]+/g, " ").trim(); };
  document.querySelectorAll("[data-lb-find]").forEach(function (box) {
    var root = box.closest("section"), input = box.querySelector("input"), clear = box.querySelector("button"), say = box.querySelector("[role=status]"), t;
    var items = [].map.call(root.querySelectorAll("[data-lb-item]"), function (el) { return { el: el, a: (el.querySelector("a") || el).href, h: norm(el.getAttribute("data-lb-item") + " " + el.textContent) }; });
    var groups = root.querySelectorAll("[data-lb-group]"), phone = matchMedia("(max-width: 43.6875em)");
    if (phone.matches && !location.hash) groups.forEach(function (g) { if (g.tagName === "DETAILS") g.open = false; });       
    function count(n) { var r = n % 100; return say.getAttribute("data-" + (n === 1 ? "one" : n === 2 ? "two" : r > 2 && r < 11 ? "few" : "many")).replace("{n}", n); }
    function run() {
      var words = norm(input.value).split(" ").filter(Boolean), left = {}, n;
      items.forEach(function (i) { var ok = words.every(function (w) { return i.h.indexOf(w) > -1; }); i.el.hidden = !ok; if (ok) left[i.a] = 1; }); n = Object.keys(left).length;       
      groups.forEach(function (g) { if (g.tagName === "DETAILS") g.open = !phone.matches || words.length > 0; g.hidden = !g.querySelector("[data-lb-item]:not([hidden])"); });
      clear.hidden = !input.value; clearTimeout(t);
      t = setTimeout(function () { say.textContent = !n ? say.getAttribute("data-none") : words.length ? count(n) : ""; }, 200);
    }
    input.addEventListener("input", run);
    input.addEventListener("keydown", function (e) { if (e.key === "Escape" && input.value) { e.preventDefault(); input.value = ""; run(); } });
    clear.addEventListener("click", function () { input.value = ""; run(); input.focus(); });
    if (input.value) run();
  });
})();

/*! end of js/site.js */
