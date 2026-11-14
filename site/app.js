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
  const music = (window.MUSIC || []).map(m => ({ c: "music", t: m.t, s: m.a, img: m.img, href: m.url }));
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

/* footer: the Telstra Tower photo redrawn in coloured characters, above a row of covers from my music */
(() => {
  const f = document.querySelector("footer");
  const s = [...document.scripts].find(x => /app\.js/.test(x.src));
  if (!f || !s || $("#grid")) return;
  const base = s.src.replace(/app\.js.*$/, "");
  const art = document.createElement("pre");
  art.className = "tower"; art.setAttribute("aria-hidden", "true");
  const wrap = document.createElement("div");
  wrap.className = "covers-foot";
  wrap.innerHTML = '<div class="strip" id="strip"></div><div class="strip-cap"><span>Canberra. Covers from my music: hover to swap, click to open on Apple Music.</span><a href="' + base + 'things.html#music">All music ↗</a></div>';
  f.parentNode.insertBefore(art, f);
  fetch(base + "footer-art.json").then(r => r.json()).then(d => {
    art.innerHTML = d.html;
    const fit = () => { art.style.fontSize = (Math.min(art.parentNode.clientWidth, 440) / (d.cols * .6)) + "px"; };
    fit(); addEventListener("resize", fit);
  }).catch(() => art.remove());
  f.parentNode.insertBefore(wrap, f);
  const build = () => {
    const m = (window.MUSIC || []).filter(x => x.img);
    if (!m.length) return;
    const strip = wrap.querySelector(".strip"), N = innerWidth < 720 ? 8 : 12;
    strip.style.setProperty("--n", N);
    const order = m.map((_, i) => i).sort(() => Math.random() - .5);
    const shown = order.slice(0, N), pool = order.slice(N);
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
  else { const sc = document.createElement("script"); sc.src = base + "things/music.js?v=1"; sc.onload = build; document.head.appendChild(sc); }
})();

/* name: each letter's weight follows the cursor, with one sweep on load */
(() => {
  const el = $("#name");
  if (!el) return;
  const text = el.textContent;
  el.innerHTML = [...text].map(ch => ch === " " ? '<span style="width:.28em"> </span>' : `<span>${ch}</span>`).join("");
  const L = [...el.querySelectorAll("span")];
  const BASE = 500, LO = 300, HI = 800;
  const set = (i, w) => { L[i].style.fontWeight = Math.round(w); };
  L.forEach((_, i) => set(i, BASE));
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  let t0 = null;
  const sweep = ts => {
    if (t0 === null) t0 = ts;
    const p = (ts - t0) / 1400;
    if (p > 1.6) { L.forEach((_, i) => set(i, BASE)); return; }
    L.forEach((_, i) => { const x = i / L.length, d = Math.abs(x - (p - .3)); set(i, BASE + (HI - BASE) * Math.max(0, 1 - d * 5) * .8); });
    requestAnimationFrame(sweep);
  };
  setTimeout(() => requestAnimationFrame(sweep), 500);
  if (!matchMedia("(hover:hover) and (pointer:fine)").matches) return;
  let mx = null, my = null, raf = 0, cur = L.map(() => BASE);
  const frame = () => {
    raf = 0; let moving = false;
    L.forEach((s, i) => {
      const r = s.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const d = mx === null ? 1e9 : Math.hypot(mx - cx, (my - cy) * .6);
      const target = mx === null ? BASE : BASE + (HI - BASE) * Math.exp(-Math.pow(d / 130, 2)) - (BASE - LO) * (1 - Math.exp(-Math.pow(d / 130, 2))) * 0 ;
      cur[i] += (target - cur[i]) * .18;
      if (Math.abs(target - cur[i]) > .6) moving = true;
      set(i, cur[i]);
    });
    if (moving) raf = requestAnimationFrame(frame);
  };
  addEventListener("pointermove", e => { mx = e.clientX; my = e.clientY; if (!raf) raf = requestAnimationFrame(frame); });
  document.addEventListener("pointerleave", () => { mx = null; if (!raf) raf = requestAnimationFrame(frame); });
})();
