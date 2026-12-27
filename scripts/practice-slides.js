(() => {
  const interval = 3500;
  const panels = [...document.querySelectorAll('.practice-card .card-images')].map(panel => {
    const slides = [...panel.querySelectorAll('.photo-tile')];
    if (slides.length < 2) return null;
    panel.classList.add('practice-slides');
    panel.setAttribute('role', 'group');
    panel.setAttribute('aria-label', 'Фотографии услуги');
    panel.setAttribute('aria-live', 'off');
    let current = 0;
    let timer;
    let progressAnimation;
    panel.style.setProperty('--slide-interval', `${interval}ms`);
    const indicators = document.createElement('div');
    indicators.className = 'slide-indicators';
    indicators.setAttribute('aria-hidden', 'true');
    slides.forEach(() => {
      const track = document.createElement('span');
      track.append(document.createElement('i'));
      indicators.append(track);
    });
    panel.append(indicators);
    const restart = () => {
      clearTimeout(timer);
      if (progressAnimation) progressAnimation.cancel();
      if (!document.hidden) {
        const fill = indicators.children[current].firstElementChild;
        progressAnimation = fill.animate(
          [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
          { duration: interval, easing: 'linear', fill: 'forwards' }
        );
        timer = setTimeout(() => show(current + 1), interval);
      }
    };
    const show = index => {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        slide.classList.toggle('is-active', i === current);
        slide.setAttribute('aria-hidden', String(i !== current));
        indicators.children[i].classList.toggle('is-active', i === current);
      });
      const next = slides[(current + 1) % slides.length].querySelector('img');
      if (next) next.loading = 'eager';
      restart();
    };
    const arrows = document.createElement('div');
    arrows.className = 'slide-arrows';
    [-1, 1].forEach(direction => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'slide-arrow';
      button.setAttribute('aria-label', direction < 0 ? 'Предыдущее фото' : 'Следующее фото');
      button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' +
        (direction < 0 ? 'M14 6l-6 6 6 6' : 'M10 6l6 6-6 6') + '"/></svg>';
      button.addEventListener('click', () => {
        show(current + direction);
      });
      arrows.append(button);
    });
    panel.append(arrows);
    panel.addEventListener('gallery-swipe', event => show(current + event.detail.direction));
    document.addEventListener('visibilitychange', restart);
    show(0);
    return panel;
  }).filter(Boolean);
})();
