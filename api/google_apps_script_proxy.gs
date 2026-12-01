/**
 * DetailCalc — Облачный API-мост на Google Apps Script (0 ₽/мес, 24/7, без ноутбука и без новых регистраций).
 *
 * Как запустить за 1 минуту:
 * 1. Откройте https://script.new (под вашим аккаунтом 7567866@gmail.com)
 * 2. Удалите всё и вставьте этот код → Ctrl/Cmd+S
 * 3. Нажмите «Начать развертывание» (Deploy) → «Новое развертывание» (New deployment)
 * 4. Тип: «Веб-приложение» (Web app)
 *    - Запуск от имени: «От моего имени» (Me)
 *    - У кого есть доступ: «Все» (Anyone)
 * 5. Нажмите «Развернуть» → разрешите доступ → скопируйте URL вида https://script.google.com/macros/s/.../exec
 */

const UPSTREAM_BASE = 'https://app.detailcalc-pro.workers.dev';
const ALLOWED_PATHS = {
  '/api/event': true,
  '/api/booking': true
};

function jsonOut(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return jsonOut({
    ok: true,
    service: 'DetailCalc API Proxy (Google Apps Script)',
    routes: ['/api/event', '/api/booking']
  });
}

function doPost(e) {
  try {
    var raw = e && e.postData && e.postData.contents ? e.postData.contents : '';
    if (!raw || raw.length > 524288) {
      return jsonOut({ ok: false, error: 'Invalid or oversized payload' });
    }

    var envelope = JSON.parse(raw);
    var path = envelope && typeof envelope.path === 'string' ? envelope.path : '';
    var payload = envelope && envelope.payload ? envelope.payload : null;

    if (!ALLOWED_PATHS[path] || !payload) {
      return jsonOut({ ok: false, error: 'Not Found' });
    }

    var resp = UrlFetchApp.fetch(UPSTREAM_BASE + path, {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify(payload),
      muteHttpExceptions: true
    });

    var code = resp.getResponseCode();
    return jsonOut({
      ok: code >= 200 && code < 300,
      status: code
    });
  } catch (err) {
    return jsonOut({
      ok: false,
      error: String(err)
    });
  }
}
