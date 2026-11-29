/* Rote — site script. No dependencies, no tracking.

   Set this to the App Store link once the app is live; the "Coming soon"
   label on the home page becomes a download button automatically. */
const APP_STORE_URL = "";

(function () {
  "use strict";

  // ---- App Store button ---------------------------------------------
  const store = document.querySelector("[data-store]");
  if (store && APP_STORE_URL) {
    const a = document.createElement("a");
    a.className = "store";
    a.href = APP_STORE_URL;
    a.textContent = "Download on the App Store";
    store.replaceWith(a);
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
        ctx.fillStyle = "#000";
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

  // ---- Manifesto: chaos that settles into a horizon, and the ether light --
  //      Scroll drives it. Entering: a storm of specks, glitch bars and a
  //      line thrashing like a bad signal. Centred: the specks have fallen
  //      onto one still line, and at its far right the app's menu light
  //      comes up — a particle band on the rim of a huge circle, a dense
  //      filament dissolving into embers, hottest where it crosses the
  //      horizon, breathing.
  const act = document.querySelector("[data-horizon]");
  if (act) {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cv = document.createElement("canvas");
    cv.setAttribute("aria-hidden", "true");
    act.insertBefore(cv, act.firstChild);
    act.classList.add("live");
    const ctx = cv.getContext("2d");
    let W = 0, H = 0, D = 1, dots = [], ether = [], soft = null, halo = null, live = false, hx = 0, hy = 0, R = 0, cx = 0;

    function gauss() { return Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2832 * Math.random()); }

    // One frame of the ether: three populations scattered in Gaussians
    // around the rim, so density itself is the falloff.
    function etherFrame() {
      const c = document.createElement("canvas"); c.width = cv.width; c.height = cv.height;
      const x = c.getContext("2d"); x.setTransform(D, 0, 0, D, 0, 0); x.fillStyle = "#fff";
      const pops = [[3400, 7, 0.95, 1.1], [2600, 16, 0.5, 1.2], [620, 34, 0.42, 1.9]];
      for (let p = 0; p < pops.length; p++) {
        const n = pops[p][0], sig = pops[p][1], a0 = pops[p][2], sz = pops[p][3];
        for (let i = 0; i < n; i++) {
          const dr = gauss() * sig;
          const th = Math.PI + gauss() * 0.34;                       // gathered around the crossing
          const along = Math.exp(-Math.pow((th - Math.PI) / 0.42, 2)); // light relents along the bow
          const across = Math.exp(-Math.abs(dr) / (sig * 1.6));
          x.globalAlpha = a0 * along * across * (0.45 + Math.random() * 0.55);
          x.fillRect(cx + (R + dr) * Math.cos(th), hy + (R + dr) * Math.sin(th), sz, sz);
        }
      }
      return c;
    }
    // A cheap blur that works everywhere: shrink, then stretch back.
    function blurred(src, k) {
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(src.width / k)); c.height = Math.max(1, Math.round(src.height / k));
      const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(src, 0, 0, c.width, c.height);
      return c;
    }

    function size() {
      const r = act.getBoundingClientRect();
      D = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      cv.width = Math.round(W * D); cv.height = Math.round(H * D);
      ctx.setTransform(D, 0, 0, D, 0, 0);
      hy = H * 0.5; hx = W * (W < 700 ? 0.93 : 0.86);
      R = Math.max(H * 0.62, 520); cx = hx + R;                      // rim crosses the horizon at hx
      dots = [];
      const n = Math.min(3200, Math.round(W * 2.4));
      for (let i = 0; i < n; i++) dots.push({ x: Math.random() * W, y: H * (0.1 + Math.random() * 0.8), a: 0.3 + Math.random() * 0.7, k: Math.random(), s: Math.random() < 0.12 ? 2.4 : 1.4 });
      ether = [etherFrame(), etherFrame()];
      soft = blurred(ether[0], 5); halo = blurred(ether[0], 22);
    }

    function wave(x, t, seed) {                                      // a signal with no rhythm to it
      return Math.sin(x * 0.011 + t * 2.3 + seed) * 0.5 + Math.sin(x * 0.037 - t * 3.7 + seed * 2.1) * 0.3 +
             Math.sin(x * 0.093 + t * 6.1 + seed * 0.7) * 0.2;
    }

    function render(e, t) {
      ctx.clearRect(0, 0, W, H);
      const calm = e * e * (3 - 2 * e), storm = 1 - calm;

      // glitch bars: the room tearing
      if (storm > 0.05) {
        ctx.fillStyle = "#fff";
        const bars = Math.round(14 * storm);
        for (let i = 0; i < bars; i++) {
          ctx.globalAlpha = (0.03 + Math.random() * 0.12) * storm;
          ctx.fillRect(Math.random() * W - 80, H * (0.12 + Math.random() * 0.76), 60 + Math.random() * W * 0.5, Math.random() < 0.7 ? 1 : 2 + Math.random() * 5);
        }
      }
      // the storm of specks, falling onto the line
      ctx.fillStyle = "#fff";
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        const settle = Math.min(1, calm * (1 + d.k * 0.6));
        const j = (1 - settle) * 46;
        ctx.globalAlpha = d.a * (1 - settle * 0.9) * (0.4 + Math.random() * 0.6);
        ctx.fillRect(d.x + (Math.random() - 0.5) * j * 2.2, d.y + (hy - d.y) * settle + (Math.random() - 0.5) * j, d.s, d.s);
      }
      // the line itself: five traces thrashing, converging on one
      const amp = H * 0.2 * storm;
      for (let k = 0; k < 5; k++) {
        if (k > 0 && storm < 0.02) break;
        ctx.globalAlpha = k === 0 ? 0.55 + 0.45 * calm : 0.5 * storm;
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = 0; x <= W; x += 3) {
          let y = hy;
          if (amp > 0.3) {
            y += wave(x, t * (1 + k * 0.37), k * 1.9) * amp;
            if (Math.random() < 0.035 * storm) y += (Math.random() - 0.5) * amp * 2.4;   // spikes
            y += (Math.random() - 0.5) * 10 * storm;
          }
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      // the light: comes up as the room goes quiet
      const glow = Math.max(0, Math.min(1, (e - 0.55) / 0.45));
      if (glow > 0) {
        const breath = 0.82 + 0.18 * (0.5 + 0.5 * Math.sin(t * 6.2832 / 5.6));
        const g = glow * glow * breath;
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalCompositeOperation = "lighter";
        ctx.imageSmoothingQuality = "high";
        ctx.globalAlpha = 0.85 * g; ctx.drawImage(halo, 0, 0, cv.width, cv.height);
        ctx.globalAlpha = 0.8 * g;  ctx.drawImage(soft, 0, 0, cv.width, cv.height);
        const spin = function (img, deg, a) {                       // the grains drift by turning about the rim's centre
          ctx.save(); ctx.translate(cx * D, hy * D); ctx.rotate(deg * Math.PI / 180); ctx.translate(-cx * D, -hy * D);
          ctx.globalAlpha = a * g; ctx.drawImage(img, 0, 0); ctx.restore();
        };
        spin(ether[0], Math.sin(t / 7.3) * 1.1, 0.62);
        spin(ether[1], -Math.sin(t / 9.1) * 1.4, 0.48);
        // bloom where the rim meets the horizon, drawn long along the line
        ctx.setTransform(D, 0, 0, D, 0, 0);
        ctx.translate(hx, hy); ctx.scale(1, 0.16);
        const rad = Math.min(W * 0.55, 620);
        const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, rad);
        rg.addColorStop(0, "rgba(255,255,255," + (0.55 * g).toFixed(3) + ")");
        rg.addColorStop(0.25, "rgba(255,255,255," + (0.16 * g).toFixed(3) + ")");
        rg.addColorStop(1, "rgba(255,255,255,0)");
        ctx.globalAlpha = 1; ctx.fillStyle = rg; ctx.fillRect(-rad, -rad, rad * 2, rad * 2);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      act.style.setProperty("--say", Math.max(0, Math.min(1, (e - 0.72) / 0.28)).toFixed(3));
    }

    function progress() {
      const r = act.getBoundingClientRect(), vh = window.innerHeight;
      // 0 as the section's dark begins to show; 1 when its horizon sits mid-screen
      return Math.max(0, Math.min(1, (vh * 0.9 - r.top) / (r.height * 0.5 + vh * 0.4)));
    }
    function frame(ms) {
      if (!live) return;
      render(progress(), ms / 1000);
      requestAnimationFrame(frame);
    }

    size();
    if (still) {
      render(1, 0);
      window.addEventListener("resize", function () { size(); render(1, 0); });
    } else {
      window.addEventListener("resize", size);
      new IntersectionObserver(function (en) {
        const was = live; live = en[0].isIntersecting;
        if (live && !was) requestAnimationFrame(frame);
      }).observe(act);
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
    ch.className = "ch";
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
  let manualUntil = 0;  // the visitor is typing; hold the auto-typist off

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
    if (document.hidden || Date.now() < manualUntil) { schedule(400); return; }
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

  // Take over: if the visitor types the next letter, the line is theirs.
  document.addEventListener("keydown", function (e) {
    if (busy || e.metaKey || e.ctrlKey || e.altKey) return;
    const t = e.target;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
    if (e.key.length !== 1 || pos >= chars.length) return;
    const typing = Date.now() < manualUntil;
    if (e.key.toLowerCase() !== chars[pos].c.toLowerCase()) return;
    if (e.key === " " && !typing) return; // leave Space-to-scroll alone until they've started
    if (e.key === " ") e.preventDefault();
    manualUntil = Date.now() + 2600;
    advance();
    if (!busy) schedule(2600);
  });

  placeCaret();
  schedule(900);
})();
