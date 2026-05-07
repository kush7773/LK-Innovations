/* ============================================================
   LK INNOVATION — MAIN APPLICATION JS
   GSAP · Lenis · SplitType · Canvas · Custom Cursor
   ============================================================ */

/* ── WAIT FOR LIBS ── */
window.addEventListener('DOMContentLoaded', () => {
  gsap.registerPlugin(ScrollTrigger);
  initAll();
});

function initAll() {
  initLoader();
}

/* ============================================================
   LOADER
   ============================================================ */
function initLoader() {
  const bar   = document.getElementById('loaderBar');
  const count = document.getElementById('loaderCount');
  const loader = document.getElementById('loader');
  let progress = 0;

  const tick = setInterval(() => {
    const step = Math.random() * 18 + 4;
    progress = Math.min(100, progress + step);
    bar.style.width   = progress + '%';
    count.textContent = Math.floor(progress);

    if (progress >= 100) {
      clearInterval(tick);
      bar.style.width   = '100%';
      count.textContent = '100';

      gsap.timeline()
        .to('#loader', {
          clipPath: 'inset(0 0 100% 0)',
          duration: 1,
          ease: 'power4.inOut',
          delay: 0.25,
        })
        .set('#loader', { display: 'none' })
        .add(() => {
          document.body.classList.remove('is-loading');
          initCore();
        }, '-=0.1');
    }
  }, 80);
}

/* ============================================================
   CORE — everything after loader
   ============================================================ */
function initCore() {
  initLenis();
  initCursor();
  initScrollProgress();
  initNav();
  initHeroCanvas();
  initHeroReveal();
  initSplitText();
  initCounters();
  initAnimUp();
  initAnimCards();
  initHorizontalFactory();
  initCardTilt();
  initMagnetic();
  initQualityList();
  initContactGlow();
  initContactForm();
  initMobileMenu();
}

/* ============================================================
   LENIS SMOOTH SCROLL
   ============================================================ */
let lenis;

function initLenis() {
  lenis = new Lenis({
    duration: 1.4,
    easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 0.9,
    touchMultiplier: 1.5,
  });

  lenis.on('scroll', ScrollTrigger.update);

  gsap.ticker.add(time => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* ============================================================
   CUSTOM CURSOR
   ============================================================ */
function initCursor() {
  const ring = document.getElementById('cRing');
  const dot  = document.getElementById('cDot');

  let mx = -200, my = -200;
  let rx = -200, ry = -200;

  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
    ring.classList.add('is-visible');
    dot.classList.add('is-visible');
    gsap.to(dot, { x: mx, y: my, duration: 0.08, ease: 'none' });
  });

  document.addEventListener('mouseleave', () => {
    ring.classList.remove('is-visible');
    dot.classList.remove('is-visible');
  });

  // Ring lag
  (function movRing() {
    rx += (mx - rx) * 0.09;
    ry += (my - ry) * 0.09;
    gsap.set(ring, { x: rx, y: ry });
    requestAnimationFrame(movRing);
  })();

  // Hover states
  const setHover = (selector, cls) => {
    document.querySelectorAll(selector).forEach(el => {
      el.addEventListener('mouseenter', () => { ring.classList.add(cls); });
      el.addEventListener('mouseleave', () => { ring.classList.remove(cls); });
    });
  };

  setHover('[data-cursor="link"]', 'is-link');
  setHover('[data-cursor="btn"]',  'is-btn');
  setHover('.fphoto img, .founder-img', 'is-img');
}

/* ============================================================
   SCROLL PROGRESS BAR
   ============================================================ */
function initScrollProgress() {
  const bar = document.getElementById('scrollProgress');
  lenis.on('scroll', ({ progress }) => {
    bar.style.width = (progress * 100) + '%';
  });
}

/* ============================================================
   NAV — scroll state
   ============================================================ */
function initNav() {
  const nav = document.getElementById('nav');
  lenis.on('scroll', ({ scroll }) => {
    nav.classList.toggle('nav-scrolled', scroll > 60);
  });
}

/* ============================================================
   HERO CANVAS — Weaving thread animation
   ============================================================ */
function initHeroCanvas() {
  const canvas = document.getElementById('heroCanvas');
  const ctx    = canvas.getContext('2d');
  let W, H, threads = [], time = 0;

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
    buildThreads();
  }

  function buildThreads() {
    threads = [];
    const gap = 42;
    for (let x = -H; x < W + H; x += gap) {
      threads.push({ type: 'w', x, phase: Math.random() * Math.PI * 2, spd: 0.25 + Math.random() * 0.35 });
    }
    for (let y = -W; y < H + W; y += gap) {
      threads.push({ type: 'f', y, phase: Math.random() * Math.PI * 2, spd: 0.25 + Math.random() * 0.35 });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    time += 0.004;

    threads.forEach(t => {
      const a = 0.035 + 0.025 * Math.sin(time * t.spd + t.phase);
      ctx.beginPath();
      ctx.strokeStyle = `rgba(181,146,76,${a})`;
      ctx.lineWidth = 0.75;
      if (t.type === 'w') {
        ctx.moveTo(t.x, 0);
        ctx.lineTo(t.x + H, H);
      } else {
        ctx.moveTo(0, t.y);
        ctx.lineTo(W, t.y + W);
      }
      ctx.stroke();
    });

    requestAnimationFrame(draw);
  }

  resize();
  draw();
  window.addEventListener('resize', resize);

  // Mouse parallax on watermark
  const wm = document.querySelector('.hero-watermark');
  document.addEventListener('mousemove', e => {
    const px = (e.clientX / window.innerWidth  - 0.5);
    const py = (e.clientY / window.innerHeight - 0.5);
    gsap.to(wm,              { x: px * 70,  y: py * 35, duration: 1.2, ease: 'power2.out' });
    gsap.to('.hero-h1',      { x: px * -24, y: py * -12, duration: 1.4, ease: 'power2.out' });
    gsap.to('.hero-sub',     { x: px * -14, y: py * -7,  duration: 1.6, ease: 'power2.out' });
    gsap.to('.hero-eyebrow', { x: px * -10, y: py * -5,  duration: 1.8, ease: 'power2.out' });
  });
}

/* ============================================================
   HERO REVEAL ANIMATIONS
   ============================================================ */
function initHeroReveal() {
  const tl = gsap.timeline({ delay: 0.15 });

  // Line-by-line reveal
  tl.to('.h1-inner', {
    y: 0,
    opacity: 1,
    duration: 1.1,
    ease: 'power4.out',
    stagger: 0.12,
  })
  .to('.hero-eyebrow', { opacity: 1, duration: 0.8, ease: 'power3.out' }, '-=0.6')
  .to('.hero-sub',     { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' }, '-=0.5')
  .to('.hero-btns',    { opacity: 1, duration: 0.7, ease: 'power3.out' }, '-=0.4')
  .to('.hero-stats',   { opacity: 1, duration: 0.8, ease: 'power3.out' }, '-=0.3')
  .to('.scroll-cue',   { opacity: 1, duration: 0.6, ease: 'power2.out' }, '-=0.2');
}

/* ============================================================
   SPLIT TEXT — heading character animations
   ============================================================ */
function initSplitText() {
  document.querySelectorAll('.split-lines').forEach(el => {
    const split = new SplitType(el, { types: 'lines,words' });

    gsap.from(split.words, {
      y: '110%',
      opacity: 0,
      duration: 0.9,
      ease: 'power4.out',
      stagger: 0.04,
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        once: true,
      },
    });
  });
}

/* ============================================================
   COUNTER ANIMATIONS
   ============================================================ */
function initCounters() {
  document.querySelectorAll('.count-up').forEach(el => {
    const target = parseInt(el.dataset.target || 0);
    const suffix = el.dataset.suffix || '';

    ScrollTrigger.create({
      trigger: el,
      start: 'top 85%',
      once: true,
      onEnter() {
        gsap.to({ val: 0 }, {
          val: target,
          duration: 2.2,
          ease: 'power3.out',
          onUpdate() {
            const v = Math.round(this.targets()[0].val);
            el.textContent = target >= 1000 ? (v >= 1000 ? '10' : v) : v;
            if (suffix && v >= target) el.textContent = target + suffix.replace('+', '');
            else if (suffix) el.textContent = v;
          },
          onComplete() {
            el.textContent = target;
            if (suffix) el.textContent = target + suffix.replace('K+', 'K').replace('+', '');
          },
        });
      },
    });
  });
}

/* ============================================================
   GENERIC SCROLL REVEAL — .anim-up
   ============================================================ */
function initAnimUp() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('is-visible');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.anim-up').forEach(el => obs.observe(el));
}

/* ============================================================
   PRODUCT CARD REVEAL — .anim-card
   ============================================================ */
function initAnimCards() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('is-visible');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.08 });

  document.querySelectorAll('.anim-card').forEach(el => obs.observe(el));
}

/* ============================================================
   HORIZONTAL FACTORY SCROLL
   ============================================================ */
function initHorizontalFactory() {
  const section = document.getElementById('factory');
  const sticky  = document.querySelector('.factory-sticky');
  const track   = document.getElementById('factoryTrack');
  const idx     = document.getElementById('factoryIdx');
  const fill    = document.getElementById('factoryProgressFill');

  if (!section || !track) return;

  // Give the browser a frame to layout before measuring
  requestAnimationFrame(() => {
    const trackW  = track.scrollWidth;
    const viewW   = window.innerWidth;
    const maxX    = trackW - viewW;
    const budget  = maxX + viewW * 0.4; // extra vertical scroll budget

    section.style.paddingBottom = '0';

    // Make section tall enough for horizontal scroll journey
    const stickyH  = sticky.offsetHeight;
    const specsH   = document.querySelector('.factory-specs')?.offsetHeight || 0;
    section.style.minHeight = (stickyH + specsH + budget) + 'px';

    const updateFactory = () => {
      const rect = section.getBoundingClientRect();
      const scrolled = -rect.top;
      const raw = scrolled / budget;
      const progress = Math.max(0, Math.min(1, raw));

      gsap.set(track, { x: -maxX * progress });

      const photoIdx = Math.min(11, Math.floor(progress * 11) + 1);
      idx.textContent  = String(photoIdx).padStart(2, '0');
      fill.style.width = (progress * 100) + '%';
    };

    lenis.on('scroll', updateFactory);
    updateFactory();

    // Recalculate on resize
    window.addEventListener('resize', () => {
      const newMaxX  = track.scrollWidth - window.innerWidth;
      const newBudget = newMaxX + window.innerWidth * 0.4;
      section.style.minHeight = (sticky.offsetHeight + specsH + newBudget) + 'px';
    });
  });
}

/* ============================================================
   PRODUCT CARD 3D TILT
   ============================================================ */
function initCardTilt() {
  document.querySelectorAll('[data-tilt]').forEach(card => {
    const shimmer = card.querySelector('.pc-shimmer');

    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const px   = (e.clientX - rect.left)  / rect.width  - 0.5;
      const py   = (e.clientY - rect.top)   / rect.height - 0.5;

      gsap.to(card, {
        rotateY: px * 14,
        rotateX: -py * 10,
        transformPerspective: 900,
        ease: 'power2.out',
        duration: 0.35,
      });

      if (shimmer) {
        const sx = (px + 0.5) * 100;
        const sy = (py + 0.5) * 100;
        shimmer.style.background = `radial-gradient(circle at ${sx}% ${sy}%, rgba(181,146,76,0.12) 0%, transparent 60%)`;
        gsap.to(shimmer, { opacity: 1, duration: 0.3 });
      }
    });

    card.addEventListener('mouseleave', () => {
      gsap.to(card, {
        rotateY: 0, rotateX: 0,
        ease: 'elastic.out(1, 0.55)',
        duration: 1.2,
      });
      if (shimmer) gsap.to(shimmer, { opacity: 0, duration: 0.4 });
    });
  });
}

/* ============================================================
   MAGNETIC BUTTONS
   ============================================================ */
function initMagnetic() {
  document.querySelectorAll('.magnetic').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const rect = btn.getBoundingClientRect();
      const cx   = rect.left + rect.width  / 2;
      const cy   = rect.top  + rect.height / 2;
      gsap.to(btn, {
        x: (e.clientX - cx) * 0.38,
        y: (e.clientY - cy) * 0.38,
        ease: 'power3.out',
        duration: 0.4,
      });
    });

    btn.addEventListener('mouseleave', () => {
      gsap.to(btn, {
        x: 0, y: 0,
        ease: 'elastic.out(1, 0.5)',
        duration: 1,
      });
    });
  });
}

/* ============================================================
   QUALITY PROMISE LIST
   ============================================================ */
function initQualityList() {
  const items = document.querySelectorAll('.pl-item');
  if (!items.length) return;

  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const i = [...items].indexOf(e.target);
        setTimeout(() => e.target.classList.add('is-visible'), i * 100);
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });

  items.forEach(el => obs.observe(el));
}

/* ============================================================
   CONTACT AMBIENT GLOW — follows mouse
   ============================================================ */
function initContactGlow() {
  const glow    = document.getElementById('contactGlow');
  const section = document.getElementById('contact');
  if (!glow || !section) return;

  section.addEventListener('mousemove', e => {
    const rect = section.getBoundingClientRect();
    const px   = ((e.clientX - rect.left) / rect.width)  * 100;
    const py   = ((e.clientY - rect.top)  / rect.height) * 100;
    glow.style.background = `radial-gradient(circle at ${px}% ${py}%, rgba(181,146,76,0.07) 0%, transparent 55%)`;
  });
}

/* ============================================================
   CONTACT FORM SUBMISSION
   ============================================================ */
function initContactForm() {
  const form    = document.getElementById('contactForm');
  const btn     = document.getElementById('cfSubmit');
  const success = document.getElementById('cfSuccess');
  if (!form) return;

  form.addEventListener('submit', async e => {
    e.preventDefault();

    const name    = document.getElementById('cfName')?.value.trim();
    const company = document.getElementById('cfCompany')?.value.trim();
    const email   = document.getElementById('cfEmail')?.value.trim();
    const fabric  = document.getElementById('cfFabric')?.value.trim();
    const message = document.getElementById('cfMessage')?.value.trim();

    if (!name || !email || !message) return;

    btn.classList.add('is-loading');
    btn.disabled = true;

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, company, email, fabric, message }),
      });

      const data = await res.json();

      if (data.success) {
        btn.style.display = 'none';
        success.style.display = 'block';
        gsap.from(success, { opacity: 0, y: 10, duration: 0.5 });
        form.reset();
      } else {
        throw new Error(data.error || 'Unknown error');
      }
    } catch (err) {
      // Fallback: show mailto link
      btn.classList.remove('is-loading');
      btn.disabled = false;
      const cs = btn.querySelector('.cs-text');
      if (cs) cs.textContent = 'Email us directly →';
      btn.onclick = () => window.location.href = `mailto:mtlakshmikumar@gmail.com?subject=Enquiry from ${encodeURIComponent(name)}&body=${encodeURIComponent(message)}`;
    }
  });
}

/* ============================================================
   MOBILE MENU
   ============================================================ */
function initMobileMenu() {
  const hamburger = document.getElementById('navHamburger');
  const menu      = document.getElementById('mobileMenu');
  if (!hamburger || !menu) return;

  hamburger.addEventListener('click', () => {
    menu.classList.toggle('is-open');
    const isOpen = menu.classList.contains('is-open');
    if (isOpen) lenis.stop(); else lenis.start();
  });
}

window.closeMobileMenu = function() {
  const menu = document.getElementById('mobileMenu');
  if (menu) menu.classList.remove('is-open');
  if (lenis) lenis.start();
};

/* ============================================================
   GSAP SCROLL ANIMATIONS — section reveals
   ============================================================ */
function initScrollAnimations() {
  // About section big number parallax
  gsap.to('.about-giant', {
    y: -60,
    ease: 'none',
    scrollTrigger: {
      trigger: '.about-section',
      start: 'top bottom',
      end: 'bottom top',
      scrub: 1.5,
    },
  });

  // Founder image parallax
  gsap.to('.founder-img', {
    y: 40,
    ease: 'none',
    scrollTrigger: {
      trigger: '.founder-section',
      start: 'top bottom',
      end: 'bottom top',
      scrub: 1.5,
    },
  });

  // Process step number highlights
  document.querySelectorAll('.pstep').forEach((step, i) => {
    ScrollTrigger.create({
      trigger: step,
      start: 'top 70%',
      once: true,
      onEnter: () => {
        gsap.from(step, {
          x: -20,
          opacity: 0,
          duration: 0.7,
          ease: 'power3.out',
          delay: i * 0.12,
        });
      },
    });
  });
}

// Run scroll animations after core init
document.addEventListener('DOMContentLoaded', () => {
  // Slight defer so Lenis is ready
  setTimeout(initScrollAnimations, 800);
});
