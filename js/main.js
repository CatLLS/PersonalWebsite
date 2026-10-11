(() => {
  'use strict';

  const CANVAS_WIDTH = 1920;
  const PATTERN_WIDTH = 541;
  const PATTERN_HEIGHT = 346.5;

  /* Stars scroll at this fraction of the page speed (1 = no parallax). */
  const STAR_PARALLAX = 0.7;

  /* Scroll arrival: an element starts ARRIVE_DISTANCE canvas px out to its
     side when its top reaches the bottom of the screen, and settles once its
     top has travelled ARRIVE_SPAN of the screen height. */
  const ARRIVE_DISTANCE = 520;
  const ARRIVE_SPAN = 0.55;

  const viewport = document.querySelector('.canvas-viewport');
  const canvas = document.querySelector('.canvas');
  const footer = document.querySelector('.site-footer');
  const starfield = document.querySelector('.starfield');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let scale = 1;

  /* ---------- scale-to-fit ----------
     clientWidth excludes the vertical scrollbar, so the canvas never
     overflows the visible area. On screens wider than the design the
     canvas is centred and the starfield continues into the gutters. */
  function applyScale() {
    const available = document.documentElement.clientWidth;
    scale = Math.min(1, available / CANVAS_WIDTH);
    const offsetX = Math.max(0, (available - CANVAS_WIDTH * scale) / 2);
    const contentHeight = Math.max(canvas.offsetHeight, footer.offsetTop + footer.offsetHeight);

    canvas.style.transform = `translateX(${offsetX}px) scale(${scale})`;
    viewport.style.height = (contentHeight * scale) + 'px';
    starfield.style.backgroundSize = `${PATTERN_WIDTH * scale}px ${PATTERN_HEIGHT * scale}px`;
    starfield.style.backgroundPosition = `${offsetX}px 0`;
    starfield.style.height = `calc(100lvh + ${PATTERN_HEIGHT * scale}px)`;
    measureArrivals();
    onScroll();
  }

  /* ---------- starfield parallax ----------
     The layer only ever moves by less than one pattern tile, so it can be a
     cheap fixed layer instead of a 7000px-tall one. */
  function updateStarfield() {
    const travelled = window.scrollY * (reduceMotion ? 1 : STAR_PARALLAX);
    const tile = PATTERN_HEIGHT * scale;
    starfield.style.transform = `translate3d(0, ${-(travelled % tile)}px, 0)`;
  }

  /* ---------- clouds & car arrive as you scroll to them ---------- */
  const arrivals = [...document.querySelectorAll('[data-arrive]')].map((el) => {
    const side = el.dataset.arrive;
    return {
      el,
      distance: Number(el.dataset.arriveDistance) || ARRIVE_DISTANCE,
      dir: side === 'left' ? -1 : side === 'right' ? 1 : 0, // 0 = pick from position
      top: 0,
    };
  });

  /* Canvas-space positions; offsetTop/offsetLeft ignore transforms, so the
     arrival offset never feeds back into the measurement. */
  function measureArrivals() {
    for (const a of arrivals) {
      a.top = a.el.offsetTop;
      if (!a.el.dataset.arrive) {
        const centre = a.el.offsetLeft + a.el.offsetWidth / 2;
        a.dir = centre < CANVAS_WIDTH / 2 ? -1 : 1;
      }
    }
  }

  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

  function updateArrivals() {
    const vh = window.innerHeight;
    const canvasTop = viewport.getBoundingClientRect().top;
    for (const a of arrivals) {
      const topOnScreen = canvasTop + a.top * scale;
      const t = Math.min(1, Math.max(0, (vh - topOnScreen) / (vh * ARRIVE_SPAN)));
      const p = easeOutCubic(t);
      a.el.style.setProperty('--arrive-x', `${(a.dir * a.distance * (1 - p)).toFixed(1)}px`);
      a.el.style.setProperty('--arrive-o', p.toFixed(3));
    }
  }

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      updateStarfield();
      if (!reduceMotion) updateArrivals();
    });
  }

  /* ---------- fit-to-width text ----------
     [data-fit] single-line labels shrink their font when the text is wider
     than the Figma slot, e.g. after the browser translates the page.
     Re-run whenever page text changes (translation swaps text in place). */
  const fitTargets = [...document.querySelectorAll('[data-fit]')];

  function fitText() {
    for (const el of fitTargets) {
      el.style.fontSize = '';
      // scrollWidth/clientWidth are whole pixels; ignore rounding-level overflow.
      if (el.scrollWidth - el.clientWidth > 2) {
        const ratio = el.clientWidth / el.scrollWidth;
        el.style.fontSize = `${parseFloat(getComputedStyle(el).fontSize) * ratio}px`;
      }
    }
  }

  let fitQueued = false;
  new MutationObserver(() => {
    if (fitQueued) return;
    fitQueued = true;
    requestAnimationFrame(() => { fitQueued = false; fitText(); });
  }).observe(document.body, { subtree: true, childList: true, characterData: true });

  applyScale();
  fitText();
  window.addEventListener('resize', applyScale);
  window.addEventListener('scroll', onScroll, { passive: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fitText(); applyScale(); });

  /* ---------- in-page links ----------
     Smooth-scroll to the target, leaving a little headroom above it.
     getBoundingClientRect already reflects the canvas scale. */
  const SCROLL_HEADROOM = 40;

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const target = document.getElementById(link.getAttribute('href').slice(1));
    if (!target) return;

    e.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY - SCROLL_HEADROOM * scale;
    window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? 'auto' : 'smooth' });
    history.replaceState(null, '', link.getAttribute('href'));
  });

  /* ---------- custom cursor ---------- */
  const cursor = document.getElementById('cursor');
  const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (hasFinePointer && cursor) {
    let targetX = -100, targetY = -100;
    let currentX = -100, currentY = -100;

    window.addEventListener('mousemove', (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
    });

    function raf() {
      currentX += (targetX - currentX) * 0.35;
      currentY += (targetY - currentY) * 0.35;
      cursor.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) rotate(45deg)`;
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    const interactiveSelector = 'a, button, .btn';
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(interactiveSelector)) {
        cursor.classList.add('cursor--hover');
      }
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(interactiveSelector)) {
        cursor.classList.remove('cursor--hover');
      }
    });
  } else if (cursor) {
    cursor.style.display = 'none';
  }
})();
