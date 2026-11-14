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


/* home: jelly objects you can pick up, throw and watch bounce */
(() => {
  const host = $("#jellies"), hero = $("#hero");
  if (!host || !hero) return;
  const ids = [0];
  const gradient = (id, c1, c2) => `<linearGradient id="g${id}" x1=".15" y1=".05" x2=".85" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`;
  const shapes = {
    heart: '<path d="M50 90C8 60 4 32 22 19 37 9 50 21 50 30 50 21 63 9 78 19 96 32 92 60 50 90Z"/>',
    star: '<path d="M50 8 61 38 93 38 67 57 77 89 50 70 23 89 33 57 7 38 39 38Z" stroke-linejoin="round" stroke-width="6" stroke="currentColor"/>',
    globe: '<circle cx="50" cy="50" r="42"/>',
    vinyl: '<circle cx="50" cy="50" r="42"/>',
    flower: '<g><circle cx="50" cy="22" r="20"/><circle cx="76" cy="41" r="20"/><circle cx="66" cy="72" r="20"/><circle cx="34" cy="72" r="20"/><circle cx="24" cy="41" r="20"/><circle cx="50" cy="50" r="20"/></g>',
    bean: '<path d="M30 14C54 6 86 22 86 52 86 84 52 94 34 82 14 70 22 52 36 46 50 40 38 28 22 28 12 28 14 17 30 14Z"/>'
  };
  const extras = {
    globe: '<g fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2"><ellipse cx="50" cy="50" rx="18" ry="42"/><path d="M8 50H92M14 30H86M14 70H86"/></g>',
    vinyl: '<g fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="1.4"><circle cx="50" cy="50" r="36"/><circle cx="50" cy="50" r="30"/><circle cx="50" cy="50" r="24"/></g><circle cx="50" cy="50" r="13" fill="#e8553d"/><circle cx="50" cy="50" r="2.6" fill="#fff"/>',
    flower: '<circle cx="50" cy="50" r="9" fill="#fff" fill-opacity=".55"/>'
  };
  const make = (shape, c1, c2) => {
    const id = ids[0]++;
    const els = shapes[shape];
    return `<svg viewBox="0 0 100 100" style="color:${c2};filter:drop-shadow(0 12px 10px rgba(0,0,0,.2))"><defs>${gradient(id, c1, c2)}<clipPath id="c${id}">${els}</clipPath><filter id="b${id}"><feGaussianBlur stdDeviation="2.4"/></filter></defs>
      <g fill="url(#g${id})">${els}</g>
      <g clip-path="url(#c${id})">${extras[shape] || ""}
        <g fill="none" stroke="#000" stroke-opacity=".2" stroke-width="8">${els.replace(/fill="[^"]*"/g, "")}</g>
        <ellipse cx="34" cy="27" rx="21" ry="9" fill="#fff" opacity=".7" filter="url(#b${id})" transform="rotate(-28 34 27)"/>
        <ellipse cx="70" cy="80" rx="14" ry="5" fill="#fff" opacity=".22" filter="url(#b${id})" transform="rotate(-28 70 80)"/>
      </g></svg>`;
  };
  const spec = [
    ["heart", "#ff8fa8", "#e0264f", 47, 33, -12],
    ["vinyl", "#4a4a4a", "#0b0b0b", 40, 56, 8],
    ["flower", "#ffe27a", "#f0a30a", 52, 58, 14],
    ["globe", "#8fc2ff", "#2560d6", 59, 40, -6],
    ["star", "#9be8b0", "#17a05a", 45, 70, 10],
    ["bean", "#d9b8ff", "#8a4fe0", 57, 72, -16]
  ];
  const items = spec.map((s, i) => {
    const el = document.createElement("div");
    el.className = "jelly";
    el.innerHTML = make(s[0], s[1], s[2]);
    el.style.left = s[3] + "%"; el.style.top = s[4] + "%";
    el.style.setProperty("--r", s[5] + "deg"); el.style.setProperty("--d", (-i * .8) + "s");
    el.style.marginLeft = "-5.5vw";
    host.appendChild(el);
    return { el, x: 0, y: 0, vx: 0, vy: 0, held: false, r: s[5] };
  });
  const apply = o => { o.el.style.setProperty("--x", o.x + "px"); o.el.style.setProperty("--y", o.y + "px"); o.el.style.setProperty("--r", o.r + "deg"); };
  let raf = 0, last = 0;
  const bounds = o => {
    const hr = hero.getBoundingClientRect(), er = o.el.getBoundingClientRect();
    const baseL = er.left - o.x, baseT = er.top - o.y;
    return { minX: hr.left + 6 - baseL, maxX: hr.right - 6 - er.width - baseL, minY: hr.top + 6 - baseT, maxY: hr.bottom - 6 - er.height - baseT };
  };
  const tick = ts => {
    const dt = Math.min(32, ts - (last || ts)) / 16.7; last = ts;
    let moving = false;
    items.forEach(o => {
      if (o.held) return;
      if (Math.abs(o.vx) < .05 && Math.abs(o.vy) < .05) { o.vx = o.vy = 0; return; }
      const b = bounds(o);
      o.x += o.vx * dt; o.y += o.vy * dt;
      if (o.x < b.minX) { o.x = b.minX; o.vx *= -.6; }
      if (o.x > b.maxX) { o.x = b.maxX; o.vx *= -.6; }
      if (o.y < b.minY) { o.y = b.minY; o.vy *= -.6; }
      if (o.y > b.maxY) { o.y = b.maxY; o.vy *= -.6; o.vx *= .9; }
      o.vx *= Math.pow(.965, dt); o.vy = o.vy * Math.pow(.965, dt) + .28 * dt * (o.y < b.maxY ? 1 : 0);
      o.r += o.vx * .6 * dt;
      apply(o); moving = true;
    });
    last = moving ? ts : 0;
    raf = moving ? requestAnimationFrame(tick) : 0;
  };
  const hint = hero.querySelector(".hint-drag");
  items.forEach(o => {
    let px, py, hist = [];
    o.el.addEventListener("pointerdown", e => {
      o.el.setPointerCapture(e.pointerId); o.held = true; o.el.classList.add("drag");
      px = e.clientX; py = e.clientY; hist = []; o.vx = o.vy = 0;
      if (hint) hint.classList.add("gone");
    });
    o.el.addEventListener("pointermove", e => {
      if (!o.held) return;
      const dx = e.clientX - px, dy = e.clientY - py; px = e.clientX; py = e.clientY;
      o.x += dx; o.y += dy; hist.push([performance.now(), dx, dy]); if (hist.length > 5) hist.shift();
      apply(o);
    });
    const up = () => {
      if (!o.held) return;
      o.held = false; o.el.classList.remove("drag");
      const now = performance.now(), rec = hist.filter(h => now - h[0] < 90);
      o.vx = rec.reduce((s, h) => s + h[1], 0) / Math.max(1, rec.length);
      o.vy = rec.reduce((s, h) => s + h[2], 0) / Math.max(1, rec.length);
      if (!raf) raf = requestAnimationFrame(tick);
    };
    o.el.addEventListener("pointerup", up); o.el.addEventListener("pointercancel", up);
  });
})();
