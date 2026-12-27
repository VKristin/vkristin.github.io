(() => {
  const grid = document.querySelector('.review-grid');
  if (!grid) return;
  const cards = [...grid.querySelectorAll('.review-card')];
  grid.classList.add('is-enhanced');

  const update = () => cards.forEach(card => {
    const text = card.querySelector('.review-text');
    const expanded = card.classList.contains('is-expanded');
    card.querySelector('.review-read').hidden = !expanded && text.scrollHeight <= text.clientHeight + 1;
  });
  const observer = new ResizeObserver(update);
  cards.forEach(card => {
    observer.observe(card);
    observer.observe(card.querySelector('.review-text'));
  });
  window.addEventListener('load', update, { once: true });
  if (document.fonts) document.fonts.ready.then(update);
  update();

  grid.addEventListener('click', event => {
    const button = event.target.closest('[data-review]');
    if (!button) return;
    const card = button.closest('.review-card');
    const expanded = card.classList.toggle('is-expanded');
    const author = card.querySelector('h3').textContent;
    button.textContent = expanded ? 'Свернуть' : 'Читать полностью';
    button.setAttribute('aria-expanded', String(expanded));
    button.setAttribute('aria-label', `${expanded ? 'Свернуть отзыв' : 'Читать отзыв полностью'}: ${author}`);
    update();
    if (!expanded) {
      requestAnimationFrame(() => {
        const bounds = button.getBoundingClientRect();
        const header = document.querySelector('.header');
        const top = header ? header.getBoundingClientRect().bottom : 0;
        if (bounds.top < top || bounds.bottom > innerHeight) {
          card.scrollIntoView({ block: 'start', behavior: 'instant' });
        }
        button.focus({ preventScroll: true });
      });
    }
  });
})();
