/**
 * OLD MAPS – sdílené UI interakce
 * Nav scroll, mobile menu, theme toggle, scroll reveal
 */

const UI = (() => {
  const THEME_KEY = 'oldmaps-theme';

  /** Obnoví téma z localStorage – volej synchronně v <head> */
  function restoreThemeEarly() {
    if (localStorage.getItem(THEME_KEY) === 'light') {
      document.documentElement.classList.add('light');
    }
  }

  function initNavScroll() {
    const nav = document.getElementById('nav');
    if (!nav) return;
    window.addEventListener('scroll', () => {
      nav.classList.toggle('scrolled', window.scrollY > 40);
    });
  }

  function initMobileNav() {
    const nav = document.getElementById('nav');
    const btn = document.getElementById('navMenuBtn');
    const links = nav?.querySelector('.nav-links');
    if (!nav || !btn || !links) return;

    function close() {
      nav.classList.remove('menu-open');
      btn.setAttribute('aria-expanded', 'false');
    }

    btn.addEventListener('click', () => {
      const open = nav.classList.toggle('menu-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    links.querySelectorAll('a').forEach(a => a.addEventListener('click', close));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') close();
    });
  }

  function initThemeToggle() {
    const html = document.documentElement;
    const btn  = document.getElementById('themeToggle');
    if (!btn) return;

    btn.addEventListener('click', () => {
      html.classList.add('theme-transitioning');
      html.classList.toggle('light');
      localStorage.setItem(
        THEME_KEY,
        html.classList.contains('light') ? 'light' : 'dark'
      );
      setTimeout(() => html.classList.remove('theme-transitioning'), 350);
    });
  }

  function initReveal(threshold = 0.1) {
    const reveals = document.querySelectorAll('.reveal');
    if (!reveals.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          observer.unobserve(e.target);
        }
      });
    }, { threshold });

    reveals.forEach(el => observer.observe(el));
  }

  function init() {
    initNavScroll();
    initMobileNav();
    initThemeToggle();
    initReveal(document.body.dataset.revealThreshold
      ? parseFloat(document.body.dataset.revealThreshold)
      : 0.1);
  }

  return { restoreThemeEarly, init };
})();
