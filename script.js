/* =========================================================
   La Casita de Don Pepe — interacciones + GSAP
   ========================================================= */

document.documentElement.classList.remove('no-js');

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Año dinámico en el footer ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Header: fondo al hacer scroll ---------- */
  const header = document.getElementById('siteHeader');
  const onScroll = () => {
    if (window.scrollY > 40) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Menú móvil ---------- */
  const toggle = document.getElementById('navToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const closeMenu = () => {
    toggle.classList.remove('open');
    mobileMenu.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    mobileMenu.setAttribute('aria-hidden', 'true');
  };
  toggle.addEventListener('click', () => {
    const open = toggle.classList.toggle('open');
    mobileMenu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    mobileMenu.setAttribute('aria-hidden', String(!open));
  });
  mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));

  /* ---------- Tabs de la carta ---------- */
  const tabs = document.querySelectorAll('.carta-tab');
  const panels = document.querySelectorAll('.carta-panel');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const cat = tab.dataset.cat;
      tabs.forEach(t => t.classList.toggle('is-active', t === tab));
      panels.forEach(p => {
        const match = p.dataset.panel === cat;
        p.classList.toggle('is-active', match);
        if (match && window.gsap) {
          gsap.fromTo(p.querySelectorAll('.menu-item'),
            { opacity: 0, y: 24 },
            { opacity: 1, y: 0, duration: .5, stagger: .06, ease: 'power2.out', overwrite: true }
          );
        }
      });
    });
  });

  /* ---------- GSAP ---------- */
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!window.gsap || reduceMotion) {
    document.body.classList.add('anim-off');
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  document.body.classList.add('gsap-ready');

  /* HERO — entrada secuencial al cargar */
  const heroItems = document.querySelectorAll('.hero [data-anim]');
  gsap.set(heroItems, { opacity: 0, y: 30 });
  gsap.to(heroItems, {
    opacity: 1, y: 0,
    duration: 1,
    ease: 'power3.out',
    stagger: 0.12,
    delay: 0.2
  });

  /* Parallax suave del fondo del hero */
  gsap.to('.hero-photo', {
    yPercent: 18,
    ease: 'none',
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: 'bottom top',
      scrub: true
    }
  });

  /* Entradas al scroll para todo lo demás */
  const animItems = document.querySelectorAll('[data-anim]:not(.hero [data-anim])');
  animItems.forEach(el => {
    const dir = el.getAttribute('data-anim');
    let from = { opacity: 0, y: 40 };
    if (dir === 'left')  from = { opacity: 0, x: -50 };
    if (dir === 'right') from = { opacity: 0, x: 50 };

    gsap.fromTo(el, from, {
      opacity: 1, x: 0, y: 0,
      duration: 0.9,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 88%',
        toggleActions: 'play none none none'
      }
    });
  });

  /* Stagger de los platos visibles dentro del panel activo al entrar a la carta */
  ScrollTrigger.batch('.carta-panel.is-active .menu-item', {
    start: 'top 92%',
    onEnter: batch => gsap.fromTo(batch,
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: .7, stagger: .08, ease: 'power2.out', overwrite: 'auto' }
    )
  });

  /* Badge "+20 años" — pequeño rebote al aparecer */
  const badge = document.querySelector('.nosotros-badge');
  if (badge) {
    gsap.from(badge, {
      scale: 0,
      rotate: -40,
      duration: 0.9,
      ease: 'back.out(1.8)',
      scrollTrigger: { trigger: badge, start: 'top 90%' }
    });
  }

  /* Strip de valores — entrada lateral escalonada */
  gsap.from('.strip-item', {
    opacity: 0, y: 20,
    duration: .6,
    stagger: .1,
    ease: 'power2.out',
    scrollTrigger: { trigger: '.strip', start: 'top 90%' }
  });

  /* Título del hero: ligera reacción al mover el mouse (solo desktop con puntero fino) */
  if (window.matchMedia('(pointer: fine)').matches) {
    const hero = document.querySelector('.hero');
    const title = document.querySelector('.hero-title');
    hero.addEventListener('mousemove', (e) => {
      const rx = (e.clientX / window.innerWidth - 0.5) * 12;
      const ry = (e.clientY / window.innerHeight - 0.5) * 8;
      gsap.to(title, { x: rx, y: ry, duration: .6, ease: 'power2.out' });
    });
    hero.addEventListener('mouseleave', () => {
      gsap.to(title, { x: 0, y: 0, duration: .8, ease: 'power2.out' });
    });
  }

  /* Refrescar ScrollTrigger cuando todo cargue (fuentes, etc.) */
  window.addEventListener('load', () => ScrollTrigger.refresh());
});
