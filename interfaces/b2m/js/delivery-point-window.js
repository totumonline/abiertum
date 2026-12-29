/**
 * Delivery Point Window
 * Окно выбора пункта выдачи в заказе: открывается кодом по клику поля h_delivery_point (linkToDataHtml)
 * Html окна — <div class="delivery-point-window" data-html="base64">, где base64 — html кода пунктов выдачи метода доставки
 * Скрипт строит из него iframe и кнопку «Выбрать», ждет из iframe postMessage {type: "b2m-pickup-point", code}
 * и по кнопке пишет код пункта в h_delivery_point через edit таблицы Totum, затем закрывает окно
 * Скрипт загружается при каждом открытии окна, поэтому наблюдатель запускается один раз
 */
(function () {
  if (window.B2MDeliveryPointWindow) return;

  /**
   * Декодирование base64 в строку UTF-8
   */
  function decodeBase64(value) {
    const bytes = Uint8Array.from(atob(value), (char) => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }

  /**
   * Закрытие окна BootstrapDialog, в котором находится элемент
   */
  function closeDialog(element) {
    const dialogs = window.BootstrapDialog ? Object.values(window.BootstrapDialog.dialogs) : [];
    const dialog = dialogs.find((item) => item.getModal().get(0).contains(element));
    if (dialog) dialog.close();
  }

  /**
   * Запись кода пункта в h_delivery_point через edit таблицы Totum
   * Изменения применяются к таблице, окно закрывается; возвращает jQuery promise запроса
   */
  function savePoint(code, element) {
    const pcTable = $('#table').data('pctable');
    return pcTable.model.save({ params: { h_delivery_point: code } }).then((result) => {
      pcTable.table_modify(result);
      closeDialog(element);
    });
  }

  /**
   * Сборка окна: iframe с html пунктов и кнопка «Выбрать»
   * Кнопка активна после выбора пункта в iframe; сообщения других окон игнорируются
   */
  function initWindow(container) {
    container.classList.add('__ready');
    container.style.cssText = 'display: flex; flex-direction: column; gap: 10px;';

    const frame = document.createElement('iframe');
    frame.className = 'delivery-point-window--frame';
    frame.style.cssText = 'width: 100%; height: 600px; border: 0;';
    frame.srcdoc = decodeBase64(container.dataset.html || '');

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn btn-warning delivery-point-window--select';
    button.textContent = 'Выбрать';
    button.disabled = true;

    let selectedCode = '';

    function onMessage(event) {
      if (!document.body.contains(container)) {
        window.removeEventListener('message', onMessage);
        return;
      }
      if (event.source !== frame.contentWindow) return;
      if (!event.data || event.data.type !== 'b2m-pickup-point' || !event.data.code) return;
      selectedCode = String(event.data.code);
      button.disabled = false;
    }

    window.addEventListener('message', onMessage);

    button.addEventListener('click', () => {
      button.disabled = true;
      savePoint(selectedCode, container).fail(() => {
        button.disabled = false;
      });
    });

    container.append(frame, button);
  }

  /**
   * Поиск новых окон выбора пункта и их сборка
   */
  function initWindows() {
    document.querySelectorAll('.delivery-point-window:not(.__ready)').forEach(initWindow);
  }

  /**
   * Инициализация: наблюдатель за появлением окон в DOM
   */
  window.B2MDeliveryPointWindow = new MutationObserver(initWindows);
  window.B2MDeliveryPointWindow.observe(document.body, { childList: true, subtree: true });
  initWindows();
})();
