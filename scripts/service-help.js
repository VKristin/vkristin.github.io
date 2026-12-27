(() => {
  const items = [...document.querySelectorAll('.service-info')];
  function close(item) {
    item.classList.remove('is-open');
    item.querySelector('.service-tooltip').hidden = true;
  }
  function open(item) {
    items.forEach(other => { if (other !== item) close(other); });
    item.classList.add('is-open');
    item.querySelector('.service-tooltip').hidden = false;
  }
  items.forEach(item => {
    const button = item.querySelector('.service-help');
    let touchWasOpen = false;
    let pointerType = '';
    button.addEventListener('pointerdown', event => {
      pointerType = event.pointerType;
      touchWasOpen = item.classList.contains('is-open');
    });
    button.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch') open(item);
    });
    item.addEventListener('pointerleave', event => {
      if (event.pointerType !== 'touch' && document.activeElement !== button) close(item);
    });
    button.addEventListener('focus', () => open(item));
    button.addEventListener('blur', () => {
      if (!item.matches(':hover')) close(item);
    });
    button.addEventListener('click', event => {
      if (event.detail > 0 && pointerType === 'touch' && touchWasOpen) close(item);
      else open(item);
    });
  });
  document.addEventListener('pointerdown', event => {
    items.forEach(item => { if (!item.contains(event.target)) close(item); });
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') items.forEach(close);
  });
})();
