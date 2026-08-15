// EMBERSMP — main.js
// Vanilla JS: mobile nav, smooth scroll, copy IP, toasts, scroll reveal, counters, accordion, gallery lightbox, navbar effect

document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const navToggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.nav');
  const navList = document.querySelector('.nav-list');
  const navLinks = document.querySelectorAll('.nav-link');
  const navbar = document.getElementById('navbar');
  const copyIpBtn = document.getElementById('copyIp');
  const copyJoinBtn = document.getElementById('copyJoin');
  const toast = document.getElementById('toast');
  const stats = document.querySelectorAll('.stat');
  const accTriggers = document.querySelectorAll('.acc-trigger');
  const gallery = document.getElementById('galleryGrid');
  const lightbox = document.getElementById('lightbox');
  const lbImage = document.getElementById('lbImage');
  const lbCaption = document.getElementById('lbCaption');
  const lbClose = document.getElementById('lbClose');

  // Mobile nav toggle
  navToggle && navToggle.addEventListener('click', () => {
    const expanded = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!expanded));
    nav.classList.toggle('active');
  });

  // Smooth anchor scrolling handled by CSS scroll-behavior, but ensure offset for sticky nav
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      // close mobile nav on click
      if (nav.classList.contains('active')) {
        nav.classList.remove('active');
        navToggle.setAttribute('aria-expanded', 'false');
      }
      // active state handled on scroll observer
    });
  });

  // Copy IP utility
  function showToast(message){
    toast.textContent = message;
    toast.classList.add('show');
    toast.setAttribute('aria-hidden','false');
    setTimeout(() => {
      toast.classList.remove('show');
      toast.setAttribute('aria-hidden','true');
    }, 2200);
  }

  async function copyText(text){
    try{
      await navigator.clipboard.writeText(text);
      showToast('آدرس سرور کپی شد!');
    }catch(e){
      // fallback
      const ta = document.createElement('textarea');ta.value = text;document.body.appendChild(ta);
      ta.select();document.execCommand('copy');ta.remove();
      showToast('آدرس کپی شد!');
    }
  }

  if (copyIpBtn) copyIpBtn.addEventListener('click', () => copyText(copyIpBtn.dataset.ip));
  if (copyJoinBtn) copyJoinBtn.addEventListener('click', () => copyText(copyJoinBtn.dataset.ip));

  // Navbar scroll effect and active links
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  const observerOptions = {root:null,rootMargin:'-20% 0px -40% 0px',threshold:0};
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const id = entry.target.id;
      const link = document.querySelector(`.nav-link[href="#${id}"]`);
      if (entry.isIntersecting) {
        navLinks.forEach(l=>l.classList.remove('active'));
        if (link) link.classList.add('active');
      }
    });
  }, observerOptions);
  sections.forEach(s=>sectionObserver.observe(s));

  // Navbar darker when scrolled
  window.addEventListener('scroll', () => {
    if (window.scrollY > 18) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');
  }, {passive:true});

  // Scroll reveal using IntersectionObserver
  const reveals = document.querySelectorAll('.card, .feature, .hero-title, .hero-desc, .section-title, .news, .mode, .step, .stat');
  const rObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal');
        obs.unobserve(entry.target);
      }
    });
  }, {threshold:0.15});
  reveals.forEach(el=>rObserver.observe(el));

  // Counter animation
  const counterObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = el.dataset.target;
        const numEl = el.querySelector('strong') || el.querySelector('.count') || el;
        if (!numEl) return;
        animateCounter(numEl, target);
        obs.unobserve(el);
      }
    });
  }, {threshold:0.6});
  stats.forEach(s=>counterObserver.observe(s));

  function animateCounter(el, target){
    let to = target;
    if (to === '∞') { el.textContent = '∞'; return; }
    const decimal = to.toString().includes('.');
    const end = decimal ? parseFloat(to) : parseInt(to,10);
    const duration = 1200;
    const start = 0;
    const startTime = performance.now();
    function step(now){
      const progress = Math.min((now - startTime)/duration,1);
      const value = start + (end - start) * easeOutCubic(progress);
      el.textContent = decimal ? (Math.round(value*100)/100) : Math.floor(value);
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = to;
    }
    requestAnimationFrame(step);
  }
  function easeOutCubic(t){ return 1 - Math.pow(1 - t, 3); }

  // Accordion (only one open)
  accTriggers.forEach(btn=>{
    btn.addEventListener('click', () => {
      const parent = btn.closest('.accordion-item');
      const isOpen = parent.classList.contains('open');
      document.querySelectorAll('.accordion-item').forEach(i=>i.classList.remove('open'));
      document.querySelectorAll('.acc-trigger').forEach(t=>t.setAttribute('aria-expanded','false'));
      if (!isOpen) {
        parent.classList.add('open');
        btn.setAttribute('aria-expanded','true');
      } else {
        btn.setAttribute('aria-expanded','false');
      }
    });
  });

  // Gallery lightbox
  if (gallery){
    gallery.addEventListener('click', (e) => {
      const fig = e.target.closest('.gallery-item');
      if (!fig) return;
      const img = fig.querySelector('img');
      openLightbox(img.dataset.full || img.src, fig.querySelector('figcaption')?.textContent || img.alt);
    });
    // keyboard accessibility
    gallery.querySelectorAll('.gallery-item').forEach(item=>{
      item.addEventListener('keydown', (e)=>{
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const img = item.querySelector('img');
          openLightbox(img.dataset.full || img.src, item.querySelector('figcaption')?.textContent || img.alt);
        }
      });
    });
  }

  function openLightbox(src, caption){
    lbImage.src = src;
    lbImage.alt = caption || '';
    lbCaption.textContent = caption || '';
    lightbox.setAttribute('aria-hidden','false');
    lightbox.style.display = 'flex';
    setTimeout(()=>lightbox.setAttribute('aria-hidden','false'),10);
  }
  function closeLightbox(){
    lightbox.setAttribute('aria-hidden','true');
    lightbox.style.display = 'none';
    lbImage.src = '';
    lbCaption.textContent = '';
  }
  lbClose && lbClose.addEventListener('click', closeLightbox);
  lightbox && lightbox.addEventListener('click', (e)=>{
    if (e.target === lightbox) closeLightbox();
  });
  window.addEventListener('keydown', (e)=>{
    if (e.key === 'Escape') {
      if (lightbox && lightbox.getAttribute('aria-hidden') === 'false') closeLightbox();
    }
  });

  // Accessibility: focus trap simple for lightbox (keep it light)
  lightbox && lightbox.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      // keep straightforward: close on ESC, buttons have focus, not heavy trap
    }
  });

  // Make sure images have no console errors (preload)
  document.querySelectorAll('img').forEach(img=>{
    img.addEventListener('error', ()=>{ img.style.opacity = '.6'; });
  });

  // initial reveal for top elements
  document.querySelectorAll('.hero-title, .hero-desc, .hero-visual').forEach(el=>{
    el.classList.add('reveal');
  });

});