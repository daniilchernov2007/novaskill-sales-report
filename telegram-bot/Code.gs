/**
 * NovaSkill — Задача 2: Telegram-бот для сбора email в Google Таблицу.
 *
 * Как хранить токен безопасно:
 * Откройте «Настройки проекта» (шестерёнка) → «Свойства скрипта» (Script Properties)
 * и добавьте свойство TELEGRAM_BOT_TOKEN со значением токена от @BotFather.
 */
const BOT_TOKEN = PropertiesService.getScriptProperties().getProperty('TELEGRAM_BOT_TOKEN');
const SHEET_NAME = 'Задача 2';
const HEADERS = ['Дата и время', 'Telegram ID', 'Username', 'Имя', 'Email'];

// Надёжное регулярное выражение для извлечения email из произвольного текста сообщения
const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;

/**
 * Healthcheck-эндпоинт для проверки доступности развёрнутого веб-приложения.
 */
function doGet() {
  return ContentService.createTextOutput(
    JSON.stringify({
      status: 'ok',
      sheet: SHEET_NAME,
    }),
  ).setMimeType(ContentService.MimeType.JSON);
}

/**
 * Обработчик входящих обновлений Telegram Webhook.
 * @param {GoogleAppsScript.Events.DoPost} e
 */
function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return buildJsonResponse({ ok: true });
    }

    const update = JSON.parse(e.postData.contents);
    const message = update.message || update.edited_message;

    if (!message || !message.chat || !message.chat.id) {
      return buildJsonResponse({ ok: true });
    }

    const chatId = message.chat.id;
    const text = (message.text || '').trim();
    const user = message.from || {};

    if (text === '/start' || text.indexOf('/start ') === 0) {
      const firstName = user.first_name ? `, ${user.first_name}` : '';
      sendTelegramMessage(
        chatId,
        `Привет${firstName}! 👋\n\nОтправьте ваш email в ответном сообщении — я проверю его и сохраню в таблицу NovaSkill.`,
      );
      return buildJsonResponse({ ok: true });
    }

    const extractedEmail = extractValidEmail(text);
    if (!extractedEmail) {
      sendTelegramMessage(
        chatId,
        'Не удалось распознать корректный email. Пожалуйста, отправьте адрес в формате name@example.com.',
      );
      return buildJsonResponse({ ok: true });
    }

    appendEmailRow(user, extractedEmail);
    sendTelegramMessage(
      chatId,
      `Спасибо! Ваш email ${extractedEmail} успешно сохранён в таблицу «${SHEET_NAME}».`,
    );

    return buildJsonResponse({ ok: true });
  } catch (error) {
    Logger.log('doPost error: ' + error);
    return buildJsonResponse({ ok: false, error: String(error) });
  }
}

/**
 * Однокликовая регистрация webhook в Telegram Bot API.
 * Передайте URL развёрнутого Web App (вида https://script.google.com/macros/s/.../exec).
 *
 * @param {string} webAppUrl
 */
function setWebhook(webAppUrl) {
  if (!BOT_TOKEN) {
    throw new Error('Не задано свойство скрипта TELEGRAM_BOT_TOKEN в Script Properties.');
  }
  if (!webAppUrl || typeof webAppUrl !== 'string') {
    throw new Error('Передайте URL развёрнутого веб-приложения в setWebhook(webAppUrl).');
  }

  const endpoint = `https://api.telegram.org/bot${BOT_TOKEN}/setWebhook`;
  const response = UrlFetchApp.fetch(endpoint, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify({ url: webAppUrl.trim() }),
    muteHttpExceptions: true,
  });

  const body = response.getContentText();
  Logger.log('setWebhook response: ' + body);
  return body;
}

/**
 * Извлекает и валидирует первый найденный email из текста.
 * @param {string} text
 * @returns {string|null}
 */
function extractValidEmail(text) {
  if (!text) {
    return null;
  }
  const match = text.match(EMAIL_REGEX);
  if (!match) {
    return null;
  }
  const email = match[0].toLowerCase();
  if (email.indexOf('..') !== -1) {
    return null;
  }
  return email;
}

/**
 * Возвращает лист «Задача 2», при отсутствии создаёт его и добавляет заголовки.
 * @returns {GoogleAppsScript.Spreadsheet.Sheet}
 */
function getOrCreateTargetSheet() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);

  if (!sheet) {
    sheet = spreadsheet.insertSheet(SHEET_NAME);
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }

  return sheet;
}

/**
 * Записывает данные пользователя и email новой строкой в лист «Задача 2».
 * @param {Object} user
 * @param {string} email
 */
function appendEmailRow(user, email) {
  const sheet = getOrCreateTargetSheet();
  const timestamp = Utilities.formatDate(
    new Date(),
    Session.getScriptTimeZone(),
    'yyyy-MM-dd HH:mm:ss',
  );
  const telegramId = user.id ? String(user.id) : '';
  const username = user.username ? '@' + user.username : '';
  const fullName = [user.first_name || '', user.last_name || ''].join(' ').trim();

  sheet.appendRow([timestamp, telegramId, username, fullName, email]);
}

/**
 * Отправляет текстовое сообщение пользователю через Telegram Bot API.
 * @param {number|string} chatId
 * @param {string} text
 */
function sendTelegramMessage(chatId, text) {
  if (!BOT_TOKEN) {
    throw new Error('Не задано свойство скрипта TELEGRAM_BOT_TOKEN в Script Properties.');
  }

  const endpoint = `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`;
  UrlFetchApp.fetch(endpoint, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify({
      chat_id: chatId,
      text: text,
    }),
    muteHttpExceptions: true,
  });
}

/**
 * Однокликовое заполнение листа «Задание №1» и подготовка листа «Задача 2».
 * Запустите эту функцию один раз в редакторе Apps Script (меню «Выполнить»).
 */
function fillTask1Sheet() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  let task1Sheet = spreadsheet.getSheetByName('Задание №1');

  if (!task1Sheet) {
    const firstSheet = spreadsheet.getSheets()[0];
    if (firstSheet && firstSheet.getName() !== SHEET_NAME && firstSheet.getLastRow() === 0) {
      firstSheet.setName('Задание №1');
      task1Sheet = firstSheet;
    } else {
      task1Sheet = spreadsheet.insertSheet('Задание №1', 0);
    }
  }

  task1Sheet.clear();

  const rows = [
    ['Параметр', 'Значение'],
    [
      '1. Ссылка на опубликованную страницу',
      'https://daniilchernov2007.github.io/novaskill-sales-report/',
    ],
    [
      '2. Ссылка на исходный код (GitHub)',
      'https://github.com/daniilchernov2007/novaskill-sales-report',
    ],
    [
      '3. Краткий управленческий вывод',
      'Да, NovaSkill стоит переходить на собственный отдел продаж поэтапно. За лето поток вырос почти вдвое (92 → 176 тёплых и 9 → 18 горячих заявок в день), при этом у аутсорса провален SLA (медиана ответа 8 ч 40 мин, только 6% за 15 мин, на 65% сообщений сначала отвечает бот), потому что 64% обращений приходят вечером (18:30–22:30). Собственный штат из 10 базовых менеджеров (12 с резервом на отпуска, болезни и пики при 7 чел. в смене) сопоставим по численности с аутсорсом (12 чел.), но позволяет сместить график на вечер и забрать высококонверсионные горячие заявки (43% оплат против 7% у тёплых), оставив гибкий резерв/партнёра на 2-дневные пики запусков.',
    ],
    [
      '4. Фактическое время работы и AI-инструменты',
      '~35 минут. Стек: React + TypeScript + Vite + Tailwind CSS + Vitest (23 автотеста). AI-инструменты: Antigravity / T3 Code.',
    ],
  ];

  task1Sheet.getRange(1, 1, rows.length, 2).setValues(rows);
  task1Sheet.getRange(1, 1, 1, 2).setFontWeight('bold').setBackground('#F3F4F6');
  task1Sheet.getRange(2, 1, rows.length - 1, 1).setFontWeight('bold');
  task1Sheet.getRange(1, 1, rows.length, 2).setWrap(true).setVerticalAlignment('top');
  task1Sheet.setColumnWidth(1, 320);
  task1Sheet.setColumnWidth(2, 680);

  // Также сразу подготовим лист «Задача 2» с заголовками
  getOrCreateTargetSheet();
}

/**
 * Формирует JSON-ответ для Webhook.
 * @param {Object} payload
 */
function buildJsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON,
  );
}
