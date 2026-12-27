(() => {
  const builder = document.querySelector('#combo-builder');
  const serviceRows = [...builder.querySelectorAll('.service-duration')];
  const duration = document.querySelector('#combo-duration');
  const price = document.querySelector('#combo-price');
  const comboHint = document.querySelector('#combo-hint');
  const comboContact = document.querySelector('#combo-contact');
  let comboMessage = '';

  const minimumMinutes = Number(builder.dataset.minimumMinutes);
  const currency = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 });

  function plural(number, forms) {
    const lastTwo = number % 100;
    if (lastTwo >= 11 && lastTwo <= 14) return forms[2];
    const last = number % 10;
    return last === 1 ? forms[0] : last >= 2 && last <= 4 ? forms[1] : forms[2];
  }

  function formatDuration(minutes) {
    if (!minutes) return '0 минут';
    const hours = Math.floor(minutes / 60);
    const remainder = minutes % 60;
    const parts = [];
    if (hours) parts.push(`${hours} ${plural(hours, ['час', 'часа', 'часов'])}`);
    if (remainder) parts.push(`${remainder} ${plural(remainder, ['минута', 'минуты', 'минут'])}`);
    return parts.join(' ');
  }

  function updateCombo() {
    const selected = serviceRows.map(row => {
      const option = row.querySelector('.duration-toggle[aria-pressed="true"], input:checked');
      const minutes = option ? Number(option.dataset.minutes ?? option.value) : 0;
      row.classList.toggle('is-selected', minutes > 0);
      return { name: row.dataset.name, minutes, price: option ? Number(option.dataset.price) : 0 };
    }).filter(service => service.minutes > 0);
    const totalMinutes = selected.reduce((sum, service) => sum + service.minutes, 0);
    const totalPrice = selected.reduce((sum, service) => sum + service.price, 0);

    duration.textContent = formatDuration(totalMinutes);
    price.textContent = currency.format(totalPrice);
    comboContact.disabled = totalMinutes < minimumMinutes;
    if (!totalMinutes) {
      comboHint.textContent = 'Выберите услугу и длительность, чтобы записаться.';
    } else if (totalMinutes < minimumMinutes) {
      comboHint.textContent = `Минимальный приём — ${minimumMinutes} минут. Увеличьте длительность или добавьте услугу.`;
    } else {
      comboHint.textContent = 'В заявке будут указаны выбранные услуги, время и стоимость.';
    }
    const services = selected.map(service => `${service.name} — ${formatDuration(service.minutes)} (${currency.format(service.price)})`).join(';\n');
    const format = selected.length === 1 ? 'приём' : 'комбо-приём';
    comboMessage = `Здравствуйте, Оксана! Хочу записаться на ${format}.\n${services}\nИтого: ${formatDuration(totalMinutes)}, ${currency.format(totalPrice)}.`;
  }

  builder.addEventListener('change', updateCombo);
  builder.addEventListener('click', event => {
    const button = event.target.closest('.duration-toggle');
    if (!button) return;
    const selected = button.getAttribute('aria-pressed') === 'true';
    button.closest('.service-duration').querySelectorAll('.duration-toggle').forEach(option => {
      option.setAttribute('aria-pressed', String(option === button && !selected));
    });
    updateCombo();
  });
  window.addEventListener('pageshow', updateCombo);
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
    openContactDialog(comboMessage, `${duration.textContent} · ${price.textContent}`);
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
