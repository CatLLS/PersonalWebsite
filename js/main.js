(() => {
  'use strict';

  const CANVAS_WIDTH = 1920;
  const PATTERN_WIDTH = 541;
  const PATTERN_HEIGHT = 346.5;

  const viewport = document.querySelector('.canvas-viewport');
  const canvas = document.querySelector('.canvas');
  const footer = document.querySelector('.site-footer');

  /* ---------- scale-to-fit ----------
     clientWidth excludes the vertical scrollbar, so the canvas never
     overflows the visible area. On screens wider than the design the
     canvas is centred and the starfield continues into the gutters. */
  function applyScale() {
    const available = document.documentElement.clientWidth;
    const scale = Math.min(1, available / CANVAS_WIDTH);
    const offsetX = Math.max(0, (available - CANVAS_WIDTH * scale) / 2);
    const contentHeight = Math.max(canvas.offsetHeight, footer.offsetTop + footer.offsetHeight);

    canvas.style.transform = `translateX(${offsetX}px) scale(${scale})`;
    viewport.style.height = (contentHeight * scale) + 'px';
    viewport.style.backgroundSize = `${PATTERN_WIDTH * scale}px ${PATTERN_HEIGHT * scale}px`;
    viewport.style.backgroundPosition = `${offsetX}px 0`;
  }

  applyScale();
  window.addEventListener('resize', applyScale);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(applyScale);

  /* ---------- in-page links ----------
     Smooth-scroll to the target, leaving a little headroom above it.
     getBoundingClientRect already reflects the canvas scale. */
  const SCROLL_HEADROOM = 40;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const target = document.getElementById(link.getAttribute('href').slice(1));
    if (!target) return;

    e.preventDefault();
    const scale = canvas.getBoundingClientRect().width / CANVAS_WIDTH;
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
