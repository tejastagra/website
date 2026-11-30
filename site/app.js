const $ = s => document.querySelector(s);

/* email pill: click copies the address, the text rolls up to "Email copied" in blue, then rolls back */
(() => {
  const p = $("#copy");
  if (!p) return;
  const addr = p.querySelector(".addr");
  const roll = document.createElement("span"); roll.className = "roll";
  addr.replaceWith(roll);
  const msg = document.createElement("span"); msg.className = "msg"; msg.textContent = "Email copied";
  roll.append(addr, msg);
  let t;
  p.addEventListener("click", async () => {
    const email = p.dataset.email;
    /* phones and tablets: open the mail app instead of copying */
    if (matchMedia("(max-width:720px), (pointer:coarse)").matches) { location.href = "mailto:" + email; return; }
    try { await navigator.clipboard.writeText(email); }
    catch (e) { const r = document.createRange(); r.selectNodeContents(addr); const s = getSelection(); s.removeAllRanges(); s.addRange(r); try { document.execCommand("copy"); } catch (_) {} s.removeAllRanges(); }
    p.classList.add("done"); p.setAttribute("aria-label", "Email copied");
    clearTimeout(t); t = setTimeout(() => { p.classList.remove("done"); p.setAttribute("aria-label", "Copy email address"); }, 1050);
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
    // THINGS-START (managed by tools/add_thing.py)
    ["objects", "AirPods Pro 3", "Apple", "things/img/airpods-pro-3.jpg", "https://www.apple.com/airpods-pro/"],
    ["objects", "MacBook Pro M4", "Apple", "things/img/macbook-pro-m4.jpg", "https://www.apple.com/macbook-pro/"],
    ["objects", "iPhone 17 Pro", "Apple", "things/img/iphone-17-pro.jpg", "https://www.apple.com/iphone-17-pro/"],
    ["objects", "Apple Watch SE", "Apple", "things/img/apple-watch-se.jpg", "https://www.apple.com/apple-watch-se/"],
    ["objects", "French press", "IKEA", "things/img/french-press.jpg", "https://www.ikea.com/au/en/p/upphetta-coffee-tea-maker-glass-stainless-steel-80241388/"],
    ["tools", "Instinct", "Personal assistant", "things/img/instinct.jpg", "https://instinct.com"],
    ["tools", "Apple Music", "Music streaming", "things/img/apple-music.jpg", "https://www.apple.com/apple-music/"],
    ["tools", "Pixelmator Pro", "Image editor", "things/img/pixelmator-pro.jpg", "https://www.pixelmator.com/pro/"],
    ["books", "Steve Jobs", "Patricia Lakin", "things/img/steve-jobs.jpg", "https://www.simonandschuster.com.au/books/Steve-Jobs/Patricia-Lakin/A-Real-Life-Story/9781481435314"],
    ["tools", "ANZ Plus", "Banking app", "things/img/anz-plus.jpg", "https://www.anz.com.au/plus/"],
    ["tools", "Revolut", "Money app", "things/img/revolut.jpg", "https://www.revolut.com/"],
    ["objects", "Mechanical pencil", "Muji", "things/img/mechanical-pencil.jpg", "https://www.amazon.com.au/dp/B00K2U47KM"],
    ["objects", "A5 Notebook", "myPAPERCLIP", "things/img/neobas-notebook.jpg", "https://www.paperclipstore.in/products/neobas160a4?variant=42688766607402"],
    ["tools", "Ardia", "Browser for Mac", "things/img/ardia.jpg", "https://ardia.dev"],
    ["objects", "Pop'lol gel pen", "Pilot", "things/img/pilot-poplol-gel-pen.jpg", "https://www.officeworks.com.au/shop/officeworks/p/pilot-pop-lol-gel-pen-0-7mm-black-piblpl7bbk"],
    ["tools", "Things", "Task manager", "things/img/things.jpg", "https://culturedcode.com/things/"],
    ["books", "Diary of a Wimpy Kid: The Third Wheel", "Jeff Kinney", "things/img/diary-of-a-wimpy-kid-the-third-wheel.jpg", "https://www.amazon.com.au/dp/1419705849"],
    ["objects", "Medium Roast Ground Coffee", "Daley St", "things/img/daley-st-medium-roast-ground.jpg", "https://www.coles.com.au/product/daley-street-medium-coffee-ground-200g-3752590"],
    ["tools", "Recordly", "Screen recorder", "things/img/recordly.jpg", "https://recordly.dev"],
    ["objects", "Melbourne Backpack", "Bellroy", "things/img/bellroy-melbourne-backpack.jpg", "https://bellroy.com/products/melbourne-backpack"],
    ["objects", "U Cotton Crew Neck T-Shirt", "Uniqlo", "things/img/uniqlo-u-cotton-crew-neck-t-shirt.jpg", "https://www.uniqlo.com/au/en/products/E422992-000/00"],
    ["objects", "Tertial Work Lamp", "IKEA", "things/img/ikea-tertial-work-lamp.jpg", "https://www.ikea.com/au/en/p/tertial-work-lamp-dark-grey-50355442/"],
    ["objects", "Emberton", "Marshall", "things/img/emberton.jpg", "https://www.marshall.com/uk/en/product/emberton-iii"]
    // THINGS-END
  ].map(a => ({ c: a[0], t: a[1], s: a[2], img: a[3], href: a[4] })));
  /* photos: [category, title, (unused), tile image, no link, story shown on hover, full size image for search engines] */
  const photos = [
    // PHOTOS-START (managed by tools/add_photo.py)
    ["photos", "Last day of my undergraduate degree", "", "things/img/photo-darius-building.jpg", "", "My last day at university. This photo is from the School of Computing, where all my classes usually are.", "photos/darius-building.jpg"],
    ["photos", "Spoke to 300 people about student startups", "", "things/img/photo-cin-talk.jpg", "", "I spoke about student startups at the CBRIN First Wednesday Connect event, after the Deputy Vice-Chancellor of The Australian National University.", "photos/cin-talk.jpg"],
    ["photos", "Hosting my last club event as President", "", "things/img/photo-hackanu-1.jpg", "", "Hosting my last ANU Entrepreneurship Club event as President.", "photos/hackanu-1.jpg"],
    ["photos", "My first office", "", "things/img/photo-desk.jpg", "", "This was my first office. I started in September 2024. I sat at this desk for 10 hours a day. I did that for 6 months.", "photos/desk.jpg"],
    ["photos", "My first day of uni", "", "things/img/photo-anu-sign.jpg", "", "July 2023. I was pretty dumb when I first got to uni.", "photos/anu-sign.jpg"],
    ["photos", "My first work event", "", "things/img/photo-networking.jpg", "", "Canberra Innovation Network showcase day. In the photo are Michele Troni, Petr Adámek and Nina Kuzmina. I work with Michele and Nina.", "photos/networking.jpg"],
    ["photos", "ANUEC Team Feb 2025", "", "things/img/photo-anuec-team.jpg", "", "My team after hosting the largest event possible. Over 300 people joined us.", "photos/anuec-team.jpg"],
    ["photos", "ANUEC Core Team 2024", "", "things/img/photo-anuec-exec.jpg", "", "Shrey is missing here. This photo also has people from RSM. They were the first corporate sponsor I got on board.", "photos/anuec-exec.jpg"],
    ["photos", "Uni trip to Vietnam to learn about startups", "", "things/img/photo-hcmc-hex.jpg", "", "I went on an all expenses paid trip to Vietnam to learn more about entrepreneurship. I got uni credits for a short 14 day course. I partied really hard with my friends from NZ.", "photos/hcmc-hex.jpg"],
    ["photos", "Addressing UN Women Canberra Chapter", "", "things/img/photo-anuec-talk.jpg", "", "I hosted an event for women in startups in collaboration with them. I was honoured to speak on the same stage as an Australian ambassador.", "photos/anuec-talk.jpg"],
    ["photos", "Hosting a Notion workshop", "", "things/img/photo-notion-workshop.jpg", "", "I was a Notion campus ambassador for a year. It is not the gig I am most proud of, but it was fun. I hosted a workshop with over 50 people.", "photos/notion-workshop.jpg"],
    ["photos", "Free coffee marketing stunt", "", "things/img/photo-anuec-coffee.jpg", "", "We offered free coffee to everyone passing by on campus for the ANU Entrepreneurship Club. All they had to do was give us their email. We built a large mailing list. It led to a lot of conversions.", "photos/anuec-coffee.jpg"],
    ["photos", "Hosting my first Model UN", "", "things/img/photo-dbis-mun.jpg", "", "This is the role people look up to in Model UN. I was Secretary-General of my school's inaugural conference, with over 100 delegates. I laid the groundwork, and it is now one of the most prestigious conferences.", "photos/dbis-mun.jpg"]
    // PHOTOS-END
  ].map(a => ({ c: a[0], t: a[1], s: a[2], img: a[3], href: a[4], story: a[5] }));
  items.push(...photos);
  const labels = { all: "All", books: "Books", tools: "Tools", objects: "Objects", places: "Places", reading: "Recently read", music: "Music", photos: "Photos" };
  const dots = { books: "var(--writing)", tools: "var(--project)", objects: "var(--work)", places: "var(--project)", photos: "var(--work)", reading: "var(--writing)", music: "#9bbbd0" };
  const filters = $("#filters");
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  grid.innerHTML = items.map((it, i) => {
    const tag = it.href ? `a href="${esc(it.href)}" target="_blank" rel="noopener" aria-label="${esc(it.t)}"` : "div";
    return `<${tag} class="tile" data-c="${it.c}"${it.story ? ` data-story="${esc(it.story)}" tabindex="0"` : ""} style="--dot:${dots[it.c]};animation-delay:${Math.min(i, 24) * 30}ms"><div class="art">${it.img ? `<img src="${esc(it.img)}" alt="${esc(it.story ? it.t + ". " + it.story : it.t)}" ${i > 11 ? 'loading="lazy"' : ""}>` : `<em>${esc(it.t[0])}</em>`}${it.href ? "<i>↗</i>" : ""}</div><b>${esc(it.t)}</b><span>${esc(it.s)}</span></${it.href ? "a" : "div"}>`;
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
  /* hover card with the story behind a photo */
  const tip = document.createElement("div");
  tip.className = "tip"; tip.setAttribute("role", "tooltip"); document.body.append(tip);
  const place = (x, y) => {
    const w = tip.offsetWidth, h = tip.offsetHeight;
    tip.style.left = Math.max(12, Math.min(innerWidth - w - 12, x + 16)) + "px";
    tip.style.top = Math.max(12, Math.min(innerHeight - h - 12, y + 20)) + "px";
  };
  const sheetMode = () => matchMedia("(hover:none), (max-width:720px)").matches;
  const show = (t, x, y) => { if (sheetMode()) return; tip.textContent = t.dataset.story; place(x, y); tip.classList.add("show"); };
  grid.querySelectorAll("[data-story]").forEach(t => {
    t.addEventListener("pointerenter", e => { if (e.pointerType !== "touch") show(t, e.clientX, e.clientY); });
    t.addEventListener("pointermove", e => { if (e.pointerType !== "touch") place(e.clientX, e.clientY); });
    t.addEventListener("pointerleave", () => tip.classList.remove("show"));
    t.addEventListener("focus", () => { const b = t.getBoundingClientRect(); show(t, b.left + 40, b.top); });
    t.addEventListener("blur", () => tip.classList.remove("show"));
  });
  /* phones: tap a photo to see it larger with its caption and story */
  const sheet = document.createElement("div");
  sheet.className = "sheet"; sheet.hidden = true;
  sheet.innerHTML = '<div class="sheet-bg"></div><div class="sheet-edge"></div><div class="sheet-box" role="dialog" aria-modal="true" aria-label="Photo"><button type="button" class="sheet-x">Close</button><img alt=""><b></b><p></p></div><div class="sheet-edge-b"></div>';
  document.body.append(sheet);
  const sImg = sheet.querySelector("img"), sB = sheet.querySelector("b"), sP = sheet.querySelector("p"), sX = sheet.querySelector(".sheet-x");
  let from = null, saved = null;
  /* Safari tints its status bar from the theme colour and is slow to follow the page, so set it to the dimmed colour at the same moment */
  const tint = on => {
    if (on) {
      const m = getComputedStyle(document.body).backgroundColor.match(/\d+/g) || [255, 255, 255];
      const c = "#" + m.slice(0, 3).map(v => Math.round(v * 0.55).toString(16).padStart(2, "0")).join("");
      sheet.style.setProperty("--edge", c);
      const metas = [...document.querySelectorAll('meta[name="theme-color"]')];
      saved = metas.map(x => [x, x.content]);
      if (!metas.length) { const n = document.createElement("meta"); n.name = "theme-color"; document.head.append(n); saved = [[n, null]]; }
      saved.forEach(([x]) => { x.content = c; });
    } else if (saved) {
      saved.forEach(([x, v]) => { if (v === null) x.remove(); else x.content = v; });
      saved = null;
    }
  };
  const closeSheet = () => {
    if (sheet.hidden) return;
    tint(false);
    sheet.classList.remove("on"); document.body.classList.remove("sheet-open");
    setTimeout(() => { sheet.hidden = true; }, 220);
    if (from) from.focus({ preventScroll: true });
  };
  grid.addEventListener("click", e => {
    const t = e.target.closest('.tile[data-c="photos"]');
    if (!t || !sheetMode()) return;
    from = t; tip.classList.remove("show");
    const img = t.querySelector("img");
    sImg.src = img.src; sImg.alt = img.alt;
    sB.textContent = t.querySelector("b").textContent;
    sP.textContent = t.dataset.story || ""; sP.hidden = !t.dataset.story;
    tint(true);
    sheet.hidden = false; document.body.classList.add("sheet-open");
    requestAnimationFrame(() => { sheet.classList.add("on"); sX.focus({ preventScroll: true }); });
  });
  sheet.querySelector(".sheet-bg").addEventListener("click", closeSheet);
  sX.addEventListener("click", closeSheet);
  addEventListener("keydown", e => { if (e.key === "Escape") closeSheet(); });
})();

/* two local times, ticking */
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
  const COLS = small ? 56 : 200, ROWS = small ? 30 : 24;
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
    /* touch: tap or drag anywhere to move the sun */
    addEventListener("pointerdown", e => { tgt = COLS * (.1 + .8 * e.clientX / innerWidth); if (!raf) raf = requestAnimationFrame(step); });
    addEventListener("pointermove", e => { tgt = COLS * (.1 + .8 * e.clientX / innerWidth); if (!raf) raf = requestAnimationFrame(step); });
  }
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

/* hover previews of the linked websites (data-shot="image") */
(() => {
  const links = [...document.querySelectorAll("a[data-shot], a[data-title]")];
  if (!links.length || !matchMedia("(hover:hover) and (pointer:fine)").matches) return;
  const card = document.createElement("div");
  card.className = "svp shot"; card.setAttribute("aria-hidden", "true");
  card.innerHTML = '<div class="frm"><img alt="" width="340" height="200"></div><div class="cap" hidden><b></b><span></span></div>';
  document.body.appendChild(card);
  const img = card.querySelector("img"), frm = card.querySelector(".frm"), cap = card.querySelector(".cap");
  let x = 0, y = 0, cx = 0, cy = 0, on = false, raf;
  const place = () => {
    const w = card.offsetWidth, h = card.offsetHeight;
    const tx = Math.max(12, Math.min(innerWidth - w - 12, x - w / 2));
    const ty = Math.min(innerHeight - h - 12, y + 26);
    cx += (tx - cx) * .2; cy += (ty - cy) * .2;
    card.style.left = cx + "px"; card.style.top = cy + "px";
    if (on) raf = requestAnimationFrame(place);
  };
  links.forEach(a => {
    a.addEventListener("pointerenter", e => {
      frm.hidden = !a.dataset.shot; if (a.dataset.shot) img.src = a.dataset.shot;
      const rich = !!a.dataset.title;
      card.classList.toggle("dark", rich); cap.hidden = !rich;
      if (rich) { cap.querySelector("b").textContent = a.dataset.title; cap.querySelector("span").textContent = a.dataset.desc || ""; }
      x = e.clientX; y = e.clientY;
      if (!on) { cx = x - card.offsetWidth / 2; cy = y + 26; }
      on = true; card.classList.add("show"); cancelAnimationFrame(raf); place();
    });
    a.addEventListener("pointermove", e => { x = e.clientX; y = e.clientY; });
    a.addEventListener("pointerleave", () => { on = false; card.classList.remove("show"); });
  });
})();


/* Featured page tag filter */
(() => {
  const ff = document.getElementById("ff"), fl = document.getElementById("fl");
  if (!ff || !fl) return;
  ff.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    ff.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b));
    fl.querySelectorAll("[data-t]").forEach(r => { r.hidden = b.dataset.f !== "all" && r.dataset.t !== b.dataset.f; });
  });
})();


/* Projects page tag filter */
(() => {
  const pf = document.getElementById("pf"), pl = document.getElementById("pl");
  if (!pf || !pl) return;
  pf.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    pf.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b));
    pl.querySelectorAll("[data-t]").forEach(r => { r.hidden = b.dataset.f !== "all" && r.dataset.t !== b.dataset.f; });
    const sn = document.getElementById("slopnote"); if (sn) sn.hidden = b.dataset.f !== "AI Slop";
  });
})();


/* phones: the menu button opens the navigation as a full sheet */
(() => {
  const b = document.getElementById("menu");
  if (!b) return;
  const set = open => {
    document.body.classList.toggle("menu-open", open);
    b.setAttribute("aria-expanded", open);
    b.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  b.addEventListener("click", () => set(!document.body.classList.contains("menu-open")));
  document.querySelectorAll("header nav a").forEach(a => a.addEventListener("click", () => set(false)));
  addEventListener("keydown", e => { if (e.key === "Escape") set(false); });
  matchMedia("(min-width:721px)").addEventListener("change", e => { if (e.matches) set(false); });
  addEventListener("pageshow", () => set(false));
})();


/* light and dark toggle: starts from the device setting, remembers the choice */
(() => {
  const b = $("#theme");
  if (!b) return;
  const root = document.documentElement, mq = matchMedia("(prefers-color-scheme: dark)");
  const isDark = () => root.dataset.theme ? root.dataset.theme === "dark" : mq.matches;
  const paint = () => {
    const d = isDark();
    b.setAttribute("aria-label", d ? "Switch to light mode" : "Switch to dark mode");
    b.setAttribute("aria-pressed", d);
    const m = document.querySelector('meta[name="theme-color"]:not([media])');
    if (m) m.content = d ? "#0b0b0a" : "#ffffff";
  };
  b.addEventListener("click", () => {
    root.classList.add("no-anim");
    root.dataset.theme = isDark() ? "light" : "dark";
    try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
    paint();
    root.offsetHeight;
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("no-anim")));
  });
  mq.addEventListener("change", paint);
  paint();
})();
