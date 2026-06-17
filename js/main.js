'use strict';

const GVL = {
  currentPage: 'home',
  pages: ['home','services','fleet','pricing','booking','contact'],
};

document.addEventListener('DOMContentLoaded', () => {
  initLoader();
  initParticles();
  initNavbar();
  initSPA();
  initAnimationObserver();
  initHamburger();
  initForms();
  initBackToTop();
  initHeroSlideshow();
  updateYear();
});

/* Loader */
function initLoader() {
  const loader = document.getElementById('page-loader');
  if (!loader) return;
  setTimeout(() => {
    loader.classList.add('hidden');
    triggerPageAnimations();
    initVehicleSliders();
  }, 2000);
}

/* Hero Background Slideshow */
function initHeroSlideshow() {
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.slide-dot');
  if (!slides.length) return;
  let current = 0;
  function goTo(n) {
    slides[current].classList.remove('active');
    dots[current]?.classList.remove('active');
    current = (n + slides.length) % slides.length;
    slides[current].classList.add('active');
    dots[current]?.classList.add('active');
  }
  goTo(0);
  setInterval(() => goTo(current + 1), 5000);
  dots.forEach((d, i) => d.addEventListener('click', () => goTo(i)));
}

/* Vehicle Card Sliders */
function initVehicleSliders() {
  document.querySelectorAll('[data-slider]').forEach(wrap => {
    const slides = wrap.querySelectorAll('.vehicle-slide, .fleet-page-slide');
    const dots = wrap.querySelectorAll('.vehicle-dot, .fleet-slide-dot');
    const prevBtn = wrap.querySelector('.vehicle-arrow.prev, .fleet-slide-arrow.prev');
    const nextBtn = wrap.querySelector('.vehicle-arrow.next, .fleet-slide-arrow.next');
    if (!slides.length) return;
    let cur = 0;
    function goTo(n) {
      slides[cur].classList.remove('active');
      dots[cur]?.classList.remove('active');
      cur = (n + slides.length) % slides.length;
      slides[cur].classList.add('active');
      dots[cur]?.classList.add('active');
    }
    goTo(0);
    prevBtn?.addEventListener('click', e => { e.stopPropagation(); goTo(cur - 1); });
    nextBtn?.addEventListener('click', e => { e.stopPropagation(); goTo(cur + 1); });
    dots.forEach((d, i) => d.addEventListener('click', e => { e.stopPropagation(); goTo(i); }));
    // Auto-rotate every 4s
    let interval = setInterval(() => goTo(cur + 1), 4000);
    wrap.addEventListener('mouseenter', () => clearInterval(interval));
    wrap.addEventListener('mouseleave', () => { interval = setInterval(() => goTo(cur + 1), 4000); });
  });
}

/* Particles */
function initParticles() {
  const container = document.querySelector('.hero-particles');
  if (!container) return;
  for (let i = 0; i < 28; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.cssText = `left:${Math.random()*100}%;animation-duration:${6+Math.random()*12}s;animation-delay:${Math.random()*10}s;--drift:${(Math.random()-0.5)*100}px;width:${1+Math.random()*2}px;height:${1+Math.random()*2}px;`;
    container.appendChild(p);
  }
}

/* Navbar */
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;
  const update = () => {
    if (window.scrollY > 80) { navbar.classList.add('scrolled'); navbar.classList.remove('transparent'); }
    else { navbar.classList.remove('scrolled'); navbar.classList.add('transparent'); }
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
}

/* SPA Navigation */
function initSPA() {
  document.querySelectorAll('[data-page]').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      navigateTo(el.dataset.page);
    });
  });
  window.addEventListener('popstate', e => showPage(e.state?.page || 'home', false));
  const hash = window.location.hash.replace('#','') || 'home';
  showPage(GVL.pages.includes(hash) ? hash : 'home', false);
}

function navigateTo(page) {
  if (page === GVL.currentPage) return;
  showPage(page, true);
  window.history.pushState({ page }, '', `#${page}`);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showPage(page, push) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const target = document.getElementById(`page-${page}`);
  if (target) {
    target.classList.add('active');
    GVL.currentPage = page;
    updateNavActive();
    setTimeout(() => {
      triggerPageAnimations();
      initVehicleSliders();
      initNumberCounters();
    }, 60);
  }
}

function updateNavActive() {
  document.querySelectorAll('.nav-link').forEach(l => l.classList.toggle('active', l.dataset.page === GVL.currentPage));
}

/* Observer */
let observer;
function initAnimationObserver() {
  observer = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('in-view'); });
  }, { threshold: 0.12, rootMargin: '0px 0px -55px 0px' });
}
function triggerPageAnimations() {
  document.querySelectorAll('.page.active .fade-up, .page.active .fade-left, .page.active .fade-right').forEach(el => {
    el.classList.remove('in-view');
    observer?.unobserve(el);
    observer?.observe(el);
  });
}

/* Number Counters */
function initNumberCounters() {
  document.querySelectorAll('.page.active .stat-number[data-target]').forEach(counter => {
    if (counter.dataset.counted) return;
    counter.dataset.counted = '1';
    const target = parseInt(counter.dataset.target);
    const suffix = counter.dataset.suffix || '';
    let cur = 0;
    const inc = target / 75;
    const t = setInterval(() => {
      cur += inc;
      if (cur >= target) { cur = target; clearInterval(t); }
      counter.textContent = Math.floor(cur).toLocaleString() + suffix;
    }, 22);
  });
}

/* Hamburger */
function initHamburger() {
  const ham = document.querySelector('.hamburger');
  const menu = document.querySelector('.mobile-menu');
  const overlay = document.querySelector('.mobile-overlay');
  if (!ham || !menu) return;
  const close = () => { menu.classList.remove('open'); ham.classList.remove('open'); overlay.classList.remove('show'); document.body.style.overflow = ''; };
  ham.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    ham.classList.toggle('open', open);
    overlay.classList.toggle('show', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });
  overlay?.addEventListener('click', close);
  menu.querySelectorAll('[data-page]').forEach(l => l.addEventListener('click', close));
}

/* Forms */
function initForms() {
  const bf = document.getElementById('booking-form');
  if (bf) bf.addEventListener('submit', e => {
    e.preventDefault();
    const btn = e.target.querySelector('.form-submit');
    const orig = btn.innerHTML;
    btn.innerHTML = '<span>✓ Request Received — We\'ll Be In Touch Shortly</span>';
    btn.style.cssText = 'background:var(--gold);color:var(--green);border-color:var(--gold);';
    setTimeout(() => { btn.innerHTML = orig; btn.style.cssText = ''; e.target.reset(); }, 5000);
  });
  const cf = document.getElementById('contact-form');
  if (cf) cf.addEventListener('submit', e => {
    e.preventDefault();
    const btn = e.target.querySelector('.form-submit');
    const orig = btn.innerHTML;
    btn.innerHTML = '<span>✓ Message Sent — Thank You!</span>';
    btn.style.cssText = 'background:var(--gold);color:var(--green);border-color:var(--gold);';
    setTimeout(() => { btn.innerHTML = orig; btn.style.cssText = ''; e.target.reset(); }, 4500);
  });
}

/* Back to top */
function initBackToTop() {
  const btn = document.getElementById('back-top');
  if (!btn) return;
  window.addEventListener('scroll', () => {
    btn.style.opacity = window.scrollY > 400 ? '1' : '0';
    btn.style.pointerEvents = window.scrollY > 400 ? 'auto' : 'none';
  }, { passive: true });
}

function updateYear() {
  const el = document.getElementById('current-year');
  if (el) el.textContent = new Date().getFullYear();
}

window.navigateTo = navigateTo;
window.GVL = GVL;
