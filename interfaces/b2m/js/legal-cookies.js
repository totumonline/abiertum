/**
 * Legal Cookies
 * Плашка согласия на cookie внизу экрана
 *
 * Бэк выводит блок legal-cookies с классом __hidden, только если у посетителя нет куки ttm__legal_cookies:
 * есть блок в DOM — значит согласие нужно, JS снимает __hidden и плашка плавно появляется (см. CSS)
 * Клик по любой кнопке legal-cookies--button скрывает плашку (__hidden)
 * и записывает в куку ttm__legal_cookies значение из data-cookie нажатой кнопки
 */

const LEGAL_COOKIES_CONFIG = {
  cookieName: 'ttm__legal_cookies',
  maxAge: 60 * 60 * 24 * 365 // секунд, 1 год
};

/**
 * Запись куки согласия: на весь сайт (path=/), на maxAge секунд,
 * Secure — только на https, иначе браузер куку не сохранит
 */
function setLegalCookie(value) {
  const secure = location.protocol === 'https:' ? '; Secure' : '';

  document.cookie = `${LEGAL_COOKIES_CONFIG.cookieName}=${encodeURIComponent(value)}; path=/; max-age=${LEGAL_COOKIES_CONFIG.maxAge}; SameSite=Lax${secure}`;
}

/**
 * Инициализация плашки: показывает ее и вешает обработчик на кнопки
 */
function initLegalCookies() {
  const block = document.querySelector('.legal-cookies');
  if (!block) return;

  block.classList.remove('__hidden');

  block.addEventListener('click', event => {
    const button = event.target.closest('.legal-cookies--button');
    if (!button) return;

    setLegalCookie(button.dataset.cookie || '');
    block.classList.add('__hidden');
  });
}

document.addEventListener('DOMContentLoaded', initLegalCookies);
