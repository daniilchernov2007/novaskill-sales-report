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
 * Формирует JSON-ответ для Webhook.
 * @param {Object} payload
 */
function buildJsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON,
  );
}
