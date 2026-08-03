// ProMedius — shared site interactions
document.addEventListener('DOMContentLoaded', () => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Page loader ---- */
  const loader = document.getElementById('page-loader');
  if (loader) {
    let hidden = false;
    requestAnimationFrame(() => loader.classList.add('is-progressing'));
    const hideLoader = () => {
      if (hidden) return;
      hidden = true;
      loader.classList.add('is-complete');
      setTimeout(() => loader.classList.add('is-hidden'), 380);
    };
    if (document.readyState === 'complete') {
      hideLoader();
    } else {
      window.addEventListener('load', hideLoader);
      setTimeout(hideLoader, 4000);
    }
  }

  /* ---- Sticky nav: transparent -> solid ---- */
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('is-solid', window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---- Mobile menu ---- */
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileMenu = document.querySelector('.mobile-menu');
  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });
    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  /* ---- Team profile modal ---- */
  const profileModal = document.getElementById('profile-modal');
  const profileTrigger = document.querySelector('[data-profile-trigger]');
  if (profileModal && profileTrigger) {
    const openProfile = () => {
      profileModal.classList.add('is-open');
      profileModal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('profile-modal-open');
    };
    const closeProfile = () => {
      profileModal.classList.remove('is-open');
      profileModal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('profile-modal-open');
      profileTrigger.focus();
    };
    profileTrigger.addEventListener('click', openProfile);
    profileModal.querySelectorAll('[data-profile-close]').forEach(el => {
      el.addEventListener('click', closeProfile);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && profileModal.classList.contains('is-open')) closeProfile();
    });
  }

  /* ---- Announcement bar dismiss (session-persisted) ---- */
  const announcement = document.querySelector('.announcement');
  const closeBtn = document.querySelector('.announcement-close');
  if (announcement && closeBtn) {
    if (sessionStorage.getItem('pm_announcement_dismissed') === '1') {
      announcement.classList.add('is-hidden');
    }
    closeBtn.addEventListener('click', () => {
      announcement.classList.add('is-hidden');
      sessionStorage.setItem('pm_announcement_dismissed', '1');
    });
  }

  /* ---- Scroll reveal ---- */
  const revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach(el => el.classList.add('is-visible'));
    } else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
      revealEls.forEach((el, i) => {
        el.style.transitionDelay = reduceMotion ? '0ms' : `${Math.min(i % 4, 3) * 70}ms`;
        io.observe(el);
      });
    }
  }

  /* ---- FAQ accordion ---- */
  document.querySelectorAll('.faq-item').forEach(item => {
    const btn = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    if (!btn || !answer) return;
    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');
      // close siblings within same list
      const list = item.closest('.faq-list');
      if (list) {
        list.querySelectorAll('.faq-item.is-open').forEach(openItem => {
          if (openItem !== item) {
            openItem.classList.remove('is-open');
            openItem.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
            openItem.querySelector('.faq-answer').style.maxHeight = null;
          }
        });
      }
      item.classList.toggle('is-open', !isOpen);
      btn.setAttribute('aria-expanded', String(!isOpen));
      answer.style.maxHeight = !isOpen ? answer.scrollHeight + 'px' : null;
    });
  });

  /* ---- Portfolio filters ---- */
  const filterRow = document.querySelector('.filter-row');
  if (filterRow) {
    const cards = document.querySelectorAll('.portfolio-card');
    filterRow.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;
      filterRow.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const filter = btn.dataset.filter;
      cards.forEach(card => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.hidden = !match;
      });
    });
  }

  /* ---- Quote form conditional logic ---- */
  const quoteForm = document.querySelector('#quote-form');
  if (quoteForm) {
    const serviceInputs = quoteForm.querySelectorAll('input[name="service"]');
    const sections = {
      event: quoteForm.querySelector('[data-conditional="event"]'),
      marketing: quoteForm.querySelector('[data-conditional="marketing"]'),
      media: quoteForm.querySelector('[data-conditional="media"]'),
    };
    const map = {
      'Event Production': ['event'],
      'Lighting': ['event'],
      'Pro Audio': ['event'],
      'Marketing': ['marketing'],
      'Photography': ['media'],
      'Videography': ['media'],
      'Multiple Services': ['event', 'marketing', 'media'],
      'Not Sure Yet': [],
    };
    const updateSections = () => {
      const checked = quoteForm.querySelector('input[name="service"]:checked');
      const active = checked ? (map[checked.value] || []) : [];
      Object.entries(sections).forEach(([key, el]) => {
        if (!el) return;
        el.classList.toggle('is-visible', active.includes(key));
      });
    };
    serviceInputs.forEach(input => input.addEventListener('change', updateSections));
    updateSections();

    quoteForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const errorEl = document.querySelector('#quote-error');
      if (errorEl) errorEl.hidden = true;
      fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(quoteForm)).toString()
      }).then((res) => {
        if (!res.ok) throw new Error('Form submission failed');
        quoteForm.hidden = true;
        const success = document.querySelector('#quote-success');
        if (success) success.classList.add('is-visible');
        quoteForm.closest('.form-card')?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      }).catch(() => {
        if (errorEl) errorEl.hidden = false;
      });
    });
  }

  /* ---- Contact form ---- */
  const contactForm = document.querySelector('#contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const errorEl = document.querySelector('#contact-error');
      if (errorEl) errorEl.hidden = true;
      fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(contactForm)).toString()
      }).then((res) => {
        if (!res.ok) throw new Error('Form submission failed');
        contactForm.hidden = true;
        const success = document.querySelector('#contact-success');
        if (success) success.classList.add('is-visible');
      }).catch(() => {
        if (errorEl) errorEl.hidden = false;
      });
    });
  }

  /* ---- Mark active nav link ---- */
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links > a, .mobile-menu a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath) link.classList.add('is-active');
  });
});
