(function () {
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- theme ---------- */
  $('#themeToggle').addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('site-theme', next); } catch (e) {}
    window.dispatchEvent(new Event('themechange'));
  });

  /* ---------- nav ---------- */
  const nav = $('#nav'), links = $('#navLinks'), toggle = $('#navToggle');
  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });
  $$('a', links).forEach(a => a.addEventListener('click', () => {
    links.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false');
  }));

  const fp = $('#fp'), fpm = $('#fpm');
  function onScroll() {
    nav.classList.toggle('scrolled', window.scrollY > 20);
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, scrollY / max) : 0;
    fp.style.height = (p * 100) + '%';
    fpm.style.top = (p * 100) + '%';
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const navMap = new Map($$('a', links).map(a => [a.getAttribute('href').slice(1), a]));
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        navMap.forEach(a => a.classList.remove('active'));
        const a = navMap.get(e.target.id); if (a) a.classList.add('active');
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => spy.observe(s));

  /* ---------- projects ---------- */
  const grid = $('#workGrid');
  (window.PROJECTS || []).forEach(p => {
    const card = document.createElement('article');
    card.className = 'work-card reveal';
    card.dataset.category = p.cat;
    const media = p.video
      ? `<video muted loop playsinline preload="none" poster="${p.image}" data-src="${p.video}" aria-label="${p.title} demo"></video><span class="vid-badge">▶ Hover to play</span>`
      : `<img src="${p.image}" alt="${p.title}" loading="lazy">`;
    const foot = p.links.map(([l, u]) => `<a href="${u}"${u.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${l} →</a>`).join('')
      + (p.note ? `<span class="muted">${p.note}</span>` : '');
    card.innerHTML = `<div class="media">${media}</div>
      <div class="work-body"><span class="work-kind">${p.kind}</span><h3>${p.title}</h3><p>${p.text}</p>
      <div class="tags">${p.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>
      <div class="work-foot">${foot}</div></div>`;
    grid.appendChild(card);
    const v = $('video', card);
    if (v) {
      const play = () => { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); };
      const stop = () => v.pause();
      card.addEventListener('mouseenter', play);
      card.addEventListener('mouseleave', stop);
      card.addEventListener('focusin', play);
      card.addEventListener('focusout', stop);
    }
  });
  const filters = $$('.project-filter');
  filters.forEach(btn => {
    const f = btn.dataset.filter;
    const n = f === 'all' ? PROJECTS.length : PROJECTS.filter(p => p.cat === f).length;
    btn.insertAdjacentHTML('beforeend', `<span class="count">${n}</span>`);
    btn.addEventListener('click', () => {
      filters.forEach(b => b.setAttribute('aria-pressed', b === btn));
      $$('.work-card', grid).forEach(c => c.classList.toggle('is-hidden', f !== 'all' && c.dataset.category !== f));
    });
  });

  /* ---------- gallery + lightbox ---------- */
  const gal = $('#gallery'), lb = $('#lightbox'), lbImg = $('#lbImg'), lbCap = $('#lbCap');
  (window.GALLERY || []).forEach(g => {
    const fig = document.createElement('figure');
    fig.className = 'shot';
    fig.innerHTML = `<a href="${g.full}" aria-label="Enlarge photo: ${g.cap}"><img src="${g.thumb}" alt="${g.cap}" width="${g.w}" height="${g.h}" loading="lazy" decoding="async"></a><figcaption class="cap">${g.cap}</figcaption>`;
    $('a', fig).addEventListener('click', e => {
      e.preventDefault();
      lbImg.src = g.full; lbImg.alt = g.cap; lbCap.textContent = g.cap;
      lb.hidden = false; $('#lbClose').focus();
    });
    gal.appendChild(fig);
  });
  const closeLb = () => { lb.hidden = true; lbImg.removeAttribute('src'); };
  $('#lbClose').addEventListener('click', closeLb);
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) closeLb(); });

  /* ---------- click-to-play videos ---------- */
  $$('.thesis-video').forEach(box => {
    box.addEventListener('click', () => {
      if ($('video', box)) return;
      box.innerHTML = `<video src="${box.dataset.src}" controls autoplay playsinline></video>`;
    });
  });

  /* ---------- reveal ---------- */
  const rev = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rev.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  $$('.reveal').forEach(el => rev.observe(el));

  /* ---------- hero LiDAR ---------- */
  const hero = $('#top'), canvas = $('#lidar'), space = $('#hlspace');
  const ctx = canvas.getContext('2d');
  const LINES_WIDE = ['I build robots that', 'perceive, plan, and control.'];
  const LINES_NARROW = ['I build robots', 'that perceive,', 'plan, and control.'];
  let W = 0, H = 0, dpr = 1, mask = null, pts = [], hits = [], colors = {};
  let pointer = { x: 0, y: 0, active: false, last: 0 };

  function readColors() {
    const cs = getComputedStyle(root);
    colors = { dim: cs.getPropertyValue('--lidar-dim').trim(), hit: cs.getPropertyValue('--lidar-hit').trim(), ray: cs.getPropertyValue('--lidar-ray').trim(), heading: cs.getPropertyValue('--heading').trim() };
  }

  function build() {
    const r = hero.getBoundingClientRect();
    W = Math.round(r.width); H = Math.round(r.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const s = space.getBoundingClientRect();
    const ox = s.left - r.left, oy = s.top - r.top, sw = s.width, sh = s.height;
    const lines = sw < 560 ? LINES_NARROW : LINES_WIDE;

    const off = document.createElement('canvas');
    off.width = W; off.height = H;
    const o = off.getContext('2d');
    let size = 80;
    const fontOf = sz => `700 ${sz}px Puritan, Georgia, serif`;
    o.font = fontOf(size);
    const widest = Math.max(...lines.map(l => o.measureText(l).width));
    size = Math.min(size * (sw / widest), (sh / lines.length) / 1.08);
    o.font = fontOf(size);
    o.textBaseline = 'top';
    o.fillStyle = '#000';
    const lh = size * 1.05;
    const top = oy + (sh - lh * lines.length) / 2;
    lines.forEach((l, i) => o.fillText(l, ox, top + i * lh));

    const data = o.getImageData(0, 0, W, H).data;
    mask = new Uint8Array(W * H);
    pts = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (data[(y * W + x) * 4 + 3] > 128) {
        mask[y * W + x] = 1;
        if (x % 4 === 0 && y % 4 === 0) pts.push(x, y);
      }
    }
    hits = [];
    if (!pointer.active) { pointer.x = ox + sw * 0.4; pointer.y = top + lh * lines.length + 40; }
  }

  function castRays(px, py, now) {
    const N = 220, maxR = Math.max(W, H) * 0.55, step = 2;
    const rays = [];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2 + now * 0.0002;
      const dx = Math.cos(a), dy = Math.sin(a);
      let hit = null;
      for (let d = 4; d < maxR; d += step) {
        const x = (px + dx * d) | 0, y = (py + dy * d) | 0;
        if (x < 0 || y < 0 || x >= W || y >= H) break;
        if (mask[y * W + x]) { hit = [x, y]; break; }
      }
      if (hit) { rays.push(hit); hits.push(hit[0], hit[1], now); }
    }
    return rays;
  }

  function frame(now) {
    ctx.clearRect(0, 0, W, H);
    if (!pointer.active || now - pointer.last > 2500) {
      const t = now * 0.00045;
      pointer.x += ((W * 0.42 + Math.cos(t) * W * 0.3) - pointer.x) * 0.04;
      pointer.y += ((H * 0.42 + Math.sin(t * 1.3) * H * 0.22) - pointer.y) * 0.04;
    }
    // faint full title so it is always readable
    ctx.fillStyle = colors.dim;
    for (let i = 0; i < pts.length; i += 2) ctx.fillRect(pts[i], pts[i + 1], 1.6, 1.6);

    const rays = castRays(pointer.x, pointer.y, now);
    ctx.strokeStyle = colors.ray; ctx.lineWidth = 0.6;
    ctx.beginPath();
    rays.forEach(([x, y]) => { ctx.moveTo(pointer.x, pointer.y); ctx.lineTo(x, y); });
    ctx.stroke();

    // persistent returns that fade
    const life = 2600, keep = [];
    ctx.fillStyle = colors.hit;
    for (let i = 0; i < hits.length; i += 3) {
      const age = now - hits[i + 2];
      if (age < life) {
        ctx.globalAlpha = 1 - age / life;
        ctx.fillRect(hits[i] - 1, hits[i + 1] - 1, 2.4, 2.4);
        keep.push(hits[i], hits[i + 1], hits[i + 2]);
      }
    }
    ctx.globalAlpha = 1;
    hits = keep.length > 60000 ? keep.slice(-60000) : keep;

    ctx.fillStyle = colors.hit;
    ctx.beginPath(); ctx.arc(pointer.x, pointer.y, 4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = colors.hit; ctx.globalAlpha = 0.35;
    ctx.beginPath(); ctx.arc(pointer.x, pointer.y, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;

    if (running) requestAnimationFrame(frame);
  }

  function staticTitle() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = colors.heading;
    for (let i = 0; i < pts.length; i += 2) ctx.fillRect(pts[i], pts[i + 1], 3, 3);
  }

  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top;
    pointer.active = true; pointer.last = performance.now();
  });

  let running = false;
  const vis = new IntersectionObserver(([e]) => {
    if (reduceMotion) return;
    if (e.isIntersecting && !running) { running = true; requestAnimationFrame(frame); }
    else if (!e.isIntersecting) running = false;
  });

  let resizeT;
  addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(() => { build(); if (reduceMotion) staticTitle(); }, 150); });
  addEventListener('themechange', () => { readColors(); if (reduceMotion) staticTitle(); });

  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
    readColors(); build();
    if (reduceMotion) staticTitle(); else vis.observe(hero);
  });
})();
