/* Rote — site script. No dependencies, no tracking.

   Paste the app's App Store link here; the badge (or the text plate, if
   the badge file is missing) on the home page then links to it. */
const APP_STORE_URL = "https://apps.apple.com/app/id6792624926";

(function () {
  "use strict";

  // ---- App Store badge ------------------------------------------------
  //      If Apple's official badge artwork is present at
  //      assets/app-store-badge.svg it replaces the text plate, and links to
  //      APP_STORE_URL when that is set. Without the file, the plate stays.
  const store = document.querySelector("[data-store]");
  if (store) {
    const holder = APP_STORE_URL ? document.createElement("a") : document.createElement("span");
    if (APP_STORE_URL) holder.href = APP_STORE_URL;
    const badge = new Image();
    badge.alt = "Download on the App Store";
    badge.onload = function () {
      holder.className = "badge"; holder.appendChild(badge);
      store.replaceWith(holder);
    };
    badge.onerror = function () {
      if (!APP_STORE_URL) return;
      holder.className = "store"; holder.textContent = store.textContent;
      store.replaceWith(holder);
    };
    badge.src = "assets/app-store-badge.svg";
  }

  // ---- Feature cards rise out of the paper as they scroll into view ---
  const sheets = document.querySelectorAll(".sheet");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { e.target.classList.toggle("up", e.isIntersecting); });
    }, { threshold: 0.55, rootMargin: "0px 0px -8% 0px" });
    sheets.forEach(function (el) { io.observe(el); });
  } else {
    sheets.forEach(function (el) { el.classList.add("up"); });
  }

  // ---- Home: the thesis. Scrolling is typing. --------------------------
  //      Each line is pinned while its track scrolls past. Scroll progress
  //      sets how many letters are solid, so the visitor types the line by
  //      moving down the page and un-types it by moving back up. Finishing
  //      a line kicks the room and joins that line's mark.
  (function () {
    const tracks = Array.prototype.slice.call(document.querySelectorAll("[data-track]"));
    if (!tracks.length) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lines = tracks.map(function (track, n) {
      const big = track.querySelector("[data-line]"), text = big.getAttribute("data-line"), chars = [];
      big.setAttribute("aria-label", text); big.textContent = "";
      text.split(" ").forEach(function (word, wi, words) {
        const w = document.createElement("span"); w.className = "w"; w.setAttribute("aria-hidden", "true");
        word.split("").forEach(function (ch) { const c = document.createElement("span"); c.className = "c"; c.textContent = ch; w.appendChild(c); chars.push(c); });
        big.appendChild(w);
        if (wi < words.length - 1) { const sp = document.createElement("span"); sp.className = "c sp"; sp.textContent = " "; sp.setAttribute("aria-hidden", "true"); big.appendChild(sp); chars.push(sp); }
      });
      const cur = document.createElement("i"); cur.className = "cur";
      return { track: track, pin: track.querySelector(".pin"), mark: track.querySelector(".mark"), chars: chars, cur: cur, shown: -1, floor: 0, n: n };
    });
    if (calm) { lines.forEach(function (l) { l.chars.forEach(function (c) { c.classList.add("on"); }); l.mark.classList.add("joined"); }); return; }

    function set(l, count) {
      if (count === l.shown) return;
      const was = l.shown, total = l.chars.length;
      for (let i = 0; i < total; i++) l.chars[i].classList.toggle("on", i < count);
      if (count < total) { l.cur.classList.remove("end"); l.chars[count].appendChild(l.cur); }
      else { l.cur.classList.add("end"); l.chars[total - 1].appendChild(l.cur); }
      l.shown = count;
      const done = count >= total;
      l.pin.classList.toggle("done", done); l.mark.classList.toggle("joined", done);
      if (done && was >= 0 && was < total) {                     // the kick
        l.pin.classList.add("kick");
        setTimeout(function () { l.pin.classList.remove("kick"); }, 90);
      }
    }
    function frame() {
      queued = false;
      const vh = window.innerHeight;
      lines.forEach(function (l) {
        const r = l.track.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) return;
        // typed across the first 70% of the pinned stretch; the rest is a held breath
        const p = Math.max(0, Math.min(1, -r.top / ((r.height - vh) * 0.7)));
        set(l, Math.max(l.floor, Math.round(p * l.chars.length)));
      });
    }
    let queued = false;
    function onScroll() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    frame();
    // an invitation: the first word of the first line types itself on arrival
    const first = lines[0], invite = first.chars.findIndex(function (c) { return c.classList.contains("sp"); });
    (function type() {
      if (first.floor >= invite) return;
      first.floor += 1; frame();
      setTimeout(type, 70 + Math.random() * 60);
    })();
  })();

  // ---- Headings that type as they scroll into view (manifesto, research) --
  //      Same idea as the thesis, without pinning: a heading fills in as it
  //      rises through the lower half of the screen, and stays typed. One
  //      already on screen at load types itself on a timer.
  (function () {
    const heads = Array.prototype.slice.call(document.querySelectorAll("[data-st]"));
    if (!heads.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = heads.map(function (h) {
      const text = h.textContent, chars = [];
      h.setAttribute("aria-label", text); h.textContent = "";
      text.split(" ").forEach(function (word, wi, words) {
        const w = document.createElement("span"); w.className = "w"; w.setAttribute("aria-hidden", "true");
        word.split("").forEach(function (ch) { const c = document.createElement("span"); c.className = "c"; c.textContent = ch; w.appendChild(c); chars.push(c); });
        h.appendChild(w);
        if (wi < words.length - 1) h.appendChild(document.createTextNode(" "));
      });
      return { el: h, chars: chars, shown: 0, auto: false };
    });
    function show(it, count) {
      if (count <= it.shown) return;
      for (let i = it.shown; i < count; i++) it.chars[i].classList.add("on");
      it.shown = count;
      if (count >= it.chars.length) { it.el.classList.add("flare"); setTimeout(function () { it.el.classList.remove("flare"); }, 90); }
    }
    function autotype(it) {
      it.auto = true;
      (function step() { if (it.shown >= it.chars.length) return; show(it, it.shown + 1); setTimeout(step, 34 + Math.random() * 40); })();
    }
    let queued = false, first = true;
    function frame() {
      queued = false;
      const vh = window.innerHeight;
      items.forEach(function (it) {
        if (it.auto || it.shown >= it.chars.length) return;
        const r = it.el.getBoundingClientRect();
        const p = (vh * 0.94 - r.top) / (vh * 0.42);
        if (first && p >= 1) { autotype(it); return; }
        show(it, Math.round(Math.max(0, Math.min(1, p)) * it.chars.length));
      });
      first = false;
    }
    window.addEventListener("scroll", function () { if (!queued) { queued = true; requestAnimationFrame(frame); } }, { passive: true });
    window.addEventListener("resize", frame);
    frame();
  })();

  // ---- Home: the three feature demos ---------------------------------
  //      Each one is a short scripted loop that runs only while its scene
  //      is on screen. With reduced motion they show a finished still.
  (function () {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    function watch(el) {                       // resolves whenever the scene is visible
      let seen = false, waiters = [];
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (en) {
          seen = en[0].isIntersecting;
          if (seen) { waiters.forEach(function (w) { w(); }); waiters = []; }
        }, { threshold: 0.35 }).observe(el);
      } else { seen = true; }
      return function () { return seen && !document.hidden ? Promise.resolve() : new Promise(function (r) { waiters.push(r); }); };
    }

    // 1 — the trace card, end to end
    const trace = document.querySelector('[data-demo="trace"]');
    if (trace) {
      const card = trace.querySelector(".card3d"), def = trace.querySelector(".def");
      const count = trace.querySelector("[data-count]"), toggle = trace.querySelector("[data-def-toggle]");
      const headMark = trace.querySelector(".head .mark"), memoMark = trace.querySelector(".memo .mark");
      const letters = def.getAttribute("data-def").split("").map(function (c) {
        const s = document.createElement("span"); s.textContent = c; def.appendChild(s); return s;
      });
      const caret = document.createElement("i"); caret.className = "caret";
      const clear = function () { letters.forEach(function (l) { l.classList.remove("on"); }); def.insertBefore(caret, letters[0]); };
      if (calm) {
        card.classList.add("open"); letters.forEach(function (l) { l.classList.add("on"); }); count.textContent = "3";
      } else {
        const visible = watch(trace);
        (async function () {
          for (;;) {
            card.classList.remove("open", "memorized", "blind"); toggle.classList.remove("on");
            headMark.classList.remove("joined"); memoMark.classList.remove("joined");
            count.textContent = "0"; clear();
            await visible(); await sleep(900);
            card.classList.add("open"); await sleep(800);
            for (let rep = 1; rep <= 3; rep++) {
              await visible();
              if (rep === 2) {                          // hide the ghost: type it from memory
                toggle.classList.add("on"); await sleep(250); card.classList.add("blind"); await sleep(450);
              }
              const pace = [78, 58, 44][rep - 1];
              for (let i = 0; i < letters.length; i++) {
                letters[i].classList.add("on");
                if (letters[i + 1]) def.insertBefore(caret, letters[i + 1]); else def.appendChild(caret);
                await sleep(pace + Math.random() * pace * 0.8);
              }
              // the kick: shoved back into the page, harder each rep, then sprung out
              card.style.setProperty("--depth", -(50 + rep * 28) + "px");
              card.style.setProperty("--ring", (0.9 + rep * 0.5) + "rem");
              card.classList.add("push"); count.textContent = String(rep);
              await sleep(95);
              card.classList.remove("push");
              card.classList.remove("pulse"); void card.offsetWidth; card.classList.add("pulse");
              await sleep(820);
              if (rep < 3) clear();
            }
            card.classList.add("memorized"); await sleep(500);
            memoMark.classList.add("joined"); headMark.classList.add("joined");
            await sleep(2600);
            card.classList.remove("memorized"); await sleep(1200);
          }
        })();
      }
    }

    // 2 — a Freestyle card: written, added, then turned to its dark side
    const free = document.querySelector('[data-demo="free"]');
    if (free) {
      const flip = free.querySelector(".flip"), front = free.querySelector(".front"), field = front.querySelector("[data-type]");
      const chars = free.querySelector("[data-chars]"), toast = free.querySelector("[data-toast]"), num = free.querySelector("[data-reps-num]");
      const text = field.getAttribute("data-type");
      const caret = document.createElement("i"); caret.className = "caret";
      if (calm) {
        field.textContent = text; chars.textContent = "0"; front.classList.add("ghosted"); num.textContent = "12";
      } else {
        const visible = watch(free);
        (async function () {
          for (;;) {
            flip.classList.remove("flipped"); front.classList.remove("ghosted");
            field.textContent = ""; chars.textContent = "0 / 300"; num.textContent = "0";
            await visible(); await sleep(1100);
            const node = document.createTextNode(""); field.appendChild(node); field.appendChild(caret);
            for (let i = 1; i <= text.length; i++) {            // written out
              node.data = text.slice(0, i); chars.textContent = i + " / 300";
              await sleep(40 + Math.random() * 44);
            }
            await sleep(500); caret.remove(); await visible();
            toast.classList.add("show"); await sleep(1500); toast.classList.remove("show");   // added
            await sleep(300);
            front.classList.add("ghosted"); chars.textContent = "0";                           // now a card to trace
            await sleep(1500);
            flip.classList.add("flipped"); await sleep(700);                                   // the dark side
            for (let n = 1; n <= 12; n++) { num.textContent = String(n); await sleep(55); }
            await sleep(3200);
            flip.classList.remove("flipped"); await sleep(1500);
          }
        })();
      }
    }

    // 3 — each word loads in as it drifts into the middle of the reel
    const reel = document.querySelector(".wordreel");
    if (reel && !calm && "IntersectionObserver" in window) {
      const io = new IntersectionObserver(function (en) {
        en.forEach(function (e) { e.target.classList.toggle("in", e.isIntersecting); });
      }, { root: reel, rootMargin: "-24% 0px -24% 0px", threshold: 0.5 });
      reel.querySelectorAll("li").forEach(function (li) { io.observe(li); });
    } else if (reel) {
      reel.querySelectorAll("li").forEach(function (li) { li.classList.add("in"); });
    }

    // the heading's last line cycles through who the words are for
    const who = document.querySelector("[data-who]");
    if (who && !calm) {
      const list = who.getAttribute("data-who").split("|"), visible = watch(who);
      (async function () {
        for (let i = 0; ; ) {
          await visible(); await sleep(2400);
          who.classList.add("out"); await sleep(720);
          i = (i + 1) % list.length; who.textContent = list[i];
          who.classList.remove("out");
        }
      })();
    }
  })();

  // ---- Manifesto: footage. If assets/neuron.mp4 exists it replaces the
  //      drawn figure; if not, the figure stays. --------------------------
  const reel = document.querySelector("[data-reel]");
  if (reel) {
    const v = document.createElement("video");
    v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true;
    v.setAttribute("muted", ""); v.setAttribute("playsinline", "");
    v.setAttribute("aria-label", reel.getAttribute("data-label") || "");
    v.addEventListener("loadeddata", function () {
      reel.textContent = "";
      reel.appendChild(v);
      const p = v.play(); if (p && p.catch) p.catch(function () {});
    });
    v.src = reel.getAttribute("data-reel");
  }

  // ---- Manifesto: the glyph field the owl breaks through ---------------
  //      Far from the bird, columns of lexicon words drift down in order.
  //      At its outline they tear: thrown outward, enlarged, rotated,
  //      sliced and scratched. Inside the outline nothing is drawn.
  const owl = document.querySelector("[data-glyphs]");
  if (owl) {
    const fieldImg = new Image();
    fieldImg.onload = function () {
      const fw = fieldImg.naturalWidth, fh = fieldImg.naturalHeight;
      const oc = document.createElement("canvas"); oc.width = fw; oc.height = fh;
      const ox = oc.getContext("2d"); ox.drawImage(fieldImg, 0, 0);
      const px = ox.getImageData(0, 0, fw, fh).data;
      function field(u, v) {
        const x = Math.max(0, Math.min(fw - 1, Math.round(u * (fw - 1))));
        const y = Math.max(0, Math.min(fh - 1, Math.round(v * (fh - 1))));
        return px[(y * fw + x) * 4] / 255;
      }

      const cv = owl.querySelector("canvas"), ctx = cv.getContext("2d");
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const WORDS = "alacrity lambent lapidary liminal inchoate pellucid quiddity sprezzatura equipoise coruscate tessellated simulacrum".split(" ");
      const SHARDS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/|+=<>{}[]#%&?!".split("");
      let W = 0, H = 0, rem = 16, cell = 16, rowH = 18, cols = 0, rows = 0, streams = [], cells = [], live = false, last = 0;

      function size() {
        const r = owl.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
        W = r.width; H = r.height;
        cv.width = Math.round(W * d); cv.height = Math.round(H * d);
        ctx.setTransform(d, 0, 0, d, 0, 0);
        rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
        cell = rem; rowH = rem * 1.12;
        cols = Math.ceil(W / cell); rows = Math.ceil(H / rowH);
        streams = []; cells = [];
        for (let c = 0; c < cols; c++) {
          let text = "";
          while (text.length < rows + 12) text += WORDS[(Math.random() * WORDS.length) | 0] + " ";
          streams.push({ text: text, off: Math.random() * text.length, speed: 1.2 + Math.random() * 3.6, head: Math.random() * rows, period: rows * (0.7 + Math.random() * 0.8) });
          for (let r2 = 0; r2 < rows; r2++) {
            const u = (c + 0.5) * cell / W, v = (r2 + 0.5) * rowH / H;
            const f = field(u, v);
            let gx = field(u + 0.03, v) - field(u - 0.03, v), gy = field(u, v + 0.03) - field(u, v - 0.03);
            const gl = Math.hypot(gx, gy) || 1;
            const edge = Math.min(1, Math.min(u, 1 - u, v, 1 - v) / 0.12);
            cells.push({ f: f, nx: -gx / gl, ny: -gy / gl, edge: edge, ch: SHARDS[(Math.random() * SHARDS.length) | 0], a: Math.random(), rot: Math.random() - 0.5, push: 0.5 + Math.random(), sz: Math.random() });
          }
        }
      }

      function draw(dt) {
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = getComputedStyle(owl).color;
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        const small = "500 " + (rem * 0.7071).toFixed(2) + "px Barlow, sans-serif";
        for (let c = 0; c < cols; c++) {
          const s = streams[c];
          s.off += s.speed * dt; s.head = (s.head + s.speed * dt) % s.period;
          for (let r2 = 0; r2 < rows; r2++) {
            const k = cells[c * rows + r2];
            if (k.f > 0.9 || k.edge <= 0) continue;                // inside the bird
            const x = (c + 0.5) * cell, y = (r2 + 0.5) * rowH;
            if (k.f < 0.07) {                                      // the orderly matrix
              const ch = s.text.charAt(((r2 - Math.floor(s.off)) % s.text.length + s.text.length) % s.text.length);
              if (ch === " ") continue;
              const behind = ((s.head - r2) % s.period + s.period) % s.period;
              ctx.globalAlpha = (0.05 + 0.3 * Math.max(0, 1 - behind / 9)) * k.edge;
              ctx.font = small;
              ctx.fillText(ch, x, y);
            } else {                                               // the tear
              if (Math.random() < 0.22) { k.ch = SHARDS[(Math.random() * SHARDS.length) | 0]; k.a = Math.random(); k.push = 0.5 + Math.random(); }
              if (k.a < 0.28) continue;
              const u = k.f, step = k.sz * u;
              const fs = rem * (step > 0.55 ? 2 : step > 0.3 ? 1.4142 : step > 0.12 ? 1 : 0.7071);
              const out = u * cell * 2.4 * k.push;
              ctx.save();
              ctx.translate(x + k.nx * out, y + k.ny * out);
              ctx.rotate(k.rot * u * 1.5);
              ctx.globalAlpha = Math.min(0.9, 0.18 + 0.8 * u * k.a) * k.edge;
              ctx.font = (u > 0.5 ? "600 " : "500 ") + fs.toFixed(2) + "px Barlow, sans-serif";
              if (k.a > 0.8) {                                     // sliced: only a band of the glyph survives
                ctx.beginPath(); ctx.rect(-fs, -fs * 0.5 + fs * k.sz * 0.5, fs * 2, fs * 0.42); ctx.clip();
              }
              ctx.fillText(k.ch, 0, 0);
              ctx.restore();
            }
          }
        }
        // distress: scratch and speckle what was just drawn
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "destination-out";
        for (let i = 0; i < 46; i++) {
          const y = Math.random() * H, x = Math.random() * W;
          ctx.fillRect(x, y, 12 + Math.random() * 90, Math.random() < 0.8 ? 1 : 2);
        }
        for (let i = 0; i < 420; i++) ctx.fillRect(Math.random() * W, Math.random() * H, 1.5, 1.5);
        ctx.globalCompositeOperation = "source-over";
        // glitch: now and then a strip of the field slips sideways
        if (Math.random() < 0.35) {
          const d = cv.width / W, y = Math.random() * H, h = 4 + Math.random() * 22, dx = (Math.random() - 0.5) * 36;
          ctx.drawImage(cv, 0, y * d, cv.width, h * d, dx, y, W, h);
        }
      }

      function loop(t) {
        if (!live) return;
        if (t - last > 72) { draw(Math.min(0.2, (t - last) / 1000)); last = t; }
        requestAnimationFrame(loop);
      }

      function start() {
        size();
        if (still) { draw(0.08); return; }
        new IntersectionObserver(function (en) {
          const was = live; live = en[0].isIntersecting;
          if (live && !was) { last = performance.now(); requestAnimationFrame(loop); }
        }).observe(owl);
      }
      window.addEventListener("resize", function () { size(); if (still) draw(0.08); });
      const img = owl.querySelector("img");
      const ready = function () { if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start(); };
      if (img.complete) ready(); else img.addEventListener("load", ready);
    };
    fieldImg.src = owl.getAttribute("data-glyphs");
  }

  // ---- Manifesto: scattered particles that align to a horizon --------
  //      The stage is pinned while the section scrolls past. Each particle
  //      has a fixed starting place and travels to the horizon as scroll
  //      progress goes 0 → 1. Nothing is random per frame and nothing runs
  //      on a timer: the field is redrawn only when the scroll position
  //      changes, on a canvas the size of the screen. The ether light is
  //      drawn once and faded in with CSS.
  const act = document.querySelector("[data-horizon]");
  const stage = act && act.querySelector(".stage");
  if (stage) {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const field = document.createElement("canvas");
    const glowBox = document.createElement("div"); glowBox.className = "glow";
    const light = document.createElement("canvas");
    field.setAttribute("aria-hidden", "true"); light.setAttribute("aria-hidden", "true");
    glowBox.appendChild(light);
    stage.insertBefore(glowBox, stage.firstChild);
    stage.insertBefore(field, stage.firstChild);
    const ctx = field.getContext("2d");
    let W = 0, H = 0, D = 1, hy = 0, n = 0, px, py, pa, pk, ps, lastE = -1, queued = false;

    function gauss() { return Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2832 * Math.random()); }

    // The menu's light, drawn once: three particle populations scattered in
    // Gaussians around the rim of a huge circle, a soft twin and a halo
    // made by shrinking and stretching, and a long bloom on the horizon.
    function drawLight() {
      light.width = field.width; light.height = field.height;
      const hx = W * (W < 700 ? 0.93 : 0.86), R = Math.max(H * 0.9, 520), cx = hx + R;
      const sharp = document.createElement("canvas"); sharp.width = light.width; sharp.height = light.height;
      const x = sharp.getContext("2d"); x.setTransform(D, 0, 0, D, 0, 0); x.fillStyle = "#fff";
      const pops = [[3400, 7, 0.95, 1.1], [2600, 16, 0.5, 1.2], [620, 34, 0.42, 1.9]];
      for (let p = 0; p < pops.length; p++) {
        const sig = pops[p][1];
        for (let i = 0; i < pops[p][0]; i++) {
          const dr = gauss() * sig, th = Math.PI + gauss() * 0.3;
          x.globalAlpha = pops[p][2] * Math.exp(-Math.pow((th - Math.PI) / 0.38, 2)) * Math.exp(-Math.abs(dr) / (sig * 1.6)) * (0.45 + Math.random() * 0.55);
          x.fillRect(cx + (R + dr) * Math.cos(th), hy + (R + dr) * Math.sin(th), pops[p][3], pops[p][3]);
        }
      }
      const shrink = function (k) {
        const c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(sharp.width / k)); c.height = Math.max(1, Math.round(sharp.height / k));
        const y = c.getContext("2d"); y.imageSmoothingQuality = "high"; y.drawImage(sharp, 0, 0, c.width, c.height);
        return c;
      };
      const l = light.getContext("2d");
      l.clearRect(0, 0, light.width, light.height);
      l.globalCompositeOperation = "lighter"; l.imageSmoothingQuality = "high";
      l.globalAlpha = 0.85; l.drawImage(shrink(22), 0, 0, light.width, light.height);
      l.globalAlpha = 0.8;  l.drawImage(shrink(5), 0, 0, light.width, light.height);
      l.globalAlpha = 1;    l.drawImage(sharp, 0, 0);
      l.setTransform(D, 0, 0, D, 0, 0); l.translate(hx, hy); l.scale(1, 0.16);
      const rad = Math.min(W * 0.55, 620), rg = l.createRadialGradient(0, 0, 0, 0, 0, rad);
      rg.addColorStop(0, "rgba(255,255,255,0.55)"); rg.addColorStop(0.25, "rgba(255,255,255,0.16)"); rg.addColorStop(1, "rgba(255,255,255,0)");
      l.fillStyle = rg; l.fillRect(-rad, -rad, rad * 2, rad * 2);
      l.setTransform(1, 0, 0, 1, 0, 0);
    }

    function size() {
      const r = stage.getBoundingClientRect();
      D = Math.min(window.devicePixelRatio || 1, 1.5);
      W = r.width; H = r.height; hy = H * 0.5;
      field.width = Math.round(W * D); field.height = Math.round(H * D);
      ctx.setTransform(D, 0, 0, D, 0, 0);
      n = Math.min(9000, Math.round(W * H / 150));
      px = new Float32Array(n); py = new Float32Array(n); pa = new Float32Array(n); pk = new Float32Array(n); ps = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        px[i] = Math.random() * W; py[i] = Math.random() * H;
        pa[i] = 0.2 + Math.random() * 0.75; pk[i] = Math.random();
        ps[i] = Math.random() < 0.1 ? 2.2 : Math.random() < 0.4 ? 1.5 : 1;
      }
      drawLight();
      lastE = -1;
    }

    function draw(e) {
      if (Math.abs(e - lastE) < 0.0015) return;
      lastE = e;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#fff";
      for (let i = 0; i < n; i++) {
        // the late ones start late, and everything eases in to the line
        let t = (e * 1.45 - pk[i] * 0.45); t = t < 0 ? 0 : t > 1 ? 1 : t;
        const s = t * t * (3 - 2 * t);
        ctx.globalAlpha = pa[i] * (1 - s * s * s * 0.7);
        ctx.fillRect(px[i], py[i] + (hy - py[i]) * s, ps[i], ps[i]);
      }
      ctx.globalAlpha = 1;
      const c = function (v) { return Math.max(0, Math.min(1, v)).toFixed(3); };
      stage.style.setProperty("--line", c((e - 0.8) / 0.2));
      stage.style.setProperty("--glow", c((e - 0.62) / 0.38));
      stage.style.setProperty("--say", c((e - 0.75) / 0.25));
    }

    function progress() {
      const r = act.getBoundingClientRect(), vh = window.innerHeight;
      // 0 as the room comes into view, 1 with a stretch of pinned scroll still to go
      return Math.max(0, Math.min(1, (vh * 0.35 - r.top) / ((r.height - vh) * 0.78 + vh * 0.35)));
    }
    function onScroll() {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; draw(progress()); });
    }

    size();
    if (still) {
      draw(1);
      window.addEventListener("resize", function () { size(); draw(1); });
    } else {
      draw(progress());
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", function () { size(); draw(progress()); });
    }
  }

  // ---- The header: the subtitle, typed over its own ghost, forever ---
  const line = document.querySelector("[data-trace]");
  if (!line) return;

  const text = line.getAttribute("data-trace");
  const mark = document.querySelector("[data-trace-mark]");
  const reps = document.querySelector("[data-reps]");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Build: one .ch per character — a ghost glyph with a solid twin on top.
  line.textContent = "";
  line.setAttribute("aria-label", text);
  line.setAttribute("role", "img");
  const chars = [];
  text.split(" ").forEach(function (word, wi, words) {
    const w = document.createElement("span");
    w.className = "w";
    word.split("").forEach(function (c) { w.appendChild(makeChar(c)); });
    line.appendChild(w);
    if (wi < words.length - 1) line.appendChild(makeChar(" "));
  });

  function makeChar(c) {
    const ch = document.createElement("span");
    ch.className = c === " " ? "ch sp" : "ch";
    ch.setAttribute("aria-hidden", "true");
    const g = document.createElement("span");
    g.className = "g";
    g.textContent = c;
    const s = document.createElement("span");
    s.className = "s";
    s.textContent = c;
    ch.appendChild(g);
    ch.appendChild(s);
    chars.push({ el: ch, c: c });
    return ch;
  }

  if (reduce) {
    chars.forEach(function (ch) { ch.el.classList.add("on"); });
    if (mark) mark.classList.add("joined");
    return;
  }

  const caret = document.createElement("span");
  caret.className = "caret";

  let pos = 0;          // next character to type
  let count = 0;        // completed lines
  let busy = false;     // a finished line is receding
  let timer = null;

  function placeCaret() {
    if (pos < chars.length) {
      caret.classList.remove("end");
      chars[pos].el.appendChild(caret);
    } else {
      caret.classList.add("end");
      chars[chars.length - 1].el.appendChild(caret);
    }
  }

  function advance() {
    chars[pos].el.classList.add("on");
    pos += 1;
    placeCaret();
    if (pos === chars.length) complete();
  }

  function complete() {
    busy = true;
    clearTimeout(timer);
    count += 1;
    if (reps) reps.textContent = "rep " + count;
    if (mark) mark.classList.add("joined");
    // Hold the finished line a beat, then let it recede: each letter
    // shrinks back, blurs and dissolves into the paper. The edges of the
    // line go first and the loss closes in on the centre.
    setTimeout(function () {
      const mid = (chars.length - 1) / 2;
      chars.forEach(function (ch, i) {
        const fromEdge = 1 - Math.abs(i - mid) / mid;
        ch.el.style.setProperty("--d", Math.round(fromEdge * 520) + "ms");
      });
      line.classList.add("recede");
      if (mark) mark.classList.remove("joined");
      setTimeout(reset, 1500 + 520 + 80);
    }, 900);
  }

  function reset() {
    line.classList.remove("recede");
    chars.forEach(function (ch) { ch.el.classList.remove("on"); });
    pos = 0;
    busy = false;
    placeCaret();
    schedule(520);
  }

  function schedule(delay) {
    clearTimeout(timer);
    timer = setTimeout(tick, delay);
  }

  function tick() {
    if (busy) return;
    if (document.hidden) { schedule(400); return; }
    advance();
    if (!busy) {
      // An uneven, human cadence; a longer breath after a space.
      const prev = chars[pos - 1].c;
      schedule((prev === " " ? 150 : 62) + Math.random() * 96);
    }
  }

  document.addEventListener("visibilitychange", function () {
    if (!document.hidden && !busy) schedule(300);
  });

  placeCaret();
  schedule(900);
})();
