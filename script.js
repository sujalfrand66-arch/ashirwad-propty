/**
 * Aashirwad Properties – script.js
 * Premium Real Estate Landing Page · Suratgarh, Rajasthan
 * Author: Senior Front-End Engineer
 * ─────────────────────────────────────────────────────────────────────────
 * Modules:
 *   1. Sticky Header
 *   2. Mobile Navigation
 *   3. Smooth Scroll (anchor links)
 *   4. Scroll Reveal Animations (IntersectionObserver)
 *   5. Hero Background Ken-Burns Effect
 *   6. Counter Animation (stats)
 *   7. Reviews Slider
 *   8. Property Search (WhatsApp redirect)
 *   9. Active Nav Highlight
 *  10. Floating Buttons visibility
 * ─────────────────────────────────────────────────────────────────────────
 */

(function () {
  'use strict';

  /* ──────────────────────────────────────────────── 1. Sticky Header ── */
  const header = document.getElementById('site-header');

  function handleScroll () {
    if (window.scrollY > 60) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll(); // run on load


  /* ──────────────────────────────────────────── 2. Mobile Navigation ── */
  const hamburger  = document.getElementById('hamburger');
  const mobileNav  = document.getElementById('mobile-nav');

  if (hamburger && mobileNav) {
    hamburger.addEventListener('click', function () {
      const isOpen = mobileNav.classList.toggle('open');
      hamburger.classList.toggle('open', isOpen);
      hamburger.setAttribute('aria-expanded', String(isOpen));
      // Prevent body scroll when menu is open
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close mobile nav when any link inside it is clicked
    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mobileNav.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });

    // Close on outside click
    document.addEventListener('click', function (e) {
      if (!header.contains(e.target) && mobileNav.classList.contains('open')) {
        mobileNav.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  }


  /* ────────────────────────────────────────────── 3. Smooth Scroll ── */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const headerOffset = parseInt(getComputedStyle(document.documentElement)
        .getPropertyValue('--header-h')) || 80;
      const top = target.getBoundingClientRect().top + window.scrollY - headerOffset;
      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  });


  /* ──────────────────────────────── 4. Scroll Reveal (IntersectionObserver) ── */
  const revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target); // animate once
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right')
    .forEach(function (el) { revealObserver.observe(el); });


  /* ──────────────────────────────── 5. Hero Background Ken-Burns Effect ── */
  const heroBg = document.querySelector('.hero-bg');
  if (heroBg) {
    // Trigger the CSS transition after page paint
    requestAnimationFrame(function () {
      setTimeout(function () {
        heroBg.classList.add('loaded');
      }, 100);
    });
  }


  /* ──────────────────────────────────────────── 6. Counter Animation ── */
  const counters = document.querySelectorAll('.stat-number[data-target]');

  function animateCounter (el) {
    const target   = parseFloat(el.dataset.target);
    const duration = 1800; // ms
    const step     = 16;   // ms per frame
    const steps    = Math.ceil(duration / step);
    let current    = 0;

    const timer = setInterval(function () {
      current++;
      const progress = current / steps;
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const value  = Math.round(eased * target);
      el.textContent = value;
      if (current >= steps) {
        el.textContent = target;
        clearInterval(timer);
      }
    }, step);
  }

  const counterObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(function (el) { counterObserver.observe(el); });


  /* ──────────────────────────────────────────── 7. Reviews Slider ── */
  const track      = document.getElementById('reviewsTrack');
  const prevBtn    = document.getElementById('reviewPrev');
  const nextBtn    = document.getElementById('reviewNext');
  const dotsWrap   = document.getElementById('reviewDots');

  if (track && prevBtn && nextBtn) {
    const cards     = Array.from(track.querySelectorAll('.review-card'));
    const total     = cards.length;
    let current     = 0;
    let autoTimer   = null;

    // Determine how many cards are visible based on viewport
    function visibleCount () {
      if (window.innerWidth <= 768) return 1;
      if (window.innerWidth <= 1024) return 2;
      return 3;
    }

    function maxIndex () {
      return Math.max(0, total - visibleCount());
    }

    // Build dots
    function buildDots () {
      dotsWrap.innerHTML = '';
      const count = maxIndex() + 1;
      for (let i = 0; i < count; i++) {
        const btn = document.createElement('button');
        btn.className = 'review-dot' + (i === current ? ' active' : '');
        btn.setAttribute('aria-label', 'Go to review ' + (i + 1));
        btn.addEventListener('click', function () { goTo(i); });
        dotsWrap.appendChild(btn);
      }
    }

    function updateDots () {
      const dots = dotsWrap.querySelectorAll('.review-dot');
      dots.forEach(function (d, i) {
        d.classList.toggle('active', i === current);
      });
    }

    function goTo (index) {
      current = Math.max(0, Math.min(index, maxIndex()));
      // Calculate offset: width of one card + gap (24px)
      const cardWidth = cards[0].offsetWidth + 24;
      track.style.transform = 'translateX(-' + (current * cardWidth) + 'px)';
      updateDots();
    }

    function next () { goTo(current >= maxIndex() ? 0 : current + 1); }
    function prev () { goTo(current <= 0 ? maxIndex() : current - 1); }

    nextBtn.addEventListener('click', function () { resetAuto(); next(); });
    prevBtn.addEventListener('click', function () { resetAuto(); prev(); });

    function startAuto () {
      autoTimer = setInterval(next, 4500);
    }
    function resetAuto () {
      clearInterval(autoTimer);
      startAuto();
    }

    // Touch / swipe support
    let touchStartX = 0;
    track.addEventListener('touchstart', function (e) {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    track.addEventListener('touchend', function (e) {
      const diff = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) {
        resetAuto();
        diff > 0 ? next() : prev();
      }
    }, { passive: true });

    // Keyboard navigation
    track.parentElement.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { resetAuto(); next(); }
      if (e.key === 'ArrowLeft')  { resetAuto(); prev(); }
    });

    // Init
    buildDots();
    startAuto();

    // Re-calc on resize
    let resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        buildDots();
        goTo(Math.min(current, maxIndex()));
      }, 200);
    });
  }


  /* ──────────────────────────────────── 8. Property Search – WhatsApp ── */
  const searchForm = document.getElementById('searchForm');

  if (searchForm) {
    searchForm.addEventListener('submit', function (e) {
      e.preventDefault();

      const location = this.location.value  || 'Suratgarh';
      const proptype = this.proptype.value  || 'any property';
      const budget   = this.budget.value    || 'any budget';

      // Map values to readable labels
      const locationLabel = {
        suratgarh: 'Suratgarh',
        raisinghnagar: 'Raisinghnagar',
        gharsana: 'Gharsana',
        anupgarh: 'Anupgarh',
        nearby: 'nearby areas'
      }[location] || location;

      const typeLabel = {
        plot: 'a Residential Plot',
        agri: 'Agricultural Land',
        commercial: 'a Commercial Property',
        house: 'a House or Villa',
        any: 'a property'
      }[proptype] || proptype;

      const budgetLabel = {
        '10-25': '₹10L–₹25L',
        '25-50': '₹25L–₹50L',
        '50-100': '₹50L–₹1Cr',
        '1cr+': 'above ₹1Cr'
      }[budget] || budget;

      const message = encodeURIComponent(
        'Hello Manoj Ji, I am looking for ' + typeLabel +
        ' in ' + locationLabel +
        ' within a budget of ' + budgetLabel +
        '. Please guide me.'
      );

      window.open('https://wa.me/919782681818?text=' + message, '_blank', 'noopener,noreferrer');
    });
  }


  /* ──────────────────────────────────────── 9. Active Nav Highlight ── */
  const sections = document.querySelectorAll('section[id]');
  const navLinks  = document.querySelectorAll('.main-nav a[href^="#"]');

  const navObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        navLinks.forEach(function (link) {
          link.classList.remove('active');
          if (link.getAttribute('href') === '#' + entry.target.id) {
            link.classList.add('active');
          }
        });
      }
    });
  }, {
    rootMargin: '-40% 0px -55% 0px',
    threshold: 0
  });

  sections.forEach(function (s) { navObserver.observe(s); });

  // Inject active style
  (function injectActiveStyle () {
    const style = document.createElement('style');
    style.textContent = '.main-nav a.active { color: var(--gold-light) !important; }';
    document.head.appendChild(style);
  }());


  /* ───────────────────────────── 10. Floating Button scroll visibility ── */
  const floatBtns = document.querySelectorAll('.float-btn');

  function toggleFloat () {
    const show = window.scrollY > 300;
    floatBtns.forEach(function (btn) {
      btn.style.opacity    = show ? '1' : '0';
      btn.style.pointerEvents = show ? 'auto' : 'none';
      btn.style.transform  = show ? 'translateY(0)' : 'translateY(16px)';
    });
  }

  // Initial style for transition
  floatBtns.forEach(function (btn) {
    btn.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
    btn.style.opacity    = '0';
    btn.style.pointerEvents = 'none';
    btn.style.transform  = 'translateY(16px)';
  });

  window.addEventListener('scroll', toggleFloat, { passive: true });
  toggleFloat();

}());