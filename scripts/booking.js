(() => {
  const practiceRows = Array.from(document.querySelectorAll('.builder-row'));
  const duration = document.querySelector('#combo-duration');
  const comboHint = document.querySelector('#combo-hint');
  const comboContact = document.querySelector('#combo-contact');
  let comboMessage = '';

  const practices = practiceRows.map(row => ({
    row,
    name: row.dataset.practice,
    checkbox: row.querySelector('.practice-checkbox')
  }));

  function formatDuration(hours) {
    return `${hours} ${hours === 1 ? 'час' : 'часа'}`;
  }

  function updateCombo() {
    const selected = practices.filter(practice => practice.checkbox.checked);
    const hours = selected.length;

    practices.forEach(practice => {
      practice.row.classList.toggle('selected', practice.checkbox.checked);
    });
    document.querySelectorAll('.builder-progress span').forEach((segment, index) => {
      segment.classList.toggle('filled', index < hours);
    });

    duration.textContent = hours ? formatDuration(hours) : '0 часов';
    comboContact.disabled = hours === 0;
    if (hours === 0) comboHint.textContent = 'Отметьте практики, чтобы записаться.';
    else if (hours === 1) comboHint.textContent = 'Один час — разовый приём. Добавьте ещё практику для комбо.';
    else comboHint.textContent = 'Вы сможете выбрать удобный мессенджер для согласования времени.';
    const services = selected.map(practice => `${practice.name} — 1 час`).join(', ');
    comboMessage = `Здравствуйте, Оксана! Хочу обсудить ${hours === 1 ? 'разовый приём' : 'комбо-приём'} на ${formatDuration(hours)}. Выбранные практики: ${services}.`;
  }

  practices.forEach(practice => practice.checkbox.addEventListener('change', updateCombo));
  updateCombo();

  const contactDialog = document.querySelector('#contact-dialog');
  const requestSummary = document.querySelector('#request-summary');
  const requestMessage = document.querySelector('#request-message');
  const maxInstructions = document.querySelector('#max-instructions');
  const copyStatus = document.querySelector('#copy-status');

  function openContactDialog(message, summary) {
    const encodedMessage = encodeURIComponent(message);
    requestSummary.textContent = summary;
    requestMessage.value = message;
    document.querySelector('#request-telegram').href = `https://t.me/+79824405272?text=${encodedMessage}`;
    document.querySelector('#request-whatsapp').href = `https://wa.me/79824405272?text=${encodedMessage}`;
    maxInstructions.hidden = true;
    copyStatus.textContent = '';
    contactDialog.showModal();
  }

  comboContact.addEventListener('click', () => {
    openContactDialog(comboMessage, duration.textContent);
  });
  document.querySelectorAll('[data-plan]').forEach(button => {
    button.addEventListener('click', () => {
      openContactDialog(`Здравствуйте, Оксана! Хочу обсудить абонемент: ${button.dataset.plan}.`, button.dataset.plan);
    });
  });
  contactDialog.querySelector('.dialog-close').addEventListener('click', () => contactDialog.close());
  contactDialog.addEventListener('click', event => {
    if (event.target === contactDialog) contactDialog.close();
  });
  document.querySelector('#request-max').addEventListener('click', () => {
    maxInstructions.hidden = false;
    requestMessage.focus();
    requestMessage.select();
  });
  document.querySelector('#copy-message').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(requestMessage.value);
      copyStatus.textContent = 'Сообщение скопировано.';
    } catch {
      requestMessage.focus();
      requestMessage.select();
      copyStatus.textContent = 'Текст выделен. Скопируйте его через Ctrl+C или меню телефона.';
    }
  });
})();
