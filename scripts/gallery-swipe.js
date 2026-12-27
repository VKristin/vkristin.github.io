(() => {
  document.querySelectorAll('.intro-portrait, .practice-card .card-images').forEach(gallery => {
    let gesture = null;
    gallery.classList.add('swipe-gallery');
    gallery.querySelectorAll('img').forEach(image => { image.draggable = false; });
    gallery.addEventListener('dragstart', event => event.preventDefault());
    const reset = () => {
      gesture = null;
      gallery.classList.remove('is-dragging');
    };
    gallery.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || event.target.closest('button, a')) return;
      gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, horizontal: false };
      gallery.setPointerCapture(event.pointerId);
    });
    gallery.addEventListener('pointermove', event => {
      if (!gesture || gesture.id !== event.pointerId) return;
      const dx = event.clientX - gesture.x;
      const dy = event.clientY - gesture.y;
      if (!gesture.horizontal && Math.max(Math.abs(dx), Math.abs(dy)) > 10) {
        if (Math.abs(dy) >= Math.abs(dx)) { reset(); return; }
        gesture.horizontal = true;
        gallery.classList.add('is-dragging');
      }
    });
    gallery.addEventListener('pointerup', event => {
      if (!gesture || gesture.id !== event.pointerId) return;
      const dx = event.clientX - gesture.x;
      const threshold = Math.min(80, Math.max(40, gallery.clientWidth * .12));
      const direction = dx < 0 ? 1 : -1;
      const shouldChange = gesture.horizontal && Math.abs(dx) >= threshold;
      reset();
      if (shouldChange) gallery.dispatchEvent(new CustomEvent('gallery-swipe', { detail: { direction } }));
    });
    gallery.addEventListener('pointercancel', reset);
    gallery.addEventListener('lostpointercapture', reset);
  });
})();
