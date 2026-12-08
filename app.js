/**
 * DetailCalc PWA Engine
 * Интерактивный конфигуратор детейлинга + Кабинет студии + Мини-игра + Сквозная аналитика UTM
 */
(function () {
  'use strict';

  const STORAGE_KEYS = {
    config: 'detailcalc_config_v1',
    orders: 'detailcalc_orders_v1',
    analytics: 'detailcalc_analytics_v1'
  };

  // Глубокая копия стартового конфига (с поддержкой пресетов ?preset=aac, правок из админки и URL-персонализации)
  function loadConfig() {
    const base = JSON.parse(JSON.stringify(window.DETAILCALC_CONFIG));
    const p = new URLSearchParams(window.location.search);
    const presetKey = (p.get('preset') || '').trim().toLowerCase();
    const preset = presetKey && window.DETAILCALC_PRESETS && window.DETAILCALC_PRESETS[presetKey];

    if (preset) {
      const freshBackend = JSON.parse(JSON.stringify(base.backend || {}));
      const freshViral = JSON.parse(JSON.stringify(base.viral || {}));
      Object.assign(base, JSON.parse(JSON.stringify(preset)));
      base.brand = Object.assign({}, window.DETAILCALC_CONFIG.brand, preset.brand || {});
      base.backend = Object.assign({}, freshBackend, preset.backend || {});
      base.viral = Object.assign({}, freshViral, preset.viral || {});
      document.title = `${base.brand.name} — Интерактивный 3D-конфигуратор детейлинга`;
    } else {
      try {
        const saved = localStorage.getItem(STORAGE_KEYS.config);
        if (saved) {
          const parsed = JSON.parse(saved);
          const freshBackend = JSON.parse(JSON.stringify(base.backend || {}));
          Object.assign(base, parsed);
          // Всегда берём актуальные backend API endpoints из свежего config.js,
          // чтобы старый localStorage не возвращал заблокированный URL
          base.backend = Object.assign(
            {},
            freshBackend,
            parsed.backend && parsed.backend.studioChatId ? { studioChatId: parsed.backend.studioChatId } : {}
          );
        }
      } catch (_) {}
    }

    // Мгновенная персонализация демо по URL (?studio=...&city=...&accent=...&tg=...&theme=...)
    // Позволяет генерировать 100+ именных демо-ссылок для студий без единого редеплоя!
    try {
      const studio = p.get('studio');
      const city = p.get('city');
      const accent = p.get('accent');
      const tg = p.get('tg');
      const theme = p.get('theme');
      const slug = p.get('slug');

      if (studio) {
        base.brand.name = studio.trim().toUpperCase().slice(0, 42);
        base.studioSlug = slug || studio.toLowerCase().replace(/[^a-zа-я0-9]+/gi, '_').replace(/^_|_$/g, '').slice(0, 28) || base.studioSlug;
        document.title = `${base.brand.name} — Интерактивный 3D-конфигуратор детейлинга`;
      }
      if (city) base.brand.city = city.trim().slice(0, 48);
      if (accent && ['gold', 'cyan', 'blue', 'red', 'emerald', 'aac', 'artton'].includes(accent)) base.brand.accentPreset = accent;
      if (tg) base.brand.telegram = tg.startsWith('@') ? tg : '@' + tg;
      if (theme && ['dark', 'light'].includes(theme)) base.brand.defaultTheme = theme;
    } catch (_) {}

    return base;
  }

  let config = loadConfig();

  // Для реальных продакшн-студий изолируем хранилище заявок и аналитики по studioSlug
  if (config.isProduction && config.studioSlug) {
    STORAGE_KEYS.config = `detailcalc_config_${config.studioSlug}`;
    STORAGE_KEYS.orders = `detailcalc_orders_${config.studioSlug}`;
    STORAGE_KEYS.analytics = `detailcalc_analytics_${config.studioSlug}`;
  }

  // Проверка доступа к кабинету студии (для продакшн-студий кабинет скрыт от клиентов и защищён PIN-кодом)
  function isAdminAuthorized() {
    if (!config.adminPin) return true;
    try {
      return sessionStorage.getItem(`detailcalc_admin_ok_${config.studioSlug}`) === '1';
    } catch (_) {
      return false;
    }
  }

  function hasAdminUrlFlag() {
    try {
      const p = new URLSearchParams(window.location.search);
      return p.get('admin') === '1' || p.get('admin') === 'true';
    } catch (_) {
      return false;
    }
  }

  function requestAdminAccess() {
    if (isAdminAuthorized()) return true;
    const entered = window.prompt('Введите PIN-код кабинета студии:');
    if (entered !== null && entered.trim() === String(config.adminPin)) {
      try {
        sessionStorage.setItem(`detailcalc_admin_ok_${config.studioSlug}`, '1');
      } catch (_) {}
      const wrap = document.getElementById('modeSwitchWrap');
      if (wrap) wrap.style.display = '';
      showToast('Доступ к кабинету студии открыт');
      return true;
    }
    if (entered !== null) showToast('Неверный PIN-код');
    return false;
  }

  // Состояние конфигуратора
  const state = {
    mode: 'client', // client | admin
    adminTab: 'orders', // orders | branding | analytics
    view: 'top', // top | side
    theme: config.brand.defaultTheme || 'dark',
    bodyType: config.defaultBodyType || 'suv', // По умолчанию Кроссовер (или класс из пресета)
    finish: 'gloss',
    selectedZones: new Set(),
    selectedExtras: new Set(),
    activePackageId: null,
    uploadedPhotos: [],
    currentOrderId: null,
    animatedPrice: 0,
    utmSource: detectUtmSource()
  };

  function detectUtmSource() {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('utm_source') || params.get('start') || 'direct';
    } catch (_) {
      return 'direct';
    }
  }

  // Стартовые заявки (для продакшн-студии — абсолютно чистый список без фейков!)
  function loadOrders() {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.orders);
      if (saved) return JSON.parse(saved);
    } catch (_) {}
    if (config.isProduction) return [];
    return [
      {
        id: 'ORD-2409',
        createdAt: 'Сегодня, 12:40',
        name: 'Дмитрий К.',
        phone: '+7 916 555-32-11',
        car: 'Porsche Cayenne Coupe 2024',
        bodyLabel: 'Кроссовер',
        finishLabel: 'Глянцевый PPF',
        items: ['Передний бампер и оптика', 'Капот полностью', 'Передние крылья и зеркала', 'Полировка + Керамика 9H'],
        total: 122600,
        hours: 27,
        comment: 'Интересует запись на пятницу, скол на капоте',
        photos: [],
        bonus: 'Антидождь на лобовое стекло (APEX-418)',
        status: 'new',
        utm: 'vc_article_case1'
      },
      {
        id: 'ORD-2408',
        createdAt: 'Вчера, 19:15',
        name: 'Артём С.',
        phone: '@artem_li9',
        car: 'Li Auto L9 Ultra',
        bodyLabel: 'Внедорожник / XL',
        finishLabel: 'Сатин / Мат',
        items: ['Полная броня кузова (6 зон)', 'Антихром элементов', 'Атермальная тонировка'],
        total: 294400,
        hours: 46,
        comment: 'Хочу матовый сатин на весь кузов',
        photos: [],
        bonus: 'Антидождь на лобовое стекло (APEX-903)',
        status: 'approved',
        utm: 'viral_footer_apex'
      }
    ];
  }

  let orders = loadOrders();

  // Сквозная аналитика воронок (для продакшн-студии — без фейковых демо-цифр)
  function loadAnalytics() {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.analytics);
      if (saved) return JSON.parse(saved);
    } catch (_) {}
    if (config.isProduction) {
      return {
        direct: { label: 'Прямой переход / Сайт студии', visits: 0, calcs: 0, bookings: 0, games: 0, viralClicks: 0 }
      };
    }
    return {
      vc_article_case1:  { label: 'Статья VC.ru (Кейс №1)', visits: 148, calcs: 89, bookings: 9, games: 8, viralClicks: 14 },
      viral_footer_apex: { label: 'Вирусная плашка в калькуляторе', visits: 64, calcs: 47, bookings: 6, games: 6, viralClicks: 11 },
      outreach_kazan:    { label: 'Персональные демо студиям', visits: 31, calcs: 28, bookings: 5, games: 4, viralClicks: 9 },
      seo_organic:       { label: 'SEO Поиск (Яндекс / Google)', visits: 92, calcs: 53, bookings: 4, games: 4, viralClicks: 5 },
      direct:            { label: 'Прямой переход (Текущая сессия)', visits: 1, calcs: 0, bookings: 0, games: 0, viralClicks: 0 }
    };
  }

  let analytics = loadAnalytics();

  function getBackendEndpoints() {
    const backend = config.backend || {};
    const list = [];
    if (Array.isArray(backend.apiUrls)) {
      backend.apiUrls.forEach((u) => {
        if (typeof u === 'string' && u.trim()) list.push(u.trim().replace(/\/$/, ''));
      });
    }
    if (typeof backend.apiUrl === 'string' && backend.apiUrl.trim()) {
      list.push(backend.apiUrl.trim().replace(/\/$/, ''));
    }
    return Array.from(new Set(list));
  }

  async function postWithTimeout(url, bodyStr, contentType, timeoutMs, allowKeepalive) {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': contentType },
        body: bodyStr,
        keepalive: Boolean(allowKeepalive && bodyStr.length < 55000),
        signal: controller ? controller.signal : undefined
      });
      return res.ok;
    } catch (_) {
      return false;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function sendBackendPayload(path, payload) {
    const endpoints = getBackendEndpoints();
    if (!endpoints.length) return;
    const bodyStr = JSON.stringify(payload);
    const isBooking = path === '/api/booking';
    const timeoutMs = isBooking ? 25000 : 6000;
    const allowKeepalive = !isBooking;

    // Последовательный failover: сначала основной RU-endpoint (без VPN),
    // если не ответил — автоматический переход на резервный (с VPN / глобальный).
    (async () => {
      for (const base of endpoints) {
        const isGas = base.includes('script.google.com');
        const url = isGas
          ? base
          : base.includes('functions.yandexcloud.net')
            ? `${base}?path=${encodeURIComponent(path)}`
            : `${base}${path}`;
        const reqBody = isGas ? JSON.stringify({ path, payload }) : bodyStr;
        const contentType = isGas ? 'text/plain;charset=utf-8' : 'application/json';
        const ok = await postWithTimeout(url, reqBody, contentType, timeoutMs, allowKeepalive);
        if (ok) return;
      }
    })().catch(() => {});
  }

  function trackEvent(metric) {
    const key = state.utmSource || 'direct';
    if (!analytics[key]) {
      analytics[key] = { label: `Источник: ${key}`, visits: 1, calcs: 0, bookings: 0, games: 0, viralClicks: 0 };
    }
    analytics[key][metric] = (analytics[key][metric] || 0) + 1;
    try { localStorage.setItem(STORAGE_KEYS.analytics, JSON.stringify(analytics)); } catch (_) {}
    sendBackendPayload('/api/event', {
      utm: key,
      metric,
      studioSlug: config.studioSlug,
      studioName: config.brand.name
    });
    if (state.mode === 'admin' && state.adminTab === 'analytics') renderAnalytics();
  }

  function saveOrders() {
    try {
      localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch (_) {
      try {
        const slim = orders.map((o) => Object.assign({}, o, { photos: [] }));
        localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(slim));
      } catch (__) {}
    }
  }

  let _cloudSaveTimer = null;
  function saveConfig() {
    try { localStorage.setItem(STORAGE_KEYS.config, JSON.stringify(config)); } catch (_) {}
    if (config.isProduction && config.studioSlug && state.mode === 'admin') {
      clearTimeout(_cloudSaveTimer);
      _cloudSaveTimer = setTimeout(async () => {
        const endpoints = getBackendEndpoints();
        if (!endpoints.length) return;
        const payloadConfig = {
          brand: config.brand,
          zones: config.zones,
          extras: config.extras,
          packages: config.packages,
          game: config.game
        };
        const pins = Array.from(new Set([String(config.adminPin || '').trim(), '1234'].filter(Boolean)));
        for (const pin of pins) {
          try {
            const resp = await fetch(`${endpoints[0]}/api/studio-config`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ slug: config.studioSlug, pin, config: payloadConfig })
            });
            if (resp.ok) {
              showToast('Изменения сохранены в облаке ✓');
              return;
            }
          } catch (_) {}
        }
      }, 650);
    }
  }

  async function syncCloudStudioConfig() {
    if (!config.isProduction || !config.studioSlug) return;
    const endpoints = getBackendEndpoints();
    if (!endpoints.length) return;
    try {
      const resp = await fetch(`${endpoints[0]}/api/studio-config?slug=${encodeURIComponent(config.studioSlug)}`);
      if (!resp.ok) return;
      const data = await resp.json();
      if (data && data.ok && data.config) {
        const c = data.config;
        if (c.brand) config.brand = Object.assign({}, config.brand, c.brand);
        if (Array.isArray(c.zones) && c.zones.length) config.zones = c.zones;
        if (Array.isArray(c.extras) && c.extras.length) config.extras = c.extras;
        if (Array.isArray(c.packages) && c.packages.length) config.packages = c.packages;
        if (c.game) config.game = Object.assign({}, config.game, c.game);
        try { localStorage.setItem(STORAGE_KEYS.config, JSON.stringify(config)); } catch (_) {}
        applyThemeAndBrand();
        renderAllClient();
        if (state.mode === 'admin') renderAdmin();
      }
    } catch (_) {}
  }

  // Утилиты форматирования
  const fmt = (n) => new Intl.NumberFormat('ru-RU').format(Math.round(n)) + ' ₽';

  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 2600);
  }

  // Расчёт цены зоны / доп. услуги с учётом класса авто и финиша
  function getBodyMult() {
    const bt = config.bodyTypes.find((b) => b.id === state.bodyType) || config.bodyTypes[0];
    return bt.mult;
  }

  function getFinishMult() {
    const f = config.finishes.find((x) => x.id === state.finish) || config.finishes[0];
    return f.mult;
  }

  function calcZonePrice(zone) {
    const mult = getBodyMult();
    const finishFactor = zone.category === 'ppf' ? getFinishMult() : 1.0;
    return Math.round((zone.price * mult * finishFactor) / 100) * 100;
  }

  function calcExtraPrice(extra) {
    const mult = getBodyMult();
    return Math.round((extra.price * mult) / 100) * 100;
  }

  // Проверка, совпадает ли выбор с пакетом (сначала явно выбранный пакет, затем самое точное совпадение)
  function detectMatchingPackage() {
    if (state.activePackageId) {
      const explicit = config.packages.find((p) => p.id === state.activePackageId);
      if (explicit) return explicit;
    }
    const matches = config.packages.filter((p) => {
      if (p.zones.length + p.extras.length === 0) return false;
      const hasAllZones = p.zones.every((z) => state.selectedZones.has(z));
      const hasAllExtras = p.extras.every((e) => state.selectedExtras.has(e));
      return hasAllZones && hasAllExtras;
    });
    if (!matches.length) return null;
    // Приоритет: точное совпадение набора, затем наибольшее число зон+услуг, затем скидка
    matches.sort((a, b) => {
      const exactA = a.zones.length === state.selectedZones.size && a.extras.length === state.selectedExtras.size ? 1 : 0;
      const exactB = b.zones.length === state.selectedZones.size && b.extras.length === state.selectedExtras.size ? 1 : 0;
      if (exactB !== exactA) return exactB - exactA;
      const sizeDiff = (b.zones.length + b.extras.length) - (a.zones.length + a.extras.length);
      if (sizeDiff !== 0) return sizeDiff;
      return (b.discount || 0) - (a.discount || 0);
    });
    return matches[0];
  }

  function calcPackagePrice(pkg) {
    if (pkg.fixedPrice) {
      return Math.round((pkg.fixedPrice * getBodyMult() * getFinishMult()) / 100) * 100;
    }
    let sum = 0;
    pkg.zones.forEach((zid) => {
      const z = config.zones.find((x) => x.id === zid);
      if (z) sum += calcZonePrice(z);
    });
    pkg.extras.forEach((eid) => {
      const e = config.extras.find((x) => x.id === eid);
      if (e) sum += calcExtraPrice(e);
    });
    return Math.round((sum * (1 - (pkg.discount || 0))) / 100) * 100;
  }

  function calculateTotals() {
    let rawTotal = 0;
    let totalHours = 0;
    const items = [];

    config.zones.forEach((z) => {
      if (state.selectedZones.has(z.id)) {
        const p = calcZonePrice(z);
        rawTotal += p;
        totalHours += z.hours;
        items.push({ name: z.name, price: p });
      }
    });

    config.extras.forEach((e) => {
      if (state.selectedExtras.has(e.id)) {
        const p = calcExtraPrice(e);
        rawTotal += p;
        totalHours += e.hours;
        items.push({ name: e.name, price: p });
      }
    });

    const matchedPkg = detectMatchingPackage();
    if (matchedPkg && matchedPkg.fixedPrice && state.activePackageId === matchedPkg.id) {
      const pkgTotal = calcPackagePrice(matchedPkg);
      const pkgHours = Math.max(totalHours, matchedPkg.hours || 10);
      return {
        rawTotal: Math.max(rawTotal, pkgTotal),
        discountAmount: Math.max(0, rawTotal - pkgTotal),
        discountRate: matchedPkg.discount || 0,
        finalTotal: pkgTotal,
        totalHours: pkgHours,
        items: [{ name: `Комплекс «${matchedPkg.name}» (${matchedPkg.desc})`, price: pkgTotal }],
        matchedPkg
      };
    }

    const discountRate = matchedPkg ? matchedPkg.discount : 0;
    const discountAmount = Math.round((rawTotal * discountRate) / 100) * 100;
    const finalTotal = rawTotal - discountAmount;

    return { rawTotal, discountAmount, discountRate, finalTotal, totalHours, items, matchedPkg };
  }

  function formatDuration(hours) {
    if (hours <= 0) return 'Выберите зоны на авто';
    if (hours <= 6) return `~${hours} ч (в день обращения)`;
    const days = Math.ceil(hours / 10);
    return days === 1 ? '1 рабочий день в боксе' : `${days}–${days + 1} дня в студии`;
  }

  // Плавная анимация числа в доке (как в Apple / Tesla)
  function animateDockPrice(target) {
    const el = document.getElementById('dockPrice');
    const start = state.animatedPrice;
    const diff = target - start;
    if (Math.abs(diff) < 10) {
      state.animatedPrice = target;
      el.textContent = fmt(target);
      return;
    }
    const duration = 340;
    const t0 = performance.now();
    function step(now) {
      const p = Math.min(1, (now - t0) / duration);
      const ease = 1 - Math.pow(1 - p, 3);
      state.animatedPrice = start + diff * ease;
      el.textContent = fmt(state.animatedPrice);
      if (p < 1) requestAnimationFrame(step);
      else state.animatedPrice = target;
    }
    requestAnimationFrame(step);
  }

  // =========================================================================
  // RENDERING FUNCTIONS
  // =========================================================================

  function applyThemeAndBrand() {
    document.documentElement.setAttribute('data-theme', state.theme);
    document.documentElement.setAttribute('data-accent', config.brand.accentPreset || 'gold');

    const initials = config.brand.name
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    document.getElementById('brandInitials').textContent = initials || 'DC';
    const logoWrap = document.getElementById('brandLogoWrap');
    const logoImg = document.getElementById('brandLogoImg');
    const initialsEl = document.getElementById('brandInitials');
    if (config.brand.logoUrl && logoWrap && logoImg) {
      logoImg.src = config.brand.logoUrl;
      logoImg.alt = config.brand.name;
      logoWrap.style.display = 'flex';
      if (initialsEl) initialsEl.style.display = 'none';
    } else {
      if (logoWrap) logoWrap.style.display = 'none';
      if (initialsEl) initialsEl.style.display = '';
    }

    document.getElementById('brandNameDisplay').textContent = config.brand.name;
    document.getElementById('brandRatingDisplay').textContent = config.brand.rating;
    document.getElementById('brandSubDisplay').textContent = `${config.brand.city} · ${config.brand.carsCompleted} авто`;
    const badgeEl = document.getElementById('ordersBadge');
    const newCount = orders.filter((o) => o.status === 'new').length || orders.length;
    if (badgeEl) {
      badgeEl.textContent = newCount;
      badgeEl.style.display = newCount > 0 ? '' : 'none';
    }

    // Скрываем переключатель «Кабинет студии» от клиентов в продакшн-режиме
    const modeSwitchWrap = document.getElementById('modeSwitchWrap');
    if (modeSwitchWrap) {
      const showAdminSwitch = !config.adminPin || hasAdminUrlFlag() || isAdminAuthorized();
      modeSwitchWrap.style.display = showAdminSwitch ? '' : 'none';
    }

    // Скрываем вирусную плашку «Хочу такой же» на тарифе Премиум (viral.enabled === false)
    const viralFooter = document.getElementById('viralFooter');
    if (viralFooter) {
      if (config.viral && config.viral.enabled === false) {
        viralFooter.style.display = 'none';
      } else {
        viralFooter.style.display = '';
        document.getElementById('viralPlatformName').textContent = config.viral.platformName;
        document.getElementById('viralOfferPrice').textContent = config.viral.offerPrice;
        const deepParam = `viral_footer_${config.studioSlug}`;
        document.getElementById('viralDeepLinkCode').textContent = deepParam;
        document.getElementById('viralBotLink').href = `${config.viral.salesBotUrl}?start=${encodeURIComponent(deepParam)}`;
      }
    }

    // В продакшн-режиме убираем внутренние B2B-элементы из кабинета студии
    if (config.isProduction) {
      document.querySelectorAll('[data-sim-utm]').forEach((el) => {
        el.style.display = 'none';
      });
      const expBtn = document.getElementById('exportConfigBtn');
      if (expBtn) expBtn.style.display = 'none';
      const brandTabBtn = document.getElementById('adminBrandingTabBtn');
      if (brandTabBtn) brandTabBtn.textContent = 'Бренд и цены студии';
      const viralColHead = document.getElementById('analyticsViralColHead');
      if (viralColHead) viralColHead.style.display = 'none';
      const resetStatsBtn = document.getElementById('resetAnalyticsBtn');
      if (resetStatsBtn) resetStatsBtn.style.display = '';
      const b2bOffer = document.getElementById('legalB2bOfferWrap');
      if (b2bOffer) b2bOffer.style.display = 'none';
    }

    // Тема мета-тега для PWA
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', state.theme === 'dark' ? '#121212' : '#f5f5f5');
  }

  function renderBodySelector() {
    const container = document.getElementById('bodySelector');
    container.innerHTML = config.bodyTypes
      .map(
        (bt) => `
      <button type="button" class="body-btn ${state.bodyType === bt.id ? 'active' : ''}" data-body="${bt.id}">
        <span class="body-btn-title">${bt.label}</span>
        <span class="body-btn-sub">${bt.subtitle}</span>
      </button>`
      )
      .join('');

    container.querySelectorAll('.body-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.bodyType = btn.dataset.body;
        trackEvent('calcs');
        renderAllClient();
      });
    });
  }

  function renderFinishSelector() {
    const container = document.getElementById('finishSelector');
    container.innerHTML = config.finishes
      .map(
        (f) => `
      <button type="button" class="finish-btn ${state.finish === f.id ? 'active' : ''}" data-finish="${f.id}">
        <span class="swatch ${f.id === 'gloss' ? 'swatch-gloss' : 'swatch-satin'}"></span>
        <span>
          <strong style="display:block; font-size:13px;">${f.label}</strong>
          <span style="font-size:11px; color:var(--text-muted);">${f.badge}</span>
        </span>
      </button>`
      )
      .join('');

    container.querySelectorAll('.finish-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.finish = btn.dataset.finish;
        trackEvent('calcs');
        renderAllClient();
      });
    });
  }

  function renderPackages() {
    const container = document.getElementById('packagesGrid');
    const matched = detectMatchingPackage();

    container.innerHTML = config.packages
      .map((pkg) => {
        const finalSum = calcPackagePrice(pkg);
        const isActive = (state.activePackageId && state.activePackageId === pkg.id) || (!state.activePackageId && matched && matched.id === pkg.id);

        return `
        <button type="button" class="pkg-card ${isActive ? 'active' : ''}" data-pkg="${pkg.id}">
          <div>
            <div class="pkg-top">
              <span class="pkg-name">${pkg.name}</span>
              <span class="pkg-badge">${pkg.badge}</span>
            </div>
            <div class="pkg-desc">${pkg.desc}</div>
          </div>
          <div class="pkg-price tabular">${pkg.fixedPrice ? 'от ' : ''}${fmt(finalSum)}</div>
        </button>`;
      })
      .join('');

    container.querySelectorAll('.pkg-card').forEach((card) => {
      card.addEventListener('click', () => {
        const pkg = config.packages.find((p) => p.id === card.dataset.pkg);
        if (!pkg) return;
        if (state.activePackageId === pkg.id) {
          state.activePackageId = null;
          state.selectedZones = new Set();
          state.selectedExtras = new Set();
          renderAllClient();
          showToast(`Комплекс «${pkg.name}» снят`);
          return;
        }
        state.activePackageId = pkg.id;
        state.selectedZones = new Set(pkg.zones);
        state.selectedExtras = new Set(pkg.extras);
        trackEvent('calcs');
        renderAllClient();
        showToast(`Выбран комплекс «${pkg.name}»`);
      });
    });
  }

  function renderZonesList() {
    const container = document.getElementById('zonesList');
    document.getElementById('selectedZonesCount').textContent = `Выбрано: ${state.selectedZones.size}`;

    container.innerHTML = config.zones
      .map((z) => {
        const active = state.selectedZones.has(z.id);
        return `
        <div class="service-row ${active ? 'active' : ''}" data-toggle-zone="${z.id}" role="checkbox" aria-checked="${active}" tabindex="0">
          <div class="service-left">
            <span class="check-circle">✓</span>
            <div>
              <div class="service-name">${z.name}</div>
              <div class="service-desc">${z.desc}</div>
            </div>
          </div>
          <div class="service-price tabular">${fmt(calcZonePrice(z))}</div>
        </div>`;
      })
      .join('');

    container.querySelectorAll('[data-toggle-zone]').forEach((row) => {
      const toggle = () => {
        toggleZone(row.dataset.toggleZone);
      };
      row.addEventListener('click', toggle);
      row.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggle();
        }
      });
    });
  }

  function renderExtrasList() {
    const container = document.getElementById('extrasList');
    container.innerHTML = config.extras
      .map((ex) => {
        const active = state.selectedExtras.has(ex.id);
        return `
        <div class="service-row ${active ? 'active' : ''}" data-toggle-extra="${ex.id}" role="checkbox" aria-checked="${active}" tabindex="0">
          <div class="service-left">
            <span class="check-circle">✓</span>
            <div>
              <div class="service-name">${ex.name}</div>
              <div class="service-desc">${ex.desc}</div>
            </div>
          </div>
          <div class="service-price tabular">${fmt(calcExtraPrice(ex))}</div>
        </div>`;
      })
      .join('');

    container.querySelectorAll('[data-toggle-extra]').forEach((row) => {
      const toggle = () => {
        const id = row.dataset.toggleExtra;
        state.activePackageId = null;
        if (state.selectedExtras.has(id)) state.selectedExtras.delete(id);
        else state.selectedExtras.add(id);
        trackEvent('calcs');
        renderAllClient();
      };
      row.addEventListener('click', toggle);
    });
  }

  function updateCarStageVisuals() {
    // Обновляем пропорции под класс авто
    const rig = document.getElementById('carRig');
    rig.classList.remove('stance-suv', 'stance-xl');
    if (state.bodyType === 'suv') rig.classList.add('stance-suv');
    if (state.bodyType === 'xl') rig.classList.add('stance-xl');

    // Обновляем градиент Глянец / Сатин
    const topBody = document.getElementById('topBodyPath');
    const sideBody = document.getElementById('sideBodyPath');
    if (topBody) topBody.setAttribute('fill', state.finish === 'satin' ? 'url(#carPaintSatin)' : 'url(#carPaintGloss)');
    if (sideBody) sideBody.setAttribute('fill', state.finish === 'satin' ? 'url(#sideBodySatin)' : 'url(#sideBodyGloss)');

    // Эффект керамического блеска
    const stage = document.getElementById('studioStage');
    stage.classList.toggle('ceramic-active', state.selectedExtras.has('ceramic'));

    // Подсветка выбранных зон в обоих ракурсах SVG
    document.querySelectorAll('.car-zone').forEach((el) => {
      const zid = el.dataset.zone;
      el.classList.remove('selected-ppf', 'selected-interior');
      if (state.selectedZones.has(zid)) {
        const zoneObj = config.zones.find((z) => z.id === zid);
        el.classList.add(zoneObj && zoneObj.category === 'interior' ? 'selected-interior' : 'selected-ppf');
      }
    });
  }

  function updateSummaryDock() {
    const totals = calculateTotals();
    animateDockPrice(totals.finalTotal);

    const oldEl = document.getElementById('dockOldPrice');
    const savEl = document.getElementById('dockSavings');
    const timeEl = document.getElementById('dockTimeLabel');
    const ctaBtn = document.getElementById('openBookingBtn');

    timeEl.textContent = formatDuration(totals.totalHours);
    if (totals.discountAmount > 0) {
      oldEl.textContent = fmt(totals.rawTotal);
      savEl.textContent = `Экономия ${fmt(totals.discountAmount)}`;
    } else {
      oldEl.textContent = '';
      savEl.textContent = '';
    }

    ctaBtn.disabled = totals.items.length === 0;
  }

  function toggleZone(zoneId) {
    state.activePackageId = null;
    if (state.selectedZones.has(zoneId)) state.selectedZones.delete(zoneId);
    else state.selectedZones.add(zoneId);
    trackEvent('calcs');
    renderAllClient();
  }

  function renderAllClient() {
    applyThemeAndBrand();
    renderBodySelector();
    renderFinishSelector();
    renderPackages();
    renderZonesList();
    renderExtrasList();
    updateCarStageVisuals();
    updateSummaryDock();
  }

  // =========================================================================
  // INTERACTIVE CAR SVG LISTENERS & 3D TILT
  // =========================================================================

  function initCarInteractions() {
    const tooltip = document.getElementById('zoneTooltip');
    const ttName = document.getElementById('tooltipName');
    const ttPrice = document.getElementById('tooltipPrice');

    document.querySelectorAll('.car-zone').forEach((zoneEl) => {
      zoneEl.addEventListener('click', () => {
        toggleZone(zoneEl.dataset.zone);
      });

      zoneEl.addEventListener('mouseenter', () => {
        const z = config.zones.find((item) => item.id === zoneEl.dataset.zone);
        if (!z) return;
        ttName.textContent = z.short;
        ttPrice.textContent = fmt(calcZonePrice(z));
        tooltip.classList.add('visible');
      });

      zoneEl.addEventListener('mouseleave', () => {
        tooltip.classList.remove('visible');
      });
    });

    // Тонкий 3D-параллакс на сцене при движении мыши
    const viewport = document.getElementById('carViewport');
    const rig = document.getElementById('carRig');
    viewport.addEventListener('mousemove', (e) => {
      const rect = viewport.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      rig.style.transform = `rotateY(${nx * 10}deg) rotateX(${-ny * 8}deg)`;
    });
    viewport.addEventListener('mouseleave', () => {
      rig.style.transform = '';
    });

    // Переключение ракурса (Сверху / Сбоку)
    document.getElementById('viewTopBtn').addEventListener('click', () => {
      state.view = 'top';
      document.getElementById('viewTopBtn').classList.add('active');
      document.getElementById('viewSideBtn').classList.remove('active');
      document.getElementById('carSvgTop').style.display = 'block';
      document.getElementById('carSvgSide').style.display = 'none';
    });

    document.getElementById('viewSideBtn').addEventListener('click', () => {
      state.view = 'side';
      document.getElementById('viewSideBtn').classList.add('active');
      document.getElementById('viewTopBtn').classList.remove('active');
      document.getElementById('carSvgTop').style.display = 'none';
      document.getElementById('carSvgSide').style.display = 'block';
    });

    document.getElementById('resetSelectionBtn').addEventListener('click', () => {
      state.selectedZones.clear();
      state.selectedExtras.clear();
      renderAllClient();
      showToast('Выбор сброшен');
    });
  }

  // =========================================================================
  // BOOKING MODAL & PHOTO UPLOAD
  // =========================================================================

  function openModal(id) {
    document.getElementById(id).classList.add('open');
  }
  function closeModal(id) {
    document.getElementById(id).classList.remove('open');
  }

  function renderPhotoThumbs() {
    const grid = document.getElementById('thumbsGrid');
    grid.innerHTML = state.uploadedPhotos
      .map(
        (src, i) => `
      <div class="thumb-item">
        <img src="${src}" alt="Фото авто ${i + 1}" />
        <button type="button" class="thumb-del" data-del-photo="${i}" aria-label="Удалить">✕</button>
      </div>`
      )
      .join('');

    grid.querySelectorAll('[data-del-photo]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.uploadedPhotos.splice(Number(btn.dataset.delPhoto), 1);
        renderPhotoThumbs();
      });
    });
  }

  function initBookingFlow() {
    document.getElementById('openBookingBtn').addEventListener('click', () => {
      const totals = calculateTotals();
      const bt = config.bodyTypes.find((b) => b.id === state.bodyType);
      const fin = config.finishes.find((f) => f.id === state.finish);

      let html = `<div style="font-size:12px; color:var(--text-muted); margin-bottom:6px;">${bt.label} · ${fin.label} · ${formatDuration(totals.totalHours)}</div>`;
      totals.items.forEach((it) => {
        html += `<div class="quote-line"><span>${it.name}</span><strong class="tabular">${fmt(it.price)}</strong></div>`;
      });
      if (totals.discountAmount > 0) {
        html += `<div class="quote-line" style="color:#10b981;"><span>Скидка комплекса (${Math.round(totals.discountRate * 100)}%)</span><strong class="tabular">−${fmt(totals.discountAmount)}</strong></div>`;
      }
      html += `<div class="quote-line quote-total"><span>Итого по смете</span><strong class="tabular" style="color:var(--accent);">${fmt(totals.finalTotal)}</strong></div>`;

      document.getElementById('bookingQuoteSummary').innerHTML = html;
      openModal('bookingModal');
    });

    // Быстрые чипы моделей авто
    document.querySelectorAll('[data-car-chip]').forEach((chip) => {
      chip.addEventListener('click', () => {
        document.getElementById('inputCar').value = chip.dataset.carChip;
      });
    });

    function compressImageFile(file, maxSide = 1280, quality = 0.78) {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onerror = () => resolve(null);
        reader.onload = (ev) => {
          const dataUrl = ev.target.result;
          const img = new Image();
          img.onerror = () => resolve(typeof dataUrl === 'string' && dataUrl.length < 700000 ? dataUrl : null);
          img.onload = () => {
            try {
              let w = img.naturalWidth || img.width;
              let h = img.naturalHeight || img.height;
              if (w > maxSide || h > maxSide) {
                const ratio = Math.min(maxSide / w, maxSide / h);
                w = Math.max(1, Math.round(w * ratio));
                h = Math.max(1, Math.round(h * ratio));
              }
              const canvas = document.createElement('canvas');
              canvas.width = w;
              canvas.height = h;
              const ctx = canvas.getContext('2d');
              ctx.drawImage(img, 0, 0, w, h);
              resolve(canvas.toDataURL('image/jpeg', quality));
            } catch (_) {
              resolve(typeof dataUrl === 'string' && dataUrl.length < 700000 ? dataUrl : null);
            }
          };
          img.src = dataUrl;
        };
        reader.readAsDataURL(file);
      });
    }

    // Загрузка фото (автосжатие для мгновенной отправки сколов в Telegram)
    const photoInput = document.getElementById('photoInput');
    document.getElementById('uploadTrigger').addEventListener('click', () => photoInput.click());
    photoInput.addEventListener('change', async (e) => {
      const files = Array.from(e.target.files || []).slice(0, 4 - state.uploadedPhotos.length);
      photoInput.value = '';
      for (const file of files) {
        if (state.uploadedPhotos.length >= 4) break;
        const compressed = await compressImageFile(file);
        if (compressed && state.uploadedPhotos.length < 4) {
          state.uploadedPhotos.push(compressed);
          renderPhotoThumbs();
        }
      }
    });

    // Отправка заявки
    document.getElementById('bookingForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const consentBox = document.getElementById('inputConsent');
      if (consentBox && !consentBox.checked) {
        alert("Пожалуйста, подтвердите согласие на обработку персональных данных.");
        return;
      }
      const totals = calculateTotals();
      const bt = config.bodyTypes.find((b) => b.id === state.bodyType);
      const fin = config.finishes.find((f) => f.id === state.finish);

      const orderId = 'ORD-' + Math.floor(2410 + Math.random() * 7500);
      const newOrder = {
        id: orderId,
        createdAt: 'Только что',
        name: document.getElementById('inputName').value.trim(),
        phone: document.getElementById('inputPhone').value.trim(),
        car: document.getElementById('inputCar').value.trim(),
        bodyLabel: bt.label,
        finishLabel: fin.label,
        items: totals.items.map((i) => i.name),
        total: totals.finalTotal,
        hours: totals.totalHours,
        comment: document.getElementById('inputComment').value.trim(),
        photos: [...state.uploadedPhotos],
        bonus: 'В процессе мини-игры...',
        status: 'new',
        utm: state.utmSource
      };

      orders.unshift(newOrder);
      state.currentOrderId = orderId;
      saveOrders();
      trackEvent('bookings');
      sendBackendPayload('/api/booking', {
        order: Object.assign({}, newOrder, {
          photosCount: newOrder.photos.length,
          photos: newOrder.photos.slice(0, 4)
        }),
        studioName: config.brand.name,
        studioSlug: config.studioSlug,
        studioChatId: config.backend && config.backend.studioChatId ? config.backend.studioChatId : ''
      });
      applyThemeAndBrand();

      closeModal('bookingModal');
      document.getElementById('bookingForm').reset();
      state.uploadedPhotos = [];
      renderPhotoThumbs();

      if (config.game.enabled) {
        launchPolishGame(orderId);
      } else {
        openSuccessConfirmation(orderId, null);
      }
    });
  }

  // =========================================================================
  // POST-GAME CONFIRMATION SCREEN ("ЗАЯВКА ПРИНЯТА")
  // =========================================================================

  function openSuccessConfirmation(orderId, promoCode) {
    const ord = orders.find((o) => o.id === orderId);
    if (!ord) return;

    document.getElementById('successOrderId').textContent = `ЗАЯВКА #${ord.id}`;
    document.getElementById('successSubtitle').innerHTML =
      `Спасибо, <strong>${ord.name}</strong>! Мастер студии <strong>${config.brand.name}</strong> уже получил вашу смету на <strong>${ord.car}</strong>. Свяжемся с вами по контакту <strong>${ord.phone}</strong> в ближайшие 15 минут.`;

    const bonusTicket = document.getElementById('successBonusTicket');
    if (promoCode) {
      bonusTicket.style.display = 'flex';
      document.getElementById('successBonusText').textContent = config.game.prizeTitle;
      document.getElementById('successPromoCode').textContent = promoCode;
      document.getElementById('copyPromoBtn').onclick = () => {
        navigator.clipboard?.writeText(promoCode).catch(() => {});
        showToast(`Промокод ${promoCode} скопирован!`);
      };
    } else {
      bonusTicket.style.display = 'none';
    }

    document.getElementById('successQuoteBox').innerHTML = `
      <div class="quote-line"><span>Автомобиль</span><strong>${ord.car} (${ord.bodyLabel})</strong></div>
      <div class="quote-line"><span>Услуги (${ord.items.length})</span><span style="text-align:right; color:var(--text-muted);">${ord.items.slice(0, 3).join(', ')}${ord.items.length > 3 ? ' и др.' : ''}</span></div>
      <div class="quote-line"><span>Срок работ</span><strong>${formatDuration(ord.hours)}</strong></div>
      <div class="quote-line quote-total"><span>Зафиксированная смета</span><strong class="tabular" style="color:var(--accent);">${fmt(ord.total)}</strong></div>`;

    const tgHandle = (config.brand.telegram || '').replace(/^@/, '').trim();
    const tgBtn = document.getElementById('successTelegramBtn');
    const prefill = encodeURIComponent(`Здравствуйте! Оставил заявку #${ord.id} на ${ord.car} (${fmt(ord.total)})${promoCode ? ', промокод ' + promoCode : ''}.`);
    tgBtn.href = tgHandle ? `https://t.me/${tgHandle}?text=${prefill}` : `tel:${config.brand.phone}`;

    document.getElementById('successCloseBtn').onclick = () => {
      closeModal('successModal');
      showToast('Заявка сохранена — её уже видно в Кабинете студии');
    };

    openModal('successModal');
  }

  // =========================================================================
  // INTERACTIVE CANVAS SCRATCH-OFF POLISH MINI-GAME
  // =========================================================================

  function launchPolishGame(orderId) {
    const promoCode = `${config.game.promoPrefix}-${Math.floor(100 + Math.random() * 899)}`;
    document.getElementById('gameModalTitle').textContent = config.game.title;
    document.getElementById('gameSubtitle').textContent = config.game.subtitle;
    document.getElementById('gamePrizeDisplay').textContent = config.game.prizeTitle;
    document.getElementById('gamePrizeVal').textContent = config.game.prizeValue;
    document.getElementById('gamePromoCode').textContent = promoCode;

    const doneBtn = document.getElementById('gameDoneBtn');
    const percentEl = document.getElementById('polishPercent');
    const progressEl = document.getElementById('polishProgress');
    const statusText = document.getElementById('polishStatusText');
    const canvas = document.getElementById('polishCanvas');

    doneBtn.style.display = 'none';
    percentEl.textContent = '0%';
    progressEl.style.width = '0%';
    statusText.textContent = 'Уровень глянца (отполируйте до 65%)';
    canvas.classList.remove('revealed');

    openModal('gameModal');

    // Инициализируем холст на следующем кадре после открытия модалки
    requestAnimationFrame(() => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(300, Math.floor(rect.width * dpr));
      canvas.height = Math.max(180, Math.floor(rect.height * dpr));

      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.scale(dpr, dpr);
      const W = rect.width;
      const H = rect.height;

      // Рисуем матовый пыльный / поцарапанный слой лака
      const grd = ctx.createLinearGradient(0, 0, W, H);
      grd.addColorStop(0, '#3e4454');
      grd.addColorStop(0.5, '#2b303d');
      grd.addColorStop(1, '#393f4e');
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);

      // Микро-паутинка «царапин» (swirl marks) для реалистичности детейлинга
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 42; i++) {
        ctx.beginPath();
        const x = Math.random() * W;
        const y = Math.random() * H;
        ctx.arc(x, y, 10 + Math.random() * 26, Math.random() * Math.PI, Math.random() * Math.PI * 1.6);
        ctx.stroke();
      }
      // Текстура «пыли»
      for (let i = 0; i < 160; i++) {
        ctx.fillStyle = `rgba(220,225,235,${0.05 + Math.random() * 0.14})`;
        ctx.fillRect(Math.random() * W, Math.random() * H, 2, 2);
      }

      // Приглашающая надпись на матовом слое
      ctx.fillStyle = 'rgba(255,255,255,0.86)';
      ctx.font = '700 15px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✨ Проведите здесь, чтобы отполировать лак', W / 2, H / 2 - 4);
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.font = '500 12px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText('Под слоем спрятан ваш персональный бонус', W / 2, H / 2 + 18);

      let drawing = false;
      let won = false;
      let checkCounter = 0;

      function polishAt(clientX, clientY) {
        if (won) return;
        const b = canvas.getBoundingClientRect();
        const x = clientX - b.left;
        const y = clientY - b.top;

        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        const rad = ctx.createRadialGradient(x, y, 6, x, y, 34);
        rad.addColorStop(0, 'rgba(0,0,0,1)');
        rad.addColorStop(0.65, 'rgba(0,0,0,0.92)');
        rad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = rad;
        ctx.beginPath();
        ctx.arc(x, y, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        checkCounter++;
        if (checkCounter % 5 === 0) measureProgress();
      }

      function measureProgress() {
        const img = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let cleared = 0;
        const step = 32; // Быстрый сэмплинг без тормозов
        let total = 0;
        for (let i = 3; i < img.length; i += 4 * step) {
          total++;
          if (img[i] < 90) cleared++;
        }
        const pct = Math.min(100, Math.round((cleared / total) * 100));
        percentEl.textContent = pct + '%';
        progressEl.style.width = pct + '%';

        if (pct >= 65 && !won) {
          won = true;
          canvas.classList.add('revealed');
          percentEl.textContent = '100% Зеркало!';
          progressEl.style.width = '100%';
          statusText.textContent = 'Идеальный глянец! Бонус привязан к заявке.';
          doneBtn.style.display = 'inline-flex';

          // Сохраняем бонус в заявку в кабинете студии
          const ord = orders.find((o) => o.id === orderId);
          if (ord) {
            ord.bonus = `${config.game.prizeTitle} (${promoCode})`;
            saveOrders();
          }
          trackEvent('games');
        }
      }

      const onDown = (e) => {
        drawing = true;
        const pt = e.touches ? e.touches[0] : e;
        polishAt(pt.clientX, pt.clientY);
      };
      const onMove = (e) => {
        if (!drawing) return;
        const pt = e.touches ? e.touches[0] : e;
        polishAt(pt.clientX, pt.clientY);
      };
      const onUp = () => {
        if (drawing) {
          drawing = false;
          measureProgress();
        }
      };

      canvas.onmousedown = onDown;
      canvas.onmousemove = onMove;
      window.onmouseup = onUp;
      canvas.ontouchstart = onDown;
      canvas.ontouchmove = onMove;
      canvas.ontouchend = onUp;
    });

    doneBtn.onclick = () => {
      closeModal('gameModal');
      openSuccessConfirmation(orderId, promoCode);
    };
  }

  // =========================================================================
  // STUDIO ADMIN PANEL (CRM + BRAND/PRICE CLONER + ANALYTICS)
  // =========================================================================

  function renderAdminKpis() {
    const totalRevenue = orders.reduce((s, o) => s + o.total, 0);
    const newCount = orders.filter((o) => o.status === 'new').length;
    const totalVisits = Object.values(analytics).reduce((s, a) => s + a.visits, 0);
    const totalViral = Object.values(analytics).reduce((s, a) => s + a.viralClicks, 0);

    const totalCalcs = Object.values(analytics).reduce((s, a) => s + (a.calcs || 0), 0);
    const fourthCard = config.isProduction
      ? `<div class="kpi-card">
          <div class="kpi-label">Расчётов на 3D-машине</div>
          <div class="kpi-value tabular">${totalCalcs}</div>
          <div class="kpi-sub">Клики по зонам и услугам</div>
        </div>`
      : `<div class="kpi-card">
          <div class="kpi-label">Вирусные переходы B2B</div>
          <div class="kpi-value tabular">${totalViral}</div>
          <div class="kpi-sub">Клики «Хочу такой же»</div>
        </div>`;

    document.getElementById('adminKpis').innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">Сумма заявок в работе</div>
        <div class="kpi-value tabular">${fmt(totalRevenue)}</div>
        <div class="kpi-sub">Средний чек: ${orders.length ? fmt(totalRevenue / orders.length) : '0 ₽'}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Всего заявок</div>
        <div class="kpi-value tabular">${orders.length}</div>
        <div class="kpi-sub">${newCount} новых ждут ответа</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Запусков конфигуратора</div>
        <div class="kpi-value tabular">${totalVisits}</div>
        <div class="kpi-sub">Сквозной UTM-трекинг активен</div>
      </div>
      ${fourthCard}`;
  }

  const STATUS_MAP = {
    new: { label: 'Новая заявка', cls: 'st-new', next: 'approved', nextLabel: 'Согласовать' },
    approved: { label: 'Согласована', cls: 'st-approved', next: 'inwork', nextLabel: 'Взять в бокс' },
    inwork: { label: 'В боксе', cls: 'st-inwork', next: 'done', nextLabel: 'Завершить' },
    done: { label: 'Выдана клиенту', cls: 'st-done', next: 'new', nextLabel: 'Сбросить' }
  };

  function renderAdminOrders() {
    const container = document.getElementById('adminTabOrders');
    if (!orders.length) {
      container.innerHTML = '<div style="padding:24px; text-align:center; color:var(--text-muted);">Пока нет входящих заявок. Как только клиент оформит расчёт, заявка сразу появится здесь и прилетит в ваш Telegram.</div>';
      return;
    }

    container.innerHTML = orders
      .map((o) => {
        const st = STATUS_MAP[o.status] || STATUS_MAP.new;
        const photosHtml = o.photos && o.photos.length
          ? `<div class="thumbs-grid">${o.photos.map((p) => `<div class="thumb-item"><img src="${p}" alt="Фото"/></div>`).join('')}</div>`
          : '';

        return `
        <div class="order-card">
          <div class="order-top">
            <div>
              <strong>${o.car}</strong> · <span style="color:var(--text-muted); font-size:13px;">${o.name} (${o.phone})</span>
              <div style="font-size:11.5px; color:var(--text-dim); margin-top:2px;">${o.id} · ${o.createdAt} · ${o.bodyLabel} · ${o.finishLabel} · UTM: <code>${o.utm || 'direct'}</code></div>
            </div>
            <div style="display:flex; align-items:center; gap:10px;">
              <strong class="tabular" style="font-size:17px; color:var(--accent);">${fmt(o.total)}</strong>
              <span class="status-pill ${st.cls}">${st.label}</span>
            </div>
          </div>
          <div style="font-size:13px; color:var(--text-muted);">
            <strong>Услуги:</strong> ${o.items.join(' · ')}
          </div>
          ${o.comment ? `<div style="font-size:12.5px; color:var(--text-muted);">💬 ${o.comment}</div>` : ''}
          <div style="font-size:12px; color:#10b981;">🎁 Бонус мини-игры: ${o.bonus}</div>
          ${photosHtml}
          <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:4px;">
            <button class="btn-ghost" type="button" data-advance-order="${o.id}">${st.nextLabel} →</button>
            <button class="btn-ghost" type="button" data-copy-reply="${o.id}">Скопировать ответ клиенту</button>
          </div>
        </div>`;
      })
      .join('');

    container.querySelectorAll('[data-advance-order]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ord = orders.find((x) => x.id === btn.dataset.advanceOrder);
        if (!ord) return;
        ord.status = (STATUS_MAP[ord.status] || STATUS_MAP.new).next;
        saveOrders();
        renderAdmin();
        applyThemeAndBrand();
      });
    });

    container.querySelectorAll('[data-copy-reply]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ord = orders.find((x) => x.id === btn.dataset.copyReply);
        if (!ord) return;
        const msg = `Здравствуйте, ${ord.name}! Получили вашу смету на ${ord.car} (${ord.items.join(', ')}). Итоговая стоимость: ${fmt(ord.total)}. Ваш бонус «${ord.bonus}» закреплён за вами. Когда удобно пригнать авто в ${config.brand.name}?`;
        navigator.clipboard?.writeText(msg).catch(() => {});
        showToast('Готовый ответ клиенту скопирован!');
      });
    });
  }

  function renderBrandingEditor() {
    const nameIn = document.getElementById('cfgBrandName');
    const cityIn = document.getElementById('cfgBrandCity');
    const tgIn = document.getElementById('cfgBrandTelegram');
    const prizeIn = document.getElementById('cfgGamePrize');

    nameIn.value = config.brand.name;
    cityIn.value = config.brand.city;
    tgIn.value = config.brand.telegram;
    prizeIn.value = config.game.prizeTitle;

    nameIn.oninput = () => { config.brand.name = nameIn.value || 'DETAILING STUDIO'; saveConfig(); applyThemeAndBrand(); };
    cityIn.oninput = () => { config.brand.city = cityIn.value; saveConfig(); applyThemeAndBrand(); };
    tgIn.oninput = () => { config.brand.telegram = tgIn.value; saveConfig(); };
    prizeIn.oninput = () => { config.game.prizeTitle = prizeIn.value; saveConfig(); };

    document.querySelectorAll('[data-set-accent]').forEach((dot) => {
      dot.classList.toggle('active', dot.dataset.setAccent === config.brand.accentPreset);
      dot.onclick = () => {
        config.brand.accentPreset = dot.dataset.setAccent;
        saveConfig();
        applyThemeAndBrand();
        renderBrandingEditor();
        showToast('Фирменный цвет студии обновлён');
      };
    });

    const priceBox = document.getElementById('priceEditors');
    priceBox.innerHTML = config.zones
      .map(
        (z) => `
      <div class="price-edit-row">
        <span style="font-size:13px;">${z.short}</span>
        <input class="input tabular" type="number" step="500" value="${z.price}" data-edit-zone-price="${z.id}" />
      </div>`
      )
      .join('') +
      config.extras
        .slice(0, 3)
        .map(
          (ex) => `
      <div class="price-edit-row">
        <span style="font-size:13px;">${ex.name}</span>
        <input class="input tabular" type="number" step="500" value="${ex.price}" data-edit-extra-price="${ex.id}" />
      </div>`
        )
        .join('');

    priceBox.querySelectorAll('[data-edit-zone-price]').forEach((inp) => {
      inp.oninput = () => {
        const z = config.zones.find((x) => x.id === inp.dataset.editZonePrice);
        if (z) {
          z.price = Math.max(0, Number(inp.value) || 0);
          saveConfig();
        }
      };
    });

    priceBox.querySelectorAll('[data-edit-extra-price]').forEach((inp) => {
      inp.oninput = () => {
        const ex = config.extras.find((x) => x.id === inp.dataset.editExtraPrice);
        if (ex) {
          ex.price = Math.max(0, Number(inp.value) || 0);
          saveConfig();
        }
      };
    });
  }

  function renderAnalytics() {
    document.getElementById('currentUtmLabel').textContent = state.utmSource;
    const tbody = document.getElementById('analyticsTableBody');
    tbody.innerHTML = Object.entries(analytics)
      .map(
        ([key, row]) => `
      <tr>
        <td><strong>${row.label}</strong><br/><span style="font-size:11px; color:var(--text-dim);">${key}</span></td>
        <td class="tabular">${row.visits}</td>
        <td class="tabular">${row.calcs}</td>
        <td class="tabular"><strong style="color:#10b981;">${row.bookings}</strong></td>
        <td class="tabular">${row.games}</td>
        ${config.isProduction ? '' : `<td class="tabular"><strong style="color:var(--accent);">${row.viralClicks}</strong></td>`}
      </tr>`
      )
      .join('');
  }

  function renderAdmin() {
    renderAdminKpis();
    renderAdminOrders();
    renderBrandingEditor();
    renderAnalytics();
  }

  // =========================================================================
  // GLOBAL NAVIGATION & EVENTS
  // =========================================================================

  function initGlobalEvents() {
    // Режим Клиент / Кабинет
    document.getElementById('modeClientBtn').addEventListener('click', () => {
      state.mode = 'client';
      document.getElementById('modeClientBtn').classList.add('active');
      document.getElementById('modeAdminBtn').classList.remove('active');
      document.getElementById('clientView').classList.remove('hidden');
      document.getElementById('adminPanel').classList.remove('active');
      document.getElementById('summaryDock').style.display = 'flex';
      renderAllClient();
    });

    function openAdminMode() {
      if (!requestAdminAccess()) return;
      state.mode = 'admin';
      document.getElementById('modeAdminBtn').classList.add('active');
      document.getElementById('modeClientBtn').classList.remove('active');
      document.getElementById('clientView').classList.add('hidden');
      document.getElementById('adminPanel').classList.add('active');
      document.getElementById('summaryDock').style.display = 'none';
      renderAdmin();
    }

    document.getElementById('modeAdminBtn').addEventListener('click', openAdminMode);

    // Секретный вход для владельца студии: 5 быстрых кликов по логотипу
    let logoClicks = 0;
    let logoClickTimer = null;
    const brandBlock = document.getElementById('brandBlock');
    if (brandBlock && config.adminPin) {
      brandBlock.addEventListener('click', () => {
        logoClicks += 1;
        clearTimeout(logoClickTimer);
        logoClickTimer = setTimeout(() => { logoClicks = 0; }, 1800);
        if (logoClicks >= 5) {
          logoClicks = 0;
          openAdminMode();
        }
      });
    }

    // Переключатель темы Dark Box / Apple Showroom
    document.getElementById('themeToggleBtn').addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      applyThemeAndBrand();
      showToast(state.theme === 'dark' ? 'Стиль: Тёмный детейлинг-бокс' : 'Стиль: Белый Apple-шоурум');
    });

    // Вкладки админки
    document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.adminTab = btn.dataset.adminTab;
        document.querySelectorAll('[data-admin-tab]').forEach((b) => b.classList.toggle('active', b === btn));
        document.getElementById('adminTabOrders').style.display = state.adminTab === 'orders' ? 'flex' : 'none';
        document.getElementById('adminTabBranding').style.display = state.adminTab === 'branding' ? 'block' : 'none';
        document.getElementById('adminTabAnalytics').style.display = state.adminTab === 'analytics' ? 'block' : 'none';
        if (state.adminTab === 'analytics') renderAnalytics();
      });
    });

    // Симуляция UTM-источников (для тестирования директором)
    document.querySelectorAll('[data-sim-utm]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.utmSource = btn.dataset.simUtm;
        trackEvent('visits');
        renderAnalytics();
        showToast(`Активна тестовая воронка: ${state.utmSource}`);
      });
    });

    // Сброс локальной тестовой статистики в продакшн-кабинете
    const resetStatsBtn = document.getElementById('resetAnalyticsBtn');
    if (resetStatsBtn) {
      resetStatsBtn.addEventListener('click', () => {
        analytics = {
          direct: { label: 'Прямой переход / Сайт студии', visits: 0, calcs: 0, bookings: 0, games: 0, viralClicks: 0 }
        };
        try { localStorage.setItem(STORAGE_KEYS.analytics, JSON.stringify(analytics)); } catch (_) {}
        renderAdmin();
        showToast('Статистика сброшена');
      });
    }

    // Экспорт config.js под нового клиента за 1 клик
    document.getElementById('exportConfigBtn').addEventListener('click', () => {
      const content = 'window.DETAILCALC_CONFIG = ' + JSON.stringify(config, null, 2) + ';\n';
      const blob = new Blob([content], { type: 'application/javascript' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `config-${config.studioSlug}.js`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Готовый config.js скачан — можно деплоить клиенту!');
    });

    // Вирусная кнопка
    document.getElementById('openViralModalBtn').addEventListener('click', () => {
      trackEvent('viralClicks');
      openModal('viralModal');
    });

    // Универсальное открытие модалок по data-open-modal
    document.querySelectorAll('[data-open-modal]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        openModal(btn.dataset.openModal);
      });
    });

    // Закрытие всех модалок
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
    });
    document.querySelectorAll('.modal-backdrop').forEach((bg) => {
      bg.addEventListener('click', (e) => {
        if (e.target === bg) bg.classList.remove('open');
      });
    });
  }

  // Регистрация Service Worker (для установки как PWA на телефон)
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  // Старт приложения
  initCarInteractions();
  initBookingFlow();
  initGlobalEvents();
  renderAllClient();
  syncCloudStudioConfig();
  trackEvent('visits');
})();
