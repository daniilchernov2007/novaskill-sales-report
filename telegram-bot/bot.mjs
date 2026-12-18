/**
 * NovaSkill — Задача 2: локальный 24/7 Telegram-бот (long polling) на чистом Node.js (без сторонних зависимостей).
 * Принимает любой email от пользователя в Telegram и сразу записывает его на лист «Задача 2» в Google Таблицу.
 *
 * Переменные окружения:
 *   TELEGRAM_BOT_TOKEN  — токен бота (или путь через TELEGRAM_BOT_TOKEN_FILE)
 *   GOOGLE_SHEET_ID     — ID Google Таблицы
 *   GOOGLE_TOKEN_PATH   — путь к OAuth token.json (по умолчанию ~/.config/google-docs-mcp/token.json)
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const SHEET_ID = process.env.GOOGLE_SHEET_ID || '1laDFwIVi3kuUozf6BSMOldbq8gUL7prUUWZroLO5KYo';
const SHEET_NAME = 'Задача 2';
const TOKEN_PATH =
  process.env.GOOGLE_TOKEN_PATH ||
  path.join(os.homedir(), '.config', 'google-docs-mcp', 'token.json');

const BOT_TOKEN = (
  process.env.TELEGRAM_BOT_TOKEN ||
  (process.env.TELEGRAM_BOT_TOKEN_FILE
    ? fs.readFileSync(process.env.TELEGRAM_BOT_TOKEN_FILE, 'utf8')
    : '')
).trim();

if (!BOT_TOKEN) {
  console.error('ERROR: TELEGRAM_BOT_TOKEN or TELEGRAM_BOT_TOKEN_FILE is required.');
  process.exit(1);
}

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;

function loadGoogleToken() {
  const raw = fs.readFileSync(TOKEN_PATH, 'utf8').replace(/^\uFEFF/, '');
  return JSON.parse(raw);
}

function saveGoogleToken(tokenData) {
  fs.writeFileSync(TOKEN_PATH, JSON.stringify(tokenData, null, 2), 'utf8');
}

async function getValidGoogleAccessToken() {
  const tokenData = loadGoogleToken();
  const now = Date.now();
  // Refresh 2 minutes before expiry
  if (tokenData.access_token && tokenData.expiry_date && tokenData.expiry_date - now > 120_000) {
    return tokenData.access_token;
  }

  const body = new URLSearchParams({
    client_id: tokenData.client_id,
    client_secret: tokenData.client_secret,
    refresh_token: tokenData.refresh_token,
    grant_type: 'refresh_token',
  });

  const resp = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });

  if (!resp.ok) {
    const errText = await resp.text();
    throw new Error(`Google token refresh failed (${resp.status}): ${errText}`);
  }

  const refreshed = await resp.json();
  tokenData.access_token = refreshed.access_token;
  tokenData.expiry_date = Date.now() + refreshed.expires_in * 1000;
  saveGoogleToken(tokenData);
  return tokenData.access_token;
}

async function appendEmailToSheet(user, email) {
  const accessToken = await getValidGoogleAccessToken();
  const timestamp = new Date().toLocaleString('ru-RU', {
    timeZone: 'Asia/Yekaterinburg',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const telegramId = user?.id ? String(user.id) : '';
  const username = user?.username ? `@${user.username}` : '';
  const fullName = [user?.first_name || '', user?.last_name || ''].join(' ').trim();

  const range = encodeURIComponent(`'${SHEET_NAME}'!A:E`);
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${range}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`;

  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      values: [[timestamp, telegramId, username, fullName, email]],
    }),
  });

  if (!resp.ok) {
    const errText = await resp.text();
    throw new Error(`Google Sheets append failed (${resp.status}): ${errText}`);
  }
}

async function sendTelegramMessage(chatId, text) {
  await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text }),
  });
}

function extractValidEmail(text) {
  if (!text) return null;
  const match = text.match(EMAIL_REGEX);
  if (!match) return null;
  const email = match[0].toLowerCase();
  if (email.includes('..')) return null;
  return email;
}

async function handleMessage(message) {
  const chatId = message?.chat?.id;
  if (!chatId) return;

  const text = (message.text || '').trim();
  const user = message.from || {};

  if (text === '/start' || text.startsWith('/start ')) {
    const greetingName = user.first_name ? `, ${user.first_name}` : '';
    await sendTelegramMessage(
      chatId,
      `Привет${greetingName}! 👋\n\nОтправь любой email — я сразу сохраню его на лист «${SHEET_NAME}» в Google Таблице.`,
    );
    return;
  }

  const email = extractValidEmail(text);
  if (!email) {
    await sendTelegramMessage(
      chatId,
      'Не удалось распознать корректный email. Отправь адрес в формате name@example.com.',
    );
    return;
  }

  await appendEmailToSheet(user, email);
  console.log(`[SAVED] ${email} from ${user.username || user.id}`);
  await sendTelegramMessage(
    chatId,
    `Готово! Email ${email} сохранён на лист «${SHEET_NAME}».`,
  );
}

async function startPolling() {
  // Ensure any old webhook is cleared before long polling
  await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/deleteWebhook`);

  const meResp = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/getMe`);
  const me = await meResp.json();
  console.log(`Bot @${me.result?.username} started polling -> Sheet ${SHEET_ID} (${SHEET_NAME})`);

  let offset = 0;
  while (true) {
    try {
      const resp = await fetch(
        `https://api.telegram.org/bot${BOT_TOKEN}/getUpdates?timeout=25&offset=${offset}`,
      );
      const data = await resp.json();
      if (data.ok && Array.isArray(data.result)) {
        for (const update of data.result) {
          offset = update.update_id + 1;
          const msg = update.message || update.edited_message;
          if (msg) {
            await handleMessage(msg).catch((err) => {
              console.error('handleMessage error:', err);
            });
          }
        }
      }
    } catch (err) {
      console.error('Polling error:', err);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}

startPolling();
