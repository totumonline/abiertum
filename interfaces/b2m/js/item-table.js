/**
 * Поля карточки товара в админке Totum
 * Показывает html, который собирают коды полей футера таблицы b2m___item
 * Подключается настройкой таблицы «Собственные JS-скрипты» (ttm_custom_js), двойной клик выполняет код действия поля
 */
App.customFields(['f_features', 'f_shipping_dimensions', 'f_options', 'f_sku_show'], {
  menu: false,
  draw(place, value, field) {
    place.innerHTML = App.sanitizeHTML(value);
    place.ondblclick = () => field.action();
  },
});
