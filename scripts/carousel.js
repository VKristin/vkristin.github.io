(() => {
  document.querySelectorAll('[data-carousel]').forEach(carousel => {
    const track = carousel.querySelector('.carousel-track');
    const items = Array.from(track.children);
    const previous = carousel.querySelector('[data-carousel-prev]');
    const next = carousel.querySelector('[data-carousel-next]');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    function update() {
      previous.disabled = track.scrollLeft < 2;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    }

    function move(direction) {
      if (!items.length) return;
      const positions = items.map(item => item.offsetLeft - items[0].offsetLeft);
      const target = direction > 0
        ? positions.find(position => position > track.scrollLeft + 2)
        : positions.slice().reverse().find(position => position < track.scrollLeft - 2);
      track.scrollTo({
        left: target ?? (direction > 0 ? track.scrollWidth : 0),
        behavior: reducedMotion.matches ? 'instant' : 'smooth'
      });
    }

    previous.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    track.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        move(event.key === 'ArrowLeft' ? -1 : 1);
      }
    });
    track.addEventListener('scroll', update, { passive: true });
    new ResizeObserver(update).observe(track);
    update();
  });
})();
