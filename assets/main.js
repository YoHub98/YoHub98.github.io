(function () {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---------------- theme ---------------- */
  $("#theme").addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("yg-theme", next); } catch (e) {}
  });

  /* ---------------- nav ---------------- */
  const bar = $("#bar"), menu = $("#menu"), menuBtn = $("#menuBtn");
  menuBtn.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open);
  });
  $$("a", menu).forEach(a => a.addEventListener("click", () => { menu.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); }));
  const onScroll = () => bar.classList.toggle("solid", scrollY > 10);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  const navLinks = new Map($$("a", menu).map(a => [a.hash.slice(1), a]));
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    navLinks.forEach(a => a.classList.remove("on"));
    navLinks.get(e.target.id)?.classList.add("on");
  }), { rootMargin: "-40% 0px -55% 0px" });
  $$("main section[id]").forEach(s => spy.observe(s));
  $("#year").textContent = new Date().getFullYear();

  /* ---------------- featured clip tabs ---------------- */
  const fv = $("#featVideo");
  $$(".tabs button").forEach(b => b.addEventListener("click", () => {
    $$(".tabs button").forEach(x => x.setAttribute("aria-selected", x === b));
    fv.poster = b.dataset.poster; fv.src = b.dataset.src; fv.play().catch(() => {});
  }));

  /* ---------------- projects ---------------- */
  const ICONS = {
    arm: '<svg viewBox="0 0 120 100" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 90h50M45 90V72"/><circle cx="45" cy="66" r="7"/><path d="M50 61l26-24"/><circle cx="80" cy="33" r="6"/><path d="M85 30l18 8M103 38l-4 12M103 38l10 6"/></svg>',
    printer: '<svg viewBox="0 0 120 100" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><rect x="22" y="10" width="76" height="80" rx="6"/><path d="M22 28h76M60 28v18"/><path d="M42 72h36l-6-16H48z"/><path d="M52 46l8 10 8-10" stroke-width="3"/></svg>',
    car: '<svg viewBox="0 0 120 100" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 64l10-22c2-5 6-8 12-8h48c6 0 10 3 12 8l10 22v14H14z"/><circle cx="34" cy="78" r="8"/><circle cx="86" cy="78" r="8"/><path d="M60 20v-8M44 24l-5-6M76 24l5-6" stroke-width="3"/></svg>',
  };
  const P = window.PROJECTS || [], grid = $("#grid"), filters = $("#filters");

  function mediaHTML(m, inModal) {
    if (m.video) return inModal
      ? `<video src="${m.video}" poster="${m.poster || ""}" controls autoplay muted loop playsinline></video>`
      : `<img src="${m.poster}" alt="" loading="lazy"><span class="badge">▶ video</span>`;
    if (m.image) return `<img src="${m.image}" alt=""${m.fit ? ' class="fit"' : ""} loading="lazy">`;
    return `<div class="glyph">${ICONS[m.icon] || ""}</div>`;
  }

  P.filter(p => !p.featured).concat(P.filter(p => p.featured)).forEach(p => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "card rv";
    card.dataset.cat = p.cat;
    card.setAttribute("aria-haspopup", "dialog");
    card.innerHTML = `<div class="card-media">${mediaHTML(p.media, false)}</div>
      <div class="card-body"><p class="card-meta">${esc(p.meta)}</p><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p><span class="more">Details →</span></div>`;
    card.addEventListener("click", () => openModal(p));
    grid.appendChild(card);
  });

  (window.CATEGORIES || []).forEach(([key, label], i) => {
    const n = key === "all" ? P.length : P.filter(p => p.cat === key).length;
    if (!n) return;
    const b = document.createElement("button");
    b.type = "button"; b.setAttribute("aria-pressed", i === 0);
    b.innerHTML = `${esc(label)}<span class="n">${n}</span>`;
    b.addEventListener("click", () => {
      $$("button", filters).forEach(x => x.setAttribute("aria-pressed", x === b));
      $$(".card", grid).forEach(c => c.classList.toggle("hide", key !== "all" && c.dataset.cat !== key));
    });
    filters.appendChild(b);
  });

  const modal = $("#modal");
  function openModal(p) {
    $("#mMedia").innerHTML = mediaHTML(p.media, true);
    $("#mMeta").textContent = p.meta;
    $("#mTitle").textContent = p.title;
    $("#mText").innerHTML = p.body;
    $("#mTags").innerHTML = p.tags.map(t => `<span>${esc(t)}</span>`).join("");
    $("#mLinks").innerHTML = p.links.length
      ? p.links.map(([l, u], i) => `<a class="btn ${i ? "btn-ghost" : "btn-solid"}" href="${u}" target="_blank" rel="noopener">${esc(l)}</a>`).join("")
      : `<span class="muted" style="font-size:.85rem">Code available on request.</span>`;
    if (typeof modal.showModal === "function") modal.showModal(); else modal.setAttribute("open", "");
  }
  function closeModal() { modal.close ? modal.close() : modal.removeAttribute("open"); }
  modal.addEventListener("close", () => { $("#mMedia").innerHTML = ""; });
  $("#mClose").addEventListener("click", closeModal);
  modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });

  /* ---------------- experience ---------------- */
  const tl = $("#timeline");
  (window.EXPERIENCE || []).forEach(x => {
    const li = document.createElement("li");
    li.className = "tl rv";
    li.innerHTML = `<div class="tl-when">${esc(x.when)}</div><div class="tl-card"><h3>${esc(x.role)}</h3><p class="tl-org">${esc(x.org)}</p><p>${esc(x.text)}</p>${x.photo ? `<img src="${x.photo}" alt="${esc(x.org)}" loading="lazy">` : ""}</div>`;
    tl.appendChild(li);
  });

  /* ---------------- reveal ---------------- */
  $$(".head, .feature, .edu-card, .skills, .beyond, .contact-grid").forEach(el => el.classList.add("rv"));
  const rv = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); rv.unobserve(e.target); } }), { rootMargin: "0px 0px -6% 0px" });
  $$(".rv").forEach(el => rv.observe(el));

  /* ---------------- potential-field planner ---------------- */
  const cv = $("#field"), ctx = cv.getContext("2d");
  const hud = { goal: $("#hudGoal"), dist: $("#hudDist"), force: $("#hudForce") };
  let W = 0, H = 0, dpr = 1;
  const S = { obs: [], robot: { x: 0, y: 0, vx: 0, vy: 0, th: 0 }, goal: { x: 0, y: 0 }, trail: [], pointer: null, lastMove: 0 };
  const RHO0 = 70;           // obstacle influence radius (px)
  const K_ATT = 0.9, K_REP = 9000, MAX_V = 2.6;

  function seedObstacles() {
    const rel = [[.28, .3, 22], [.5, .55, 30], [.72, .28, 20], [.36, .74, 18], [.7, .72, 24], [.15, .58, 16], [.86, .5, 15]];
    S.obs = rel.map(([x, y, r]) => ({ x: x * W, y: y * H, r: r * W / 520 }));
  }
  function resize() {
    const r = cv.getBoundingClientRect();
    const first = !W;
    W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (first) { seedObstacles(); Object.assign(S.robot, { x: W * .08, y: H * .88 }); S.goal = { x: W * .9, y: H * .12 }; }
  }

  function force(x, y) {
    let dx = S.goal.x - x, dy = S.goal.y - y;
    const d = Math.hypot(dx, dy) || 1, cap = Math.min(d, 90);
    let fx = K_ATT * dx / d * cap / 30, fy = K_ATT * dy / d * cap / 30;
    for (const o of S.obs) {
      const ox = x - o.x, oy = y - o.y, dc = Math.hypot(ox, oy) || 1, rho = Math.max(dc - o.r, 1);
      if (rho < RHO0) {
        const mag = K_REP * (1 / rho - 1 / RHO0) / (rho * rho) / 60;
        fx += mag * ox / dc; fy += mag * oy / dc;
        // small tangential term helps slide around obstacles instead of stalling in local minima
        fx += -oy / dc * mag * 0.35; fy += ox / dc * mag * 0.35;
      }
    }
    return [fx, fy];
  }

  function step(t) {
    if (!S.pointer || t - S.lastMove > 3500) {
      const k = t * 0.00018;
      S.goal.x = W * (0.5 + 0.38 * Math.cos(k)); S.goal.y = H * (0.5 + 0.34 * Math.sin(k * 1.7));
    }
    const r = S.robot, [fx, fy] = force(r.x, r.y);
    r.vx = (r.vx + fx * 0.25) * 0.86; r.vy = (r.vy + fy * 0.25) * 0.86;
    const sp = Math.hypot(r.vx, r.vy);
    if (sp > MAX_V) { r.vx *= MAX_V / sp; r.vy *= MAX_V / sp; }
    r.x = Math.min(W - 6, Math.max(6, r.x + r.vx)); r.y = Math.min(H - 6, Math.max(6, r.y + r.vy));
    if (sp > 0.05) r.th = Math.atan2(r.vy, r.vx);
    S.trail.push(r.x, r.y); if (S.trail.length > 520) S.trail.splice(0, 2);
    return Math.hypot(fx, fy);
  }

  function draw(fmag) {
    ctx.clearRect(0, 0, W, H);
    // grid
    ctx.strokeStyle = "rgba(255,255,255,0.045)"; ctx.lineWidth = 1; ctx.beginPath();
    for (let x = 0; x < W; x += 26) { ctx.moveTo(x + .5, 0); ctx.lineTo(x + .5, H); }
    for (let y = 0; y < H; y += 26) { ctx.moveTo(0, y + .5); ctx.lineTo(W, y + .5); }
    ctx.stroke();
    // vector field
    ctx.strokeStyle = "rgba(76,201,191,0.28)"; ctx.lineWidth = 1; ctx.beginPath();
    for (let x = 18; x < W; x += 36) for (let y = 18; y < H; y += 36) {
      if (S.obs.some(o => Math.hypot(x - o.x, y - o.y) < o.r + 4)) continue;
      const [fx, fy] = force(x, y), m = Math.hypot(fx, fy) || 1, L = Math.min(13, 4 + m * 3);
      const ux = fx / m, uy = fy / m;
      ctx.moveTo(x - ux * L / 2, y - uy * L / 2); ctx.lineTo(x + ux * L / 2, y + uy * L / 2);
      ctx.lineTo(x + ux * L / 2 - (ux * 3 - uy * 2.2), y + uy * L / 2 - (uy * 3 + ux * 2.2));
    }
    ctx.stroke();
    // obstacles
    for (const o of S.obs) {
      ctx.setLineDash([3, 5]); ctx.strokeStyle = "rgba(255,122,77,0.22)";
      ctx.beginPath(); ctx.arc(o.x, o.y, o.r + RHO0 * .6, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = "#2a3140"; ctx.strokeStyle = "#ff7a4d"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    // trail
    ctx.lineWidth = 2; ctx.lineCap = "round";
    for (let i = 2; i < S.trail.length; i += 2) {
      ctx.strokeStyle = `rgba(76,201,191,${(i / S.trail.length) * 0.8})`;
      ctx.beginPath(); ctx.moveTo(S.trail[i - 2], S.trail[i - 1]); ctx.lineTo(S.trail[i], S.trail[i + 1]); ctx.stroke();
    }
    // goal
    const g = S.goal;
    ctx.strokeStyle = "#ff7a4d"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(g.x, g.y, 9, 0, Math.PI * 2); ctx.moveTo(g.x - 15, g.y); ctx.lineTo(g.x + 15, g.y); ctx.moveTo(g.x, g.y - 15); ctx.lineTo(g.x, g.y + 15); ctx.stroke();
    // robot
    const r = S.robot;
    ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(r.th);
    ctx.fillStyle = "#e8ecf3"; ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(-8, 7); ctx.lineTo(-4, 0); ctx.lineTo(-8, -7); ctx.closePath(); ctx.fill();
    ctx.restore();
    const d = Math.hypot(g.x - r.x, g.y - r.y);
    hud.goal.textContent = `(${(g.x / W * 10).toFixed(1)}, ${((1 - g.y / H) * 7.5).toFixed(1)})`;
    hud.dist.textContent = (d / W * 10).toFixed(2) + " m";
    hud.force.textContent = fmag.toFixed(2);
  }

  let running = false;
  function loop(t) { draw(step(t)); if (running) requestAnimationFrame(loop); }
  const pos = e => { const b = cv.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  cv.addEventListener("pointermove", e => { S.pointer = pos(e); S.goal = { ...S.pointer }; S.lastMove = performance.now(); });
  cv.addEventListener("pointerleave", () => { S.pointer = null; });
  cv.addEventListener("click", e => {
    const p = pos(e), hit = S.obs.findIndex(o => Math.hypot(o.x - p.x, o.y - p.y) < o.r + 4);
    if (hit >= 0) S.obs.splice(hit, 1);
    else if (Math.hypot(p.x - S.robot.x, p.y - S.robot.y) > 30) { S.obs.push({ x: p.x, y: p.y, r: 14 + Math.random() * 12 }); if (S.obs.length > 18) S.obs.shift(); }
    if (reduced) draw(0);
  });
  addEventListener("resize", () => { const ow = W, oh = H; resize(); const sx = W / ow, sy = H / oh;
    S.obs.forEach(o => { o.x *= sx; o.y *= sy; }); S.robot.x *= sx; S.robot.y *= sy; S.trail = []; if (reduced) draw(0); });

  resize();
  if (reduced) { for (let i = 0; i < 400; i++) step(i * 16); draw(0); }
  else new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !running) { running = true; requestAnimationFrame(loop); }
    else if (!e.isIntersecting) running = false;
  }).observe(cv);
})();
