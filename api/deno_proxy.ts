/**
 * DetailCalc — RU-accessible HTTPS API Proxy for Deno Deploy (0 ₽/мес, 24/7, без VPS и без ноутбука).
 *
 * Деплой за 1 минуту на https://console.deno.com/ прямо из GitHub (liprema/detailcalc):
 *   Entrypoint: api/deno_proxy.ts
 *   Переменные окружения не требуются (по умолчанию проксирует на app.detailcalc-pro.workers.dev).
 *   Опционально можно задать UPSTREAM_URL, если основной бэкенд переедет на другой адрес.
 *
 * Работает напрямую из РФ без VPN и с VPN из любой страны (инфраструктура Deno Deploy, не Cloudflare).
 */

const UPSTREAM_BASE = (Deno.env.get("UPSTREAM_URL") || "https://app.detailcalc-pro.workers.dev").replace(/\/$/, "");
const ALLOWED_POST_PATHS = new Set(["/api/event", "/api/booking"]);
const MAX_BODY_BYTES = 512 * 1024; // 512 KB

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
};

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...CORS_HEADERS,
    },
  });
}

Deno.serve(async (request: Request): Promise<Response> => {
  const url = new URL(request.url);

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  // Healthcheck
  if (request.method === "GET" && (url.pathname === "/" || url.pathname === "/health")) {
    return jsonResponse({
      ok: true,
      service: "DetailCalc API Proxy (Deno Deploy)",
      routes: Array.from(ALLOWED_POST_PATHS),
    });
  }

  // Разрешаем строго /api/event и /api/booking (также поддерживаем ?path=/api/...)
  const targetPath = url.searchParams.get("path") || url.pathname;
  if (request.method !== "POST" || !ALLOWED_POST_PATHS.has(targetPath)) {
    return jsonResponse({ ok: false, error: "Not Found" }, 404);
  }

  const contentLength = Number(request.headers.get("content-length") || "0");
  if (contentLength > MAX_BODY_BYTES) {
    return jsonResponse({ ok: false, error: "Payload Too Large" }, 413);
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).length > MAX_BODY_BYTES) {
      return jsonResponse({ ok: false, error: "Payload Too Large" }, 413);
    }
    // Проверяем, что тело — валидный JSON
    JSON.parse(rawBody);
  } catch {
    return jsonResponse({ ok: false, error: "Invalid JSON body" }, 400);
  }

  try {
    const upstreamResp = await fetch(`${UPSTREAM_BASE}${targetPath}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: rawBody,
      signal: AbortSignal.timeout(12_000),
    });

    const respText = await upstreamResp.text();
    return new Response(respText || JSON.stringify({ ok: upstreamResp.ok }), {
      status: upstreamResp.status,
      headers: {
        "Content-Type": upstreamResp.headers.get("content-type") || "application/json; charset=utf-8",
        ...CORS_HEADERS,
      },
    });
  } catch (err) {
    return jsonResponse(
      { ok: false, error: "Upstream unavailable", detail: err instanceof Error ? err.message : String(err) },
      502,
    );
  }
});
