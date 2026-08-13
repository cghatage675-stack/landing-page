/* =========================================================
   MIRAE GROUPS — Vanilla JS interactions
   ========================================================= */
(function () {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. LOADER ---------- */
  window.addEventListener('load', () => {
    const loader = $('#loader');
    if (loader) setTimeout(() => loader.classList.add('is-hidden'), prefersReduced ? 200 : 1400);
  });
  // Safety: hide loader even if load event already fired
  if (document.readyState === 'complete') {
    const loader = $('#loader');
    if (loader) setTimeout(() => loader.classList.add('is-hidden'), prefersReduced ? 200 : 1400);
  }

  /* ---------- 2. THEME TOGGLE + localStorage ---------- */
  const root = document.documentElement;
  const themeToggle = $('#themeToggle');
  const storedTheme = localStorage.getItem('mirae-theme');
  if (storedTheme) {
    root.setAttribute('data-theme', storedTheme);
  } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
    root.setAttribute('data-theme', 'dark');
  }
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      localStorage.setItem('mirae-theme', next);
    });
  }

  /* ---------- 3. NAVBAR scroll state ---------- */
  const navbar = $('#navbar');
  const onScrollNav = () => {
    if (navbar) navbar.classList.toggle('is-scrolled', window.scrollY > 20);
  };
  onScrollNav();

  /* ---------- 4. SCROLL PROGRESS ---------- */
  const progress = $('#scrollProgress');
  const updateProgress = () => {
    const h = document.documentElement;
    const scrolled = h.scrollTop / (h.scrollHeight - h.clientHeight || 1);
    if (progress) progress.style.width = (scrolled * 100).toFixed(2) + '%';
  };

  /* ---------- 5. BACK TO TOP ---------- */
  const backToTop = $('#backToTop');
  const toggleBackToTop = () => {
    if (backToTop) backToTop.classList.toggle('is-visible', window.scrollY > 500);
  };
  if (backToTop) {
    backToTop.addEventListener('click', () =>
      window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' })
    );
  }

  /* ---------- 6. MASTER SCROLL HANDLER ---------- */
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      onScrollNav();
      updateProgress();
      toggleBackToTop();
      ticking = false;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', updateProgress);

  /* ---------- 7. MOBILE MENU ---------- */
  const hamburger = $('#navHamburger');
  const navLinks = $('#navLinks');
  const closeMenu = () => {
    if (hamburger) hamburger.classList.remove('is-open');
    if (navLinks) navLinks.classList.remove('is-open');
    if (hamburger) hamburger.setAttribute('aria-expanded', 'false');
    if (dropdown) { dropdown.classList.remove('is-open'); dropdownToggle.setAttribute('aria-expanded', 'false'); }
    document.body.classList.remove('no-scroll');
  };
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      const open = navLinks.classList.toggle('is-open');
      hamburger.classList.toggle('is-open', open);
      hamburger.setAttribute('aria-expanded', String(open));
      document.body.classList.toggle('no-scroll', open);
    });
    // Close on link click (delegated)
    navLinks.addEventListener('click', (e) => {
      if (e.target.closest('a')) closeMenu();
    });
  }

  /* ---------- 8. SERVICES DROPDOWN ---------- */
  const dropdown = $('.nav__dropdown');
  const dropdownToggle = $('#servicesToggle');
  if (dropdown && dropdownToggle) {
    dropdownToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = dropdown.classList.toggle('is-open');
      dropdownToggle.setAttribute('aria-expanded', String(open));
    });
    // Close when clicking a dropdown link or outside
    document.addEventListener('click', (e) => {
      if (!dropdown.contains(e.target)) {
        dropdown.classList.remove('is-open');
        dropdownToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- 9. SMOOTH SCROLL for in-page anchors ---------- */
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id === '#') { e.preventDefault(); return; }
      if (id.length <= 1) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
      // Move focus for accessibility
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
  });

  /* ---------- 10. ACTIVE NAV INDICATOR (scrollspy) ---------- */
  const sections = ['home', 'about', 'contact'].map((id) => $('#' + id)).filter(Boolean);
  const navLinkEls = $$('.nav__link[data-section]');
  if ('IntersectionObserver' in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinkEls.forEach((l) => l.classList.toggle('is-active', l.dataset.section === id));
          }
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );
    sections.forEach((s) => spy.observe(s));
  }

  /* ---------- 11. REVEAL ANIMATIONS (IntersectionObserver) ---------- */
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !prefersReduced) {
    const revealObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry, i) => {
          if (entry.isIntersecting) {
            // Stagger children inside grids
            const parent = entry.target.parentElement;
            const siblings = parent ? Array.from(parent.children).filter((c) => c.classList.contains('reveal')) : [];
            const idx = siblings.indexOf(entry.target);
            entry.target.style.setProperty('--d', (idx > 0 ? idx * 0.08 : 0) + 's');
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    );
    revealEls.forEach((el) => revealObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- 12. STAT COUNTERS ---------- */
  const counters = $$('.stat__num');
  const runCounter = (el) => {
    const target = parseFloat(el.dataset.count) || 0;
    const suffix = el.dataset.suffix || '';
    const duration = 1600;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
      el.textContent = Math.round(eased * target) + suffix;
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = target + suffix;
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window && !prefersReduced) {
    const counterObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            runCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach((c) => counterObs.observe(c));
  } else {
    counters.forEach((c) => (c.textContent = (c.dataset.count || '') + (c.dataset.suffix || '')));
  }

  /* ---------- 13. FEATURE CARD DISCLOSURE ---------- */
  const featureCards = $$('.feature-card');
  featureCards.forEach((card) => {
    // Desktop hover handled by CSS; also support keyboard focus (CSS :focus-within)
    // Mobile: tap to toggle (close others)
    card.addEventListener('click', (e) => {
      if (window.matchMedia('(hover: none)').matches) {
        if (e.target.closest('.feature-card__more')) return; // let link work
        const wasOpen = card.classList.contains('is-open');
        featureCards.forEach((c) => c.classList.remove('is-open'));
        if (!wasOpen) card.classList.add('is-open');
      }
    });
  });
  // Close open card when clicking outside
  document.addEventListener('click', (e) => {
    if (window.matchMedia('(hover: none)').matches) {
      if (!e.target.closest('.feature-card')) {
        featureCards.forEach((c) => c.classList.remove('is-open'));
      }
    }
  });

  /* ---------- 14. CURSOR GLOW ---------- */
  const glow = $('#cursorGlow');
  if (glow && !prefersReduced && window.matchMedia('(hover: hover)').matches) {
    let gx = 0, gy = 0, cx = 0, cy = 0;
    window.addEventListener('mousemove', (e) => {
      gx = e.clientX; gy = e.clientY;
      glow.classList.add('is-active');
    });
    const glowLoop = () => {
      cx += (gx - cx) * 0.12;
      cy += (gy - cy) * 0.12;
      glow.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
      requestAnimationFrame(glowLoop);
    };
    glowLoop();
    document.addEventListener('mouseleave', () => glow.classList.remove('is-active'));
  }

  /* ---------- 15. BUTTON RIPPLE ---------- */
  $$('.btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      if (prefersReduced) return;
      const rect = btn.getBoundingClientRect();
      const ripple = document.createElement('span');
      const size = Math.max(rect.width, rect.height);
      ripple.className = 'ripple';
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = e.clientX - rect.left - size / 2 + 'px';
      ripple.style.top = e.clientY - rect.top - size / 2 + 'px';
      btn.appendChild(ripple);
      setTimeout(() => ripple.remove(), 600);
    });
  });

  /* ---------- 15b. CUTE BUTTON TEXT-SWAP + MAGNETIC ---------- */
  const magneticEls = $$('.magnetic');
  if (window.matchMedia('(hover: hover)').matches) {
    magneticEls.forEach((el) => {
      const label = el.querySelector('.btn__label');
      // Text swap micro-interaction (cute personality)
      const swapText = el.dataset.hoverText;
      if (label && swapText) {
        const baseText = label.innerHTML;
        el.addEventListener('mouseenter', () => { label.innerHTML = swapText; });
        el.addEventListener('mouseleave', () => { label.innerHTML = baseText; });
        el.addEventListener('focus', () => { label.innerHTML = swapText; });
        el.addEventListener('blur', () => { label.innerHTML = baseText; });
      }
      // Magnetic pull toward cursor
      if (!prefersReduced) {
        el.addEventListener('mousemove', (e) => {
          const rect = el.getBoundingClientRect();
          const mx = (e.clientX - rect.left - rect.width / 2) * 0.28;
          const my = (e.clientY - rect.top - rect.height / 2) * 0.4;
          el.style.setProperty('--mx', mx.toFixed(1) + 'px');
          el.style.setProperty('--my', my.toFixed(1) + 'px');
        });
        el.addEventListener('mouseleave', () => {
          el.style.setProperty('--mx', '0px');
          el.style.setProperty('--my', '0px');
        });
      }
    });
  }

  /* ---------- 16. CARD TILT (3D micro-interaction) ---------- */
  const tiltEls = $$('.tilt');
  if (!prefersReduced && window.matchMedia('(hover: hover)').matches) {
    tiltEls.forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        el.style.transform = `perspective(900px) rotateX(${(-py * 6).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg) translateY(-6px)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = '';
      });
    });
  }

  /* ---------- 17. CONTACT FORM VALIDATION ---------- */
  const contactForm = $('#contactForm');
  const formStatus = $('#formStatus');
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const setError = (input, msg) => {
    const field = input.closest('.field');
    field.classList.add('has-error');
    const errEl = field.querySelector('.field__error');
    if (errEl) errEl.textContent = msg;
  };
  const clearError = (input) => {
    const field = input.closest('.field');
    field.classList.remove('has-error');
    const errEl = field.querySelector('.field__error');
    if (errEl) errEl.textContent = '';
  };
  if (contactForm) {
    const fields = {
      cName: { el: $('#cName'), validate: (v) => (v.trim() ? '' : 'Please enter your name.') },
      cEmail: { el: $('#cEmail'), validate: (v) => (!v.trim() ? 'Please enter your email.' : emailRe.test(v) ? '' : 'Enter a valid email address.') },
      cSubject: { el: $('#cSubject'), validate: (v) => (v.trim() ? '' : 'Please enter a subject.') },
      cMessage: { el: $('#cMessage'), validate: (v) => (v.trim().length >= 10 ? '' : 'Message must be at least 10 characters.') },
    };
    Object.values(fields).forEach((f) => {
      f.el.addEventListener('input', () => clearError(f.el));
      f.el.addEventListener('blur', () => {
        const msg = f.validate(f.el.value);
        if (msg) setError(f.el, msg); else clearError(f.el);
      });
    });
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      Object.values(fields).forEach((f) => {
        const msg = f.validate(f.el.value);
        if (msg) { setError(f.el, msg); ok = false; }
        else clearError(f.el);
      });
      if (!ok) {
        formStatus.textContent = 'Please fix the highlighted fields.';
        formStatus.className = 'form__status is-error';
        return;
      }
      // Demo only — no backend. Show success state.
      formStatus.textContent = 'Thanks! Your message is validated locally (demo — no email sent).';
      formStatus.className = 'form__status is-success';
      contactForm.reset();
    });
  }

  /* ---------- 18. NEWSLETTER VALIDATION ---------- */
  const nlForm = $('#newsletterForm');
  const nlStatus = $('#nlStatus');
  const nlEmail = $('#nlEmail');
  if (nlForm && nlEmail) {
    const nlErr = nlForm.querySelector('.field__error');
    nlEmail.addEventListener('input', () => { nlErr.textContent = ''; nlEmail.closest('.newsletter__form').classList.remove('has-error'); });
    nlForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!nlEmail.value.trim()) { nlErr.textContent = 'Please enter your email.'; nlStatus.textContent = ''; return; }
      if (!emailRe.test(nlEmail.value.trim())) { nlErr.textContent = 'Enter a valid email address.'; nlStatus.textContent = ''; return; }
      nlErr.textContent = '';
      nlStatus.textContent = 'Subscribed! (demo — no email sent).';
      nlStatus.className = 'form__status is-success';
      nlForm.reset();
    });
  }

  /* ---------- 19. LEGAL MODAL ---------- */
  const legalModal = $('#legalModal');
  const modalBody = $('#modalBody');
  const modalTitle = $('#modalTitle');
  const openModal = (title, html) => {
    if (!legalModal) return;
    modalTitle.textContent = title;
    modalBody.innerHTML = html;
    legalModal.classList.add('is-open');
    legalModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
  };
  const closeModal = () => {
    if (!legalModal) return;
    legalModal.classList.remove('is-open');
    legalModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
  };
  if (legalModal) {
    $$('[data-legal]').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const kind = link.dataset.legal;
        if (kind === 'privacy') {
          openModal('Privacy Policy',
            '<p>We respect your privacy. This demo site does not collect or store personal data. In production, we would describe cookies, analytics, and data handling here.</p><p>Contact hello@miraegroups.com for any privacy questions.</p>');
        } else {
          openModal('Terms &amp; Conditions',
            '<p>These are placeholder terms for a demo landing page. A production site would outline acceptable use, liabilities, and service agreements.</p><p>© 2026 Mirae Groups. All Rights Reserved.</p>');
        }
      });
    });
    legalModal.addEventListener('click', (e) => { if (e.target.closest('[data-close-modal]')) closeModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
  }
})();
