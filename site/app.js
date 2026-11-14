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

  /* Hokusai's The Great Wave off Kanagawa (1831, public domain), redrawn in coloured characters across the full width. */
  const pre = document.createElement("pre");
  pre.className = "flow"; pre.setAttribute("aria-hidden", "true");
  f.parentNode.appendChild(pre);
  const hex = c => "#" + c.map(n => Math.max(0, Math.min(255, Math.round(n / 17) * 17)).toString(16).padStart(2, "0")).join("");
  /* the print uses few colours, so each cell takes the nearest one and its own character */
  const PAL = [
    [[236, 220, 184], " ", null],              /* cream sky, left white */
    [[250, 246, 236], " ", null],              /* white foam */
    [[170, 206, 224], ":", [120, 176, 208]],   /* pale blue */
    [[96, 150, 192], "+", [64, 120, 176]],     /* light blue */
    [[40, 90, 152], "%", [28, 76, 144]],       /* mid blue */
    [[14, 40, 100], "@", [10, 32, 92]],        /* indigo */
    [[150, 140, 132], "-", [124, 116, 110]],   /* grey haze */
    [[226, 180, 138], "=", [208, 148, 104]],   /* boats */
    [[26, 30, 46], "#", [20, 24, 40]]          /* ink */
  ];
  const fit = () => { pre.style.fontSize = (document.documentElement.clientWidth / (COLS * .6)) + "px"; };
  const small = innerWidth < 720;
  const COLS = small ? 150 : 320;
  const img = new Image();
  img.onload = () => {
    const ROWS = Math.round(COLS * (img.naturalHeight / img.naturalWidth) / 1.833);
    const cv = document.createElement("canvas"); cv.width = COLS; cv.height = ROWS;
    const cx = cv.getContext("2d", { willReadFrequently: true });
    cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = "high";
    cx.drawImage(img, 0, 0, COLS, ROWS);
    const px0 = cx.getImageData(0, 0, COLS, ROWS).data, px = new Float32Array(px0.length);
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {          /* sharpen so the thin ink lines of the crest survive the downsizing */
      const p = (y * COLS + x) * 4;
      for (let c = 0; c < 3; c++) {
        let s = 0, n = 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx, yy = y + dy;
          if (xx >= 0 && yy >= 0 && xx < COLS && yy < ROWS) { s += px0[(yy * COLS + xx) * 4 + c]; n++; }
        }
        px[p + c] = px0[p + c] + 1.0 * (px0[p + c] - s / n);
      }
    }
    let out = "";
    for (let y = 0; y < ROWS; y++) {
      let run = "", cur = "";
      for (let x = 0; x < COLS; x++) {
        const p = (y * COLS + x) * 4;
        let r = px[p], g = px[p + 1], b = px[p + 2];
        let best = 0, bd = 1e9;
        for (let n = 0; n < PAL.length; n++) {
          const c = PAL[n][0], d = (r - c[0]) ** 2 * .9 + (g - c[1]) ** 2 * 1.2 + (b - c[2]) ** 2;
          if (d < bd) { bd = d; best = n; }
        }
        const ch = PAL[best][1], col = PAL[best][2] ? hex(PAL[best][2]) : "";
        if (col !== cur) { if (run) out += cur ? `<i style="color:${cur}">${run}</i>` : run; run = ""; cur = col; }
        run += ch;
      }
      if (run) out += cur ? `<i style="color:${cur}">${run}</i>` : run;
      out += y < ROWS - 1 ? "\n" : "";
    }
    pre.innerHTML = out;
  };
  img.src = base + "img/wave.jpg";
  fit(); addEventListener("resize", fit);
})();

/* home: the question nearest the middle of the screen comes into focus as you read down */
(() => {
  const list = $("#qs");
  if (!list) return;
  const rows = [...list.querySelectorAll(".q")];
  let tick = false;
  const focus = () => {
    tick = false;
    const mid = innerHeight * .55; let best = null, bd = 1e9;
    rows.forEach(r => { const b = r.getBoundingClientRect(), d = Math.abs((b.top + b.bottom) / 2 - mid); if (d < bd) { bd = d; best = r; } });
    rows.forEach(r => r.classList.toggle("on", r === best && bd < innerHeight * .4));
  };
  const req = () => { if (!tick) { tick = true; requestAnimationFrame(focus); } };
  addEventListener("scroll", req, { passive: true }); addEventListener("resize", req);
  focus();
})();

/* home: the index previews each section beside the cursor, with a little spring in it */
(() => {
  const idx = $("#idx"), pv = $("#pv");
  if (!idx || !pv || !matchMedia("(hover:hover) and (pointer:fine)").matches) return;
  let x = 0, y = 0, tx = 0, ty = 0, raf = 0, shown = false, s = .9, ts = .9;
  const loop = () => {
    x += (tx - x) * .2; y += (ty - y) * .2; s += (ts - s) * .18;
    pv.style.transform = `translate(${x}px,${y}px) scale(${s.toFixed(3)}) rotate(${((tx - x) * .04).toFixed(2)}deg)`;
    raf = (Math.abs(tx - x) > .3 || Math.abs(ty - y) > .3 || Math.abs(ts - s) > .002) ? requestAnimationFrame(loop) : 0;
  };
  const move = e => {
    tx = Math.min(innerWidth - pv.offsetWidth - 16, e.clientX + 28); ty = Math.min(innerHeight - pv.offsetHeight - 16, e.clientY - pv.offsetHeight / 2);
    if (!shown) { x = tx; y = ty; }
    if (!raf) raf = requestAnimationFrame(loop);
  };
  idx.querySelectorAll("a").forEach(a => {
    a.addEventListener("pointerenter", e => {
      pv.style.background = a.dataset.bg; pv.querySelector("b").textContent = a.dataset.t; pv.querySelector("span").textContent = a.dataset.s;
      move(e); shown = true; ts = 1; pv.classList.add("show"); if (!raf) raf = requestAnimationFrame(loop);
    });
    a.addEventListener("pointermove", move);
    a.addEventListener("pointerleave", () => { shown = false; ts = .9; pv.classList.remove("show"); if (!raf) raf = requestAnimationFrame(loop); });
  });
})();

/* home: jelly objects you can pick up, throw and watch bounce */
(() => {
  const host = $("#jellies"), hero = $("#hero");
  if (!host || !hero) return;
  const variant = hero.dataset.variant || "1";
  const ids = [0];
  const GLOSS = variant === "1" ? .22 : .12;
  const gradient = (id, c1, c2) => `<linearGradient id="g${id}" x1=".15" y1=".05" x2=".85" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`;
  const shapes = {
    cap: '<path d="M50 14 96 36 50 58 4 36Z" stroke-linejoin="round" stroke-width="5" stroke="currentColor"/><path d="M22 50V70C22 84 78 84 78 70V50L50 64Z"/>',
    chart: '<rect x="10" y="58" width="22" height="32" rx="7"/><rect x="39" y="38" width="22" height="52" rx="7"/><rect x="68" y="12" width="22" height="78" rx="7"/>',
    iphone: '<rect x="25" y="4" width="50" height="92" rx="14"/>',
    airpod: '<circle cx="40" cy="34" r="25"/><path d="M52 40 72 46 64 91Q62 98 55 96 48 94 50 87Z"/>',
    tower: '<path d="M49 3H51L52.5 30H47.5Z"/><ellipse cx="50" cy="30" rx="16" ry="7"/><ellipse cx="50" cy="42" rx="26" ry="10"/><path d="M44 50H56L58 97H42Z"/>',
    press: '<rect x="20" y="34" width="54" height="58" rx="9"/><rect x="16" y="26" width="62" height="12" rx="6"/><rect x="44" y="6" width="6" height="22" rx="3"/><circle cx="47" cy="8" r="7"/><path d="M74 46H86Q96 46 96 57V68Q96 79 86 79H74V72H85Q89 72 89 68V57Q89 53 85 53H74Z"/>',
    vinyl: '<circle cx="50" cy="50" r="42"/>',
    laptop: '<rect x="14" y="16" width="72" height="52" rx="7"/><path d="M4 71H96L92 80Q91 85 86 85H14Q9 85 8 80Z"/>'
  };
  const extras = {
    cap: '<path d="M88 40V68" stroke="#e7b53a" stroke-width="4" stroke-linecap="round"/><circle cx="88" cy="70" r="5" fill="#e7b53a"/><path d="M50 14 96 36 50 58 4 36Z" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="2"/>',
    chart: '<path d="M16 46 42 26 58 34 86 6" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
    iphone: '<rect x="31" y="10" width="38" height="26" rx="9" fill="#2a2c31"/><circle cx="41" cy="19" r="4.6" fill="#555a63"/><circle cx="59" cy="19" r="4.6" fill="#555a63"/><circle cx="50" cy="28" r="4.6" fill="#555a63"/><circle cx="40" cy="19" r="1.6" fill="#9aa0ab"/><circle cx="58" cy="19" r="1.6" fill="#9aa0ab"/><circle cx="49" cy="28" r="1.6" fill="#9aa0ab"/>',
    airpod: '<circle cx="29" cy="40" r="8" fill="#c9ccd3"/><circle cx="29" cy="40" r="4" fill="#2a2c31"/>',
    tower: '<g stroke="#fff" stroke-opacity=".45" stroke-width="1.4"><path d="M30 42H70"/><path d="M36 36 64 48"/></g>',
    press: '<rect x="20" y="58" width="54" height="34" rx="9" fill="#5a3320"/><rect x="16" y="26" width="62" height="12" rx="6" fill="#c9ccd3"/><rect x="44" y="6" width="6" height="22" rx="3" fill="#8e929b"/><circle cx="47" cy="8" r="7" fill="#1b1a18"/>',
    vinyl: '<g fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="1.4"><circle cx="50" cy="50" r="36"/><circle cx="50" cy="50" r="30"/><circle cx="50" cy="50" r="24"/></g><circle cx="50" cy="50" r="13" fill="#e8553d"/><circle cx="50" cy="50" r="2.6" fill="#fff"/>',
    laptop: '<rect x="19" y="21" width="62" height="42" rx="4" fill="#15161b"/><rect x="19" y="21" width="62" height="42" rx="4" fill="url(#wp)" opacity=".9"/><path d="M4 71H96" stroke="#fff" stroke-opacity=".5" stroke-width="1"/>'
  };
  const make = (shape, c1, c2) => {
    const id = ids[0]++;
    const els = shapes[shape];
    const wp = shape === "laptop" ? '<linearGradient id="wp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a5cff"/><stop offset="1" stop-color="#ff7a59"/></linearGradient>' : "";
    return `<svg viewBox="0 0 100 100" style="color:${c2};filter:drop-shadow(0 12px 10px rgba(0,0,0,.2))"><defs>${wp}${gradient(id, c1, c2)}<clipPath id="c${id}">${els}</clipPath><filter id="b${id}"><feGaussianBlur stdDeviation="2.4"/></filter></defs>
      <g fill="url(#g${id})">${els}</g>
      <g clip-path="url(#c${id})">${extras[shape] || ""}
        <g fill="none" stroke="#000" stroke-opacity=".16" stroke-width="7">${els.replace(/fill="[^"]*"/g, "")}</g>
        <ellipse cx="34" cy="26" rx="21" ry="9" fill="#fff" opacity="${GLOSS}" filter="url(#b${id})" transform="rotate(-28 34 26)"/>
      </g></svg>`;
  };
  const SPECS = {
    "1": [["cap", "#4b5578", "#12172a", 46, 30, -12],
    ["chart", "#7be0a4", "#0f9d58", 54, 32, 8],
    ["airpod", "#ffffff", "#c9ccd3", 44, 49, 14],
    ["iphone", "#ffffff", "#cfd2d9", 50, 50, -8],
    ["vinyl", "#4a4a4a", "#0b0b0b", 56, 52, 10],
    ["tower", "#fff1d6", "#d3b98c", 50, 70, 0],
    ["press", "#d6edfa", "#7fb6d8", 43, 68, -10],
    ["laptop", "#f1f2f5", "#aeb2bb", 57, 70, 6]],
    "2": [["cap", "#4b5578", "#12172a", 9, 72, -6],
    ["chart", "#7be0a4", "#0f9d58", 20, 72, 8],
    ["airpod", "#ffffff", "#c9ccd3", 31, 72, -4],
    ["iphone", "#ffffff", "#cfd2d9", 42, 72, 6],
    ["vinyl", "#4a4a4a", "#0b0b0b", 53, 72, -8],
    ["tower", "#fff1d6", "#d3b98c", 64, 72, 4],
    ["press", "#d6edfa", "#7fb6d8", 75, 72, -6],
    ["laptop", "#f1f2f5", "#aeb2bb", 86, 72, 8]],
    "3": [["cap", "#4b5578", "#12172a", 62, 24, -10],
    ["chart", "#7be0a4", "#0f9d58", 74, 30, 8],
    ["airpod", "#ffffff", "#c9ccd3", 83, 22, -6],
    ["iphone", "#ffffff", "#cfd2d9", 66, 44, 12],
    ["vinyl", "#4a4a4a", "#0b0b0b", 78, 50, -8],
    ["tower", "#fff1d6", "#d3b98c", 60, 64, 6],
    ["press", "#d6edfa", "#7fb6d8", 72, 68, -12],
    ["laptop", "#f1f2f5", "#aeb2bb", 84, 62, 10]]
  };
  const spec = SPECS[variant] || SPECS["1"];

  const items = spec.map((s, i) => {
    const el = document.createElement("div");
    el.className = "jelly";
    el.innerHTML = make(s[0], s[1], s[2]);
    el.style.left = s[3] + "%"; el.style.top = s[4] + "%";
    el.style.setProperty("--r", s[5] + "deg"); el.style.setProperty("--d", (-i * .8) + "s");
    el.style.marginLeft = variant === "1" ? "-4.2vw" : "-2.5vw";
    host.appendChild(el);
    return { el, x: 0, y: 0, vx: 0, vy: 0, held: false, r: s[5] };
  });
  /* the text on the page is solid: objects slide around it instead of over it */
  const obstacles = () => [...hero.querySelectorAll(".word span, header .mark, header nav a, header .pill, .c-bl, .c-br, .stmt")]
    .map(e => e.getBoundingClientRect()).filter(r => r.width > 2 && r.height > 2)
    .map(r => ({ l: r.left - 4, t: r.top - 4, r: r.right + 4, b: r.bottom + 4 }));
  const boxOf = o => {
    const hr = host.getBoundingClientRect(), w = o.el.offsetWidth, ins = w * .1, s = w * .8;
    const l = hr.left + o.el.offsetLeft + o.x + ins, t = hr.top + o.el.offsetTop + o.y + ins;
    return { l, t, r: l + s, b: t + s };
  };
  const collide = (o, bounce) => {
    for (let pass = 0; pass < 2; pass++) {
      for (const ob of obstacles()) {
        const b = boxOf(o);
        const ox = Math.min(b.r, ob.r) - Math.max(b.l, ob.l), oy = Math.min(b.b, ob.b) - Math.max(b.t, ob.t);
        if (ox <= 0 || oy <= 0) continue;
        if (ox < oy) { const dir = (b.l + b.r) / 2 < (ob.l + ob.r) / 2 ? -1 : 1; o.x += dir * ox; if (bounce) o.vx = Math.abs(o.vx) * .5 * dir; }
        else { const dir = (b.t + b.b) / 2 < (ob.t + ob.b) / 2 ? -1 : 1; o.y += dir * oy; if (bounce) o.vy = Math.abs(o.vy) * .45 * dir; }
      }
    }
  };
  const apply = o => { o.el.style.setProperty("--x", o.x + "px"); o.el.style.setProperty("--y", o.y + "px"); o.el.style.setProperty("--r", o.r + "deg"); };
  let raf = 0, last = 0;
  const bounds = o => {
    const hr = hero.getBoundingClientRect(), er = o.el.getBoundingClientRect();
    const baseL = er.left - o.x, baseT = er.top - o.y;
    const floorY = variant === "2" ? hr.top + hr.height * .84 : hr.bottom - 6;
    return { minX: hr.left + 6 - baseL, maxX: hr.right - 6 - er.width - baseL, minY: hr.top + 6 - baseT, maxY: floorY - er.height - baseT };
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
      collide(o, true);
      apply(o); moving = true;
    });
    last = moving ? ts : 0;
    raf = moving ? requestAnimationFrame(tick) : 0;
  };
  const settle = () => items.forEach(o => { collide(o, false); apply(o); });
  settle(); addEventListener("resize", settle);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(settle);
  addEventListener("load", settle);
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
      collide(o, false);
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


/* hover previews for the home page lines */
(() => {
  const bind = (linkId, cardId) => {
    const link = $("#" + linkId), card = $("#" + cardId);
    if (!link || !card) return;
    let x = 0, y = 0, cx = 0, cy = 0, on = false, raf;
    const place = () => {
      const w = card.offsetWidth, h = card.offsetHeight;
      const tx = Math.max(12, Math.min(innerWidth - w - 12, x - w / 2));
      const ty = Math.min(innerHeight - h - 12, y + 26);
      cx += (tx - cx) * .2; cy += (ty - cy) * .2;
      card.style.left = cx + "px"; card.style.top = cy + "px";
      if (on) raf = requestAnimationFrame(place);
    };
    link.addEventListener("pointerenter", e => {
      if (e.pointerType === "touch") return;
      x = e.clientX; y = e.clientY;
      if (!on) { cx = x - card.offsetWidth / 2; cy = y + 26; }
      on = true; card.classList.add("show"); cancelAnimationFrame(raf); place();
    });
    link.addEventListener("pointermove", e => { x = e.clientX; y = e.clientY; });
    link.addEventListener("pointerleave", () => { on = false; card.classList.remove("show"); });
  };
  bind("sv", "svp"); bind("anu", "anup");
})();
