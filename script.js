/* =========================================================
   COCO CONCRETE — SITE SCRIPT
   Vanilla JS only. Organized by feature.
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Footer year ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Sticky nav shadow on scroll ---------- */
  const nav = document.getElementById('nav');
  const toTopBtn = document.getElementById('toTop');
  const onScroll = () => {
    const scrolled = window.scrollY > 12;
    nav.classList.toggle('is-scrolled', scrolled);
    toTopBtn.classList.toggle('is-visible', window.scrollY > 600);
  };
  document.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  toTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- Mobile menu toggle ---------- */
  const burgerBtn = document.getElementById('burgerBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  burgerBtn.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('is-open');
    burgerBtn.setAttribute('aria-expanded', String(isOpen));
    burgerBtn.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  });
  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('is-open');
      burgerBtn.setAttribute('aria-expanded', 'false');
    });
  });

  /* ---------- Scroll reveal (IntersectionObserver) ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry, idx) => {
        if (entry.isIntersecting) {
          // small stagger for elements revealed together
          setTimeout(() => entry.target.classList.add('is-visible'), (idx % 4) * 80);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  /* ---------- Animated stat counters ---------- */
  const counters = document.querySelectorAll('.trust__num');
  const animateCounter = (el) => {
    const raw = el.textContent.trim();
    const match = raw.match(/[\d.]+/);
    if (!match) return; // non-numeric (e.g. "2")
    const target = parseFloat(match[0]);
    const suffix = raw.replace(match[0], '');
    const duration = 1400;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.floor(eased * target);
      el.textContent = value + suffix;
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = raw;
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window && counters.length) {
    const counterIO = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach(el => counterIO.observe(el));
  }

  /* =========================================================
     SIGNATURE ELEMENT — Drag-to-reveal "Dirt into Value" slider
     ========================================================= */
  const frame = document.querySelector('.reveal-slider__frame');
  const beforeWrap = document.getElementById('beforeWrap');
  const handle = document.getElementById('sliderHandle');

  if (frame && beforeWrap && handle) {
    let dragging = false;

    const setPosition = (percent) => {
      const clamped = Math.max(4, Math.min(96, percent));
      beforeWrap.style.width = clamped + '%';
      handle.style.left = clamped + '%';
      handle.setAttribute('aria-valuenow', Math.round(clamped));
      // keep the "before" image visually stable across the crop by sizing it to the frame width
      const frameWidth = frame.offsetWidth;
      const beforeImg = beforeWrap.querySelector('img');
      if (beforeImg) beforeImg.style.width = frameWidth + 'px';
    };

    const percentFromEvent = (clientX) => {
      const rect = frame.getBoundingClientRect();
      return ((clientX - rect.left) / rect.width) * 100;
    };

    const start = () => { dragging = true; frame.style.cursor = 'ew-resize'; };
    const end = () => { dragging = false; };
    const move = (clientX) => { if (dragging) setPosition(percentFromEvent(clientX)); };

    // Mouse
    handle.addEventListener('mousedown', start);
    frame.addEventListener('mousedown', (e) => { start(); setPosition(percentFromEvent(e.clientX)); });
    window.addEventListener('mousemove', (e) => move(e.clientX));
    window.addEventListener('mouseup', end);

    // Touch
    handle.addEventListener('touchstart', start, { passive: true });
    frame.addEventListener('touchstart', (e) => {
      start();
      setPosition(percentFromEvent(e.touches[0].clientX));
    }, { passive: true });
    window.addEventListener('touchmove', (e) => move(e.touches[0].clientX), { passive: true });
    window.addEventListener('touchend', end);

    // Keyboard accessibility
    handle.addEventListener('keydown', (e) => {
      const current = parseFloat(handle.getAttribute('aria-valuenow')) || 50;
      if (e.key === 'ArrowLeft') setPosition(current - 5);
      if (e.key === 'ArrowRight') setPosition(current + 5);
    });

    // Init + keep sized on resize
    setPosition(50);
    window.addEventListener('resize', () => {
      const current = parseFloat(handle.getAttribute('aria-valuenow')) || 50;
      setPosition(current);
    });

    // Gentle auto-play hint on load: sweep once to invite interaction
    let hasInteracted = false;
    ['mousedown', 'touchstart', 'keydown'].forEach(evt =>
      handle.addEventListener(evt, () => hasInteracted = true, { once: true })
    );
    const introSweep = () => {
      if (hasInteracted) return;
      setPosition(62);
      setTimeout(() => { if (!hasInteracted) setPosition(50); }, 900);
    };
    setTimeout(introSweep, 1200);
  }

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll('.faq__q').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq__item');
      const answer = item.querySelector('.faq__a');
      const isOpen = btn.getAttribute('aria-expanded') === 'true';

      // close all others
      document.querySelectorAll('.faq__q').forEach(other => {
        if (other !== btn) {
          other.setAttribute('aria-expanded', 'false');
          other.closest('.faq__item').querySelector('.faq__a').style.maxHeight = null;
        }
      });

      btn.setAttribute('aria-expanded', String(!isOpen));
      answer.style.maxHeight = isOpen ? null : answer.scrollHeight + 'px';
    });
  });

  /* ---------- Contact form (front-end only, no backend) ---------- */
  const contactForm = document.getElementById('contactForm');
  const formNote = document.getElementById('formNote');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('cf-name').value.trim();
      const phone = document.getElementById('cf-phone').value.trim();
      const service = document.getElementById('cf-service').value;

      if (!name || !phone || !service) {
        formNote.textContent = 'Please fill in your name, phone number, and service needed.';
        return;
      }
      formNote.style.color = '#2f7a4f';
      formNote.textContent = `Thanks, ${name.split(' ')[0]} — this is a design prototype, so nothing was sent yet. Once live, this form will reach CoCo Concrete directly.`;
      contactForm.reset();
    });
  }

  /* ---------- Newsletter form (front-end only) ---------- */
  const newsletterForm = document.getElementById('newsletterForm');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = newsletterForm.querySelector('input');
      const btn = newsletterForm.querySelector('button');
      const originalText = btn.textContent;
      btn.textContent = 'Signed Up ✓';
      input.value = '';
      setTimeout(() => { btn.textContent = originalText; }, 2200);
    });
  }

});
