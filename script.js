const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');

function closeMenu() {
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Открыть меню');
  navigation.classList.remove('open');
}

menuButton.addEventListener('click', () => {
  if (menuButton.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    return;
  }
  menuButton.setAttribute('aria-expanded', 'true');
  menuButton.setAttribute('aria-label', 'Закрыть меню');
  navigation.classList.add('open');
});
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeMenu();
});

const practiceRows = Array.from(document.querySelectorAll('.builder-row'));
const total = document.querySelector('#combo-total');
const duration = document.querySelector('#combo-duration');
const comboHint = document.querySelector('#combo-hint');
const comboContact = document.querySelector('#combo-contact');
const currency = new Intl.NumberFormat('ru-RU');
let comboMessage = '';

const practices = practiceRows.map(row => ({
  row,
  name: row.dataset.practice,
  rate: Number(row.dataset.rate),
  checkbox: row.querySelector('.practice-checkbox')
}));

function formatPrice(price) {
  return `${currency.format(price)} ₽`;
}

function formatDuration(hours) {
  return `${hours} ${hours === 1 ? 'час' : 'часа'}`;
}

function updateCombo() {
  const selected = practices.filter(practice => practice.checkbox.checked);
  const hours = selected.length;
  const price = formatPrice(selected.reduce((sum, practice) => sum + practice.rate, 0));

  practices.forEach(practice => {
    practice.row.classList.toggle('selected', practice.checkbox.checked);
  });
  document.querySelectorAll('.combo-rates [data-rate]').forEach(rate => {
    rate.classList.toggle('active', Number(rate.dataset.rate) === hours);
  });
  document.querySelectorAll('.builder-progress span').forEach((segment, index) => {
    segment.classList.toggle('filled', index < hours);
  });

  total.textContent = price;
  duration.textContent = hours ? formatDuration(hours) : 'Выберите практики';
  comboContact.disabled = hours === 0;
  if (hours === 0) comboHint.textContent = 'Отметьте практики, чтобы записаться.';
  else if (hours === 1) comboHint.textContent = 'Один час — разовый приём. Добавьте ещё практику для комбо.';
  else comboHint.textContent = 'Вы сможете выбрать удобный мессенджер для согласования времени.';
  const services = selected.map(practice => `${practice.name} — 1 час`).join(', ');
  comboMessage = `Здравствуйте, Оксана! Хочу обсудить ${hours === 1 ? 'разовый приём' : 'комбо-приём'} на ${formatDuration(hours)} (${price}). Выбранные практики: ${services}.`;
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
  openContactDialog(comboMessage, `${duration.textContent} · ${total.textContent}`);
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

const galleryDialog = document.querySelector('#gallery-dialog');
const galleryImage = galleryDialog.querySelector('img');
const galleryClose = galleryDialog.querySelector('.gallery-close');
document.querySelectorAll('[data-gallery]').forEach(button => {
  button.addEventListener('click', () => {
    galleryImage.src = button.dataset.gallery;
    galleryImage.alt = button.querySelector('img').alt;
    galleryDialog.showModal();
  });
});
galleryClose.addEventListener('click', () => galleryDialog.close());
galleryDialog.addEventListener('click', event => {
  if (event.target === galleryDialog) galleryDialog.close();
});

if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('js');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
}
