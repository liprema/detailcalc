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
