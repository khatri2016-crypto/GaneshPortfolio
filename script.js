/* ============================================================
   PORTFOLIO — Vanilla JS Modular Architecture
   ============================================================ */
(() => {
  'use strict';

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ==================== CUSTOM CURSOR ==================== */
  const Cursor = {
    init() {
      this.cursor = $('#cursor');
      this.dot = $('#cursorDot');
      if (!this.cursor || matchMedia('(hover: none)').matches) return;

      this.x = this.y = this.tx = this.ty = 0;
      document.addEventListener('mousemove', e => { this.tx = e.clientX; this.ty = e.clientY;
        this.dot.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%,-50%)`;
      });
      document.addEventListener('mousedown', () => this.cursor.classList.add('click'));
      document.addEventListener('mouseup',   () => this.cursor.classList.remove('click'));

      document.addEventListener('mouseover', e => {
        if (e.target.closest('a, button, [data-magnetic], .filter, input, textarea'))
          this.cursor.classList.add('hover');
      });
      document.addEventListener('mouseout', e => {
        if (e.target.closest('a, button, [data-magnetic], .filter, input, textarea'))
          this.cursor.classList.remove('hover');
      });
      this.loop();
    },
    loop() {
      this.x += (this.tx - this.x) * 0.18;
      this.y += (this.ty - this.y) * 0.18;
      if (this.cursor) this.cursor.style.transform = `translate(${this.x}px, ${this.y}px) translate(-50%,-50%)`;
      requestAnimationFrame(() => this.loop());
    }
  };

  /* ==================== PARTICLE CANVAS ==================== */
  const Particles = {
    init() {
      this.canvas = $('#particles');
      if (!this.canvas || prefersReduced) return;
      this.ctx = this.canvas.getContext('2d');
      this.mouse = { x: -9999, y: -9999 };
      this.resize();
      this.create();
      window.addEventListener('resize', () => { this.resize(); this.create(); });
      window.addEventListener('mousemove', e => { this.mouse.x = e.clientX; this.mouse.y = e.clientY; });
      this.loop();
    },
    resize() {
      this.canvas.width = innerWidth;
      this.canvas.height = innerHeight;
    },
    create() {
      const count = Math.min(80, Math.floor((innerWidth * innerHeight) / 18000));
      this.particles = Array.from({ length: count }, () => ({
        x: Math.random() * innerWidth,
        y: Math.random() * innerHeight,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 1.6 + 0.6
      }));
    },
    loop() {
      const { ctx, particles, mouse } = this;
      ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      const isLight = document.documentElement.dataset.theme === 'light';
      const baseColor = isLight ? '10,10,20' : '255,255,255';

      particles.forEach(p => {
        // mouse repulsion
        const dx = p.x - mouse.x, dy = p.y - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 140) {
          p.x += (dx / dist) * 1.5;
          p.y += (dy / dist) * 1.5;
        }
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > innerWidth) p.vx *= -1;
        if (p.y < 0 || p.y > innerHeight) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${baseColor}, 0.6)`;
        ctx.fill();
      });

      // connecting lines
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i], b = particles[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 130) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(124,58,237,${(1 - d / 130) * 0.25})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(() => this.loop());
    }
  };

  /* ==================== TYPING EFFECT ==================== */
  const Typing = {
    init() {
      this.el = $('#typed');
      if (!this.el) return;
      this.words = ['scalable web apps.', 'pixel-perfect UIs.', 'robust .NET systems.', 'delightful experiences.'];
      this.i = 0; this.j = 0; this.deleting = false;
      this.tick();
    },
    tick() {
      const word = this.words[this.i];
      this.el.textContent = word.substring(0, this.j);
      if (!this.deleting && this.j < word.length) this.j++;
      else if (this.deleting && this.j > 0) this.j--;
      else { this.deleting = !this.deleting; if (!this.deleting) this.i = (this.i + 1) % this.words.length; }
      setTimeout(() => this.tick(), this.deleting ? 40 : (this.j === word.length ? 1800 : 90));
    }
  };

  /* ==================== HERO INTERACTIONS ==================== */
  const Hero = {
    init() {
      const hero = $('#hero');
      const glow = $('#heroGlow');
      if (!hero || !glow) return;
      hero.addEventListener('mousemove', e => {
        const r = hero.getBoundingClientRect();
        glow.style.left = (e.clientX - r.left) + 'px';
        glow.style.top  = (e.clientY - r.top) + 'px';

        // parallax on grid
        const cx = (e.clientX / innerWidth - 0.5) * 20;
        const cy = (e.clientY / innerHeight - 0.5) * 20;
        const grid = $('.hero-grid');
        if (grid) grid.style.transform = `translate(${cx}px, ${cy}px)`;
      });
    }
  };

  /* ==================== SCROLL REVEAL ==================== */
  const Reveal = {
    init() {
      const items = $$('.reveal');
      if (!('IntersectionObserver' in window)) {
        items.forEach(el => el.classList.add('visible')); return;
      }
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e, idx) => {
          if (e.isIntersecting) {
            setTimeout(() => e.target.classList.add('visible'), idx * 80);
            io.unobserve(e.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
      items.forEach(el => io.observe(el));
    }
  };

  /* ==================== COUNTERS ==================== */
  const Counters = {
    init() {
      const counters = $$('.counter');
      if (!counters.length) return;
      const io = new IntersectionObserver((entries) => {
        entries.forEach(e => {
          if (e.isIntersecting) { this.animate(e.target); io.unobserve(e.target); }
        });
      }, { threshold: 0.5 });
      counters.forEach(c => io.observe(c));
    },
    animate(el) {
      const target = +el.dataset.target;
      const duration = 1800;
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.floor(eased * target);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  };

  /* ==================== SKILL RINGS ==================== */
  const Rings = {
    init() {
      const rings = $$('.ring');
      const io = new IntersectionObserver((entries) => {
        entries.forEach(e => {
          if (e.isIntersecting) { this.animate(e.target); io.unobserve(e.target); }
        });
      }, { threshold: 0.4 });
      rings.forEach(r => io.observe(r));
    },
    animate(ring) {
      const pct = +ring.dataset.percent;
      const circ = 2 * Math.PI * 52;
      const fg = ring.querySelector('.ring-fg');
      const val = ring.querySelector('.ring-val');
      fg.style.strokeDasharray = circ;
      fg.style.strokeDashoffset = circ - (pct / 100) * circ;
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min((now - start) / 1500, 1);
        val.textContent = Math.floor(p * pct) + '%';
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  };

  /* ==================== 3D TILT CARDS ==================== */
  const Tilt = {
    init() {
      $$('[data-tilt]').forEach(card => {
        card.addEventListener('mousemove', e => {
          const r = card.getBoundingClientRect();
          const x = e.clientX - r.left, y = e.clientY - r.top;
          const rx = ((y / r.height) - 0.5) * -10;
          const ry = ((x / r.width) - 0.5) * 10;
          card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
          card.style.setProperty('--mx', `${(x / r.width) * 100}%`);
          card.style.setProperty('--my', `${(y / r.height) * 100}%`);
        });
        card.addEventListener('mouseleave', () => {
          card.style.transform = 'perspective(900px) rotateX(0) rotateY(0)';
        });
      });
    }
  };

  /* ==================== MOUSE-REACT SKILL CARDS ==================== */
  const MouseCards = {
    init() {
      $$('[data-mouse]').forEach(card => {
        card.addEventListener('mousemove', e => {
          const r = card.getBoundingClientRect();
          const x = ((e.clientX - r.left) / r.width) * 100;
          const y = ((e.clientY - r.top) / r.height) * 100;
          card.style.background = `radial-gradient(circle at ${x}% ${y}%, rgba(124,58,237,0.12), var(--surface))`;
        });
        card.addEventListener('mouseleave', () => { card.style.background = ''; });
      });
    }
  };

  /* ==================== MAGNETIC BUTTONS ==================== */
  const Magnetic = {
    init() {
      if (matchMedia('(hover: none)').matches) return;
      $$('[data-magnetic]').forEach(el => {
        el.addEventListener('mousemove', e => {
          const r = el.getBoundingClientRect();
          const x = e.clientX - r.left - r.width / 2;
          const y = e.clientY - r.top - r.height / 2;
          el.style.transform = `translate(${x * 0.25}px, ${y * 0.4}px)`;
        });
        el.addEventListener('mouseleave', () => { el.style.transform = ''; });
      });
    }
  };

  /* ==================== NAVIGATION ==================== */
  const Nav = {
    init() {
      this.nav = $('#nav');
      this.links = $$('.nav-link');
      this.sections = this.links.map(l => $(l.getAttribute('href')));
      this.indicator = $('#navIndicator');
      this.hamburger = $('#hamburger');
      this.navLinks = $('#navLinks');

      window.addEventListener('scroll', () => this.onScroll(), { passive: true });
      this.hamburger.addEventListener('click', () => this.toggleMenu());
      this.links.forEach(l => l.addEventListener('click', () => this.closeMenu()));
      this.onScroll();
    },
    onScroll() {
      const y = scrollY;
      this.nav.classList.toggle('scrolled', y > 30);

      // active section
      let active = null;
      this.sections.forEach((sec, i) => {
        if (sec && sec.offsetTop - 120 <= y) active = i;
      });
      this.links.forEach((l, i) => l.classList.toggle('active', i === active));
      this.moveIndicator(active);

      // scroll progress
      const p = (y / (document.body.scrollHeight - innerHeight)) * 100;
      $('#scrollProgress').style.width = p + '%';

      // back to top
      $('#toTop').classList.toggle('visible', y > 600);

      // timeline progress
      const tl = $('#timeline');
      if (tl) {
        const tlR = tl.getBoundingClientRect();
        const tlProgress = Math.max(0, Math.min(1, (innerHeight / 2 - tlR.top) / tlR.height));
        $('#timelineProgress').style.height = (tlProgress * 100) + '%';
      }
    },
    moveIndicator(i) {
      if (i == null || innerWidth <= 720) { this.indicator.style.opacity = 0; return; }
      const link = this.links[i];
      this.indicator.style.opacity = 1;
      this.indicator.style.width = link.offsetWidth + 'px';
      this.indicator.style.left = link.offsetLeft + 'px';
    },
    toggleMenu() {
      const open = this.navLinks.classList.toggle('open');
      this.hamburger.classList.toggle('open', open);
      this.hamburger.setAttribute('aria-expanded', open);
    },
    closeMenu() {
      this.navLinks.classList.remove('open');
      this.hamburger.classList.remove('open');
      this.hamburger.setAttribute('aria-expanded', 'false');
    }
  };

  /* ==================== PROJECT FILTERS ==================== */
  const Filters = {
    init() {
      const filters = $$('.filter');
      const projects = $$('.project');
      filters.forEach(f => {
        f.addEventListener('click', () => {
          filters.forEach(x => x.classList.remove('active'));
          f.classList.add('active');
          const cat = f.dataset.filter;
          projects.forEach((p, i) => {
            const match = cat === 'all' || p.dataset.category === cat;
            setTimeout(() => p.classList.toggle('hidden', !match), i * 50);
          });
        });
      });
    }
  };

  /* ==================== TESTIMONIALS CAROUSEL ==================== */
  const Carousel = {
    data: [
      { n: 'Aarav Sharma',   r: 'Tech Lead',    q: 'Sachin ships features faster than my coffee cools. His attention to detail is unreal.' },
      { n: 'Priya Thapa',    r: 'Product Mgr',  q: 'The bulk upload system he built handled 50K files day one without a hiccup.' },
      { n: 'Rohan Mehta',    r: 'CTO',          q: 'Rare combination of backend rigor and frontend polish. A genuine craftsperson.' },
      { n: 'Sneha Adhikari', r: 'Designer',     q: 'Pixel-perfect implementation every single time. Designers love working with him.' },
      { n: 'Bibek KC',       r: 'Senior Dev',   q: 'Asks the right questions, writes the right tests, ships the right code.' },
      { n: 'Ananya Rai',     r: 'Engineering',  q: 'Migrated our monolith without a single production incident. Quiet brilliance.' }
    ],
    init() {
      const track = $('#carouselTrack');
      if (!track) return;
      const html = this.data.map(t => `
        <div class="testimonial glass">
          <p>"${t.q}"</p>
          <div class="testi-author">
            <div class="testi-avatar">${t.n[0]}</div>
            <div><strong>${t.n}</strong><small>${t.r}</small></div>
          </div>
        </div>`).join('');
      track.innerHTML = html + html; // duplicate for seamless loop

      // touch swipe
      const carousel = $('#carousel');
      let startX = 0, isDown = false;
      carousel.addEventListener('touchstart', e => { isDown = true; startX = e.touches[0].clientX; carousel.classList.add('paused'); });
      carousel.addEventListener('touchmove', e => {
        if (!isDown) return;
        const dx = e.touches[0].clientX - startX;
        track.style.transform = `translateX(${dx}px)`;
      });
      carousel.addEventListener('touchend', () => {
        isDown = false;
        track.style.transform = '';
        setTimeout(() => carousel.classList.remove('paused'), 400);
      });
    }
  };

  /* ==================== CONTACT FORM ==================== */
  const Contact = {
    init() {
      const form = $('#contactForm');
      if (!form) return;
      const inputs = $$('input, textarea', form);
      inputs.forEach(input => {
        input.setAttribute('placeholder', ' ');
        input.addEventListener('input', () => this.validate(input));
        input.addEventListener('blur', () => this.validate(input));
      });

      form.addEventListener('submit', e => {
        e.preventDefault();
        const valid = inputs.every(i => this.validate(i));
        if (!valid) return;
        const btn = $('#submitBtn');
        btn.classList.add('loading');
        setTimeout(() => {
          btn.classList.remove('loading'); btn.classList.add('success');
          setTimeout(() => { btn.classList.remove('success'); form.reset(); }, 2400);
        }, 1500);
      });
    },
    validate(input) {
      const field = input.closest('.field');
      const err = field.querySelector('.error');
      let msg = '';
      if (!input.value.trim()) msg = 'This field is required';
      else if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) msg = 'Enter a valid email';
      field.classList.toggle('invalid', !!msg);
      err.textContent = msg;
      return !msg;
    }
  };

  /* ==================== THEME TOGGLE ==================== */
  const Theme = {
    init() {
      const btn = $('#themeToggle');
      const saved = localStorage.getItem('theme') || 'dark';
      document.documentElement.dataset.theme = saved;
      btn.addEventListener('click', () => {
        const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
        document.documentElement.dataset.theme = next;
        localStorage.setItem('theme', next);
      });
    }
  };

  /* ==================== BACK TO TOP ==================== */
  const ToTop = {
    init() {
      $('#toTop').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    }
  };

  /* ==================== PARALLAX ==================== */
  const Parallax = {
    init() {
      const sections = [
        { el: $('.about'), speed: 0.15 },
        { el: $('.skills'), speed: 0.1 },
        { el: $('.projects'), speed: 0.08 }
      ].filter(s => s.el);
      if (prefersReduced) return;
      window.addEventListener('scroll', () => {
        const y = scrollY;
        sections.forEach(s => {
          const r = s.el.getBoundingClientRect();
          if (r.top < innerHeight && r.bottom > 0) {
            const offset = (y - s.el.offsetTop) * s.speed;
            s.el.style.backgroundPosition = `center ${offset}px`;
          }
        });
      }, { passive: true });
    }
  };

  /* ==================== KONAMI CODE ==================== */
  const Konami = {
    init() {
      const code = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
      let i = 0;
      window.addEventListener('keydown', e => {
        if (e.key.toLowerCase() === code[i].toLowerCase()) {
          i++;
          if (i === code.length) {
            document.body.classList.add('konami-active');
            this.celebrate();
            setTimeout(() => document.body.classList.remove('konami-active'), 6000);
            i = 0;
          }
        } else i = 0;
      });
    },
    celebrate() {
      const canvas = $('#particles');
      // boost particles temporarily
      Particles.particles?.forEach(p => { p.vx *= 3; p.vy *= 3; });
      setTimeout(() => Particles.particles?.forEach(p => { p.vx /= 3; p.vy /= 3; }), 6000);
    }
  };

  /* ==================== INIT ==================== */
  document.addEventListener('DOMContentLoaded', () => {
    Theme.init();
    Cursor.init();
    Particles.init();
    Typing.init();
    Hero.init();
    Reveal.init();
    Counters.init();
    Rings.init();
    Tilt.init();
    MouseCards.init();
    Magnetic.init();
    Nav.init();
    Filters.init();
    Carousel.init();
    Contact.init();
    ToTop.init();
    Parallax.init();
    Konami.init();
  });
})();