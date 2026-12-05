/* =========================================================
   Kripashankar Yadav — Portfolio interactions
   ========================================================= */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- Scrollbar width (CSS uses it to size the featured projects) ---------- */
  const setSbw = () => document.documentElement.style.setProperty('--sbw', `${innerWidth - document.documentElement.clientWidth}px`);
  setSbw();
  new ResizeObserver(setSbw).observe(document.documentElement);

  /* ---------- Toast ---------- */
  const toast = $('#toast');
  const showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(showToast.t);
    showToast.t = setTimeout(() => toast.classList.remove('show'), 3000);
  };

  /* ---------- Signature intro ----------
     The name is drawn stroke by stroke like a pen signature, then the black
     screen fades away, leaving the page where it is. Click to skip. */
  let lenis = null;
  let introPlaying = false;
  const introDone = new Promise((resolve) => {
    const html = document.documentElement;
    const intro = $('#intro');
    if (!intro) return resolve(false);
    if (!html.classList.contains('intro-on')) { intro.remove(); return resolve(false); }
    introPlaying = true;
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);

    // Pen strokes: each draws in 480ms (CSS), starts spread evenly over 3.2s,
    // then the intro fades out at 3.7s.
    const pens = $$('mask path', intro);
    const step = 3190 / Math.max(pens.length - 1, 1);
    pens.forEach((p, i) => { p.style.animationDelay = `${Math.round(i * step)}ms`; });
    intro.classList.add('go');

    let lifted = false;
    const lift = () => {
      if (lifted) return;
      lifted = true;
      clearTimeout(timer);
      intro.getAnimations({ subtree: true }).forEach((a) => a.finish());
      html.classList.add('intro-lift');
      html.classList.remove('intro-on');
      introPlaying = false;
      if (lenis) lenis.start();
      resolve(true);
      setTimeout(() => { intro.remove(); html.classList.remove('intro-lift'); }, 1100);
    };
    const timer = setTimeout(lift, 3700);
    intro.addEventListener('click', lift);
    addEventListener('keydown', lift, { once: true });
  });

  /* ---------- Smooth scroll (Lenis, optional) ---------- */
  if (!reduce) {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js';
    s.onload = () => {
      if (!window.Lenis) return;
      lenis = new window.Lenis({ duration: 1.1, smoothWheel: true });
      if (introPlaying) lenis.stop();
      document.documentElement.classList.add('lenis');
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    };
    document.head.appendChild(s);
  }

  /* ---------- Theme toggle ---------- */
  const root = document.documentElement;
  $('#themeToggle').addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    const apply = () => {
      root.setAttribute('data-theme', next);
      localStorage.setItem('theme', next);
      dispatchEvent(new Event('themechange'));
    };
    // Cross-fade one snapshot of the page instead of animating every element (no repaint lag).
    if (document.startViewTransition && !reduce) document.startViewTransition(apply);
    else apply();
  });

  /* ---------- Nav ---------- */
  const nav = $('#nav');
  $('#burger').addEventListener('click', () => nav.classList.toggle('open'));

  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      e.preventDefault();
      if (id === '#') return showToast('Link coming soon.');
      const el = id === '#top' ? document.body : $(id);
      if (!el) return;
      nav.classList.remove('open');
      if (lenis) lenis.scrollTo(el, { offset: id === '#top' ? 0 : -70 });
      else window.scrollTo({ top: id === '#top' ? 0 : el.getBoundingClientRect().top + scrollY - 70, behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  const progress = $('#progress');
  const timeline = $('.timeline');
  const timelineFill = $('#timelineFill');
  let lastY = 0, scrollQueued = false;
  function onScroll() {
    scrollQueued = false;
    const y = scrollY;
    nav.classList.toggle('scrolled', y > 20);
    nav.classList.toggle('hidden', y > lastY && y > 500 && !nav.classList.contains('open'));
    lastY = y;
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    if (timeline) {
      const r = timeline.getBoundingClientRect();
      const p = Math.min(Math.max((innerHeight * 0.6 - r.top) / r.height, 0), 1);
      timelineFill.style.height = p * 100 + '%';
    }
  }
  addEventListener('scroll', () => {
    if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  const links = $$('.nav__links a');
  const sectionIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) links.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === '#' + en.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('section[id]').forEach((s) => sectionIO.observe(s));

  /* ---------- Hero entrance: drop the animation once done so tilt can take over ---------- */
  $$('.rise').forEach((el) => el.addEventListener('animationend', (e) => {
    if (e.target !== el) return;
    el.classList.remove('rise');
    el.classList.add('in');
  }));

  /* ---------- Reveal on scroll ---------- */
  ['.skills__grid', '.works', '.certs', '.timeline'].forEach((sel) =>
    $$(sel).forEach((g) => [...g.querySelectorAll(':scope > .reveal')].forEach((c, i) => c.style.setProperty('--d', `${i * 0.08}s`)))
  );
  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      revealIO.unobserve(en.target);
      // clear the stagger delay after entering so hover feels instant
      setTimeout(() => en.target.style.removeProperty('--d'), 1200);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
  $$('.reveal').forEach((el) => revealIO.observe(el));

  /* ---------- Headings: words rise in one by one when scrolled into view ---------- */
  if (!reduce) {
    const wrapWords = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 1) return wrapWords(n);
        if (n.nodeType !== 3) return;
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (!part.trim()) return frag.appendChild(document.createTextNode(' '));
          const w = document.createElement('span');
          w.className = 'word';
          w.textContent = part;
          frag.appendChild(w);
        });
        n.replaceWith(frag);
      });
    };
    // Gradient text (background-clip) can't span transformed children, so each word gets
    // its own slice of the gradient, measured per line (matches box-decoration-break: clone).
    const sliceGradients = (el, unit = '.word') => {
      $$('*', el).forEach((p) => {
        if (p.classList.contains('word') || p.classList.contains('wi') || p.classList.contains('ch')) return;
        p.style.background = ''; // read the live gradient (it changes with the theme)
        const cs = getComputedStyle(p), bg = cs.backgroundImage;
        if (bg === 'none' || (cs.backgroundClip !== 'text' && cs.webkitBackgroundClip !== 'text')) return;
        const words = $$(unit, p);
        // layout boxes, not screen boxes: the words may be mid-tilt
        const rects = words.map((w) => ({ top: w.offsetTop, left: w.offsetLeft, right: w.offsetLeft + w.offsetWidth }));
        const lines = {};
        rects.forEach((r) => {
          const k = Math.round(r.top);
          const l = (lines[k] ||= { left: Infinity, right: -Infinity });
          l.left = Math.min(l.left, r.left); l.right = Math.max(l.right, r.right);
        });
        words.forEach((w, i) => {
          const r = rects[i], l = lines[Math.round(r.top)];
          w.classList.add('word--grad');
          w.style.backgroundImage = bg;
          w.style.backgroundSize = `${l.right - l.left}px 100%`;
          w.style.backgroundPosition = `${l.left - r.left}px 0`;
        });
        p.style.background = 'none';
      });
    };
    const STEP = 0.06; // seconds between words
    const splitIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target;
        splitIO.unobserve(el);
        sliceGradients(el);
        requestAnimationFrame(() => el.classList.add('in'));
        // hand back the original markup once every word has landed
        const total = (el.querySelectorAll('.word').length * STEP + 1) * 1000;
        setTimeout(() => { el.innerHTML = el.dataset.html; el.classList.remove('split', 'in'); }, total);
      });
    }, { threshold: 0.4 });
    // Hero title: plays once on load
    $$('.hero__title').forEach((el) => {
      el.dataset.html = el.innerHTML;
      wrapWords(el);
      el.classList.add('split');
      $$('.word', el).forEach((w, i) => w.style.setProperty('--wd', `${(i * STEP).toFixed(2)}s`));
      // wait for the signature intro; start while the page is still rising
      introDone.then((played) => setTimeout(() => splitIO.observe(el), played ? 350 : 0));
    });

    // Everything below: line reveal. Each line slides up out of a mask, one line after
    // another, tied to the scroll position (and slides back down on the way up).
    // Every word is its own mask (.word) with the moving text inside (.wi), so links and
    // gradient words keep their markup; all words on a line move together, so it reads
    // as one line rising.
    const scrubEls = $$('.section__title, .work__head + p, .tl__detail, .skill p, .about__text p, .contact .muted');
    scrubEls.forEach((el) => {
      wrapWords(el);
      $$('.word', el).forEach((w) => {
        const inner = document.createElement('span');
        inner.className = 'wi';
        inner.append(...w.childNodes);
        w.append(inner);
      });
      el.classList.add('scrub');
      el._words = $$('.word', el);
      el._p = -1;
    });
    // group words into visual lines by their layout position (transforms don't affect it)
    const measureLines = () => scrubEls.forEach((el) => {
      const lines = [];
      let top = null;
      el._words.forEach((w) => {
        const t = w.offsetTop;
        if (top === null || Math.abs(t - top) > 4) { lines.push([]); top = t; }
        lines[lines.length - 1].push(w.firstChild);
      });
      el._lines = lines;
      el._p = -1;
    });
    const reslice = () => scrubEls.forEach((el) => sliceGradients(el, '.wi'));
    const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
    const easeOut = (t) => 1 - (1 - t) ** 3;
    let scrubQueued = false;
    const scrub = () => {
      scrubQueued = false;
      const vh = innerHeight, start = vh * 0.92, end = vh * 0.6;
      scrubEls.forEach((el) => {
        const r = el.getBoundingClientRect();
        // 0 when the text's top reaches 92% of the screen, 1 when its bottom reaches 60%
        const p = Math.round(clamp01((start - r.top) / (start - end + r.height)) * 400) / 400;
        if (p === el._p) return;
        el._p = p;
        const n = el._lines.length;
        el._lines.forEach((line, i) => {
          // each line takes ~1.2 line-slots to rise, so neighbours overlap a little
          const t = easeOut(clamp01((p * (n + 0.8) - i) / 1.2));
          const k = 1 - t;
          const tf = t === 1 ? 'none' : `translateY(${(k * 125).toFixed(1)}%) rotate(${(k * 3).toFixed(2)}deg)`;
          line.forEach((wi) => { wi.style.transform = tf; });
        });
      });
    };
    const queueScrub = () => { if (!scrubQueued) { scrubQueued = true; requestAnimationFrame(scrub); } };
    const relayout = () => { measureLines(); reslice(); scrub(); };
    addEventListener('scroll', queueScrub, { passive: true });
    let resizeT;
    addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(relayout, 120); });
    addEventListener('themechange', reslice);
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(relayout);
    relayout();
  }

  /* ---------- Counters ---------- */
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target, end = +el.dataset.count, suf = el.dataset.suffix || '';
      const t0 = performance.now(), dur = 1600;
      (function tick(now) {
        const p = Math.min((now - t0) / dur, 1);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 4))).toLocaleString('en-IN') + (p === 1 ? suf : '');
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
      countIO.unobserve(el);
    });
  }, { threshold: 0.5 });
  $$('[data-count]').forEach((el) => countIO.observe(el));

  /* ---------- Local time (IST) ---------- */
  const clock = $('#clock');
  if (clock) {
    const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });
    const tickClock = () => (clock.textContent = fmt.format(new Date()));
    tickClock();
    setInterval(tickClock, 30000);
  }

  /* ---------- Cursor dot spotlight ---------- */
  const glow = $('#glow');
  if (finePointer && glow) {
    let mx = 0, my = 0, gx = 0, gy = 0, last = 0, running = false, first = true;
    // Move the spotlight window, and shift its dots the other way so they stay on the page grid.
    const R = 130;
    const place = () => {
      const x = Math.round(gx) - R, y = Math.round(gy) - R;
      glow.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      glow.style.backgroundPosition = `${-x}px ${-y}px`;
    };
    const loop = (now) => {
      // Exponential smoothing scaled by real frame time -> same feel at 60, 120 or 144 Hz
      const dt = Math.min(now - (last || now), 50);
      last = now;
      const k = reduce ? 1 : 1 - Math.pow(1 - 0.3, dt / 16.67);
      gx += (mx - gx) * k;
      gy += (my - gy) * k;
      place();
      if (Math.abs(mx - gx) + Math.abs(my - gy) > 0.3) requestAnimationFrame(loop);
      else { running = false; last = 0; }
    };
    addEventListener('pointermove', (e) => {
      mx = e.clientX; my = e.clientY;
      if (first) { gx = mx; gy = my; place(); first = false; }
      glow.classList.add('on');
      if (!running) { running = true; requestAnimationFrame(loop); }
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => glow.classList.remove('on'));
  }

  /* ---------- 3D tilt ---------- */
  if (finePointer && !reduce) {
    $$('.tilt').forEach((el) => {
      const max = el.classList.contains('hero__card') ? 3 : 7;
      let r = null, px = 0.5, py = 0.5, queued = false;
      const apply = () => {
        queued = false;
        if (r) el.style.transform = `perspective(1000px) rotateX(${(0.5 - py) * max}deg) rotateY(${(px - 0.5) * max}deg)`;
      };
      el.addEventListener('pointerenter', () => { r = el.getBoundingClientRect(); r.sy = scrollY; });
      el.addEventListener('pointermove', (e) => {
        if (!r || r.sy !== scrollY) { r = el.getBoundingClientRect(); r.sy = scrollY; }
        px = (e.clientX - r.left) / r.width;
        py = (e.clientY - r.top) / r.height;
        if (!queued) { queued = true; requestAnimationFrame(apply); }
      }, { passive: true });
      el.addEventListener('pointerleave', () => { r = null; el.style.transform = ''; });
    });
  }

  /* ---------- Contact form: opens the visitor's mail app with the message filled in ---------- */
  const form = $('#contactForm');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let ok = true;
    $$('input, textarea', form).forEach((f) => {
      const valid = f.value.trim() && (f.type !== 'email' || /^\S+@\S+\.\S+$/.test(f.value));
      f.parentElement.classList.toggle('error', !valid);
      if (!valid) ok = false;
    });
    if (!ok) return showToast('Please fill in every field correctly.');
    const name = $('#name').value.trim();
    const subject = `Portfolio enquiry from ${name}`;
    const body = `${$('#msg').value.trim()}\n\n— ${name} (${$('#email').value.trim()})`;
    location.href = `mailto:kripashankar.cs3@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    showToast('Opening your email app…');
  });
})();
