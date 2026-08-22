(() => {
  'use strict';

  const CANVAS_WIDTH = 1920;
  const CANVAS_HEIGHT = 5974;

  const viewport = document.querySelector('.canvas-viewport');
  const canvas = document.querySelector('.canvas');

  /* ---------- scale-to-fit ---------- */
  function applyScale() {
    const scale = Math.min(1, window.innerWidth / CANVAS_WIDTH);
    canvas.style.transform = `scale(${scale})`;
    viewport.style.height = (CANVAS_HEIGHT * scale) + 'px';
  }

  applyScale();
  window.addEventListener('resize', applyScale);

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

    const interactiveSelector = 'a, button, .btn, .navbar__contact';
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
