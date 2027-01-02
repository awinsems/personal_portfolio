/**
 * Erwin Semorio — Portfolio Interactions
 * Pure vanilla JS: sticky navbar, mobile drawer, IntersectionObserver reveals,
 * active section tracking, card spotlight glow, and one-click email copy.
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Dynamic Year
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 2. Sticky Navbar Scroll State
  const navbar = document.getElementById('navbar');
  const updateNavbarState = () => {
    if (!navbar) return;
    navbar.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  updateNavbarState();
  window.addEventListener('scroll', updateNavbarState, { passive: true });

  // 3. Mobile Hamburger Menu
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileLinks = document.querySelectorAll('.mobile-menu__link, .mobile-menu__cta');

  const setMenuOpen = (isOpen) => {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    mobileMenu.classList.toggle('is-open', isOpen);
    mobileMenu.setAttribute('aria-hidden', String(!isOpen));
  };

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const currentlyOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!currentlyOpen);
    });

    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    document.addEventListener('click', (e) => {
      const target = e.target;
      if (
        menuToggle.getAttribute('aria-expanded') === 'true' &&
        !mobileMenu.contains(target) &&
        !menuToggle.contains(target)
      ) {
        setMenuOpen(false);
      }
    });
  }

  // 4. Scroll-Reveal Animations (IntersectionObserver)
  const revealElements = document.querySelectorAll('.reveal');
  if (revealElements.length > 0 && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  }

  // 5. Active Nav Link Highlighting
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link[data-section]');

  if (sections.length > 0 && navLinks.length > 0 && 'IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const activeId = entry.target.getAttribute('id');
            navLinks.forEach((link) => {
              link.classList.toggle('active', link.getAttribute('data-section') === activeId);
            });
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  // 6. Mouse-Tracking Spotlight Glow on Project Cards
  const projectCards = document.querySelectorAll('.project-card');
  projectCards.forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    });
  });

  // 7. One-Click Copy Email
  const copyEmailBtn = document.getElementById('copy-email-btn');
  const emailTextEl = document.getElementById('contact-email-text');

  if (copyEmailBtn && emailTextEl) {
    const originalHTML = copyEmailBtn.innerHTML;
    let resetTimer = null;

    copyEmailBtn.addEventListener('click', async () => {
      const email = emailTextEl.textContent.trim();
      let copied = false;

      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(email);
          copied = true;
        } catch {
          copied = false;
        }
      }

      if (!copied) {
        const helper = document.createElement('textarea');
        helper.value = email;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        try {
          copied = document.execCommand('copy');
        } catch {
          copied = false;
        }
        document.body.removeChild(helper);
      }

      if (copied) {
        copyEmailBtn.innerHTML = '<i class="fa-solid fa-check"></i> Copied';
        copyEmailBtn.style.borderColor = 'rgba(16, 185, 129, 0.5)';
        copyEmailBtn.style.color = '#34d399';
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          copyEmailBtn.innerHTML = originalHTML;
          copyEmailBtn.style.borderColor = '';
          copyEmailBtn.style.color = '';
        }, 2200);
      }
    });
  }

  // 8. Contact Form: compose in the visitor's email app (no backend)
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');

  if (contactForm && formStatus && emailTextEl) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(contactForm);
      const to = emailTextEl.textContent.trim();
      const subject = String(data.get('subject') || '').trim() || 'Project inquiry';
      const body = `${data.get('message')}\n\nFrom: ${data.get('name')} (${data.get('email')})`;
      window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      formStatus.classList.add('is-visible');
    });
  }
});

// 9. Scroll effects: progress bar, suit-up portrait, staggered reveals
document.addEventListener('DOMContentLoaded', () => {
  // Cards that sit side by side appear one after another
  document.querySelectorAll('.glass-card.reveal').forEach((card) => {
    const siblings = [...card.parentElement.children].filter((el) => el.classList.contains('reveal'));
    const delay = `${(siblings.indexOf(card) % 3) * 0.1}s`;
    card.style.transitionDelay = delay;
    // Remove the delay afterwards so hovering responds immediately
    card.addEventListener('transitionend', () => { card.style.transitionDelay = ''; }, { once: true });
  });

  const hero = document.getElementById('hero');
  const wrap = document.querySelector('.portrait-frame__img-wrap');
  const status = document.getElementById('suit-status');
  const bar = document.querySelector('.scroll-progress');
  const canPin = window.matchMedia('(min-width: 960px) and (min-height: 680px)');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (n) => Math.min(1, Math.max(0, n));
  let queued = false;

  const update = () => {
    queued = false;
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? clamp(y / max) : 0})`;

    if (!hero || !wrap || !status) return;
    if (reduced.matches) {
      status.textContent = 'CEBU · PH';
      wrap.style.setProperty('--suit', '0');
      return;
    }

    let progress;
    if (hero.classList.contains('is-pinned')) {
      // Finish a little before the hero is released
      progress = clamp(y / ((hero.offsetHeight - window.innerHeight) * 0.85));
    } else {
      const top = wrap.getBoundingClientRect().top + y;
      const start = Math.max(0, top - window.innerHeight * 0.55);
      progress = clamp((y - start) / (window.innerHeight * 0.45));
    }

    wrap.style.setProperty('--suit', progress.toFixed(3));
    hero.classList.toggle('is-assembling', progress > 0 && progress < 1);
    hero.classList.toggle('is-suited', progress === 1);

    let label = `ARMOR ${Math.round(progress * 100)}%`;
    if (progress === 0) label = 'SCROLL TO SUIT UP ↓';
    if (progress === 1) label = 'SUIT ONLINE ✓';
    status.textContent = label;
  };

  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  };

  const layout = () => {
    if (hero) hero.classList.toggle('is-pinned', canPin.matches && !reduced.matches);
    queue();
  };

  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', layout);
  reduced.addEventListener('change', layout);
  layout();
});

// 10. Background particle network that reacts to the cursor
document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.className = 'bg-network';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mouse = { x: -999, y: -999 };
  let width = 0;
  let height = 0;
  let dots = [];
  let frame = 0;

  const line = (a, b, reach, color) => {
    const distance = Math.hypot(a.x - b.x, a.y - b.y);
    if (distance >= reach) return;
    ctx.strokeStyle = `rgba(${color}, ${0.35 * (1 - distance / reach)})`;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  };

  const draw = () => {
    ctx.clearRect(0, 0, width, height);
    dots.forEach((dot, i) => {
      if (!reduced.matches) {
        dot.x = (dot.x + dot.dx + width) % width;
        dot.y = (dot.y + dot.dy + height) % height;
      }
      ctx.fillStyle = 'rgba(0, 240, 255, 0.55)';
      ctx.beginPath();
      ctx.arc(dot.x, dot.y, 1.4, 0, Math.PI * 2);
      ctx.fill();
      for (let j = i + 1; j < dots.length; j++) line(dot, dots[j], 120, '110, 130, 255');
      line(dot, mouse, 180, '0, 240, 255');
    });
    frame = reduced.matches ? 0 : requestAnimationFrame(draw);
  };

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const widthChanged = width !== window.innerWidth;
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    // Fewer dots on small screens to save battery. Phone toolbars only change the height.
    if (widthChanged) {
      dots = Array.from({ length: Math.min(80, Math.round((width * height) / 16000)) }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        dx: (Math.random() - 0.5) * 0.35,
        dy: (Math.random() - 0.5) * 0.35,
      }));
    }
    cancelAnimationFrame(frame);
    draw();
  };

  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
  reduced.addEventListener('change', resize);
  resize();
});
