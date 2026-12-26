(() => {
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
})();
