/* ============================================================
   STACKLY AEROSPACE — script.js
============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Preloader ---------- */
  const preloader = document.getElementById('preloader');
  window.addEventListener('load', () => {
    setTimeout(() => preloader.classList.add('hidden'), 400);
  });
  // fallback in case load event already fired
  setTimeout(() => preloader && preloader.classList.add('hidden'), 2500);

  /* ---------- AOS init ---------- */
  if (window.AOS) {
    AOS.init({ duration: 900, once: true, offset: 60, easing: 'ease-out-cubic' });
  }

  /* ---------- Keep AOS offsets in sync as lazy images load (prevents stuck/invisible sections) ---------- */
  const refreshAOS = () => {
    if (window.AOS) AOS.refresh();
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  };
  window.addEventListener('load', refreshAOS);
  document.querySelectorAll('img[loading="lazy"]').forEach(img => {
    if (img.complete) return;
    img.addEventListener('load', refreshAOS, { once: true });
    img.addEventListener('error', refreshAOS, { once: true });
  });
  setTimeout(refreshAOS, 1200);

  /* ---------- Header scroll state ---------- */
  const header = document.getElementById('siteHeader');
  const onScroll = () => {
    if (window.scrollY > 40) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Hamburger / Mobile Menu ---------- */
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');

  const toggleMenu = () => {
    hamburger.classList.toggle('active');
    mobileMenu.classList.toggle('active');
    document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : '';
  };
  hamburger.addEventListener('click', toggleMenu);
  mobileMenu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      hamburger.classList.remove('active');
      mobileMenu.classList.remove('active');
      document.body.style.overflow = '';
    });
  });

  /* ---------- Active nav link on scroll (Intersection Observer) ---------- */
  const sections = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-links a, .mobile-menu a');

  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navAnchors.forEach(a => {
          const href = a.getAttribute('href') || '';
          // Only scroll-spy real in-page anchors (href="#something").
          // Plain page links (index.html, tech.html, etc.) keep whatever
          // 'active' class is hardcoded in that page's own HTML.
          if (href.startsWith('#')) {
            a.classList.toggle('active', href === `#${id}`);
          }
        });
      }
    });
  }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });

  sections.forEach(sec => navObserver.observe(sec));

  /* ---------- Counter animation (Intersection Observer) ---------- */
  const counters = document.querySelectorAll('.hud-num[data-count]');
  const animateCounter = (el) => {
    const target = parseInt(el.getAttribute('data-count'), 10);
    const duration = 1600;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target).toLocaleString();
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target.toLocaleString();
    };
    requestAnimationFrame(step);
  };

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => counterObserver.observe(c));

  /* ---------- Spec bars (Technology section) ---------- */
  const specFills = document.querySelectorAll('.spec-fill');
  const specObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.width = entry.target.getAttribute('data-width') + '%';
        specObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });
  specFills.forEach(f => specObserver.observe(f));

  /* ---------- Starfield generation ---------- */
  const starfield = document.getElementById('starfield');
  if (starfield) {
    const count = window.innerWidth < 640 ? 40 : 90;
    for (let i = 0; i < count; i++) {
      const star = document.createElement('span');
      star.style.left = Math.random() * 100 + '%';
      star.style.top = Math.random() * 100 + '%';
      star.style.animationDelay = (Math.random() * 3) + 's';
      star.style.width = star.style.height = (Math.random() * 2 + 1) + 'px';
      starfield.appendChild(star);
    }
  }

  /* ---------- Trajectory marker follows scroll along right-side rail ---------- */
  const trajMarker = document.getElementById('trajMarker');
  const updateTrajMarker = () => {
    if (!trajMarker || window.innerWidth <= 900) return;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? window.scrollY / docHeight : 0;
    const x = window.innerWidth - 28;
    trajMarker.style.top = (window.innerHeight * 0.5) + 'px';
    trajMarker.style.left = x + 'px';
    trajMarker.style.transform = `translate(-50%, -50%) rotate(${progress * 360}deg)`;
  };
  window.addEventListener('scroll', updateTrajMarker, { passive: true });
  window.addEventListener('resize', updateTrajMarker);
  updateTrajMarker();

  /* ---------- Scroll progress bar ---------- */
  const scrollProgress = document.getElementById('scrollProgress');
  const updateProgress = () => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
    if (scrollProgress) scrollProgress.style.width = pct + '%';
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  /* ---------- Cursor glow (desktop) ---------- */
  const cursorGlow = document.getElementById('cursorGlow');
  if (cursorGlow && window.matchMedia('(min-width:901px)').matches) {
    let glowX = 0, glowY = 0, curX = 0, curY = 0;
    window.addEventListener('mousemove', (e) => {
      glowX = e.clientX; glowY = e.clientY;
      cursorGlow.classList.add('active');
    });
    const animateGlow = () => {
      curX += (glowX - curX) * 0.12;
      curY += (glowY - curY) * 0.12;
      cursorGlow.style.transform = `translate(${curX}px, ${curY}px) translate(-50%,-50%)`;
      requestAnimationFrame(animateGlow);
    };
    animateGlow();
    document.addEventListener('mouseleave', () => cursorGlow.classList.remove('active'));
  }

  /* ---------- Magnetic buttons ---------- */
  if (window.matchMedia('(min-width:901px)').matches) {
    document.querySelectorAll('.btn-primary, .btn-outline, .btn-login').forEach(btn => {
      btn.classList.add('magnetic-active');
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.25}px, ${y * 0.4}px)`;
      });
      btn.addEventListener('mouseleave', () => { btn.style.transform = 'translate(0,0)'; });
    });
  }

  /* ---------- 3D tilt on cards ---------- */
  if (window.matchMedia('(min-width:901px)').matches) {
    document.querySelectorAll('.cap-card, .fleet-card, .testi-card, .stat-box').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const rotX = ((y / rect.height) - 0.5) * -10;
        const rotY = ((x / rect.width) - 0.5) * 10;
        card.style.transform = `perspective(800px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-6px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(800px) rotateX(0) rotateY(0) translateY(0)';
      });
    });
  }

  /* ---------- Split-letter hero title animation ---------- */
  document.querySelectorAll('[data-split]').forEach(el => {
    const text = el.textContent;
    el.textContent = '';
    text.split('').forEach(ch => {
      const span = document.createElement('span');
      span.className = 'char';
      span.textContent = ch === ' ' ? '\u00A0' : ch;
      span.style.display = 'inline-block';
      el.appendChild(span);
    });
  });

  /* ---------- Image wipe reveal on scroll ---------- */
  const revealImgs = document.querySelectorAll('.reveal-img');
  revealImgs.forEach(el => el.classList.add('wipe-init'));
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('wipe-in');
        entry.target.classList.remove('wipe-init');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px 100px 0px' });
  revealImgs.forEach(el => revealObserver.observe(el));

  /* Safety net: force-reveal anything still stuck after 2.5s (covers stale caches, observer edge cases) */
  setTimeout(() => {
    document.querySelectorAll('.wipe-init').forEach(el => {
      el.classList.add('wipe-in');
      el.classList.remove('wipe-init');
    });
  }, 2500);

  /* Graceful fallback if an individual image genuinely fails to load */
  document.querySelectorAll('img').forEach(img => {
    img.addEventListener('error', function handler() {
      this.style.display = 'none';
      const parent = this.closest('.media-frame, .fleet-card, .cap-img, .tl-photo');
      if (parent) parent.style.background = 'linear-gradient(135deg, var(--space-card), var(--space-soft))';
      this.removeEventListener('error', handler);
    });
  });

  /* ---------- Hero floating chips parallax ---------- */
  const heroFloat = document.getElementById('heroFloat');
  if (heroFloat && window.matchMedia('(min-width:901px)').matches) {
    const chips = heroFloat.querySelectorAll('.float-chip');
    document.querySelector('.hero').addEventListener('mousemove', (e) => {
      const { innerWidth, innerHeight } = window;
      const relX = (e.clientX / innerWidth - 0.5);
      const relY = (e.clientY / innerHeight - 0.5);
      chips.forEach(chip => {
        const depth = parseFloat(chip.getAttribute('data-depth')) || 30;
        chip.style.marginLeft = `${relX * depth}px`;
        chip.style.marginTop = `${relY * depth}px`;
      });
    });
  }

  /* ---------- Sticky scroll showcase (capabilities.html) ---------- */
  const showcaseBlocks = document.querySelectorAll('.showcase-block');
  if (showcaseBlocks.length) {
    const showcaseImgs = document.querySelectorAll('.showcase-img');
    const showcaseCount = document.getElementById('showcaseCount');
    const showcaseObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const target = entry.target.getAttribute('data-showcase-target');
          showcaseBlocks.forEach(b => b.classList.remove('active'));
          entry.target.classList.add('active');
          showcaseImgs.forEach(img => {
            img.classList.toggle('active', img.getAttribute('data-showcase-img') === target);
          });
          if (showcaseCount) showcaseCount.textContent = String(parseInt(target, 10) + 1).padStart(2, '0');
        }
      });
    }, { threshold: 0.5, rootMargin: '-15% 0px -15% 0px' });
    showcaseBlocks.forEach(b => showcaseObserver.observe(b));
  }

  /* ---------- Interactive program tabs (capabilities.html / contact.html) ---------- */
  const tabBtns = document.querySelectorAll('.tab-btn');
  if (tabBtns.length) {
    const tabPanels = document.querySelectorAll('.tab-panel');
    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-tab');
        const group = btn.closest('.tabs-wrap');
        const scopedBtns = group ? group.querySelectorAll('.tab-btn') : tabBtns;
        const scopedPanels = group ? group.querySelectorAll('.tab-panel') : tabPanels;
        scopedBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        scopedPanels.forEach(p => p.classList.toggle('active', p.getAttribute('data-panel') === target));
      });
    });
  }

  /* ---------- Radial progress rings (tech.html) ---------- */
  const ringFills = document.querySelectorAll('.ring-fill');
  if (ringFills.length) {
    const circumference = 2 * Math.PI * 52; // r=52
    const ringObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const pct = parseFloat(entry.target.getAttribute('data-ring')) || 0;
          const offset = circumference - (pct / 100) * circumference;
          entry.target.style.strokeDashoffset = offset;
          ringObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    ringFills.forEach(r => ringObserver.observe(r));
  }

  /* ---------- Drag comparison slider (tech.html) ---------- */
  const compareSlider = document.getElementById('compareSlider');
  if (compareSlider) {
    const compareBefore = document.getElementById('compareBefore');
    const compareHandle = document.getElementById('compareHandle');
    let dragging = false;

    const setComparePct = (clientX) => {
      const rect = compareSlider.getBoundingClientRect();
      let pct = ((clientX - rect.left) / rect.width) * 100;
      pct = Math.max(0, Math.min(100, pct));
      compareBefore.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
      compareHandle.style.left = pct + '%';
    };

    compareSlider.addEventListener('pointerdown', (e) => { dragging = true; setComparePct(e.clientX); });
    window.addEventListener('pointermove', (e) => { if (dragging) setComparePct(e.clientX); });
    window.addEventListener('pointerup', () => { dragging = false; });
    compareSlider.addEventListener('touchmove', (e) => {
      if (e.touches && e.touches[0]) setComparePct(e.touches[0].clientX);
    }, { passive: true });
  }

  /* ---------- Avionics particle network canvas (tech.html) ---------- */
  const netCanvas = document.getElementById('networkCanvas');
  if (netCanvas && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const ctx = netCanvas.getContext('2d');
    let w, h, points;
    const POINT_COUNT = window.innerWidth < 640 ? 26 : 50;

    const resizeCanvas = () => {
      const parent = netCanvas.parentElement;
      w = netCanvas.width = parent.offsetWidth;
      h = netCanvas.height = parent.offsetHeight;
    };
    const initPoints = () => {
      points = Array.from({ length: POINT_COUNT }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3
      }));
    };
    resizeCanvas();
    initPoints();
    window.addEventListener('resize', () => { resizeCanvas(); });

    const drawNetwork = () => {
      ctx.clearRect(0, 0, w, h);
      points.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
      });
      for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
          const dx = points[i].x - points[j].x, dy = points[i].y - points[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 140) {
            ctx.strokeStyle = `rgba(255,90,31,${1 - dist / 140})`;
            ctx.lineWidth = 0.6;
            ctx.beginPath();
            ctx.moveTo(points[i].x, points[i].y);
            ctx.lineTo(points[j].x, points[j].y);
            ctx.stroke();
          }
        }
        ctx.fillStyle = 'rgba(237,241,247,0.7)';
        ctx.beginPath();
        ctx.arc(points[i].x, points[i].y, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(drawNetwork);
    };
    drawNetwork();
  }

  /* ---------- Telemetry typewriter terminal (tech.html) ---------- */
  const terminalBody = document.getElementById('terminalBody');
  if (terminalBody) {
    const telemetryLines = [
      { label: 'T+00:00:03', text: 'ENGINE IGNITION SEQUENCE START' },
      { label: 'T+00:00:08', text: 'ALL ENGINES NOMINAL — 2,210 kN' },
      { label: 'T+00:01:12', text: 'MAX-Q PASSED — STRUCTURAL LOADS NOMINAL' },
      { label: 'T+00:02:34', text: 'STAGE SEPARATION CONFIRMED' },
      { label: 'T+00:03:10', text: 'BOOSTER BOOST-BACK BURN INITIATED' },
      { label: 'T+00:08:45', text: 'ORBITAL INSERTION CONFIRMED' },
      { label: 'T+00:09:02', text: 'BOOSTER LANDING — NOMINAL TOUCHDOWN' },
    ];
    let started = false;
    const typeLine = (line, cb) => {
      const el = document.createElement('span');
      el.className = 't-line';
      el.innerHTML = `<span class="t-label">[${line.label}]</span> `;
      terminalBody.appendChild(el);
      let i = 0;
      const iv = setInterval(() => {
        el.innerHTML = `<span class="t-label">[${line.label}]</span> ${line.text.slice(0, i)}`;
        i++;
        if (i > line.text.length) { clearInterval(iv); cb(); }
      }, 18);
    };
    const runTelemetry = (index = 0) => {
      if (index >= telemetryLines.length) {
        const cursor = document.createElement('span');
        cursor.className = 'terminal-cursor';
        terminalBody.appendChild(cursor);
        return;
      }
      typeLine(telemetryLines[index], () => setTimeout(() => runTelemetry(index + 1), 220));
    };
    const terminalObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !started) {
          started = true;
          runTelemetry();
          terminalObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    terminalObserver.observe(document.querySelector('.terminal'));
  }

  /* ---------- Drag-to-scroll roadmap (tech.html) ---------- */
  const roadmapTrack = document.getElementById('roadmapTrack');
  if (roadmapTrack) {
    let isDown = false, startX, scrollLeft;
    roadmapTrack.addEventListener('pointerdown', (e) => {
      isDown = true;
      roadmapTrack.classList.add('dragging');
      startX = e.clientX;
      scrollLeft = roadmapTrack.scrollLeft;
    });
    window.addEventListener('pointerup', () => { isDown = false; roadmapTrack.classList.remove('dragging'); });
    roadmapTrack.addEventListener('pointermove', (e) => {
      if (!isDown) return;
      roadmapTrack.scrollLeft = scrollLeft - (e.clientX - startX);
    });
  }

  /* ---------- Back to top ---------- */
  const backToTop = document.getElementById('backToTop');
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- Contact form (demo only, no backend) ---------- */
  const contactForm = document.querySelector('.contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = contactForm.querySelector('button[type="submit"]');
      const original = btn.innerHTML;
      btn.innerHTML = '<i class="fa-solid fa-check"></i> Transmitted';
      btn.classList.add('sent');
      setTimeout(() => { btn.innerHTML = original; btn.classList.remove('sent'); contactForm.reset(); }, 2200);
    });
  }

  /* ---------- FAQ accordion (contact.html) ---------- */
  const faqItems = document.querySelectorAll('.faq-item');
  if (faqItems.length) {
    faqItems.forEach(item => {
      const question = item.querySelector('.faq-question');
      question.addEventListener('click', () => {
        const isOpen = item.classList.contains('active');
        faqItems.forEach(i => i.classList.remove('active'));
        if (!isOpen) item.classList.add('active');
      });
    });
  }

  /* ---------- Uplink signal visualizer (contact.html) ---------- */
  const signalBars = document.querySelectorAll('.signal-bars .bar');
  if (signalBars.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const pulseBars = () => {
      signalBars.forEach(bar => {
        const h = 18 + Math.random() * 82;
        bar.style.height = h + '%';
      });
    };
    pulseBars();
    setInterval(pulseBars, 420);
  }

  /* ---------- Office locator reveal count (contact.html) ---------- */
  const officeCards = document.querySelectorAll('.office-card');
  officeCards.forEach((card, i) => {
    card.style.setProperty('--i', i);
  });

  /* ============================================================
     GSAP ANIMATIONS
  ============================================================ */
  if (window.gsap) {
    gsap.registerPlugin(ScrollTrigger);

    /* Hero entrance timeline — letter-by-letter reveal */
    const heroTl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    heroTl
      .from('.hero-title .char', { yPercent: 130, opacity: 0, duration: 0.9, stagger: 0.025 })
      .from('.hero-hud .hud-stat', { y: 30, opacity: 0, duration: 0.7, stagger: 0.12 }, '-=0.4');

    /* Subtle parallax on hero image */
    gsap.to('.hero-img', {
      yPercent: 18,
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    });

    /* NOTE: .cap-card, .section-tag, .gallery-strip, and .tl-icon reveals are
       handled by AOS on their parent elements (data-aos attributes in HTML) —
       intentionally not duplicated here with GSAP ScrollTrigger, since two
       competing scroll-triggered opacity systems on the same content can leave
       it stuck invisible if either mistimes its trigger against lazy-loaded
       images shifting page layout. */
  }

});