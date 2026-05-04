/* ============================================================
   Shefa Ve'Bracha – Revivo Shalom
   Interactions: nav, scroll-reveal, counters, tilt, menu tabs,
   whatsapp form, back-to-top.
   ============================================================ */

(() => {
  'use strict';

  // ---------- Year ----------
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ---------- Sticky header ----------
  const header = document.getElementById('siteHeader');
  const onScroll = () => {
    if (window.scrollY > 30) header.classList.add('scrolled');
    else header.classList.remove('scrolled');

    const toTop = document.getElementById('toTop');
    if (window.scrollY > 600) toTop.classList.add('visible');
    else toTop.classList.remove('visible');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- Mobile menu ----------
  const burger = document.querySelector('.hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  if (burger && mobileMenu) {
    burger.addEventListener('click', () => {
      const open = burger.getAttribute('aria-expanded') === 'true';
      burger.setAttribute('aria-expanded', String(!open));
      if (open) {
        mobileMenu.hidden = true;
      } else {
        mobileMenu.hidden = false;
      }
    });
    mobileMenu.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        burger.setAttribute('aria-expanded', 'false');
        mobileMenu.hidden = true;
      });
    });
  }

  // ---------- Scroll reveal ----------
  const reveals = document.querySelectorAll('[data-reveal]');
  reveals.forEach(el => {
    const d = el.getAttribute('data-reveal-delay');
    if (d) el.style.setProperty('--reveal-delay', `${d}ms`);
    if (el.style.getPropertyValue('--i')) {
      const i = parseInt(getComputedStyle(el).getPropertyValue('--i')) || 0;
      el.style.setProperty('--reveal-delay', `${i * 90}ms`);
    }
  });
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  reveals.forEach(el => io.observe(el));

  // ---------- Counters ----------
  const counters = document.querySelectorAll('[data-counter]');
  const cIO = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.getAttribute('data-counter'), 10);
      const dur = 1600;
      const start = performance.now();
      const step = (now) => {
        const p = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased).toLocaleString('he-IL');
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      cIO.unobserve(el);
    });
  }, { threshold: 0.5 });
  counters.forEach(c => cIO.observe(c));

  // ---------- 3D tilt ----------
  const tilt = document.querySelector('.tilt');
  if (tilt && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const damp = 14;
    tilt.addEventListener('mousemove', (e) => {
      const r = tilt.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5;
      const y = (e.clientY - r.top) / r.height - .5;
      tilt.style.transform = `perspective(900px) rotateY(${x * damp}deg) rotateX(${-y * damp}deg) translateZ(0)`;
    });
    tilt.addEventListener('mouseleave', () => {
      tilt.style.transform = 'perspective(900px) rotateY(0) rotateX(0)';
    });
  }

  // ---------- Menu tabs ----------
  const tabs = document.querySelectorAll('.tab');
  const dishes = document.querySelectorAll('.dish');
  const showCat = (cat) => {
    dishes.forEach(d => {
      const match = d.getAttribute('data-cat') === cat;
      d.classList.toggle('show', match);
    });
  };
  tabs.forEach(t => {
    t.addEventListener('click', () => {
      tabs.forEach(x => { x.classList.remove('active'); x.setAttribute('aria-selected', 'false'); });
      t.classList.add('active');
      t.setAttribute('aria-selected', 'true');
      showCat(t.getAttribute('data-tab'));
    });
  });
  showCat('salads'); // default

  // ---------- WhatsApp form ----------
  const form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const name = (data.get('name') || '').toString().trim();
      const phone = (data.get('phone') || '').toString().trim();
      const event = (data.get('event') || '').toString();
      const guests = (data.get('guests') || '').toString();
      const date = (data.get('date') || '').toString();
      const notes = (data.get('notes') || '').toString().trim();

      if (!name || !phone) {
        alert('נא למלא שם וטלפון');
        return;
      }

      const lines = [
        'שלום, אשמח לקבל הצעת מחיר 🌿',
        `שם: ${name}`,
        `טלפון: ${phone}`,
        event ? `סוג אירוע: ${event}` : '',
        guests ? `מס' מוזמנים: ${guests}` : '',
        date ? `תאריך משוער: ${date}` : '',
        notes ? `הערות: ${notes}` : ''
      ].filter(Boolean);

      const text = encodeURIComponent(lines.join('\n'));
      const url = `https://wa.me/972509908052?text=${text}`;
      window.open(url, '_blank', 'noopener');
    });
  }

  // ---------- Back to top ----------
  const toTopBtn = document.getElementById('toTop');
  if (toTopBtn) {
    toTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ---------- Parallax floating hero items ----------
  const floats = document.querySelectorAll('.float');
  if (floats.length && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let raf = null;
    let mx = 0, my = 0;
    document.addEventListener('mousemove', (e) => {
      mx = (e.clientX / window.innerWidth - .5);
      my = (e.clientY / window.innerHeight - .5);
      if (!raf) raf = requestAnimationFrame(() => {
        floats.forEach((f, i) => {
          const depth = (i + 1) * 8;
          f.style.transform = `translate(${mx * depth}px, ${my * depth}px)`;
        });
        raf = null;
      });
    });
  }

  // ---------- Smooth-scroll offset for fixed header ----------
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href.length < 2) return;
      const el = document.querySelector(href);
      if (!el) return;
      e.preventDefault();
      const top = el.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();
