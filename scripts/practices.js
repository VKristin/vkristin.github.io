(() => {
  const dialog = document.querySelector('#practice-dialog');
  const title = dialog.querySelector('#practice-dialog-title');
  const body = dialog.querySelector('.practice-dialog-body');
  const duration = dialog.querySelector('#practice-dialog-duration');

  document.querySelectorAll('.practice-card').forEach(card => {
    const details = card.querySelector('.practice-details');
    const description = details.querySelector('.practice-description');
    const button = document.createElement('button');
    button.className = 'practice-more';
    button.type = 'button';
    button.setAttribute('aria-label', `Подробнее: ${card.querySelector('h3').textContent}`);
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-controls', dialog.id);
    button.innerHTML = 'Подробнее <span class="material-symbols-rounded" aria-hidden="true">open_in_full</span>';

    button.addEventListener('click', () => {
      title.textContent = card.querySelector('h3').textContent;
      duration.textContent = card.querySelector('.practice-choice').firstChild.textContent.trim();
      body.replaceChildren(description.cloneNode(true));
      dialog.showModal();
      body.scrollTop = 0;
      title.focus({ preventScroll: true });
    });

    details.before(button);
    details.hidden = true;
  });

  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.querySelector('.practice-dialog-footer a').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
})();
