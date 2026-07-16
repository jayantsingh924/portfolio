/* ============================================================
   Jayant Singh — portfolio interactions
   Vanilla JS, no dependencies.
   ============================================================ */

(function () {
  'use strict';

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reduceMotion = motionQuery.matches;
  const hasIO = 'IntersectionObserver' in window;

  /* ═════════ theme ═════════ */
  const root = document.documentElement;
  const themeBtn = document.getElementById('themeBtn');

  const stored = (() => {
    try { return localStorage.getItem('theme'); } catch (e) { return null; }
  })();

  // Dark is the intended look — only a saved choice overrides it.
  root.setAttribute('data-theme', stored || 'dark');

  themeBtn.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) { /* private mode */ }
  });

  /* ═════════ scroll progress ═════════ */
  const progress = document.getElementById('progress');
  const nav = document.getElementById('nav');
  const toTop = document.getElementById('toTop');

  // Cache the scrollable height. Reading it inside the scroll handler would
  // force a layout on every frame; content-visibility also changes it as
  // sections render, so a ResizeObserver keeps it honest.
  let docMax = 0;
  const measure = () => {
    docMax = document.documentElement.scrollHeight - window.innerHeight;
  };
  measure();

  if ('ResizeObserver' in window) {
    new ResizeObserver(measure).observe(document.body);
  } else {
    window.addEventListener('resize', measure);
  }

  let scrollQueued = false;
  const paint = () => {
    const y = window.scrollY;
    progress.style.transform = 'scaleX(' + (docMax > 0 ? y / docMax : 0) + ')';
    nav.classList.toggle('is-stuck', y > 24);
    toTop.classList.toggle('is-on', y > 600);
    scrollQueued = false;
  };

  // Coalesce scroll events to one paint per frame.
  window.addEventListener('scroll', () => {
    if (!scrollQueued) {
      scrollQueued = true;
      requestAnimationFrame(paint);
    }
  }, { passive: true });
  paint();

  toTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  /* ═════════ mobile menu ═════════ */
  const toggle = document.getElementById('navToggle');
  const links = document.getElementById('navLinks');

  const closeMenu = () => {
    links.classList.remove('is-open');
    toggle.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  };

  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('is-open');
    toggle.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  });

  links.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
  document.addEventListener('click', (e) => {
    if (links.classList.contains('is-open') &&
        !links.contains(e.target) && !toggle.contains(e.target)) closeMenu();
  });

  /* ═════════ typewriter ═════════ */
  const typed = document.getElementById('typed');
  const ROLES = [
    'AI Product Engineer',
    'Backend Lead',
    'ML Systems Builder',
    'Agentic AI Developer',
    'Automation-First Engineer'
  ];

  if (reduceMotion) {
    typed.textContent = ROLES[0];
  } else {
    let role = 0, char = 0, deleting = false;

    const type = () => {
      const word = ROLES[role];
      char += deleting ? -1 : 1;
      typed.textContent = word.slice(0, char);

      let delay = deleting ? 45 : 85;

      if (!deleting && char === word.length) {
        delay = 1800;            // hold the finished word
        deleting = true;
      } else if (deleting && char === 0) {
        deleting = false;
        role = (role + 1) % ROLES.length;
        delay = 380;
      }
      setTimeout(type, delay);
    };
    setTimeout(type, 700);
  }

  /* ═════════ constellation canvas ═════════ */
  const canvas = document.getElementById('constellation');

  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext('2d');
    const hero = canvas.parentElement;
    let particles = [], raf = null, w = 0, h = 0, visible = true;

    const COLORS = ['#6366f1', '#3b82f6', '#22d3ee', '#a78bfa', '#ec4899'];
    const LINK_DIST = 130;
    const LINK_SQ = LINK_DIST * LINK_DIST;   // compare squared, skip the sqrt
    const TAU = Math.PI * 2;

    const resize = () => {
      // Cap DPR at 2 — a 3x phone would render 9x the pixels for no visible gain.
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = hero.offsetWidth;
      h = hero.offsetHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Density scales with area. The link pass is O(n²), so the cap matters:
      // 70 particles ≈ 2.4k checks/frame, comfortably inside a 16ms budget.
      const cap = w < 700 ? 34 : 70;
      const count = Math.min(Math.round((w * h) / 18000), cap);

      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        r: Math.random() * 1.8 + 0.9,
        c: COLORS[(Math.random() * COLORS.length) | 0]
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const n = particles.length;

      for (let i = 0; i < n; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > w) p.vx = -p.vx;
        if (p.y < 0 || p.y > h) p.vy = -p.vy;

        ctx.globalAlpha = 0.55;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, TAU);
        ctx.fillStyle = p.c;
        ctx.fill();

        // link nearby particles
        for (let j = i + 1; j < n; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          if (dx > LINK_DIST || dx < -LINK_DIST) continue;  // cheap reject
          const dy = p.y - q.y;
          if (dy > LINK_DIST || dy < -LINK_DIST) continue;

          const d2 = dx * dx + dy * dy;
          if (d2 >= LINK_SQ) continue;

          ctx.globalAlpha = (1 - d2 / LINK_SQ) * 0.16;
          ctx.strokeStyle = p.c;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };

    const start = () => { if (!raf) raf = requestAnimationFrame(draw); };
    const stop = () => { if (raf) { cancelAnimationFrame(raf); raf = null; } };

    resize();
    start();

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 180);
    });

    // don't burn CPU when the hero is scrolled away or the tab is hidden
    if (hasIO) {
      new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        visible && !document.hidden ? start() : stop();
      }, { threshold: 0 }).observe(hero);
    }
    document.addEventListener('visibilitychange', () => {
      document.hidden || !visible ? stop() : start();
    });
  }

  /* ═════════ cursor glow ═════════ */
  const glow = document.getElementById('cursorGlow');

  const finePointer = window.matchMedia('(pointer: fine)').matches;

  if (glow && !reduceMotion && finePointer) {
    let gx = 0, gy = 0, cx = 0, cy = 0, glowRaf = null;

    const follow = () => {
      const dx = gx - cx, dy = gy - cy;
      cx += dx * 0.12;
      cy += dy * 0.12;
      glow.style.transform = 'translate(' + cx + 'px,' + cy + 'px) translate(-50%,-50%)';

      // Park the loop once it has caught up — no point burning frames at rest.
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) { glowRaf = null; return; }
      glowRaf = requestAnimationFrame(follow);
    };

    window.addEventListener('mousemove', (e) => {
      gx = e.clientX; gy = e.clientY;
      glow.style.opacity = '1';
      if (!glowRaf) glowRaf = requestAnimationFrame(follow);
    }, { passive: true });
  }

  /* ═════════ project sheen + tilt ═════════ */
  if (!reduceMotion && finePointer) {
    document.querySelectorAll('.tilt').forEach((card) => {
      let rect = null, mx = 0, my = 0, queued = false;

      const apply = () => {
        queued = false;
        if (!rect) return;
        card.style.setProperty('--mx', mx + 'px');
        card.style.setProperty('--my', my + 'px');

        const rx = ((my / rect.height) - 0.5) * -5;
        const ry = ((mx / rect.width) - 0.5) * 5;
        card.style.transform =
          'perspective(900px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) translateY(-6px)';
      };

      // Measure once per hover instead of on every mouse event.
      card.addEventListener('mouseenter', () => {
        rect = card.getBoundingClientRect();
        card.style.willChange = 'transform';
      });

      card.addEventListener('mousemove', (e) => {
        if (!rect) rect = card.getBoundingClientRect();
        mx = e.clientX - rect.left;
        my = e.clientY - rect.top;
        if (!queued) { queued = true; requestAnimationFrame(apply); }
      }, { passive: true });

      card.addEventListener('mouseleave', () => {
        rect = null;
        card.style.transform = '';
        card.style.willChange = '';
      });
    });
  }

  /* ═════════ reveal on scroll ═════════ */
  const reveals = document.querySelectorAll('.reveal');

  if (reduceMotion || !hasIO) {
    reveals.forEach((el) => el.classList.add('is-in'));
  } else {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (!entry.isIntersecting) return;
        entry.target.style.transitionDelay = Math.min(i * 70, 350) + 'ms';
        entry.target.classList.add('is-in');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

    reveals.forEach((el) => revealObserver.observe(el));
  }

  /* ═════════ scroll spy ═════════ */
  const navMap = new Map();
  links.querySelectorAll('a[href^="#"]').forEach((a) => {
    navMap.set(a.getAttribute('href').slice(1), a);
  });

  if (hasIO) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const link = navMap.get(entry.target.id);
        if (!link || !entry.isIntersecting) return;
        navMap.forEach((el) => el.classList.remove('is-active'));
        link.classList.add('is-active');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    document.querySelectorAll('main section[id]').forEach((s) => spy.observe(s));
  }

  /* ═════════ stat count-up ═════════ */
  const counters = document.querySelectorAll('[data-count]');

  const runCount = (el) => {
    const target = parseInt(el.dataset.count, 10);
    if (!Number.isFinite(target)) return;
    if (reduceMotion) { el.textContent = target; return; }

    const duration = 1400;
    const start = performance.now();

    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
      el.textContent = Math.round(target * eased);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  if (hasIO) {
    const countObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        runCount(entry.target);
        countObserver.unobserve(entry.target);
      });
    }, { threshold: 0.6 });

    counters.forEach((el) => countObserver.observe(el));
  } else {
    counters.forEach(runCount);
  }

  /* ═════════ footer year ═════════ */
  document.getElementById('year').textContent = new Date().getFullYear();
})();
