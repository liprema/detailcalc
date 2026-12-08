/**
 * DetailCalc — Единый файл конфигурации студии (клонирование за 60 секунд).
 * Измените параметры ниже, чтобы мгновенно адаптировать PWA под нового клиента.
 */
window.DETAILCALC_CONFIG = {
  // Идентификатор студии (используется в UTM-метках вирусной кнопки)
  studioSlug: "apex_detailing_msk",

  // Брендинг студии
  brand: {
    name: "APEX DETAILING",
    tagline: "Студия премиального детейлинга",
    city: "Москва · Сити / Кутузовский",
    rating: "4.9",
    reviewsCount: 184,
    carsCompleted: "1 400+",
    phone: "+7 (999) 450-88-90",
    telegram: "@apex_detailing_msk",
    accentPreset: "gold", // gold | cyan | blue | red | emerald
    defaultTheme: "dark"  // dark | light
  },

  // Коэффициенты по классу автомобиля
  bodyTypes: [
    { id: "sedan", label: "Седан / Купе", subtitle: "BMW 3/5, Porsche 911, Taycan", mult: 1.0 },
    { id: "suv", label: "Кроссовер", subtitle: "BMW X5, Cayenne, Zeekr 001", mult: 1.18 },
    { id: "xl", label: "Внедорожник / XL", subtitle: "G-Class, Li L9, Range Rover", mult: 1.35 }
  ],

  // Плёнка / финиш
  finishes: [
    { id: "gloss", label: "Глянцевый PPF", badge: "Кристальный блеск", mult: 1.0 },
    { id: "satin", label: "Сатин / Мат", badge: "Эффект Stealth", mult: 1.12 }
  ],

  // Кликабельные зоны кузова и салона (базовая цена для седана, ₽)
  zones: [
    { id: "bumper_front", name: "Передний бампер и оптика", short: "Бампер + фары", price: 28000, hours: 6, category: "ppf", desc: "Полиуретан 200 мкм: защита от сколов, пескоструя и реагентов" },
    { id: "hood", name: "Капот полностью", short: "Капот", price: 26000, hours: 4, category: "ppf", desc: "Цельная оклейка с подворотом краёв без видимых стыков" },
    { id: "fenders_front", name: "Передние крылья и зеркала", short: "Крылья + зеркала", price: 24000, hours: 5, category: "ppf", desc: "Оба передних крыла, корпуса зеркал и стойки лобового" },
    { id: "roof", name: "Крыша и стойки", short: "Крыша", price: 22000, hours: 4, category: "ppf", desc: "Защита кромки над лобовым стеклом или полная оклейка крыши" },
    { id: "doors", name: "Двери и пороги (4 шт.)", short: "Двери + пороги", price: 48000, hours: 10, category: "ppf", desc: "Оклейка всех дверей, зон под ручками и внутренних порогов" },
    { id: "rear", name: "Задний бампер и крылья", short: "Задняя часть", price: 42000, hours: 9, category: "ppf", desc: "Задние крылья, бампер и зона погрузки багажника" },
    { id: "interior", name: "Детейлинг-химчистка салона", short: "Салон", price: 18000, hours: 8, category: "interior", desc: "Бережная чистка кожи, алькантары, пластика + озонация" }
  ],

  // Дополнительные услуги (базовая цена, ₽)
  extras: [
    { id: "ceramic", name: "Полировка + Керамика 9H", desc: "Восстановительная полировка + 2 слоя керамики", price: 32000, hours: 12, icon: "sparkle", visualEffect: "ceramic" },
    { id: "antichrome", name: "Антихром элементов", desc: "Молдинги окон, решётка радиатора, шильдики", price: 16000, hours: 5, icon: "shield" },
    { id: "tint", name: "Атермальная тонировка", desc: "Защита от жары и УФ по ГОСТу", price: 12000, hours: 3, icon: "sun" },
    { id: "leather", name: "Керамика для кожи салона", desc: "Защита от окрашивания джинсами и трещин", price: 11000, hours: 3, icon: "layers" },
    { id: "sound", name: "Шумоизоляция арок", desc: "Снижение шума от шин и гравия до 40%", price: 24000, hours: 6, icon: "wave" },
    { id: "hydro", name: "Антидождь всех стёкол", desc: "Гидрофобное покрытие на 12 месяцев", price: 6500, hours: 1, icon: "drop" }
  ],

  // Готовые пакеты со скидкой
  packages: [
    {
      id: "risk",
      name: "Зоны риска PPF",
      badge: "Хит · −8%",
      desc: "Бампер, фары, капот, крылья и зеркала",
      zones: ["bumper_front", "hood", "fenders_front"],
      extras: [],
      discount: 0.08
    },
    {
      id: "full_ppf",
      name: "Полная броня кузова",
      badge: "Максимум · −12%",
      desc: "Весь кузов в полиуретан 200 мкм",
      zones: ["bumper_front", "hood", "fenders_front", "roof", "doors", "rear"],
      extras: [],
      discount: 0.12
    },
    {
      id: "shine",
      name: "Блеск + Салон",
      badge: "Обновление · −10%",
      desc: "Полировка, керамика 9H и химчистка",
      zones: ["interior"],
      extras: ["ceramic", "hydro"],
      discount: 0.10
    },
    {
      id: "vip",
      name: "VIP Комплекс",
      badge: "Под ключ · −15%",
      desc: "Зоны риска PPF + Керамика + Салон + Антихром",
      zones: ["bumper_front", "hood", "fenders_front", "interior"],
      extras: ["ceramic", "antichrome"],
      discount: 0.15
    }
  ],

  // Настройки мини-игры после заявки
  game: {
    enabled: true,
    title: "Отполируйте капот до зеркального блеска",
    subtitle: "Проведите пальцем по матовому налёту, чтобы открыть персональный бонус студии",
    prizeTitle: "Антидождь на лобовое стекло в подарок",
    prizeValue: "4 500 ₽",
    promoPrefix: "APEX"
  },

  // Настройки вирусной петли (Воронка №2 — DetailCalc B2B)
  viral: {
    enabled: true,
    platformName: "DetailCalc",
    salesBotUrl: "https://t.me/detailcalc_app_bot",
    offerPrice: "9 900 ₽"
  },

  // Подключение к облачному бэкенду для заявок в Telegram и сквозной аналитики.
  // Поддерживается автоматический failover: сначала пробуется основной RU-доступный URL (без VPN),
  // при недоступности — резервный URL (с VPN). Работает 24/7 независимо от ноутбука.
  backend: {
    apiUrl: "https://app.detailcalc-pro.workers.dev",
    apiUrls: [
      "https://app.detailcalc-pro.workers.dev"
    ],
    studioChatId: "" // Опционально: Telegram ID владельца конкретной студии для мгновенных заявок
  }
};

// Готовые персональные пресеты студий (?preset=aac и др.) — работают мгновенно в РФ без VPN
window.DETAILCALC_PRESETS = {
  aac: {
    studioSlug: "aac_ural",
    brand: {
      name: "АВТОАУДИОЦЕНТР",
      tagline: "Компетентно. Надёжно. Для Вас! · С 1996 года",
      city: "Екатеринбург · Белинского 112Б / Базовый 22",
      rating: "4.9",
      reviewsCount: 310,
      carsCompleted: "10 000+",
      phone: "+7 (343) 241-01-07",
      telegram: "@avtoaudiocentr",
      accentPreset: "aac",
      defaultTheme: "dark"
    },
    finishes: [
      { id: "gloss", label: "Глянцевый PPF (Hexis)", badge: "Прозрачная броня", mult: 1.0 },
      { id: "satin", label: "Матовый полиуретан", badge: "Эффект Сатин / Мат", mult: 1.25 }
    ],
    zones: [
      { id: "bumper_front", name: "Передний бампер + фары", short: "Бампер + фары", price: 20625, hours: 5, category: "ppf", desc: "Бронирование бампера (от 17 475 ₽) и оптики (от 3 150 ₽)" },
      { id: "hood", name: "Бронирование капота", short: "Капот", price: 19520, hours: 4, category: "ppf", desc: "Цельная оклейка полиуретановой плёнкой с подворотом краёв" },
      { id: "fenders_front", name: "Передние крылья (2 шт.) + зеркала", short: "Крылья + зеркала", price: 20415, hours: 5, category: "ppf", desc: "Бронирование крыльев (от 16 215 ₽) и накладок на зеркала (от 4 200 ₽)" },
      { id: "roof", name: "Полоса на крышу + лобовое стекло", short: "Крыша + лобовое", price: 22200, hours: 4, category: "ppf", desc: "Защитная полоса на крышу (4 200 ₽) и бронирование лобового стекла (18 000 ₽)" },
      { id: "doors", name: "Двери, пороги и под ручками", short: "Двери + пороги", price: 31800, hours: 8, category: "ppf", desc: "Бронирование порогов (от 9 130 ₽), зон под ручками (от 2 582 ₽) и дверей" },
      { id: "rear", name: "Задний бампер, крылья и зона погрузки", short: "Задняя часть", price: 24500, hours: 7, category: "ppf", desc: "Защита задних крыльев, бампера и полосы погрузки (от 3 150 ₽)" },
      { id: "interior", name: "Химчистка и защита салона", short: "Салон", price: 16000, hours: 8, category: "interior", desc: "Детейлинг-химчистка и защита кожи/текстиля" }
    ],
    extras: [
      { id: "ceramic", name: "Керамика ECONOM (2 слоя + защита)", desc: "Профессиональный керамический состав для ЛКП", price: 27900, hours: 10, icon: "sparkle", visualEffect: "ceramic" },
      { id: "antichrome", name: "Керамика NORMAL (4 слоя + защита)", desc: "Усиленная 4-слойная защита кузова и глубокий блеск", price: 46900, hours: 14, icon: "shield", visualEffect: "ceramic" },
      { id: "sound", name: "Полная шумоизоляция автомобиля", desc: "Двери, пол, крыша, багажник и арки PRIM PROFI", price: 35700, hours: 12, icon: "wave" },
      { id: "tint", name: "Атермальная тонировка AIR", desc: "Защита салона от жары и УФ-лучей", price: 15000, hours: 3, icon: "sun" },
      { id: "leather", name: "Обработка салона (кожа + текстиль)", desc: "Защитный состав для кожи и текстиля салона", price: 10000, hours: 3, icon: "layers" },
      { id: "hydro", name: "Обработка стёкол (антидождь)", desc: "Гидрофобное покрытие всех стёкол авто", price: 4700, hours: 1, icon: "drop" }
    ],
    packages: [
      {
        id: "risk",
        name: "Зона риска (передняя часть)",
        badge: "Хит ААЦ · −8%",
        desc: "Бампер, фары, капот, крылья и зеркала",
        zones: ["bumper_front", "hood", "fenders_front"],
        extras: [],
        discount: 0.08
      },
      {
        id: "full_ppf",
        name: "Полная оклейка кузова",
        badge: "От 84 000 ₽ · −15%",
        desc: "Весь кузов в защитную полиуретановую плёнку",
        zones: ["bumper_front", "hood", "fenders_front", "roof", "doors", "rear"],
        extras: [],
        discount: 0.15
      },
      {
        id: "shine",
        name: "Керамика + Стёкла + Салон",
        badge: "Комплекс · −10%",
        desc: "Керамика ECONOM, защита стёкол и салона",
        zones: ["interior"],
        extras: ["ceramic", "hydro"],
        discount: 0.10
      },
      {
        id: "vip",
        name: "Максимум ААЦ",
        badge: "Под ключ · −12%",
        desc: "Зона риска + Керамика + Шумоизоляция + Салон",
        zones: ["bumper_front", "hood", "fenders_front", "interior"],
        extras: ["ceramic", "sound"],
        discount: 0.12
      }
    ],
    game: {
      enabled: true,
      title: "Отполируйте капот до зеркального блеска",
      subtitle: "Проведите пальцем по матовому налёту, чтобы открыть персональный бонус АвтоАудиоЦентра",
      prizeTitle: "Обработка стёкол (антидождь) в подарок",
      prizeValue: "4 700 ₽",
      promoPrefix: "AAC"
    }
  },

  artton: {
    studioSlug: "artton_ufa",
    isProduction: true,
    adminPin: "7141",
    defaultBodyType: "sedan",
    brand: {
      name: "АРТТОН ДЕТЕЙЛИНГ",
      tagline: "Тонировка · Бронирование · Автостёкла · Bi-LED свет",
      city: "Уфа · ул. Юрия Гагарина, 49/1 (Сипайлово)",
      rating: "4.9",
      reviewsCount: 240,
      carsCompleted: "3 500+",
      phone: "+7 (917) 755-71-41",
      telegram: "@artton_main",
      logoUrl: "./artton-logo.png",
      accentPreset: "artton",
      defaultTheme: "light"
    },
    bodyTypes: [
      { id: "sedan", label: "Отечественный / Седан", subtitle: "Lada, Kia Rio, Camry, BMW 3/5", mult: 1.0 },
      { id: "suv", label: "Иномарка / Паркетник", subtitle: "Haval, Geely, Tiguan, Sportage", mult: 1.17 },
      { id: "xl", label: "Внедорожник / XL", subtitle: "RAV4, Touareg, Land Cruiser, X5", mult: 1.33 }
    ],
    finishes: [
      { id: "gloss", label: "Стандарт (Sun Control / PPF)", badge: "Базовый прайс", mult: 1.0 },
      { id: "satin", label: "Премиум (LLumar / Усиленный PPF)", badge: "Максимум защиты", mult: 1.25 }
    ],
    zones: [
      { id: "bumper_front", name: "Передний бампер + оптика (броня)", short: "Бампер + фары", price: 21000, hours: 5, category: "ppf", desc: "Бронирование бампера (15–25 т₽) и оптики (от 6 000 ₽)" },
      { id: "hood", name: "Бронирование капота полностью", short: "Капот", price: 16000, hours: 4, category: "ppf", desc: "Полная защита капота (16–22 т₽; возможна полоса от 7 500 ₽)" },
      { id: "fenders_front", name: "Крылья + зеркала + передние стойки", short: "Крылья + стойки", price: 23000, hours: 5, category: "ppf", desc: "Крылья полностью (16–22 т₽; частично 5 т₽), зеркала (от 3 500 ₽), стойки (3 500 ₽)" },
      { id: "roof", name: "Броня лобового + полоса на крышу", short: "Лобовое + крыша", price: 21500, hours: 4, category: "ppf", desc: "Бронирование лобового стекла (18–20 т₽) + полоса на крышу (3 500 ₽)" },
      { id: "doors", name: "Пороги (4 шт.) + под ручками + стойки", short: "Пороги + ручки", price: 9500, hours: 3, category: "ppf", desc: "Внутренние пороги (4 т₽), под ручками (1 500 ₽), рояльный лак 4 шт. (4 т₽)" },
      { id: "rear", name: "Тонировка задней полусферы + погрузка", short: "Задняя полусфера", price: 7500, hours: 3, category: "ppf", desc: "Тонировка Sun Control от 6 000 ₽ (LLumar от 10 000 ₽) + зона погрузки (1 500–2 500 ₽)" },
      { id: "interior", name: "Тонировка передних стёкол + лобового", short: "Перед + лобовое", price: 7500, hours: 2, category: "interior", desc: "Передние стёкла (от 3 000 ₽) + лобовое атермальная 80% (от 3 500 ₽)" }
    ],
    extras: [
      { id: "ceramic", name: "Полировка кузова (восстановительная)", desc: "Восстановительная от 10 000 ₽ · Предпродажная от 7 000 ₽ (после осмотра)", price: 10000, hours: 8, icon: "sparkle", visualEffect: "ceramic" },
      { id: "biled", name: "Установка Bi-LED линз (головной свет)", desc: "Bi-LED модули от 25 000 ₽ · Мини-линзы 8 500 ₽ (нужна консультация)", price: 25000, hours: 6, icon: "sun" },
      { id: "tint", name: "Атермалка Хамелеон 70–90%", desc: "Передние стёкла от 5 000 ₽ · Лобовое от 7 000 ₽ · Полоса от 1 500 ₽", price: 7000, hours: 2, icon: "sun" },
      { id: "glass_repair", name: "Ремонт сколов и трещин стекла", desc: "Скол / бычий глаз от 1 000 ₽ · Остановка 10 см — 1 000 ₽ · Трещина 50 ₽/см", price: 1000, hours: 1, icon: "drop" },
      { id: "glass_replace", name: "Замена лобового стекла (под ключ)", desc: "Работа 4 000 ₽, стекло+работа ~10–12 т₽. Укажите в комментарии марку, год и опции (обогрев, датчики, камера, проекция)", price: 11000, hours: 3, icon: "shield" },
      { id: "glass_polish", name: "Полировка стёкол (лобовое / боковые)", desc: "Удаление затёртостей от дворников: лобовое 7–10 т₽, боковые от 3 500 ₽", price: 7000, hours: 3, icon: "layers" },
      { id: "optics", name: "Оптика: полировка / реставрация фар", desc: "Полировка фар 1 500–2 000 ₽ · Глубокая реставрация от 6 000 ₽", price: 6000, hours: 3, icon: "sparkle" },
      { id: "grid", name: "Сетка в решётку радиатора", desc: "Защита радиатора от камней и насекомых (8–10 т₽)", price: 8000, hours: 2, icon: "wave" }
    ],
    packages: [
      {
        id: "gold_pkg",
        name: "GOLD · Ключевые зоны",
        badge: "Хит · Подарок",
        desc: "Капот, крылья частично, оптика, зеркала, стойки, полоса на крышу, под ручками + В ПОДАРОК зона погрузки",
        zones: ["hood", "fenders_front"],
        extras: [],
        fixedPrice: 35000,
        hours: 8,
        discount: 0
      },
      {
        id: "platinum_pkg",
        name: "PLATINUM · Без бампера",
        badge: "Популярный · Подарок",
        desc: "Капот, крылья, оптика, зеркала, стойки, полоса на крышу, под ручками, погрузка + В ПОДАРОК пороги внутренние",
        zones: ["hood", "fenders_front", "doors"],
        extras: [],
        fixedPrice: 45000,
        hours: 10,
        discount: 0
      },
      {
        id: "max_pkg",
        name: "MAX · Максимальная защита",
        badge: "Топ · 2 подарка",
        desc: "Капот, бампер, крылья, оптика, зеркала, стойки, полоса на крышу, под ручками + В ПОДАРОК зона погрузки и пороги",
        zones: ["bumper_front", "hood", "fenders_front", "roof"],
        extras: [],
        fixedPrice: 75000,
        hours: 14,
        discount: 0
      },
      {
        id: "full_ppf",
        name: "Полная оклейка кузова",
        badge: "Лобовое в подарок!",
        desc: "Полная защита всего кузова полиуретановой плёнкой + бронирование лобового стекла в подарок",
        zones: ["bumper_front", "hood", "fenders_front", "roof", "doors", "rear"],
        extras: [],
        fixedPrice: 180000,
        hours: 36,
        discount: 0
      }
    ],
    game: {
      enabled: true,
      title: "Отполируйте капот до зеркального блеска",
      subtitle: "Проведите пальцем по матовому налёту, чтобы открыть персональный бонус от АРТТОН (Уфа)",
      prizeTitle: "Защита зон под ручками (4 шт.) или ремонт 1 скола в подарок",
      prizeValue: "1 500 ₽",
      promoPrefix: "ARTTON"
    },
    viral: {
      enabled: false
    },
    backend: {
      studioChatId: "1155373444"
    }
  }
};
