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
  const onHome = document.body.hasAttribute("data-home"), onThings = !!$("#grid");
  const base = s.src.replace(/app\.js.*$/, "");

  /* a sunrise over hills and water, drawn in coloured characters across the full width. The sun follows the cursor. */
  const pre = document.createElement("pre");
  pre.className = "flow"; pre.setAttribute("aria-hidden", "true");
  f.parentNode.insertBefore(pre, f);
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
      out += "\n";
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

  /* the cover strip (not on home or Things) */
  if (onHome || onThings) return;
  const wrap = document.createElement("div");
  wrap.className = "covers-foot";
  wrap.innerHTML = '<div class="strip" id="strip"></div><div class="strip-cap"><span>Covers from my music: hover to swap, click to open on Apple Music.</span><a href="' + base + 'things.html#music">All music ↗</a></div>';
  f.parentNode.insertBefore(wrap, f);
  const build = () => {
    const m = (window.MUSIC || []).filter(x => x.img);
    if (!m.length) return;
    const strip = wrap.querySelector(".strip"), N2 = innerWidth < 720 ? 8 : 12;
    strip.style.setProperty("--n", N2);
    const order = m.map((_, i) => i).sort(() => Math.random() - .5);
    const shown = order.slice(0, N2), pool = order.slice(N2);
    const esc = t => t.replace(/"/g, "&quot;");
    strip.innerHTML = shown.map(i => `<button type="button" aria-label="${esc(m[i].t)} on Apple Music"><img src="${base}${m[i].img}" alt=""><img class="off" alt=""></button>`).join("");
    [...strip.children].forEach((b, k) => {
      let cur = shown[k];
      b.addEventListener("click", () => window.open(m[cur].url, "_blank", "noopener"));
      b.addEventListener("pointerenter", () => {
        if (!pool.length) return;
        const next = pool.shift(); pool.push(cur);
        const im = b.querySelectorAll("img");
        im[1].src = base + m[next].img; im[1].classList.remove("off");
        setTimeout(() => { im[0].src = base + m[next].img; im[1].classList.add("off"); cur = next; b.setAttribute("aria-label", m[next].t + " on Apple Music"); }, 520);
      });
    });
  };
  if (window.MUSIC) build();
  else { const sc = document.createElement("script"); sc.src = base + "things/music.js?v=4"; sc.onload = build; document.head.appendChild(sc); }
})();

