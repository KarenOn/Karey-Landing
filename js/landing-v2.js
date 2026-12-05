/* Karey Vet — Landing v2: interacciones y animaciones */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- Iconos (Lucide) ---------- */
  if (window.lucide) window.lucide.createIcons();

  /* ---------- WhatsApp demo ---------- */
  const WHATSAPP_NUMBER = '18299851507';
  const DEMO_MESSAGE = 'Hola \u{1F44B} Vi Karey Vet y me gustaría conocer mejor el sistema y solicitar una demo para mi clínica veterinaria. ¿Podrían darme más información?';
  const waUrl = (m) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(m)}`;
  $$('[data-demo-cta]').forEach((a) => { a.href = waUrl(a.dataset.whatsappMessage || DEMO_MESSAGE); });

  /* ---------- Tema ---------- */
  const KEYS = { lang: 'kareyVetLanguage', theme: 'kareyVetTheme' };
  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* sin almacenamiento */ } },
  };
  const metaTheme = $('meta[name="theme-color"]');
  const applyTheme = (t) => {
    document.body.dataset.theme = t;
    if (metaTheme) metaTheme.content = t === 'dark' ? '#0B1322' : '#2D3A66';
    store.set(KEYS.theme, t);
  };
  applyTheme(store.get(KEYS.theme) || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  $$('[data-toggle-theme]').forEach((b) => b.addEventListener('click', () => applyTheme(document.body.dataset.theme === 'dark' ? 'light' : 'dark')));

  /* ---------- Idioma (ES / EN) ---------- */
  const EN = window.KV_EN || {};
  const norm = (s) => s.replace(/\s+/g, ' ').trim();
  const textEntries = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const p = node.parentElement;
      if (!p || p.closest('script, style, svg, [data-count], [data-no-translate]')) return NodeFilter.FILTER_REJECT;
      return EN[norm(node.textContent)] ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
    },
  });
  while (walker.nextNode()) {
    const n = walker.currentNode;
    const es = n.textContent;
    const lead = es.match(/^\s*/)[0];
    const trail = es.match(/\s*$/)[0];
    textEntries.push({ n, es, en: lead + EN[norm(es)] + trail });
  }
  const attrEntries = [];
  $$('[aria-label], img[alt]').forEach((el) => {
    ['aria-label', 'alt'].forEach((a) => {
      const v = el.getAttribute(a);
      if (v && EN[norm(v)]) attrEntries.push({ el, a, es: v, en: EN[norm(v)] });
    });
  });
  const metaEntries = [
    ['title', null], ['meta[name="description"]', 'content'], ['meta[property="og:title"]', 'content'], ['meta[property="og:description"]', 'content'],
  ].map(([s, a]) => {
    const el = s === 'title' ? null : $(s);
    const es = el ? el.getAttribute(a) : document.title;
    return { el, a, es, en: EN[norm(es)] || es };
  });
  const applyLang = (lang) => {
    document.documentElement.lang = lang;
    textEntries.forEach((e) => { e.n.textContent = lang === 'en' ? e.en : e.es; });
    attrEntries.forEach((e) => e.el.setAttribute(e.a, lang === 'en' ? e.en : e.es));
    metaEntries.forEach((e) => { const v = lang === 'en' ? e.en : e.es; if (e.el) e.el.setAttribute(e.a, v); else document.title = v; });
    $$('[data-set-lang]').forEach((b) => b.classList.toggle('active', b.dataset.setLang === lang));
    const active = $('.module.is-active .name');
    const title = $('[data-stage-title]');
    if (active && title) title.textContent = active.textContent;
    store.set(KEYS.lang, lang);
    requestAnimationFrame(placeIndicators);
  };
  $$('[data-set-lang]').forEach((b) => b.addEventListener('click', () => applyLang(b.dataset.setLang)));

  /* ---------- Pestañas Inicio / Módulos ---------- */
  function placeIndicators() {
    $$('.tabs').forEach((tabs) => {
      const ind = $('.tab-indicator', tabs);
      const act = $('.tab.is-active', tabs);
      if (!ind || !act) return;
      ind.style.width = `${act.offsetWidth}px`;
      ind.style.transform = `translateX(${act.offsetLeft - 4}px)`;
    });
  }
  $$('.tabs .tab').forEach((tab) => {
    tab.addEventListener('click', (e) => {
      if (tab.classList.contains('is-active') || reduceMotion) return;
      e.preventDefault();
      const tabs = tab.closest('.tabs');
      $$('.tab', tabs).forEach((t) => t.classList.toggle('is-active', t === tab));
      placeIndicators();
      setTimeout(() => { window.location.href = tab.href; }, 320);
    });
  });
  window.addEventListener('resize', placeIndicators);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeIndicators);
  placeIndicators();

  applyLang(store.get(KEYS.lang) || 'es');

  /* ---------- Menú móvil ---------- */
  const menuBtn = $('#menu-btn');
  const menu = $('#mobile-menu');
  const setMenu = (open) => {
    if (!menu) return;
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    menuBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) placeIndicators();
  };
  if (menuBtn) menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  if (menu) $$('a[href^="#"]', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- Nav compacta ---------- */
  const nav = $('#nav');
  const onScrollNav = () => nav && nav.classList.toggle('is-compact', window.scrollY > 40);

  /* ---------- Revelado al entrar en pantalla ---------- */
  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add('is-in');
      en.target.dispatchEvent(new CustomEvent('kv:in'));
      revealIO.unobserve(en.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
  $$('[data-reveal], [data-reveal-self], [data-reveal-group]').forEach((el) => revealIO.observe(el));
  requestAnimationFrame(() => setTimeout(() => $$('.mask-line').forEach((l) => l.classList.add('is-in')), 60));

  /* ---------- Contadores ---------- */
  const fmt = (n, el) => {
    const v = el.dataset.format === 'thousands' ? n.toLocaleString('en-US') : String(n);
    return `${el.dataset.prefix || ''}${v}${el.dataset.suffix || ''}`;
  };
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      countIO.unobserve(el);
      const target = Number(el.dataset.count);
      if (reduceMotion) { el.textContent = fmt(target, el); return; }
      const t0 = performance.now();
      const dur = 1400;
      const tick = (t) => {
        const p = clamp((t - t0) / dur, 0, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(Math.round(target * eased), el);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.5 });
  $$('[data-count]').forEach((el) => { el.textContent = fmt(0, el); countIO.observe(el); });

  /* ---------- Hero: parallax con el mouse ---------- */
  const area = $('[data-parallax-area]');
  const px = $('[data-parallax]');
  if (area && px && !reduceMotion) {
    area.addEventListener('mousemove', (e) => {
      const r = area.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width - 0.5) * 24;
      const y = ((e.clientY - r.top) / r.height - 0.5) * 24;
      px.style.transform = `translate(${x}px, ${y}px)`;
    });
    area.addEventListener('mouseleave', () => { px.style.transform = ''; });
  }

  /* ---------- Producto: recorrido por módulos ---------- */
  const wt = $('[data-walkthrough]');
  if (wt) {
    const mods = $$('.module', wt);
    const screens = $$('.stage-screen', wt);
    const dots = $$('.pager button', wt);
    const title = $('[data-stage-title]', wt);
    const DURATION = 6000;
    let idx = 0; let start = 0; let raf = 0; let visible = false; let paused = false;
    const set = (i) => {
      idx = (i + mods.length) % mods.length;
      mods.forEach((m, k) => m.classList.toggle('is-active', k === idx));
      screens.forEach((s, k) => {
        s.classList.toggle('is-active', k === idx);
        s.classList.toggle('is-next', k === (idx + 1) % screens.length);
      });
      dots.forEach((d, k) => d.classList.toggle('is-active', k === idx));
      $$('.progress i', wt).forEach((b) => { b.style.width = '0%'; });
      if (title) title.textContent = $('.name', mods[idx]).textContent;
      start = performance.now();
    };
    const loop = (t) => {
      if (visible && !paused && !reduceMotion) {
        const p = clamp((t - start) / DURATION, 0, 1);
        const bar = $('.progress i', mods[idx]);
        if (bar) bar.style.width = `${p * 100}%`;
        if (p >= 1) set(idx + 1);
      } else {
        start = t - (parseFloat(($('.progress i', mods[idx]) || {}).style?.width || 0) / 100) * DURATION;
      }
      raf = requestAnimationFrame(loop);
    };
    mods.forEach((m, k) => $('.module-row', m).addEventListener('click', () => set(k)));
    dots.forEach((d, k) => d.addEventListener('click', () => set(k)));
    $('.stage', wt).addEventListener('mouseenter', () => { paused = true; });
    $('.stage', wt).addEventListener('mouseleave', () => { paused = false; });
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { threshold: 0.35 }).observe(wt);
    set(0);
    raf = requestAnimationFrame(loop);
  }

  /* ---------- Problema vs Solución ---------- */
  const cmp = $('[data-compare]');
  if (cmp) {
    cmp.addEventListener('kv:in', () => {
      $$('.chip-flow', cmp).forEach((c, i) => {
        setTimeout(() => c.classList.add('is-lit'), 700 + i * 140);
        setTimeout(() => { if (c.textContent.trim() !== 'Consulta' && c.textContent.trim() !== 'Consultation') c.classList.remove('is-lit'); }, 700 + i * 140 + 700);
      });
    });
    const handle = $('.compare-handle', cmp);
    let dragging = false;
    const move = (clientX) => {
      const r = cmp.getBoundingClientRect();
      const pct = clamp(((clientX - r.left) / r.width) * 100, 30, 70);
      cmp.style.setProperty('--split', `${pct}%`);
    };
    handle.addEventListener('pointerdown', (e) => { dragging = true; handle.setPointerCapture(e.pointerId); });
    handle.addEventListener('pointermove', (e) => { if (dragging) move(e.clientX); });
    handle.addEventListener('pointerup', () => { dragging = false; });
    handle.addEventListener('keydown', (e) => {
      const cur = parseFloat(getComputedStyle(cmp).getPropertyValue('--split')) || 50;
      if (e.key === 'ArrowLeft') cmp.style.setProperty('--split', `${clamp(cur - 4, 30, 70)}%`);
      if (e.key === 'ArrowRight') cmp.style.setProperty('--split', `${clamp(cur + 4, 30, 70)}%`);
    });
  }

  /* ---------- Línea de tiempo de la visita ---------- */
  const tl = $('[data-timeline]');
  const tlSteps = tl ? $$('.step', tl) : [];
  const updateTimeline = () => {
    if (!tl) return;
    const r = tl.getBoundingClientRect();
    const vh = window.innerHeight;
    const p = clamp((vh * 0.75 - r.top) / (r.height * 0.9), 0, 1);
    tl.style.setProperty('--p', p.toFixed(3));
    const cur = Math.min(tlSteps.length - 1, Math.floor(p * tlSteps.length));
    tlSteps.forEach((s, i) => {
      s.classList.toggle('is-done', p > 0 && i < cur);
      s.classList.toggle('is-current', p > 0 && i === cur);
    });
  };

  /* ---------- Equipo: acordeón horizontal ---------- */
  const panels = $$('[data-panels] .panel');
  const openPanel = (p) => panels.forEach((x) => {
    x.classList.toggle('is-open', x === p);
    x.setAttribute('aria-expanded', String(x === p));
  });
  panels.forEach((p) => {
    p.addEventListener('click', () => openPanel(p));
    p.addEventListener('mouseenter', () => { if (window.matchMedia('(min-width: 1025px)').matches) openPanel(p); });
  });

  /* ---------- FAQ ---------- */
  $$('[data-faq] .qa').forEach((qa) => {
    $('.qa-q', qa).addEventListener('click', () => {
      const open = !qa.classList.contains('is-open');
      qa.classList.toggle('is-open', open);
      $('.qa-q', qa).setAttribute('aria-expanded', String(open));
    });
  });

  /* ---------- Parallax suave al hacer scroll ---------- */
  const scrollPx = $$('[data-scroll-parallax]');
  const slowPx = $$('[data-slow-parallax]');
  const updateParallax = () => {
    if (reduceMotion) return;
    const vh = window.innerHeight;
    scrollPx.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      const p = clamp((r.top + r.height / 2 - vh / 2) / vh, -1, 1);
      el.style.transform = `translateY(${p * -30}px)`;
    });
    slowPx.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      el.style.transform = `translateY(${(r.top / vh) * 40}px)`;
    });
  };

  /* ---------- Scrollspy (enlaces del nav y pestañas de grupos) ---------- */
  const spy = (links, offset) => {
    const items = links.map((a) => ({ a, t: document.querySelector(a.getAttribute('href')) })).filter((x) => x.t);
    return () => {
      let current = null;
      items.forEach((x) => { if (x.t.getBoundingClientRect().top - offset <= 0) current = x; });
      items.forEach((x) => x.a.classList.toggle(links === groupLinks ? 'is-active' : 'is-current', x === current || (!current && links === groupLinks && x === items[0])));
    };
  };
  const navLinks = $$('.nav-links a[href^="#"]');
  const groupLinks = $$('[data-group-tabs] a');
  const spyNav = spy(navLinks, window.innerHeight * 0.4);
  const spyGroups = groupLinks.length ? spy(groupLinks, window.innerHeight * 0.45) : () => {};

  /* ---------- Bucle de scroll ---------- */
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      onScrollNav(); updateTimeline(); updateParallax(); spyNav(); spyGroups();
      ticking = false;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
})();
