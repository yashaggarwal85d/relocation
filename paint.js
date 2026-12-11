/* Oil-paint scene painted from brush dabs on a canvas.
   Static layers are painted once per size into an offscreen canvas; the aurora,
   snow, lantern light and the lit path are animated on top. */
(function () {
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---- brushes: 8 procedural marks, white, tinted on demand ---- */
  const BR = [];
  function makeBrushes() {
    for (let i = 0; i < 8; i++) {
      const c = document.createElement("canvas"); c.width = 96; c.height = 32;
      const g = c.getContext("2d");
      g.fillStyle = "rgba(255,255,255,.55)";
      g.beginPath(); g.ellipse(48, 16, 42 - i, 9 + (i % 3) * 2, 0, 0, 7); g.fill();
      const n = 10 + i * 2;
      for (let k = 0; k < n; k++) {
        const y = 16 + (rnd() - .5) * (18 + (i % 3) * 4);
        const x0 = 4 + rnd() * 14, x1 = 92 - rnd() * 16;
        g.strokeStyle = `rgba(255,255,255,${.35 + rnd() * .65})`;
        g.lineWidth = .8 + rnd() * 2.6; g.lineCap = "round";
        g.beginPath(); g.moveTo(x0, y); g.quadraticCurveTo(48, y + (rnd() - .5) * 6, x1, y + (rnd() - .5) * 4); g.stroke();
      }
      // a few darker bristle gaps for texture
      g.globalCompositeOperation = "destination-out";
      for (let k = 0; k < 5; k++) { g.lineWidth = .6 + rnd(); g.beginPath(); const y = 8 + rnd() * 16; g.moveTo(10 + rnd() * 20, y); g.lineTo(70 + rnd() * 20, y + (rnd() - .5) * 3); g.stroke(); }
      BR.push(c);
    }
  }
  const tintCache = new Map();
  function tinted(color, i) {
    const key = color + i;
    let c = tintCache.get(key);
    if (c) return c;
    c = document.createElement("canvas"); c.width = 96; c.height = 32;
    const g = c.getContext("2d");
    g.drawImage(BR[i], 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = color; g.fillRect(0, 0, 96, 32);
    tintCache.set(key, c); return c;
  }
  function dab(g, x, y, len, wid, ang, color, alpha) {
    const b = tinted(color, (rnd() * 8) | 0);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    g.setTransform(ca * len / 96, sa * len / 96, -sa * wid / 32, ca * wid / 32, x, y);
    g.globalAlpha = alpha == null ? .92 : alpha;
    g.drawImage(b, -48, -16);
  }
  const pick = a => a[(rnd() * a.length) | 0];

  /* ---- palette (light, half, shade mixes per object) ---- */
  const PAL = {
    sky: ["#0a2a30", "#0c3036", "#0f363c", "#0d2c35", "#123d44", "#0b2530"],
    skyHi: ["#16484c", "#1a5550", "#174d50"],
    far: ["#1a2c46", "#1e3350", "#22385a", "#172840"],
    farSnow: ["#7d9cc0", "#9ab5d4", "#6c88ad"],
    peak: ["#1b1f3a", "#232a4a", "#2a3156", "#181b33", "#2f2f5a"],
    peakSnow: ["#cfe3f0", "#a9c8e0", "#e8f2f8", "#8fb3d1"],
    water: ["#0f4a4a", "#12574f", "#0d3f44", "#167060", "#1a6a63"],
    snow: ["#c9d9ea", "#b3c8df", "#dbe6f1", "#9fb6d1", "#a6bfd9", "#e9eef6"],
    snowShade: ["#6f86ad", "#5c7399", "#7f95ba", "#4f6589"],
    warm: ["#f3c27a", "#e9b06a", "#f6d49a", "#d9955a"],
    pine: ["#1c2448", "#222c55", "#2a3563", "#161d3c"],
    pineSnow: ["#dfeaf4", "#c3d6e8", "#f2f6fa"],
    cabin: ["#5a3a28", "#6b452e", "#4a2f22"],
    roof: ["#c8d8e8", "#e2ecf4"],
    yash: ["#2a5fb0", "#3570c8", "#1f4a8c"],
    vansh: ["#b5482f", "#c95a3a", "#933a26"],
    skin: ["#e9c6a0", "#d9b08a"],
    hair: ["#2a1f1a", "#3a2a20"]
  };

  let W = 0, H = 0, DPR = 1, base = null, aur = null, view = null, vctx = null;
  let geo = {};
  let progress = 0, shownProgress = 0;

  function layout() {
    const portrait = H > W;
    const yH = H * (portrait ? .64 : .66);
    const cx = W * (portrait ? .66 : .62);
    geo = {
      yH, cx,
      peakH: H * (portrait ? .36 : .44), peakW: W * (portrait ? .42 : .2),
      hill: x => H * (portrait ? .76 : .78) + H * .05 * Math.cos((x / W - .3) * 2.6) - H * .02 * Math.sin(x / W * 9),
      trav: { x: W * (portrait ? .28 : .32), y: H * (portrait ? .865 : .86) },
      cabin: { x: cx - W * (portrait ? .06 : .045), y: yH - H * .004 }
    };
    geo.peak = x => {
      const d = Math.abs(x - cx) / geo.peakW;
      if (d >= 1) return Infinity;
      const ridge = Math.pow(1 - d, 1.35) + .05 * Math.sin(x * .05) * (1 - d);
      return yH - geo.peakH * ridge;
    };
    geo.far = x => yH - H * (.05 + .07 * Math.abs(Math.sin(x / W * 6.5 + 1.2)) + .025 * Math.sin(x / W * 19));
    // path from travellers to the cabin
    const a = geo.trav, b = geo.cabin, c = { x: lerp(a.x, b.x, .2) + W * .2, y: lerp(a.y, b.y, .55) };
    geo.path = [];
    const N = 22;
    for (let i = 0; i < N; i++) {
      const t = (i + 1) / (N + 1);
      const x = (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * c.x + t * t * b.x;
      const y = (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * c.y + t * t * b.y;
      geo.path.push({ x, y, s: lerp(1, .32, t) });
    }
  }

  function paintBase() {
    seed = 11;
    base = document.createElement("canvas"); base.width = W * DPR; base.height = H * DPR;
    const g = base.getContext("2d");
    const S = Math.max(.75, Math.min(1.25, W / 900)); // stroke scale
    const sx = (x, y) => [x * DPR, y * DPR];
    const put = (x, y, len, wid, ang, col, a) => { const [X, Y] = sx(x, y); dab(g, X, Y, len * DPR, wid * DPR, ang, col, a); };
    g.fillStyle = "#0b2a30"; g.fillRect(0, 0, base.width, base.height);
    const { yH } = geo;

    // sky: wind-swept horizontal strokes
    const step = 13 * S;
    for (let y = -10; y < yH + 20; y += step * .55) for (let x = -20; x < W + 40; x += step * 1.6) {
      const jx = x + (rnd() - .5) * step, jy = y + (rnd() - .5) * step * .6;
      const t = jy / yH;
      const col = rnd() < .18 * t ? pick(PAL.skyHi) : pick(PAL.sky);
      put(jx, jy, (34 + rnd() * 30) * S, (7 + rnd() * 5) * S, -.18 + (rnd() - .5) * .25, col, .85);
    }
    // stars
    g.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 0; i < W * H / 5000; i++) { g.globalAlpha = .4 + rnd() * .6; g.fillStyle = "#e9f6f0"; const r = (rnd() * 1.3 + .4) * DPR; g.beginPath(); g.arc(rnd() * W * DPR, rnd() * yH * .8 * DPR, r, 0, 7); g.fill(); }

    // far range
    for (let x = -10; x < W + 10; x += 6 * S) {
      const top = geo.far(x);
      for (let y = top; y < yH + 8; y += 9 * S) {
        const nearTop = (y - top) < 10 * S && Math.sin(x * .04) > -.2;
        put(x + (rnd() - .5) * 6, y + (rnd() - .5) * 5, (16 + rnd() * 12) * S, (6 + rnd() * 3) * S, Math.PI / 2 + .5 * Math.sign(Math.cos(x / W * 6.5 + 1.2)) + (rnd() - .5) * .4, nearTop ? pick(PAL.farSnow) : pick(PAL.far), .9);
      }
    }
    // water band
    // water, then a frozen shore that runs down to the foreground hill (no bare gaps)
    for (let x = -10; x < W + 20; x += 20 * S) {
      const bot = geo.hill(x) + 14 * S;
      for (let y = yH - 2; y < bot; y += 5 * S) {
        const t = (y - yH) / Math.max(1, bot - yH);
        const col = t < .4 ? pick(PAL.water) : (rnd() < t * .55 ? pick(PAL.snowShade) : pick(PAL.water));
        put(x + rnd() * 14, y, (30 + rnd() * 26) * S, (4 + rnd() * 3 + t * 3) * S, (rnd() - .5) * .08, col, .9);
      }
    }

    // the peak (the goal): strokes follow the slope; snow on the lit (left) side near the ridges
    const { cx, peakW } = geo;
    for (let x = cx - peakW; x < cx + peakW; x += 5 * S) {
      const top = geo.peak(x); if (!isFinite(top)) continue;
      const left = x < cx;
      for (let y = top; y < yH + 4; y += 7 * S) {
        const depth = (y - top) / (yH - top + 1);
        const snowy = (depth < .14 && rnd() < .8) || (rnd() < .1 * (1 - depth) && left);
        const ang = left ? -1.15 + (rnd() - .5) * .5 : 1.15 + Math.PI + (rnd() - .5) * .5;
        put(x + (rnd() - .5) * 5, y + (rnd() - .5) * 4, (14 + rnd() * 10) * S, (6 + rnd() * 3) * S, ang, snowy ? pick(PAL.peakSnow) : pick(PAL.peak), .95);
      }
    }
    // cabin at the foot of the peak, window glow
    const cb = geo.cabin, cs = Math.max(13, W / 45);
    for (let i = 0; i < 26; i++) put(cb.x + (rnd() - .5) * cs * 1.6, cb.y - rnd() * cs, 8 * S, 4 * S, (rnd() - .5) * .3, pick(PAL.cabin), 1);
    for (let i = 0; i < 16; i++) put(cb.x + (rnd() - .5) * cs * 1.8, cb.y - cs - rnd() * cs * .5, 9 * S, 3.5 * S, (rnd() < .5 ? -.5 : .5), pick(PAL.roof), 1);

    // foreground snowy hill with lantern-warm pool around the travellers
    const tr = geo.trav;
    for (let x = -20; x < W + 20; x += 9 * S) {
      const top = geo.hill(x);
      for (let y = top; y < H + 20; y += 7 * S) {
        const dx = (x - tr.x) / (W * .28), dy = (y - tr.y) / (H * .12);
        const warmth = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy));
        let col;
        if (rnd() < warmth * .85) col = pick(PAL.warm);
        else if ((y - top) < 6 * S) col = pick(PAL.snow.slice(2));
        else col = rnd() < .22 ? pick(PAL.snowShade) : pick(PAL.snow);
        const ang = -.12 + Math.sin(x * .01 + y * .02) * .35 + (rnd() - .5) * .3;
        put(x + (rnd() - .5) * 9, y + (rnd() - .5) * 6, (20 + rnd() * 18) * S * (1 + (y - top) / H), (7 + rnd() * 4) * S, ang, col, .95);
      }
    }
    // pines
    const pine = (px, py, h) => {
      for (let y = py - h; y < py; y += 5 * S) {
        const t = (y - (py - h)) / h, half = t * h * .3;
        for (let k = 0; k < 3 + t * 6; k++) {
          const x = px + (rnd() - .5) * 2 * half; const side = x < px ? -1 : 1;
          const snowy = rnd() < .35 && side < 0;
          put(x, y + (rnd() - .5) * 4, (10 + t * 14) * S, (4 + rnd() * 3) * S, side * .5 + (side < 0 ? Math.PI : 0) + (rnd() - .5) * .2, snowy ? pick(PAL.pineSnow) : pick(PAL.pine), 1);
        }
      }
      for (let y = py - 4; y < py + 6; y += 3) put(px, y, 6 * S, 4 * S, Math.PI / 2, "#2a1d18", 1);
    };
    const portrait = H > W;
    pine(W * (portrait ? .08 : .14), geo.hill(W * .1) + 6, H * (portrait ? .2 : .3));
    pine(W * (portrait ? .94 : .9), geo.hill(W * .92) + 4, H * (portrait ? .16 : .24));
    if (!portrait) { pine(W * .05, geo.hill(W * .05) + 10, H * .2); }

    // travellers: Yash (blue cloak, lantern) and Vanshika (rust cloak)
    const fig = (x, y, cloak, h) => {
      for (let i = 0; i < 34; i++) { const t = rnd(); const w = lerp(h * .12, h * .3, t); put(x + (rnd() - .5) * w, y - h * .35 + t * h * .55 - h * .2, h * .16, h * .07, Math.PI / 2 + (rnd() - .5) * .3, pick(cloak), 1); }
      for (let i = 0; i < 6; i++) put(x + (rnd() - .5) * h * .1, y - h * .8 + (rnd() - .5) * h * .05, h * .1, h * .08, rnd() * 3, pick(PAL.skin), 1);
      for (let i = 0; i < 6; i++) put(x + (rnd() - .5) * h * .12, y - h * .86, h * .12, h * .06, (rnd() - .5) * .5, pick(PAL.hair), 1);
      for (let i = 0; i < 4; i++) put(x + (i < 2 ? -1 : 1) * h * .05, y - h * .03 + i % 2 * 3, h * .1, h * .05, Math.PI / 2, "#2a2230", 1);
    };
    const fh = Math.max(46, H * .085);
    fig(tr.x - fh * .18, tr.y, PAL.yash, fh);
    fig(tr.x + fh * .2, tr.y + 2, PAL.vansh, fh * .94);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  }

  function paintAurora() {
    seed = 23;
    aur = document.createElement("canvas"); aur.width = W * DPR; aur.height = H * DPR;
    const g = aur.getContext("2d");
    const S = Math.max(.75, Math.min(1.25, W / 900));
    const bands = [
      { y0: H * .1, amp: H * .05, f: 2.2, ph: .3, len: H * .22, cols: ["#3dfcb0", "#2de6a0", "#58ffcf", "#25d3a8", "#7affd9"] },
      { y0: H * .2, amp: H * .06, f: 1.6, ph: 2.1, len: H * .17, cols: ["#2fe0c8", "#45f0d6", "#1fc0b8", "#7a6bff", "#9d7cff"] }
    ];
    for (const b of bands) {
      for (let x = -20; x < W + 20; x += 3.2 * S) {
        const yc = b.y0 + Math.sin(x / W * Math.PI * b.f + b.ph) * b.amp;
        const strength = .45 + .55 * Math.pow(Math.abs(Math.sin(x / W * 5 + b.ph)), .7);
        const n = 2 + (rnd() * 2) | 0;
        for (let k = 0; k < n; k++) {
          const L = b.len * (.4 + rnd() * .8) * strength;
          const top = yc - L * .15 + (rnd() - .5) * 10;
          const col = rnd() < .12 ? "#d9a6ff" : pick(b.cols);
          dab(g, x * DPR, (top + L / 2) * DPR, L * DPR, (3 + rnd() * 4) * S * DPR, Math.PI / 2 + (rnd() - .5) * .08, col, .18 + rnd() * .3 * strength);
        }
      }
    }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  }

  /* ---- live frame ---- */
  const flakes = [];
  function frame(t) {
    if (!vctx) return;
    const g = vctx;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
    g.drawImage(base, 0, 0);
    // aurora: sway vertical slices, breathe brightness
    g.globalCompositeOperation = "lighter";
    const slices = 48, sw = aur.width / slices;
    const breathe = .75 + .25 * Math.sin(t / 2600);
    for (let i = 0; i < slices; i++) {
      const off = RM ? 0 : Math.sin(t / 1800 + i * .35) * 6 * DPR + Math.sin(t / 900 + i * .9) * 2 * DPR;
      g.globalAlpha = breathe * (.85 + .15 * Math.sin(t / 700 + i));
      g.drawImage(aur, i * sw, 0, sw + 1, aur.height, i * sw, off, sw + 1, aur.height);
    }
    // cabin window + lit path
    const cb = geo.cabin, flick = RM ? 1 : .85 + .15 * Math.sin(t / 130) * Math.sin(t / 370);
    glowAt(g, cb.x, cb.y - Math.max(10, W / 60) * .45, 26 * flick, "255,200,120", .9);
    shownProgress += (progress - shownProgress) * .04;
    const lit = shownProgress * geo.path.length;
    geo.path.forEach((p, i) => {
      const on = Math.max(0, Math.min(1, lit - i));
      const r = 3.2 * p.s * DPR;
      g.globalCompositeOperation = "source-over"; g.globalAlpha = .9;
      g.fillStyle = on > 0 ? "#ffe3a0" : "#5f7398";
      g.beginPath(); g.ellipse(p.x * DPR, p.y * DPR, r * 1.6, r * .8, 0, 0, 7); g.fill();
      if (on > 0) glowAt(g, p.x, p.y, 16 * p.s * on * (RM ? 1 : .9 + .1 * Math.sin(t / 200 + i)), "255,210,130", .8);
    });
    // lantern in Yash's hand
    const tr = geo.trav, fh = Math.max(46, H * .085);
    glowAt(g, tr.x - fh * .42, tr.y - fh * .35, fh * 1.3 * flick, "255,196,110", .55);
    g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.fillStyle = "#fff1c2";
    g.beginPath(); g.arc((tr.x - fh * .42) * DPR, (tr.y - fh * .35) * DPR, 3.4 * DPR, 0, 7); g.fill();
    // snow
    if (!RM) {
      g.fillStyle = "#eef5fb";
      for (const f of flakes) {
        f.y += f.v; f.x += Math.sin(t / 1500 + f.p) * .35 - .25; if (f.y > H) { f.y = -4; f.x = Math.random() * W; } if (f.x < -4) f.x = W + 4;
        g.globalAlpha = f.a; g.beginPath(); g.arc(f.x * DPR, f.y * DPR, f.r * DPR, 0, 7); g.fill();
      }
    }
    g.globalAlpha = 1;
  }
  function glowAt(g, x, y, r, rgb, a) {
    g.globalCompositeOperation = "lighter";
    const R = r * DPR, gr = g.createRadialGradient(x * DPR, y * DPR, 0, x * DPR, y * DPR, R);
    gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(.35, `rgba(${rgb},${a * .35})`); gr.addColorStop(1, `rgba(${rgb},0)`);
    g.globalAlpha = 1; g.fillStyle = gr; g.fillRect(x * DPR - R, y * DPR - R, R * 2, R * 2);
  }

  let running = false, visible = true;
  let stopped = false;
  function loop(t) { if (stopped) return; if (visible) frame(t); if (!RM) requestAnimationFrame(loop); }
  function size() {
    const r = view.getBoundingClientRect();
    W = Math.max(320, Math.round(r.width)); H = Math.max(480, Math.round(r.height));
    DPR = Math.min(2, window.devicePixelRatio || 1);
    view.width = W * DPR; view.height = H * DPR;
    layout(); paintBase(); paintAurora();
    flakes.length = 0;
    for (let i = 0; i < Math.min(90, W * H / 6000); i++) flakes.push({ x: Math.random() * W, y: Math.random() * H, r: .6 + Math.random() * 1.6, v: .25 + Math.random() * .6, p: Math.random() * 9, a: .35 + Math.random() * .55 });
    frame(performance.now());
  }

  /* panel texture: a tile of soft dabs used as a CSS background */
  function panelTexture(colors, size) {
    if (!BR.length) makeBrushes();
    seed = 41;
    const c = document.createElement("canvas"); c.width = size; c.height = size;
    const g = c.getContext("2d"); g.fillStyle = colors[0]; g.fillRect(0, 0, size, size);
    for (let y = -10; y < size + 10; y += 9) for (let x = -20; x < size + 20; x += 22) dab(g, x + rnd() * 10, y + rnd() * 6, 34 + rnd() * 22, 8 + rnd() * 5, -.15 + (rnd() - .5) * .3, pick(colors), .5);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
    return c.toDataURL("image/jpeg", .82);
  }

  window.Paint = {
    init(canvas) {
      if (!BR.length) makeBrushes(); view = canvas; vctx = canvas.getContext("2d");
      size();
      let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { const r = view.getBoundingClientRect(); if (Math.abs(r.width - W) > 2 || Math.abs(r.height - H) > 60) size(); }, 250); });
      document.addEventListener("visibilitychange", () => visible = !document.hidden);
      new IntersectionObserver(es => { visible = es[0].isIntersecting && !document.hidden; }).observe(view);
      if (!running) { running = true; if (RM) frame(0); else requestAnimationFrame(loop); }
    },
    setProgress(p) { progress = p; if (RM) { shownProgress = p; frame(0); } },
    stop() { stopped = true; },
    texture: panelTexture
  };
})();
