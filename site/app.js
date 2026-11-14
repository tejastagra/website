const $ = s => document.querySelector(s);

/* email pill: copies the address, then confirms */
(() => {
  const p = $("#copy");
  if (!p) return;
  let t;
  p.addEventListener("click", async () => {
    const email = p.dataset.email;
    try { await navigator.clipboard.writeText(email); }
    catch (e) { const r = document.createRange(); r.selectNodeContents(p.querySelector(".addr")); const s = getSelection(); s.removeAllRanges(); s.addRange(r); try { document.execCommand("copy"); } catch (_) {} s.removeAllRanges(); }
    p.classList.add("done"); p.setAttribute("aria-label", "Email copied");
    clearTimeout(t); t = setTimeout(() => { p.classList.remove("done"); p.setAttribute("aria-label", "Copy email address"); }, 1800);
  });
})();

/* hover card for experience rows */
(() => {
  const rows = [...document.querySelectorAll("[data-tip]")];
  if (!rows.length) return;
  const tip = document.createElement("div");
  tip.className = "tip"; tip.setAttribute("role", "tooltip");
  document.body.append(tip);
  const place = (x, y) => {
    const w = tip.offsetWidth, h = tip.offsetHeight;
    tip.style.left = Math.max(12, Math.min(innerWidth - w - 12, x + 16)) + "px";
    tip.style.top = Math.max(12, Math.min(innerHeight - h - 12, y + 20)) + "px";
  };
  const show = (r, x, y) => { tip.textContent = r.dataset.tip; place(x, y); tip.classList.add("show"); };
  rows.forEach(r => {
    r.addEventListener("pointerenter", e => { if (e.pointerType !== "touch") show(r, e.clientX, e.clientY); });
    r.addEventListener("pointermove", e => { if (e.pointerType !== "touch") place(e.clientX, e.clientY); });
    r.addEventListener("pointerleave", () => tip.classList.remove("show"));
    r.addEventListener("focus", () => { const b = r.getBoundingClientRect(); show(r, b.left + 40, b.top); });
    r.addEventListener("blur", () => tip.classList.remove("show"));
  });
})();

/* things: unvalley-style grid. Music comes from things/music.js (title, artist, link, cover). */
(() => {
  const grid = $("#grid");
  if (!grid) return;
  const shuffled = (window.MUSIC || []).map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
  const music = shuffled.map(m => ({ c: "music", t: m.t, s: m.a, img: m.img, href: m.url }));
  const items = music.concat([
    ["objects", "AirPods Pro 2", "Apple"],
    ["objects", "MacBook Pro M4", "Apple"],
    ["objects", "iPhone 17 Pro, white", "Apple"],
    ["objects", "Apple Watch SE", "Apple"],
    ["objects", "French press", "IKEA"],
    ["tools", "Instinct", ""],
    ["tools", "Apple Music", "Apple", "things/img/apple-music.png"],
    ["tools", "Pixelmator Pro", "Apple", "things/img/pixelmator-pro.png"]
  ].map(a => ({ c: a[0], t: a[1], s: a[2], img: a[3] })));
  const labels = { all: "All", books: "Books", tools: "Tools", objects: "Objects", music: "Music" };
  const dots = { books: "var(--writing)", tools: "var(--project)", objects: "var(--work)", music: "#9bbbd0" };
  const filters = $("#filters");
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  grid.innerHTML = items.map((it, i) => {
    const tag = it.href ? `a href="${esc(it.href)}" target="_blank" rel="noopener" aria-label="${esc(it.t)} on Apple Music"` : "div";
    return `<${tag} class="tile" data-c="${it.c}" style="--dot:${dots[it.c]};animation-delay:${Math.min(i, 24) * 30}ms"><div class="art">${it.img ? `<img src="${esc(it.img)}" alt="${esc(it.t)}" ${i > 11 ? 'loading="lazy"' : ""}>` : `<em>${esc(it.t[0])}</em>`}${it.href ? "<i>↗</i>" : ""}</div><b>${esc(it.t)}</b><span>${esc(it.s)}</span></${it.href ? "a" : "div"}>`;
  }).join("");
  const cats = Object.keys(labels).filter(k => k === "all" || items.some(i => i.c === k));
  filters.innerHTML = cats.map(k => {
    const c = k === "all" ? items.length : items.filter(i => i.c === k).length;
    return `<button aria-pressed="false" data-f="${k}">${labels[k]}<small>${c}</small></button>`;
  }).join("");
  const apply = f => {
    if (!cats.includes(f)) f = "all";
    filters.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.f === f));
    let k = 0;
    grid.querySelectorAll(".tile").forEach(t => {
      const show = f === "all" || t.dataset.c === f;
      t.classList.toggle("hide", !show);
      if (show) { t.style.animation = "none"; t.offsetHeight; t.style.animation = ""; t.style.animationDelay = (Math.min(k++, 24) * 30) + "ms"; }
    });
  };
  filters.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    history.replaceState(null, "", b.dataset.f === "all" ? location.pathname : "#" + b.dataset.f);
    apply(b.dataset.f);
  });
  apply(location.hash.slice(1));
})();

/* two local times, ticking. Hover for the difference. */
(() => {
  const box = $("#clock");
  if (!box) return;
  const zones = [
    { n: "Canberra", tz: "Australia/Sydney" },
    { n: "Mumbai", tz: "Asia/Kolkata" }
  ];
  const off = tz => {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).formatToParts(new Date()).filter(x => x.type !== "literal").map(x => [x.type, +x.value]));
    return (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(Date.now() / 60000) * 60000) / 60000;
  };
  const gap = i => {
    const d = off(zones[i].tz) - off(zones[1 - i].tz);
    if (!d) return "same time as " + zones[1 - i].n;
    const a = Math.abs(d), h = Math.floor(a / 60), m = a % 60;
    return (h ? h + "h" : "") + (m ? (h ? " " : "") + m + "m" : "") + (d > 0 ? " ahead of " : " behind ") + zones[1 - i].n;
  };
  box.innerHTML = zones.map(z => `<button type="button"><span class="n">${z.n}</span><span class="t"></span></button>`).join('<span class="sep">·</span>');
  const btns = [...box.querySelectorAll("button")];
  const tick = () => zones.forEach((z, i) => {
    btns[i].querySelector(".t").textContent = new Intl.DateTimeFormat("en-GB", { timeZone: z.tz, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date());
  });
  tick(); setInterval(tick, 10000);
  btns.forEach((b, i) => {
    const n = b.querySelector(".n");
    const swap = text => { n.style.opacity = 0; setTimeout(() => { n.textContent = text; n.style.opacity = 1; }, 120); };
    b.addEventListener("pointerenter", () => swap(zones[i].n + ", " + gap(i)));
    b.addEventListener("pointerleave", () => swap(zones[i].n));
    b.addEventListener("focus", () => swap(zones[i].n + ", " + gap(i)));
    b.addEventListener("blur", () => swap(zones[i].n));
  });
})();

/* "currently" line: cycles through what I am reading, listening to and using.
   Entries marked sample are placeholders until the real list is added. */
(() => {
  const el = $("#currently");
  if (!el) return;
  const items = [
    { k: "Reading", v: "Book title", sample: true },
    { k: "Listening to", v: "Album title", sample: true },
    { k: "Using", v: "Tool name", sample: true }
  ];
  if (!items.length) return;
  let i = 0, hold = false;
  const html = it => `<span class="k">${it.k}</span><span class="v">${it.v}${it.sample ? "<small>sample</small>" : ""}</span>`;
  el.innerHTML = html(items[i]);
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const next = () => {
    if (hold) return;
    el.querySelector(".v").classList.add("out");
    setTimeout(() => {
      i = (i + 1) % items.length;
      el.innerHTML = html(items[i]);
      const nv = el.querySelector(".v"); nv.classList.add("out"); void nv.offsetWidth; nv.classList.remove("out");
    }, 450);
  };
  setInterval(next, 4200);
  el.addEventListener("pointerenter", () => hold = true);
  el.addEventListener("pointerleave", () => hold = false);
})();

/* footer: a generative field of lines across the full width, above a row of covers from my music */
(() => {
  const f = document.querySelector("footer");
  const s = [...document.scripts].find(x => /app\.js/.test(x.src));
  if (!f || !s) return;
  const base = s.src.replace(/app\.js.*$/, "");

  /* a sunrise over hills and water, drawn in coloured characters across the full width. The sun follows the cursor. */
  const pre = document.createElement("pre");
  pre.className = "flow"; pre.setAttribute("aria-hidden", "true");
  f.parentNode.appendChild(pre);
  const small = innerWidth < 720;
  const COLS = small ? 100 : 200, ROWS = small ? 22 : 30;
  pre.style.setProperty("--cols", COLS);
  const H0 = Math.round(ROWS * .66), SR = Math.round(ROWS * .27);
  const R = Math.random, hex = c => "#" + c.map(n => Math.max(0, Math.min(255, Math.round(n / 17) * 17)).toString(16).padStart(2, "0")).join("");
  const ph = [R() * 6.28, R() * 6.28, R() * 6.28, R() * 6.28, R() * 6.28];
  const mixc = (A, B, k) => A.map((v, n) => v + (B[n] - v) * k);
  const SUN_A = [255, 200, 40], SUN_B = [240, 90, 70];
  const render = (cx, t) => {
    const k = COLS / 200;
    const far = x => H0 - 2 - 2.6 * Math.sin(x / k * .03 + ph[0]) - 1.6 * Math.sin(x / k * .07 + ph[1]);
    const near = x => H0 + .2 - 3.1 * Math.sin(x / k * .021 + ph[2]) - 1.7 * Math.sin(x / k * .058 + ph[3]) - .8 * Math.sin(x / k * .14 + ph[4]);
    let out = "";
    for (let y = 0; y < ROWS; y++) {
      let run = "", cur = "";
      for (let x = 0; x < COLS; x++) {
        let ch = " ", col = null;
        const dx = (x - cx) / 2, dy = y - H0, d = Math.hypot(dx, dy);
        if (y <= H0 + 1 && y >= near(x)) { ch = ((x * 7 + y * 13) % 5 === 0) ? "%" : "#"; col = [38, 92, 70]; }
        else if (y <= H0 + 1 && y >= far(x)) { ch = ((x * 3 + y * 5) % 4 === 0) ? "=" : "+"; col = [120, 168, 138]; }
        else if (y <= H0 + 1 && d <= SR) { const q = d / SR; ch = q < .45 ? "@" : q < .75 ? "%" : "*"; col = mixc(SUN_A, SUN_B, q); }
        else if (y <= H0 + 1 && d > SR + 1 && d < SR + 6 && Math.abs(Math.sin(Math.atan2(dy, dx) * 9)) > .94) { ch = d < SR + 3 ? ":" : "."; col = [236, 170, 40]; }
        else if (y > H0 + 1) {
          const w = Math.sin(x / k * .33 + y * 1.9 + t * 1.5);
          if (Math.abs(dx) < (y - H0) * .9 + 1.5 && w > -.3) { ch = w > .4 ? "=" : "-"; col = mixc([240, 150, 60], [240, 90, 70], (y - H0) / (ROWS - H0)); }
          else if (w > .35) { ch = "~"; col = [90, 150, 225]; }
        } else if (y < H0 - SR - 3) {
          const cl = Math.sin(x / k * .09 + ph[0] * 2 + y * 2.1) + Math.sin(x / k * .21 + ph[3] + y);
          if (cl > 1.55 && y > 1 && y < H0 - SR - 4) { ch = "-"; col = [168, 196, 232]; }
        }
        const c = col ? hex(col) : "";
        if (c !== cur) { if (run) out += cur ? `<i style="color:${cur}">${run}</i>` : run; run = ""; cur = c; }
        run += ch;
      }
      if (run) out += cur ? `<i style="color:${cur}">${run}</i>` : run;
      out += y < ROWS - 1 ? "\n" : "";
    }
    pre.innerHTML = out;
  };
  const fit = () => { pre.style.fontSize = (document.documentElement.clientWidth / (COLS * .6)) + "px"; };
  fit(); addEventListener("resize", fit);
  let cx = COLS * (.3 + R() * .4), tgt = cx, raf = 0, t = 0;
  render(cx, 0);
  if (!matchMedia("(prefers-reduced-motion:reduce)").matches) {
    const step = () => { cx += (tgt - cx) * .1; t += .05; render(cx, t); raf = Math.abs(tgt - cx) > .3 ? requestAnimationFrame(step) : 0; };
    addEventListener("pointermove", e => { tgt = COLS * (.1 + .8 * e.clientX / innerWidth); if (!raf) raf = requestAnimationFrame(step); });
  }
})();

/* home: the circuit that capital travels. A hairline schematic with pulses of flow. */
(() => {
  const cv = $("#fig");
  if (!cv) return;
  const ctx = cv.getContext("2d");
  const INK = "rgba(27,26,24,.85)", SOFT = "rgba(27,26,24,.32)", BLUE = "#0071e3";
  let W = 0, H = 0, raf = 0, visible = true, t0 = performance.now();
  const rnd = n => Math.floor(Math.random() * n);
  const ys = [.16, .38, .62, .84];
  const outlier = rnd(4); let dead = rnd(4); if (dead === outlier) dead = (dead + 1) % 4;
  const P = (u, v) => [PAD + u * (W - 2 * PAD), PAD + v * (H - 2 * PAD)];
  let PAD = 28;
  const chamfer = (pts, r = 9) => {
    const out = [pts[0]];
    for (let i = 1; i < pts.length - 1; i++) {
      const a = pts[i - 1], b = pts[i], c = pts[i + 1];
      const d1 = Math.hypot(b[0] - a[0], b[1] - a[1]), d2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
      const k = Math.min(r, d1 / 2, d2 / 2);
      out.push([b[0] - (b[0] - a[0]) / d1 * k, b[1] - (b[1] - a[1]) / d1 * k]);
      out.push([b[0] + (c[0] - b[0]) / d2 * k, b[1] + (c[1] - b[1]) / d2 * k]);
    }
    out.push(pts[pts.length - 1]); return out;
  };
  const stroke = (pts, style, w, dash) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.strokeStyle = style; ctx.lineWidth = w; ctx.setLineDash(dash || []); ctx.stroke(); ctx.setLineDash([]); };
  const lengths = pts => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return L; };
  const at = (pts, L, s) => { s = Math.max(0, Math.min(L[L.length - 1] - .001, s)); let i = 1; while (L[i] < s) i++; const k = (s - L[i - 1]) / (L[i] - L[i - 1] || 1); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k]; };
  let geo = null;
  const build = () => {
    PAD = Math.max(22, W * .05);
    const lp = P(.06, .5), fl = P(.30, .5), fr = P(.40, .5), ret = P(.92, .5);
    const back = chamfer([ret, P(.96, .5), P(.96, .95), P(.06, .95), P(.06, .5)], 12);
    const branches = ys.map(y => ({
      y,
      out: chamfer([fr, P(.47, .5), P(.47, y), P(.64, y)], 10),
      tail: chamfer([P(.64, y), P(.82, y), P(.82, .5), ret], 10)
    }));
    geo = { lp, fl, fr, ret, back, branches, node: ys.map(y => P(.64, y)) };
    geo.routes = branches.map((b, i) => {
      const lead = [lp, fl], pts = i === dead ? lead.concat(b.out) : lead.concat(b.out, b.tail.slice(1), back.slice(1));
      const L = lengths(pts); return { pts, L, i };
    });
  };
  const size = () => { const dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); build(); };
  const label = (s, x, y, align = "left", c = INK) => { ctx.fillStyle = c; ctx.textAlign = align; ctx.font = "10px Inter, system-ui, sans-serif"; ctx.letterSpacing = ".08em"; ctx.lineWidth = 4; ctx.strokeStyle = "#fff"; ctx.strokeText(s, x, y); ctx.fillText(s, x, y); };
  const ring = (p, r, c = INK, w = 1.2) => { ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 7); ctx.fillStyle = "#fff"; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); };
  const draw = now => {
    ctx.clearRect(0, 0, W, H);
    const g = geo;
    /* traces */
    stroke([g.lp, g.fl], INK, 1.1);
    g.branches.forEach((b, i) => {
      const hot = i === outlier, gone = i === dead;
      stroke(b.out, hot ? BLUE : INK, hot ? 1.8 : 1);
      stroke(b.tail, hot ? BLUE : SOFT, hot ? 2 : .9, gone ? [3, 4] : null);
    });
    stroke(g.back, BLUE, 1.2);
    /* arrowhead into LPs */
    const a = g.lp; ctx.beginPath(); ctx.moveTo(a[0] - 4, a[1] + 14); ctx.lineTo(a[0], a[1] + 8); ctx.lineTo(a[0] + 4, a[1] + 14); ctx.strokeStyle = BLUE; ctx.lineWidth = 1.2; ctx.stroke();
    /* fund block */
    ctx.beginPath(); ctx.rect(g.fl[0], g.fl[1] - (H - 2 * PAD) * .12, g.fr[0] - g.fl[0], (H - 2 * PAD) * .24); ctx.fillStyle = "#fff"; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke();
    label("FUND", (g.fl[0] + g.fr[0]) / 2, g.fl[1] + 3.5, "center");
    /* nodes */
    ring(g.lp, 5);
    g.node.forEach((p, i) => ring(p, 5, i === outlier ? BLUE : INK, i === outlier ? 1.8 : 1.2));
    ring(g.ret, 5);
    /* labels */
    label("LIMITED PARTNERS", g.lp[0] - 6, g.lp[1] - 16, "left");
    label("PORTFOLIO", g.node[0][0], g.node[0][1] - 16, "center");
    label("RETURNS", g.ret[0], g.ret[1] - 16, "center");
    label("DISTRIBUTIONS", P(.5, .95)[0], g.back[g.back.length - 2][1] - 8, "center", BLUE);
    label("OUTLIER", g.node[outlier][0], g.node[outlier][1] - 13, "center", BLUE);
    label("WRITTEN OFF", g.node[dead][0], g.node[dead][1] - 13, "center", "rgba(27,26,24,.55)");
    /* pulses of flow */
    if (now !== undefined) {
      const el = (now - t0) / 1000;
      g.routes.forEach(r => {
        const total = r.L[r.L.length - 1], hot = r.i === outlier, n = hot ? 7 : 3, v = hot ? 95 : 70;
        for (let k = 0; k < n; k++) {
          const s = (el * v + k * total / n) % total;
          const p = at(r.pts, r.L, s), q = at(r.pts, r.L, s - 12);
          ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(p[0], p[1]);
          ctx.strokeStyle = hot ? "rgba(0,113,227,.95)" : "rgba(27,26,24,.55)"; ctx.lineWidth = hot ? 2.2 : 1.4; ctx.lineCap = "round"; ctx.stroke(); ctx.lineCap = "butt";
        }
      });
    }
  };
  const loop = now => { draw(now); raf = visible ? requestAnimationFrame(loop) : 0; };
  size(); draw();
  addEventListener("resize", () => { size(); draw(); });
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  new IntersectionObserver(en => { visible = en[0].isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop); }).observe(cv);
  raf = requestAnimationFrame(loop);
})();
