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

/* things: unvalley-style grid. [category, title, subtitle, image] */
(() => {
  const grid = $("#grid");
  if (!grid) return;
  const items = [
    ["music", "Daingad Daingad", "Sachin-Jigar", "things/img/daingad.jpg"],
    ["music", "Longing", "Nusrat Fateh Ali Khan", "things/img/longing.jpg"],
    ["music", "Rani", "Ranjit Bawa", "things/img/rani.jpg"],
    ["music", "Iski Uski", "Akriti Kakar", "things/img/iski.jpg"],
    ["music", "Piya Ghar Aaya", "Fareed Ayaz", "things/img/piya.jpg"],
    ["music", "Victory Lap", "Nipsey Hussle", "things/img/victory-lap.jpg"],
    ["objects", "AirPods Pro 2", "Apple"],
    ["objects", "MacBook Pro M4", "Apple"],
    ["objects", "iPhone 17 Pro, white", "Apple"],
    ["objects", "Apple Watch SE", "Apple"],
    ["objects", "French press", "IKEA"],
    ["tools", "Instinct", ""],
    ["tools", "Apple Music", "Apple", "things/img/apple-music.png"],
    ["tools", "Pixelmator Pro", "Apple", "things/img/pixelmator-pro.png"]
  ].map(a => ({ c: a[0], t: a[1], s: a[2], img: a[3] }));
  const labels = { all: "All", books: "Books", tools: "Tools", objects: "Objects", music: "Music" };
  const dots = { books: "var(--writing)", tools: "var(--project)", objects: "var(--work)", music: "#9bbbd0" };
  const filters = $("#filters");
  grid.innerHTML = items.map((it, i) => `<div class="tile" data-c="${it.c}" style="--dot:${dots[it.c]};animation-delay:${i * 30}ms"><div class="art">${it.img ? `<img src="${it.img}" alt="" loading="lazy">` : `<em>${it.t[0]}</em>`}</div><b>${it.t}</b><span>${it.s}</span></div>`).join("");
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
      if (show) { t.style.animation = "none"; t.offsetHeight; t.style.animation = ""; t.style.animationDelay = (k++ * 30) + "ms"; }
    });
  };
  filters.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    history.replaceState(null, "", b.dataset.f === "all" ? location.pathname : "#" + b.dataset.f);
    apply(b.dataset.f);
  });
  apply(location.hash.slice(1));
})();
