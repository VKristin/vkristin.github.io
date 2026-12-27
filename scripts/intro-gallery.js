(() => {
  const gallery = document.querySelector('.intro-portrait');
  if (!gallery) return;
  const photos = [...gallery.querySelectorAll('img')];
  if (photos.length < 2) return;
  let current = 0;
  gallery.classList.add('intro-gallery');
  const controls = document.createElement('div');
  controls.className = 'intro-gallery-controls';
  const status = document.createElement('span');
  status.className = 'intro-gallery-status';
  status.setAttribute('aria-live', 'polite');
  const show = index => {
    current = (index + photos.length) % photos.length;
    photos.forEach((photo, i) => {
      photo.classList.toggle('is-active', current === i);
      photo.setAttribute('aria-hidden', String(current !== i));
    });
    status.textContent = `${current + 1} / ${photos.length}`;
  };
  [-1, 1].forEach(direction => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'slide-arrow';
    button.setAttribute('aria-label', direction < 0 ? 'Предыдущее фото Оксаны' : 'Следующее фото Оксаны');
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
      (direction < 0 ? 'M14 6l-6 6 6 6' : 'M10 6l6 6-6 6') + '"/></svg>';
    button.addEventListener('click', () => show(current + direction));
    controls.append(button);
  });
  controls.firstChild.after(status);
  gallery.append(controls);
  gallery.addEventListener('gallery-swipe', event => show(current + event.detail.direction));
  show(0);
})();
