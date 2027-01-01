// Общий блок контактов для главной и страниц кейсов.
const contactsPlaceholder = document.querySelector('[data-shared-contacts]');
if (contactsPlaceholder) {
  const homePrefix = contactsPlaceholder.dataset.sharedContacts === 'case' ? 'index.html' : '';
  contactsPlaceholder.outerHTML = `<section class="contacts" id="contacts" aria-labelledby="contacts-title">
      <div class="contacts-stage">
        <div class="contact-lace" aria-hidden="true"></div>
        <img loading="lazy" class="contact-star-pink" srcset="assets/design-dec07/e6803-small.webp 1x" src="assets/design-dec07/e6803.webp" alt="" aria-hidden="true">
        <img loading="lazy" class="contact-star-sage" srcset="assets/design-dec07/2ba7b-small.webp 1x" src="assets/design-dec07/2ba7b.webp" alt="" aria-hidden="true">
        <div class="contacts-content">
          <h2 id="contacts-title">давайте <span>работать вместе</span></h2>
          <div class="contact-links"><a href="https://t.me/ErnestReyzer" target="_blank" rel="noopener noreferrer"><img loading="lazy" srcset="assets/design-dec07/c05b7-small.webp 1x" src="assets/design-dec07/c05b7.webp" alt="">телеграм</a><a href="mailto:reyzerer@gmail.com" target="_blank" rel="noopener noreferrer"><img loading="lazy" srcset="assets/design-dec07/9295a-small.webp 1x" src="assets/design-dec07/9295a.png" alt="">почта</a></div>
        </div>
        <footer class="footer"><span class="text-display-small">алена войнова | 2026 - ...</span><nav aria-label="Разделы портфолио"><a href="${homePrefix}#about">обо мне</a><a href="${homePrefix}#cases">кейсы</a><a href="#contacts">контакты</a></nav></footer>
      </div>
    </section>`;
}
