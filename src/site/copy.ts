import type { AppId, Language, SiteAppId } from '../types';
import type { DemoId } from '../components/sandbox/demos';

/*
 * Every text of the site in uz / ru / en (uz is the default; uz and en are drafts the owner
 * may rewrite). Claims are kept honest: only what the apps really do, tests marked as tests
 * (see CLAUDE.md §6 and the Andusta scenario's table «Честно о функциях»).
 */

export type IconName =
  | 'key' | 'download' | 'archive' | 'ghost' | 'eye' | 'sparkles' | 'mic' | 'pin' | 'note' | 'sort'
  | 'history' | 'music' | 'camera' | 'type' | 'image' | 'layout' | 'shield' | 'user-minus' | 'trash' | 'scan'
  | 'lock' | 'restore' | 'hand' | 'fast' | 'expand' | 'audio' | 'scissors' | 'playlist' | 'folder'
  | 'globe' | 'sliders' | 'moon' | 'door' | 'monitor' | 'video' | 'activity' | 'nfc' | 'contact' | 'zap' | 'binary'
  | 'cards' | 'bot' | 'coins' | 'offline' | 'translate' | 'captions';

/** Where an app is: on sale (buy in the bot), in development (test builds), planned (not built yet). */
/** sale — в продаже (цена, окно покупки); ready — готово, но продажа ещё не открыта (06.12: AndoLoad); dev — в разработке;
 *  plan — в планах. «В будущем» — не статус приложения, а 10 мест в каталоге со знаком «?» (`catalog.future`). */
export type AppStatus = 'sale' | 'ready' | 'dev' | 'plan';

export interface Feature {
  id: string;
  icon: IconName;
  title: string;
  text: string;
  /** Interactive «Проверь сам» page for this feature. */
  demo?: DemoId;
  /** Still a test in the app. */
  test?: boolean;
}

export interface CompareRow {
  topic: string;
  official: string;
  ours: string;
  test?: boolean;
}

export interface AppCopy {
  name: string;
  /** «для Telegram» */
  platform: string;
  /** Who the app is compared with (the column name). Default: Telegram for AndoGram, Instagram for Andusta. */
  rival?: string;
  /** Title of the comparison on the app page. Default: `appPage.compare` («with the official app»). */
  compareTitle?: string;
  /** What the app costs («1000 ★»): its buy buttons, the access window, the phone buy bar; next to «Скоро» while it is not on sale. */
  price: string;
  tagline: string;
  lead: string;
  version: string;
  size: string;
  android: string;
  updated: string;
  /** Short points for the home card. */
  points: string[];
  top: Feature[];
  more: Feature[];
  compare: CompareRow[];
  changelog: { version: string; date: string; items: string[] };
}

export interface SiteCopy {
  titles: { home: string; app: (name: string) => string; demo: (title: string) => string };
  skip: string;
  nav: {
    /** `projects` — the button that opens the list of apps (top bar, phone menu) and the footer column. */
    home: string; projects: string; demos: string; install: string; faq: string; support: string;
    menu: string; close: string; language: string; getAccess: string; buyShort: string;
  };
  /** The curtain hero (Hero.tsx): `title` is drawn in 4 lines, the last one in italics; in `lead` the words
   *  Google / Meta / Telegram are set in bold. */
  hero: {
    title: [string, string, string, string]; lead: string; cta: string; ctaDemo: string; trust: string[];
  };
  highlights: { kicker: string; title: string; items: { icon: IconName; title: string; text: string; app: AppId; demo?: DemoId }[]; open: string; try: string };
  demos: { kicker: string; title: string; lead: string; start: string; items: { id: DemoId; title: string; text: string; time: string }[] };
  /** `buy` goes with the app's own price («Купить · 300 ★»). `soon` / `soonShort` (+ the price) — instead of the buy button of
   *  an app that is not on sale yet (not in APP_IDS; none right now). */
  /** The apps list (owner 04.12: «нужен список приложений, в котором пользователь выбирает, о каком приложении он хочет узнать»):
   *  `status` — what a not-for-sale app shows instead of its price; `main` — the heading of its five points; `all` — the
   *  link to the list from «Проекты ▾»; `search` / `empty` — the search field that appears when there are many apps. */
  apps: {
    kicker: string; title: string; lead: string; details: string; buy: string; soon: string; soonShort: string; tests: string;
    status: Record<AppStatus, string>; main: string; all: string; search: string; empty: string;
  };
  /** The catalogue on the home page (owner 06.12 picked the look «Ящик + карусель»: a box of icons, «Все приложения» opens
   *  the whole list 4 in a row, big cards to swipe; 16 places — 6 apps and 10 «?» «В будущем»). */
  catalog: {
    kicker: string; title: string; all: string; swipe: string; more: string; future: string;
    nums: { apps: string; ready: string; once: string; subs: string };
    why: { kicker: string; title: string; items: { title: string; text: string }[] };
    steps: string[];
  };
  compare: { kicker: string; title: string; official: string; ours: string; test: string };
  install: { kicker: string; title: string; steps: { title: string; text: string }[]; note: string; cta: string };
  faq: { kicker: string; title: string; items: { q: string; a: string }[] };
  footer: { about: string; sections: string; contact: string; bot: string; disclaimer: string; rights: string };
  appPage: { back: string; kicker: string; facts: { version: string; size: string; android: string; updated: string }; top: string; more: string; compare: string; whatsNew: string; tryDemo: string; buy: string; test: string };
  demoPage: { kicker: string; back: (name: string) => string; roles: string };
  /** The phone buy bar: on an app page it shows that app's price, on the other pages `from(the lowest price)` — «от 300 ★». */
  sticky: { text: string; from: (price: string) => string };
  /** `whichApp` names the list that the «Проекты» button opens (for screen readers); the price shown is the chosen app's own. */
  access: {
    title: string; whichApp: string; choose: string; priceNote: string; pay: string; payHint: string;
    promo: string; qrHint: string; close: string;
  };
  errors: { page: string; window: string; reload: string; close: string };
}

const BOT = '@Andouzbot';

/* What each app costs in the bot (Telegram Stars, once and forever). AndoGram and Andusta share a price — the
   «как получить» step and the «как оплатить?» answer say «по 1000 ★» for the two. Andeo: 300 ★ (owner 10.11), on sale
   since 01.12.2026. Change a price here AND in the bot (CTO bot → товар). */
const PRICE = { andogram: '1000 ★', andusta: '1000 ★', andeo: '300 ★' } as const;

/* ------------------------------------------------------------------ ru */
const RU: SiteCopy = {
  titles: {
    home: 'ANDO — AndoGram, Andusta и Andeo: Telegram, Instagram и плеер по твоим правилам',
    app: (name) => `${name} — ANDO`,
    demo: (title) => `${title} — попробуй сам | ANDO`,
  },
  skip: 'Перейти к содержимому',
  nav: {
    home: 'Главная', projects: 'Проекты', demos: 'Попробовать', install: 'Как получить', faq: 'Вопросы',
    support: 'Поддержка', menu: 'Меню', close: 'Закрыть', language: 'Язык', getAccess: 'Получить доступ', buyShort: 'Купить',
  },
  hero: {
    title: ['Тебе сказали,', 'что так нельзя,', 'мы покажем,', 'что можно'],
    lead: 'Тебе всё ещё кажется, что ты управляешь своим телефоном? Google решает, что ты увидишь. Meta решает, что ты купишь. Telegram решает, что ты читаешь. С нами возьми свою жизнь в свои руки.',
    cta: 'Получить доступ',
    ctaDemo: 'Попробовать в браузере',
    trust: ['Без Root', 'Android 8+', 'Оплата Telegram Stars'],
  },
  highlights: {
    kicker: 'Возможности',
    title: 'То, чего не умеют обычные приложения',
    open: 'Подробнее',
    try: 'Попробовать',
    items: [
      { icon: 'key', app: 'andogram', demo: 'honeypot', title: 'Скрытые аккаунты', text: 'У каждого PIN-кода свои аккаунты. Введёшь «безопасный» — остальные исчезнут из меню и уведомлений.' },
      { icon: 'download', app: 'andogram', demo: 'no_forwards_bypass', title: 'Сохранить запрещённое', text: 'Фото и видео из каналов, где сохранение отключено, — в галерею или в «Избранное».' },
      { icon: 'archive', app: 'andogram', demo: 'archive_bridge', title: 'Ничего не пропадёт', text: 'Личные переписки копируются в твой закрытый архив — вместе с изменёнными и удалёнными сообщениями.' },
      { icon: 'ghost', app: 'andusta', title: 'Невидимка', text: 'Смотри истории в Instagram без следа в списке зрителей и читай Direct без «просмотрено».' },
      { icon: 'eye', app: 'andusta', title: 'Одноразовое — ещё раз', text: 'Одноразовое фото в Direct не сгорает: его можно открыть повторно.' },
      { icon: 'sparkles', app: 'andogram', demo: 'ar_masks', title: 'Маски и другой голос', text: 'AR-маски в видеокружках и смена голоса в голосовых сообщениях.' },
    ],
  },
  demos: {
    kicker: 'Попробуй сам',
    title: 'Сначала проверь — потом покупай',
    lead: 'Живые демо прямо в браузере: на экране телефон, ты нажимаешь — и видишь, как это работает. Ничего не нужно устанавливать.',
    start: 'Начать',
    items: [
      { id: 'honeypot', title: 'Скрытые аккаунты', text: 'Пять PIN-кодов — пять разных телефонов в одном.', time: '≈ 1 мин' },
      { id: 'archive_bridge', title: 'Архив и второй телефон', text: 'Друг исправил сообщение, бывшая удалила — а у тебя всё осталось.', time: '≈ 2 мин' },
      { id: 'no_forwards_bypass', title: 'Сохранить запрещённое', text: 'Видео из закрытого канала: в Telegram нельзя, в AndoGram — можно.', time: '≈ 40 с' },
      { id: 'ar_masks', title: 'Маски в кружках', text: 'Маска садится на лицо и двигается вместе с ним.', time: '≈ 50 с' },
    ],
  },
  apps: {
    kicker: 'Приложения', title: 'Выбери своё', lead: 'Выбери приложение — покажем, что оно умеет, сколько стоит и чем лучше обычного.',
    details: 'Подробнее', buy: 'Купить', soon: 'Скоро в продаже', soonShort: 'Скоро', tests: 'В тесте',
    status: { sale: 'В продаже', ready: 'Готово', dev: 'В разработке', plan: 'В планах' }, main: 'Главное', all: 'Все приложения',
    search: 'Найти приложение', empty: 'Ничего не нашлось',
  },
  catalog: {
    kicker: 'Каталог', title: 'Приложения ANDO', all: 'Все приложения', swipe: 'Листай — каждое крупно', more: 'ещё', future: 'В будущем',
    nums: { apps: 'приложений в ANDO', ready: 'уже готовы', once: 'оплата — навсегда', subs: 'подписок' },
    why: {
      kicker: 'Почему ANDO',
      title: 'Твой телефон — твои правила',
      items: [
        { title: 'Платишь один раз', text: 'Никаких подписок: купил — пользуешься.' },
        { title: 'Без Root', text: 'Ставится рядом с обычными приложениями.' },
        { title: 'Проверь до покупки', text: 'Живые демо прямо в браузере.' },
        { title: 'Файл — от нас', text: 'Бот пришлёт приложение сразу после оплаты.' },
      ],
    },
    steps: [`Звёзды Telegram в боте ${BOT}`, 'Бот пришлёт файл — открой его', 'Код из бота — и приложение твоё'],
  },
  compare: { kicker: 'Сравнение', title: 'Обычное приложение и наше', official: 'Обычное', ours: 'Наше', test: 'тест' },
  install: {
    kicker: 'Как получить',
    title: 'Три шага — и готово',
    steps: [
      { title: 'Оплати доступ', text: `Telegram Stars в нашем боте ${BOT}: AndoGram и Andusta — по ${PRICE.andogram}, Andeo — ${PRICE.andeo}. Бот выдаст купон: нажми «Получить приложение сейчас» — и он пришлёт код активации и сам файл. Уже есть купон? Отправь его боту.` },
      { title: 'Установи файл', text: 'Открой APK, который прислал бот, и разреши установку из этого источника — Android спросит один раз. Так он предупреждает о любом приложении не из Google Play.' },
      { title: 'Введи код', text: 'При первом запуске введи код активации — приложение привяжется к твоему телефону.' },
    ],
    note: 'Root-права не нужны. Работает на Android 8.0 и новее.',
    cta: 'Получить доступ',
  },
  faq: {
    kicker: 'Вопросы',
    title: 'Частые вопросы',
    items: [
      { q: 'Это безопасно для моего аккаунта?', a: 'Приложения общаются с Telegram и Instagram так же, как официальные. Риск блокировки небольшой, но честно: ни одно неофициальное приложение не даёт стопроцентных гарантий.' },
      { q: 'Нужен ли Root?', a: 'Нет. Приложение ставится как обычное, из APK-файла.' },
      { q: 'Мой обычный Telegram или Instagram удалится?', a: 'Нет. Andusta ставится рядом с Instagram отдельным приложением. AndoGram — тоже отдельное приложение: официальный Telegram остаётся на месте.' },
      { q: 'Как оплатить?', a: `Через Telegram Stars в боте ${BOT}: AndoGram и Andusta — по ${PRICE.andogram}, Andeo — ${PRICE.andeo}. После оплаты бот выдаст купон и по нему пришлёт файл и код активации. Если у тебя есть купон или промокод на скидку — просто отправь его боту.` },
      { q: 'Что такое код активации?', a: 'Одноразовый код, который бот присылает вместе с файлом приложения. Его вводят при первом запуске — так приложение привязывается к твоему телефону.' },
      { q: 'Почему Android предупреждает при установке?', a: 'Так Android реагирует на любое приложение не из Google Play. В наших приложениях нет вредоносного кода — нажми «Всё равно установить».' },
      { q: 'Работает на iPhone?', a: 'Нет, только на Android 8.0 и новее.' },
      { q: 'Где брать обновления?', a: `В боте ${BOT}: в разделе «Мой доступ» всегда лежит самая свежая версия.` },
    ],
  },
  footer: {
    about: 'Улучшенные Telegram и Instagram и плеер Andeo для Android.',
    sections: 'Разделы',
    contact: 'Оплата и поддержка',
    bot: `Бот ${BOT}`,
    disclaimer: 'AndoGram и Andusta — независимые проекты, не связанные с Telegram FZ-LLC и Meta Platforms, Inc.',
    rights: '© 2026 ANDO',
  },
  appPage: {
    back: 'На главную',
    kicker: 'Приложение',
    facts: { version: 'Версия', size: 'Размер', android: 'Android', updated: 'Обновлено' },
    top: 'Главное',
    more: 'И ещё',
    compare: 'Сравнение с официальным',
    whatsNew: 'Что нового',
    tryDemo: 'Попробовать',
    buy: 'Купить',
    test: 'тест',
  },
  demoPage: { kicker: 'Попробуй сам', back: (name) => name, roles: 'Кто есть кто' },
  sticky: { text: 'Получить доступ', from: (price) => `от ${price}` },
  access: {
    title: 'Получить доступ',
    whichApp: 'Приложение',
    choose: 'Выбери приложение',
    priceNote: 'Разовая оплата Telegram Stars · обновления включены',
    pay: 'Оплатить в боте',
    payHint: `Откроется ${BOT}. После оплаты он выдаст купон и по нему сразу пришлёт код активации и сам файл приложения.`,
    promo: 'Есть купон или промокод? Введи в боте',
    qrHint: 'С компьютера? Наведи камеру телефона на код — бот откроется прямо на телефоне, туда же придёт файл.',
    close: 'Закрыть',
  },
  errors: {
    page: 'Страница не загрузилась. Проверь интернет и обнови её.',
    window: 'Окно не загрузилось. Проверь интернет и обнови страницу.',
    reload: 'Обновить',
    close: 'Закрыть',
  },
};

/* ------------------------------------------------------------------ uz */
const UZ: SiteCopy = {
  titles: {
    home: 'ANDO — AndoGram, Andusta va Andeo: Telegram, Instagram va pleyer sening qoidalaring bo‘yicha',
    app: (name) => `${name} — ANDO`,
    demo: (title) => `${title} — o‘zing sinab ko‘r | ANDO`,
  },
  skip: 'Asosiy qismga o‘tish',
  nav: {
    home: 'Bosh sahifa', projects: 'Loyihalar', demos: 'Sinab ko‘rish', install: 'Qanday olish', faq: 'Savollar',
    support: 'Yordam', menu: 'Menyu', close: 'Yopish', language: 'Til', getAccess: 'Kirish huquqini olish', buyShort: 'Sotib olish',
  },
  hero: {
    title: ['«Buning iloji yo‘q»', 'deyishdi,', 'biz iloji borligini', 'isbotlaymiz'],
    lead: 'Hali ham telefoningni o‘zing boshqaryapsan deb o‘ylaysanmi? Google nimani ko‘rishingni hal qiladi. Meta nima sotib olishingni hal qiladi. Telegram nimani o‘qishingni hal qiladi. Biz bilan hayotingni o‘z qo‘lingga ol.',
    cta: 'Kirish huquqini olish',
    ctaDemo: 'Brauzerda sinab ko‘rish',
    trust: ['Root kerak emas', 'Android 8+', 'Telegram Stars bilan to‘lov'],
  },
  highlights: {
    kicker: 'Imkoniyatlar',
    title: 'Oddiy ilovalar qila olmaydigan narsalar',
    open: 'Batafsil',
    try: 'Sinab ko‘rish',
    items: [
      { icon: 'key', app: 'andogram', demo: 'honeypot', title: 'Yashirin akkauntlar', text: 'Har bir PIN-kodning o‘z akkauntlari bor. «Xavfsiz» PIN kiritilsa, qolganlari menyu va bildirishnomalardan yo‘qoladi.' },
      { icon: 'download', app: 'andogram', demo: 'no_forwards_bypass', title: 'Taqiqlanganni saqlash', text: 'Saqlash o‘chirilgan kanallardagi rasm va videolar — galereyaga yoki «Saqlanganlar»ga.' },
      { icon: 'archive', app: 'andogram', demo: 'archive_bridge', title: 'Hech narsa yo‘qolmaydi', text: 'Shaxsiy yozishmalar yopiq arxivingga ko‘chiriladi — tahrirlangan va o‘chirilgan xabarlar bilan birga.' },
      { icon: 'ghost', app: 'andusta', title: 'Ko‘rinmas rejim', text: 'Instagramda hikoyalarni ko‘ruvchilar ro‘yxatida iz qoldirmay ko‘r, Directni «ko‘rildi»siz o‘qi.' },
      { icon: 'eye', app: 'andusta', title: 'Bir martalik — yana bir bor', text: 'Directdagi bir martalik rasm yo‘qolmaydi: uni qayta ochish mumkin.' },
      { icon: 'sparkles', app: 'andogram', demo: 'ar_masks', title: 'Niqoblar va boshqa ovoz', text: 'Video-doirachalarda AR-niqoblar va ovozli xabarlarda ovozni o‘zgartirish.' },
    ],
  },
  demos: {
    kicker: 'O‘zing sinab ko‘r',
    title: 'Avval sinab ko‘r — keyin sotib ol',
    lead: 'Brauzerning o‘zida jonli namoyishlar: ekranda telefon, sen bosasan — va qanday ishlashini ko‘rasan. Hech narsa o‘rnatish shart emas.',
    start: 'Boshlash',
    items: [
      { id: 'honeypot', title: 'Yashirin akkauntlar', text: 'Beshta PIN-kod — bitta telefonda beshta turli telefon.', time: '≈ 1 daq' },
      { id: 'archive_bridge', title: 'Arxiv va ikkinchi telefon', text: 'Do‘st xabarni tahrirladi, sobiq o‘chirdi — senda esa hammasi qoldi.', time: '≈ 2 daq' },
      { id: 'no_forwards_bypass', title: 'Taqiqlanganni saqlash', text: 'Yopiq kanaldagi video: Telegramda mumkin emas, AndoGramda — mumkin.', time: '≈ 40 s' },
      { id: 'ar_masks', title: 'Doirachalarda niqoblar', text: 'Niqob yuzga o‘tiradi va u bilan birga harakatlanadi.', time: '≈ 50 s' },
    ],
  },
  apps: {
    kicker: 'Ilovalar', title: 'O‘zingnikini tanla', lead: 'Ilovani tanla — nima qila olishi, narxi va oddiysidan nimasi yaxshiroq ekanini ko‘rsatamiz.',
    details: 'Batafsil', buy: 'Sotib olish', soon: 'Tez orada sotuvda', soonShort: 'Tez orada', tests: 'Sinovda',
    status: { sale: 'Sotuvda', ready: 'Tayyor', dev: 'Ishlab chiqilmoqda', plan: 'Rejada' }, main: 'Asosiysi', all: 'Barcha ilovalar',
    search: 'Ilova qidirish', empty: 'Hech narsa topilmadi',
  },
  catalog: {
    kicker: 'Katalog', title: 'ANDO ilovalari', all: 'Barcha ilovalar', swipe: 'Suring — har biri yaqindan', more: 'yana', future: 'Kelajakda',
    nums: { apps: 'ilova ANDOda', ready: 'tayyor', once: 'bir marta to‘lov — abadiy', subs: 'obuna' },
    why: {
      kicker: 'Nega ANDO',
      title: 'Telefoning — qoidalaring',
      items: [
        { title: 'Bir marta to‘laysan', text: 'Obunalar yo‘q: sotib olding — foydalanasan.' },
        { title: 'Root kerak emas', text: 'Oddiy ilovalar yonida o‘rnatiladi.' },
        { title: 'Sotib olishdan oldin sinab ko‘r', text: 'Jonli demolar to‘g‘ridan-to‘g‘ri brauzerda.' },
        { title: 'Fayl — bizdan', text: 'To‘lovdan so‘ng bot ilovani darhol yuboradi.' },
      ],
    },
    steps: [`${BOT} botida Telegram yulduzlari bilan`, 'Bot faylni yuboradi — uni och', 'Botdagi kod — va ilova seniki'],
  },
  compare: { kicker: 'Taqqoslash', title: 'Oddiy ilova va bizniki', official: 'Oddiy', ours: 'Bizniki', test: 'sinov' },
  install: {
    kicker: 'Qanday olish',
    title: 'Uch qadam — tayyor',
    steps: [
      { title: 'Kirish huquqi uchun to‘la', text: `${BOT} botimizda Telegram Stars bilan: AndoGram va Andusta — har biri ${PRICE.andogram}, Andeo — ${PRICE.andeo}. Bot kupon beradi: «Ilovani hozir olish» tugmasini bos — u faollashtirish kodini va faylning o‘zini yuboradi. Kuponing bormi? Uni botga yubor.` },
      { title: 'Faylni o‘rnat', text: 'Bot yuborgan APK faylni och va shu manbadan o‘rnatishga ruxsat ber — Android bir marta so‘raydi. U Google Playdan bo‘lmagan har qanday ilova haqida shunday ogohlantiradi.' },
      { title: 'Kodni kirit', text: 'Birinchi ishga tushirishda faollashtirish kodini kirit — ilova telefoningga bog‘lanadi.' },
    ],
    note: 'Root-huquqlar kerak emas. Android 8.0 va undan yangi versiyalarda ishlaydi.',
    cta: 'Kirish huquqini olish',
  },
  faq: {
    kicker: 'Savollar',
    title: 'Ko‘p beriladigan savollar',
    items: [
      { q: 'Akkauntim uchun xavfsizmi?', a: 'Ilovalar Telegram va Instagram bilan rasmiylari kabi muloqot qiladi. Bloklanish xavfi kichik, lekin rostini aytsak: hech bir norasmiy ilova yuz foiz kafolat bermaydi.' },
      { q: 'Root kerakmi?', a: 'Yo‘q. Ilova oddiy ilova kabi, APK fayldan o‘rnatiladi.' },
      { q: 'Oddiy Telegram yoki Instagramim o‘chib ketadimi?', a: 'Yo‘q. Andusta Instagram yonida alohida ilova bo‘lib o‘rnatiladi. AndoGram ham alohida ilova: rasmiy Telegram joyida qoladi.' },
      { q: 'Qanday to‘lash mumkin?', a: `${BOT} botida Telegram Stars orqali: AndoGram va Andusta — har biri ${PRICE.andogram}, Andeo — ${PRICE.andeo}. To‘lovdan keyin bot kupon beradi va u bo‘yicha fayl hamda faollashtirish kodini yuboradi. Kupon yoki chegirma promokoding bo‘lsa — uni shunchaki botga yubor.` },
      { q: 'Faollashtirish kodi nima?', a: 'Bot ilova fayli bilan birga yuboradigan bir martalik kod. U birinchi ishga tushirishda kiritiladi — shu bilan ilova telefoningga bog‘lanadi.' },
      { q: 'Nega Android o‘rnatishda ogohlantiradi?', a: 'Android Google Playdan bo‘lmagan har qanday ilovaga shunday munosabatda bo‘ladi. Ilovalarimizda zararli kod yo‘q — «Baribir o‘rnatish»ni bos.' },
      { q: 'iPhone’da ishlaydimi?', a: 'Yo‘q, faqat Android 8.0 va undan yangi versiyalarda.' },
      { q: 'Yangilanishlarni qayerdan olaman?', a: `${BOT} botida: «Mening kirishim» bo‘limida doim eng yangi versiya turadi.` },
    ],
  },
  footer: {
    about: 'Android uchun kuchaytirilgan Telegram va Instagram hamda Andeo pleyeri.',
    sections: 'Bo‘limlar',
    contact: 'To‘lov va yordam',
    bot: `${BOT} boti`,
    disclaimer: 'AndoGram va Andusta — Telegram FZ-LLC va Meta Platforms, Inc. bilan bog‘liq bo‘lmagan mustaqil loyihalar.',
    rights: '© 2026 ANDO',
  },
  appPage: {
    back: 'Bosh sahifa',
    kicker: 'Ilova',
    facts: { version: 'Versiya', size: 'Hajmi', android: 'Android', updated: 'Yangilangan' },
    top: 'Asosiysi',
    more: 'Yana',
    compare: 'Rasmiy ilova bilan taqqoslash',
    whatsNew: 'Yangiliklar',
    tryDemo: 'Sinab ko‘rish',
    buy: 'Sotib olish',
    test: 'sinov',
  },
  demoPage: { kicker: 'O‘zing sinab ko‘r', back: (name) => name, roles: 'Kim kim' },
  sticky: { text: 'Kirish huquqini olish', from: (price) => `${price} dan` },
  access: {
    title: 'Kirish huquqini olish',
    whichApp: 'Ilova',
    choose: 'Ilovani tanla',
    priceNote: 'Telegram Stars bilan bir martalik to‘lov · yangilanishlar kiradi',
    pay: 'Botda to‘lash',
    payHint: `${BOT} ochiladi. To‘lovdan keyin u kupon beradi va u bo‘yicha darhol faollashtirish kodini va ilova faylining o‘zini yuboradi.`,
    promo: 'Kupon yoki promokod bormi? Botda kirit',
    qrHint: 'Kompyuterdanmisan? Telefon kamerasini kodga qarat — bot telefoningda ochiladi, fayl ham o‘sha yerga keladi.',
    close: 'Yopish',
  },
  errors: {
    page: 'Sahifa yuklanmadi. Internetni tekshirib, sahifani yangila.',
    window: 'Oyna yuklanmadi. Internetni tekshirib, sahifani yangila.',
    reload: 'Yangilash',
    close: 'Yopish',
  },
};

/* ------------------------------------------------------------------ en */
const EN: SiteCopy = {
  titles: {
    home: 'ANDO — AndoGram, Andusta & Andeo: Telegram, Instagram and a player on your terms',
    app: (name) => `${name} — ANDO`,
    demo: (title) => `${title} — try it yourself | ANDO`,
  },
  skip: 'Skip to content',
  nav: {
    home: 'Home', projects: 'Projects', demos: 'Try it', install: 'How to get it', faq: 'Questions',
    support: 'Support', menu: 'Menu', close: 'Close', language: 'Language', getAccess: 'Get access', buyShort: 'Buy',
  },
  hero: {
    title: ['They told you', 'it can’t be done,', 'we’ll show you', 'it can'],
    lead: 'Still think you’re the one in control of your phone? Google decides what you see. Meta decides what you buy. Telegram decides what you read. With us, take your life back into your own hands.',
    cta: 'Get access',
    ctaDemo: 'Try it in your browser',
    trust: ['No root', 'Android 8+', 'Pay with Telegram Stars'],
  },
  highlights: {
    kicker: 'Features',
    title: 'What the regular apps won’t let you do',
    open: 'Details',
    try: 'Try it',
    items: [
      { icon: 'key', app: 'andogram', demo: 'honeypot', title: 'Hidden accounts', text: 'Every PIN opens its own accounts. Enter the “safe” one and the rest vanish from the menu and notifications.' },
      { icon: 'download', app: 'andogram', demo: 'no_forwards_bypass', title: 'Save what’s locked', text: 'Photos and videos from channels that block saving — to your gallery or Saved Messages.' },
      { icon: 'archive', app: 'andogram', demo: 'archive_bridge', title: 'Nothing gets lost', text: 'Your private chats are copied to your own closed archive — edited and deleted messages included.' },
      { icon: 'ghost', app: 'andusta', title: 'Ghost mode', text: 'Watch Instagram stories without showing up in the viewers list, and read Direct without “seen”.' },
      { icon: 'eye', app: 'andusta', title: 'View-once, again', text: 'A view-once photo in Direct doesn’t burn: you can open it again.' },
      { icon: 'sparkles', app: 'andogram', demo: 'ar_masks', title: 'Masks and a new voice', text: 'AR masks in video messages and a voice changer for voice notes.' },
    ],
  },
  demos: {
    kicker: 'Try it yourself',
    title: 'Try first, buy later',
    lead: 'Live demos right in your browser: a phone on the screen, you tap — and see how it works. Nothing to install.',
    start: 'Start',
    items: [
      { id: 'honeypot', title: 'Hidden accounts', text: 'Five PINs — five different phones in one.', time: '≈ 1 min' },
      { id: 'archive_bridge', title: 'Archive and a second phone', text: 'A friend edited a message, your ex deleted one — you still have it all.', time: '≈ 2 min' },
      { id: 'no_forwards_bypass', title: 'Save what’s locked', text: 'A video from a closed channel: not in Telegram, yes in AndoGram.', time: '≈ 40 s' },
      { id: 'ar_masks', title: 'Masks in video messages', text: 'The mask sits on the face and moves with it.', time: '≈ 50 s' },
    ],
  },
  apps: {
    kicker: 'Apps', title: 'Pick yours', lead: 'Pick an app — we’ll show what it does, what it costs and how it beats the ordinary one.',
    details: 'Details', buy: 'Buy', soon: 'Coming soon', soonShort: 'Soon', tests: 'In testing',
    status: { sale: 'On sale', ready: 'Ready', dev: 'In development', plan: 'Planned' }, main: 'Highlights', all: 'All apps',
    search: 'Find an app', empty: 'Nothing found',
  },
  catalog: {
    kicker: 'Catalogue', title: 'ANDO apps', all: 'All apps', swipe: 'Swipe — each one up close', more: 'more', future: 'Coming later',
    nums: { apps: 'apps in ANDO', ready: 'ready now', once: 'payment — forever', subs: 'subscriptions' },
    why: {
      kicker: 'Why ANDO',
      title: 'Your phone, your rules',
      items: [
        { title: 'Pay once', text: 'No subscriptions: buy it — use it.' },
        { title: 'No root', text: 'Installs next to your regular apps.' },
        { title: 'Try before you buy', text: 'Live demos right in the browser.' },
        { title: 'The file comes from us', text: 'The bot sends the app right after payment.' },
      ],
    },
    steps: [`Telegram Stars in our bot ${BOT}`, 'The bot sends the file — open it', 'The code from the bot — and the app is yours'],
  },
  compare: { kicker: 'Comparison', title: 'The regular app and ours', official: 'Regular', ours: 'Ours', test: 'beta' },
  install: {
    kicker: 'How to get it',
    title: 'Three steps and you’re done',
    steps: [
      { title: 'Pay for access', text: `Telegram Stars in our bot ${BOT}: AndoGram and Andusta are ${PRICE.andogram} each, Andeo is ${PRICE.andeo}. The bot gives you a coupon: tap “Get the app now” and it sends your activation code and the file itself. Already have a coupon? Send it to the bot.` },
      { title: 'Install the file', text: 'Open the APK the bot sent and allow installs from this source — Android asks once. It warns like this about any app that isn’t from Google Play.' },
      { title: 'Enter the code', text: 'On first launch, enter the activation code — the app gets tied to your phone.' },
    ],
    note: 'No root needed. Works on Android 8.0 and newer.',
    cta: 'Get access',
  },
  faq: {
    kicker: 'Questions',
    title: 'Frequently asked',
    items: [
      { q: 'Is it safe for my account?', a: 'The apps talk to Telegram and Instagram the same way the official ones do. The risk of a ban is small, but honestly: no unofficial app can give a hundred percent guarantee.' },
      { q: 'Do I need root?', a: 'No. It installs like any app, from an APK file.' },
      { q: 'Will my regular Telegram or Instagram be removed?', a: 'No. Andusta installs next to Instagram as a separate app. AndoGram is a separate app too: the official Telegram stays where it is.' },
      { q: 'How do I pay?', a: `With Telegram Stars in the bot ${BOT}: AndoGram and Andusta are ${PRICE.andogram} each, Andeo is ${PRICE.andeo}. After payment the bot gives you a coupon and sends the file and the activation code for it. If you have a coupon or a promo code for a discount, just send it to the bot.` },
      { q: 'What is the activation code?', a: 'A one-time code the bot sends together with the app file. You enter it on first launch — that ties the app to your phone.' },
      { q: 'Why does Android warn me when installing?', a: 'Android does that for any app that isn’t from Google Play. There’s no malicious code in our apps — tap “Install anyway”.' },
      { q: 'Does it work on iPhone?', a: 'No, only on Android 8.0 and newer.' },
      { q: 'Where do I get updates?', a: `In the bot ${BOT}: the “My access” section always has the newest version.` },
    ],
  },
  footer: {
    about: 'Enhanced Telegram and Instagram, plus the Andeo player, for Android.',
    sections: 'Sections',
    contact: 'Payment & support',
    bot: `Bot ${BOT}`,
    disclaimer: 'AndoGram and Andusta are independent projects, not affiliated with Telegram FZ-LLC or Meta Platforms, Inc.',
    rights: '© 2026 ANDO',
  },
  appPage: {
    back: 'Home',
    kicker: 'App',
    facts: { version: 'Version', size: 'Size', android: 'Android', updated: 'Updated' },
    top: 'Highlights',
    more: 'And more',
    compare: 'Compared with the official app',
    whatsNew: 'What’s new',
    tryDemo: 'Try it',
    buy: 'Buy',
    test: 'beta',
  },
  demoPage: { kicker: 'Try it yourself', back: (name) => name, roles: 'Who is who' },
  sticky: { text: 'Get access', from: (price) => `from ${price}` },
  access: {
    title: 'Get access',
    whichApp: 'App',
    choose: 'Choose an app',
    priceNote: 'One-time payment in Telegram Stars · updates included',
    pay: 'Pay in the bot',
    payHint: `${BOT} opens. After payment it gives you a coupon and at once sends your activation code and the app file itself for it.`,
    promo: 'Have a coupon or a promo code? Enter it in the bot',
    qrHint: 'On a computer? Point your phone’s camera at the code — the bot opens right on your phone, and the file arrives there.',
    close: 'Close',
  },
  errors: {
    page: 'This page didn’t load. Check your connection and reload it.',
    window: 'This window didn’t load. Check your connection and reload the page.',
    reload: 'Reload',
    close: 'Close',
  },
};

export const COPY: Record<Language, SiteCopy> = { ru: RU, uz: UZ, en: EN };

/* ------------------------------------------------------------------ apps */

const ANDOGRAM: Record<Language, AppCopy> = {
  ru: {
    name: 'AndoGram',
    platform: 'для Telegram',
    price: PRICE.andogram,
    tagline: 'Telegram, в котором всё под твоим контролем',
    lead: 'Клиент Telegram на основе AyuGram. Скрывает аккаунты под разными PIN-кодами, сохраняет то, что запрещено сохранять, хранит архив всех личных переписок и умеет многое, чего нет в официальном приложении.',
    version: '13.2.2', size: '96,1 МБ', android: '8.0+', updated: '07.12.2026',
    points: ['Скрытые аккаунты по PIN-коду', 'Сохранение из закрытых каналов', 'Архив переписок и второй телефон', 'Без «прочитано» и «в сети»', 'AR-маски и смена голоса'],
    top: [
      { id: 'honeypot', icon: 'key', demo: 'honeypot', title: 'Скрытые аккаунты', text: 'Поставь разные PIN-коды на разные аккаунты. Под «безопасным» PIN остальные аккаунты исчезают из меню и уведомлений, будто их нет. Главный PIN открывает всё.' },
      { id: 'no_forwards_bypass', icon: 'download', demo: 'no_forwards_bypass', title: 'Сохранение запрещённого', text: 'Фото, видео и файлы из каналов и чатов, где отключены пересылка и сохранение, — в галерею или в «Избранное». Скриншоты в таких чатах тоже работают.' },
      { id: 'archive_bridge', icon: 'archive', demo: 'archive_bridge', title: 'Личный архив и второй телефон', text: 'Все личные переписки копируются в твой закрытый архив — по теме на каждого собеседника, с изменёнными и удалёнными сообщениями. Со второго телефона из архива можно отвечать от имени основного аккаунта.' },
      { id: 'ar_masks', icon: 'scan', demo: 'ar_masks', title: 'AR-маски в видеокружках', text: 'Маска садится на лицо, двигается вместе с ним и не слетает при поворотах головы.' },
      { id: 'voice_changer', icon: 'mic', title: 'Смена голоса', text: 'Запиши голосовое — и отправь его другим голосом: низким, роботом, женским и другими.' },
    ],
    more: [
      { id: 'deleted', icon: 'trash', title: 'Удалённое остаётся', text: 'Удалённые и изменённые сообщения не пропадают из чата.' },
      { id: 'ghost', icon: 'ghost', title: 'Невидимка', text: 'Читай без отметки «прочитано» и не показывайся «в сети».' },
      { id: 'sort', icon: 'sort', title: 'Медиа по размеру', text: 'Файлы в чатах и каналах — от самых больших к маленьким.' },
      { id: 'location', icon: 'pin', title: 'Своя геопозиция', text: 'Отправляй любую точку и маршрут, в том числе Live Location.' },
      { id: 'notes', icon: 'note', title: 'Заметки к контактам', text: 'Личная заметка в шапке чата — видна только тебе.' },
      { id: 'home', icon: 'layout', title: 'Удобный главный экран', text: 'Истории сверху, поиск под рукой, папки со счётчиками.' },
    ],
    compare: [
      { topic: 'Скрытые аккаунты по PIN', official: 'Один PIN на всё', ours: 'У каждого PIN свои аккаунты' },
      { topic: 'Сохранить из закрытого канала', official: 'Запрещено', ours: 'В галерею и «Избранное»' },
      { topic: 'Удалённые и изменённые сообщения', official: 'Пропадают', ours: 'Остаются' },
      { topic: 'Читать без «прочитано»', official: 'Нельзя', ours: 'Можно' },
      { topic: 'Медиа в чате', official: 'Только по дате', ours: 'Ещё и по размеру' },
      { topic: 'Смена голоса', official: 'Нет', ours: 'Низкий, робот, женский…' },
      { topic: 'Геопозиция', official: 'Только настоящая', ours: 'Любая точка, без Root' },
      { topic: 'Заметки к контактам', official: 'Нет', ours: 'Видны только тебе' },
    ],
    changelog: {
      version: '13.2.2', date: '07.12.2026',
      items: ['Новая основа — Telegram 13.2.2', '«@all» в группе: одно слово упоминает всех участников', 'Медиа: «Выбрать все» и «Сохранить на телефон», выбор до 10 000 файлов', 'Пересылка из закрытых каналов показывает ход и не зависает', 'Вход: код Telegram больше не сгорает из-за личного архива'],
    },
  },
  uz: {
    name: 'AndoGram',
    platform: 'Telegram uchun',
    price: PRICE.andogram,
    tagline: 'Hammasi sening nazoratingdagi Telegram',
    lead: 'AyuGram asosidagi Telegram mijozi. Akkauntlarni turli PIN-kodlar ortiga yashiradi, saqlash taqiqlangan narsalarni saqlaydi, barcha shaxsiy yozishmalar arxivini yuritadi va rasmiy ilovada yo‘q ko‘p narsani qila oladi.',
    version: '13.2.2', size: '96,1 MB', android: '8.0+', updated: '07.12.2026',
    points: ['PIN-kod bilan yashirin akkauntlar', 'Yopiq kanallardan saqlash', 'Yozishmalar arxivi va ikkinchi telefon', '«O‘qildi» va «onlayn»siz', 'AR-niqoblar va ovozni o‘zgartirish'],
    top: [
      { id: 'honeypot', icon: 'key', demo: 'honeypot', title: 'Yashirin akkauntlar', text: 'Turli akkauntlarga turli PIN-kod qo‘y. «Xavfsiz» PIN ostida qolgan akkauntlar menyu va bildirishnomalardan yo‘qoladi, go‘yo ular yo‘qdek. Asosiy PIN hammasini ochadi.' },
      { id: 'no_forwards_bypass', icon: 'download', demo: 'no_forwards_bypass', title: 'Taqiqlanganni saqlash', text: 'Uzatish va saqlash o‘chirilgan kanal va chatlardagi rasm, video va fayllar — galereyaga yoki «Saqlanganlar»ga. Bunday chatlarda skrinshot ham ishlaydi.' },
      { id: 'archive_bridge', icon: 'archive', demo: 'archive_bridge', title: 'Shaxsiy arxiv va ikkinchi telefon', text: 'Barcha shaxsiy yozishmalar yopiq arxivingga ko‘chiriladi — har bir suhbatdosh uchun alohida mavzu, tahrirlangan va o‘chirilgan xabarlar bilan. Ikkinchi telefondan arxiv orqali asosiy akkaunt nomidan javob berish mumkin.' },
      { id: 'ar_masks', icon: 'scan', demo: 'ar_masks', title: 'Video-doirachalarda AR-niqoblar', text: 'Niqob yuzga o‘tiradi, u bilan birga harakatlanadi va bosh burilganda tushib ketmaydi.' },
      { id: 'voice_changer', icon: 'mic', title: 'Ovozni o‘zgartirish', text: 'Ovozli xabar yoz — va uni boshqa ovozda yubor: past, robot, ayol ovozi va boshqalar.' },
    ],
    more: [
      { id: 'deleted', icon: 'trash', title: 'O‘chirilgani qoladi', text: 'O‘chirilgan va tahrirlangan xabarlar chatdan yo‘qolmaydi.' },
      { id: 'ghost', icon: 'ghost', title: 'Ko‘rinmas rejim', text: '«O‘qildi» belgisisiz o‘qi va «onlayn» ko‘rinma.' },
      { id: 'sort', icon: 'sort', title: 'Media hajm bo‘yicha', text: 'Chat va kanallardagi fayllar — eng kattasidan kichigiga.' },
      { id: 'location', icon: 'pin', title: 'O‘z geolokatsiyang', text: 'Istalgan nuqta va marshrutni, jumladan Live Locationni yubor.' },
      { id: 'notes', icon: 'note', title: 'Kontaktlarga eslatmalar', text: 'Chat sarlavhasidagi shaxsiy eslatma — faqat senga ko‘rinadi.' },
      { id: 'home', icon: 'layout', title: 'Qulay bosh ekran', text: 'Hikoyalar tepada, qidiruv qo‘l ostida, hisoblagichli jildlar.' },
    ],
    compare: [
      { topic: 'PIN bilan yashirin akkauntlar', official: 'Hammasiga bitta PIN', ours: 'Har bir PINning o‘z akkauntlari' },
      { topic: 'Yopiq kanaldan saqlash', official: 'Taqiqlangan', ours: 'Galereya va «Saqlanganlar»ga' },
      { topic: 'O‘chirilgan va tahrirlangan xabarlar', official: 'Yo‘qoladi', ours: 'Qoladi' },
      { topic: '«O‘qildi»siz o‘qish', official: 'Mumkin emas', ours: 'Mumkin' },
      { topic: 'Chatdagi media', official: 'Faqat sana bo‘yicha', ours: 'Hajm bo‘yicha ham' },
      { topic: 'Ovozni o‘zgartirish', official: 'Yo‘q', ours: 'Past, robot, ayol…' },
      { topic: 'Geolokatsiya', official: 'Faqat haqiqiysi', ours: 'Istalgan nuqta, Rootsiz' },
      { topic: 'Kontaktlarga eslatmalar', official: 'Yo‘q', ours: 'Faqat senga ko‘rinadi' },
    ],
    changelog: {
      version: '13.2.2', date: '07.12.2026',
      items: ['Yangi asos — Telegram 13.2.2', 'Guruhda «@all»: bitta so‘z barcha ishtirokchilarni belgilaydi', 'Media: «Hammasini tanlash» va «Telefonga saqlash», 10 000 tagacha fayl tanlash', 'Yopiq kanallardan uzatish jarayonni ko‘rsatadi va qotib qolmaydi', 'Kirish: Telegram kodi shaxsiy arxiv sababli endi bekor bo‘lmaydi'],
    },
  },
  en: {
    name: 'AndoGram',
    platform: 'for Telegram',
    price: PRICE.andogram,
    tagline: 'Telegram where you are in control',
    lead: 'A Telegram client built on AyuGram. It hides accounts behind different PINs, saves what you’re not allowed to save, keeps an archive of all your private chats and does plenty the official app can’t.',
    version: '13.2.2', size: '96.1 MB', android: '8.0+', updated: '07.12.2026',
    points: ['Hidden accounts by PIN', 'Saving from closed channels', 'Chat archive and a second phone', 'No “read” and no “online”', 'AR masks and a voice changer'],
    top: [
      { id: 'honeypot', icon: 'key', demo: 'honeypot', title: 'Hidden accounts', text: 'Put different PINs on different accounts. Under the “safe” PIN the other accounts vanish from the menu and notifications as if they didn’t exist. Your main PIN opens everything.' },
      { id: 'no_forwards_bypass', icon: 'download', demo: 'no_forwards_bypass', title: 'Save what’s locked', text: 'Photos, videos and files from channels and chats where forwarding and saving are off — to your gallery or Saved Messages. Screenshots work in those chats too.' },
      { id: 'archive_bridge', icon: 'archive', demo: 'archive_bridge', title: 'Private archive and a second phone', text: 'All your private chats are copied to your own closed archive — a topic per person, with edited and deleted messages. From a second phone you can reply from the archive as your main account.' },
      { id: 'ar_masks', icon: 'scan', demo: 'ar_masks', title: 'AR masks in video messages', text: 'The mask sits on the face, moves with it and stays on when you turn your head.' },
      { id: 'voice_changer', icon: 'mic', title: 'Voice changer', text: 'Record a voice message and send it in another voice: deep, robot, female and more.' },
    ],
    more: [
      { id: 'deleted', icon: 'trash', title: 'Deleted stays', text: 'Deleted and edited messages don’t disappear from the chat.' },
      { id: 'ghost', icon: 'ghost', title: 'Ghost mode', text: 'Read without the “read” mark and don’t show up “online”.' },
      { id: 'sort', icon: 'sort', title: 'Media by size', text: 'Files in chats and channels — from the biggest to the smallest.' },
      { id: 'location', icon: 'pin', title: 'Your own location', text: 'Send any point and route, Live Location included.' },
      { id: 'notes', icon: 'note', title: 'Contact notes', text: 'A private note in the chat header — only you see it.' },
      { id: 'home', icon: 'layout', title: 'A handier home screen', text: 'Stories on top, search at hand, folders with counters.' },
    ],
    compare: [
      { topic: 'Hidden accounts by PIN', official: 'One PIN for all', ours: 'Each PIN has its own accounts' },
      { topic: 'Save from a closed channel', official: 'Not allowed', ours: 'To gallery and Saved Messages' },
      { topic: 'Deleted and edited messages', official: 'Gone', ours: 'Stay' },
      { topic: 'Read without “read”', official: 'Can’t', ours: 'Can' },
      { topic: 'Media in a chat', official: 'Only by date', ours: 'By size too' },
      { topic: 'Voice changer', official: 'No', ours: 'Deep, robot, female…' },
      { topic: 'Location', official: 'Only the real one', ours: 'Any point, no root' },
      { topic: 'Contact notes', official: 'No', ours: 'Only you see them' },
    ],
    changelog: {
      version: '13.2.2', date: '07.12.2026',
      items: ['New base — Telegram 13.2.2', '“@all” in a group: one word mentions every member', 'Media: “Select all” and “Save to phone”, up to 10,000 files at once', 'Forwarding from protected channels shows progress and no longer hangs', 'Login: Telegram codes no longer expire because of the personal archive'],
    },
  },
};

const ANDUSTA: Record<Language, AppCopy> = {
  ru: {
    name: 'Andusta',
    platform: 'для Instagram',
    price: PRICE.andusta,
    tagline: 'Второй Instagram — со своими возможностями',
    lead: 'Отдельное приложение Instagram, которое ставится рядом с обычным. Истории без отметки «просмотрено», одноразовые фото ещё раз, своя музыка, свои шрифты и другие мелочи, которых нет в оригинале.',
    version: '1.0.0', size: '370 МБ', android: '8.0+', updated: '27.10.2026',
    points: ['Истории без «просмотрено»', 'Одноразовые фото — ещё раз', 'Своя музыка в историях', 'Сохранение фото с экрана', 'Ставится рядом с Instagram'],
    top: [
      { id: 'ghost_mode', icon: 'ghost', title: 'Истории невидимкой', text: 'Смотри истории без отметки «просмотрено» — тебя не будет в списке зрителей.' },
      { id: 'view_once', icon: 'eye', title: 'Одноразовые фото — ещё раз', text: 'Одноразовое фото в Direct не сгорает после первого просмотра: его можно открыть повторно.' },
      { id: 'music_unlocker', icon: 'music', title: 'Своя музыка в историях', text: 'Выбери трек с телефона — при съёмке истории он заменит звук или смешается с голосом.' },
      { id: 'save_photo', icon: 'image', title: 'Фото с экрана — в галерею', text: 'Сохраняй фото, которое видишь на экране, прямо в галерею. Скриншоты не запрещены.' },
      { id: 'fonts', icon: 'type', title: 'Свои шрифты и крупные аватарки', text: 'Набор шрифтов или свой .ttf; аватарка крупно по долгому нажатию.' },
    ],
    more: [
      { id: 'twin', icon: 'layout', title: 'Рядом с Instagram', text: 'Отдельное приложение: обычный Instagram остаётся на месте.' },
      { id: 'voice', icon: 'mic', title: 'Смена голоса в Direct', text: 'Отправляй голосовые другим голосом.' },
      { id: 'ads', icon: 'shield', title: 'Меньше слежки', text: 'Часть рекламных трекеров отключена.' },
      { id: 'unfollowers', icon: 'user-minus', title: 'Кто отписался', text: 'Сверка подписчиков на телефоне. Пока тест: в этой версии ещё не срабатывает.', test: true },
      { id: 'anti_unsend', icon: 'trash', title: 'Анти-удаление', text: 'Пробует сохранить сообщение, которое собеседник удалил. Пока тест.', test: true },
    ],
    compare: [
      { topic: 'Смотреть истории тайно', official: 'Автор видит тебя', ours: 'Без «просмотрено»' },
      { topic: 'Одноразовое фото', official: 'Сгорает', ours: 'Можно открыть ещё раз' },
      { topic: 'Скриншоты', official: 'Бывают запрещены', ours: 'Разрешены' },
      { topic: 'Второй Instagram', official: 'Только одно приложение', ours: 'Ставится рядом' },
      { topic: 'Музыка в историях', official: 'Только из каталога', ours: 'Свой трек с телефона' },
      { topic: 'Шрифты', official: 'Системный', ours: 'Набор + свой .ttf' },
      { topic: 'Кто отписался', official: 'Нет', ours: 'Тест', test: true },
    ],
    changelog: {
      version: '1.0.0', date: '27.10.2026',
      items: ['Первый выпуск: отдельное приложение рядом с Instagram', 'Истории и Direct без «просмотрено», скрытие «печатает…»', 'Одноразовые фото — ещё раз', 'Скриншоты разрешены', 'Сохранение фото с экрана в галерею'],
    },
  },
  uz: {
    name: 'Andusta',
    platform: 'Instagram uchun',
    price: PRICE.andusta,
    tagline: 'O‘z imkoniyatlariga ega ikkinchi Instagram',
    lead: 'Oddiy Instagram yonida o‘rnatiladigan alohida Instagram ilovasi. «Ko‘rildi» belgisisiz hikoyalar, bir martalik rasmlarni qayta ko‘rish, o‘z musiqang, o‘z shriftlaring va aslida yo‘q boshqa qulayliklar.',
    version: '1.0.0', size: '370 MB', android: '8.0+', updated: '27.10.2026',
    points: ['«Ko‘rildi»siz hikoyalar', 'Bir martalik rasm — yana', 'Hikoyalarda o‘z musiqang', 'Ekrandagi rasmni saqlash', 'Instagram yonida o‘rnatiladi'],
    top: [
      { id: 'ghost_mode', icon: 'ghost', title: 'Ko‘rinmas hikoyalar', text: 'Hikoyalarni «ko‘rildi» belgisisiz ko‘r — sen ko‘ruvchilar ro‘yxatida bo‘lmaysan.' },
      { id: 'view_once', icon: 'eye', title: 'Bir martalik rasm — yana bir bor', text: 'Directdagi bir martalik rasm birinchi ko‘rishdan keyin yo‘qolmaydi: uni qayta ochish mumkin.' },
      { id: 'music_unlocker', icon: 'music', title: 'Hikoyalarda o‘z musiqang', text: 'Telefondan trek tanla — hikoya suratga olinayotganda u ovozni almashtiradi yoki ovozing bilan aralashadi.' },
      { id: 'save_photo', icon: 'image', title: 'Ekrandagi rasm — galereyaga', text: 'Ekranda ko‘rib turgan rasmni to‘g‘ridan-to‘g‘ri galereyaga saqla. Skrinshot taqiqlanmagan.' },
      { id: 'fonts', icon: 'type', title: 'O‘z shriftlaring va katta avatarlar', text: 'Shriftlar to‘plami yoki o‘z .ttf fayling; uzoq bosilganda avatar kattaroq.' },
    ],
    more: [
      { id: 'twin', icon: 'layout', title: 'Instagram yonida', text: 'Alohida ilova: oddiy Instagram joyida qoladi.' },
      { id: 'voice', icon: 'mic', title: 'Directda ovozni o‘zgartirish', text: 'Ovozli xabarlarni boshqa ovozda yubor.' },
      { id: 'ads', icon: 'shield', title: 'Kamroq kuzatuv', text: 'Reklama kuzatuvchilarining bir qismi o‘chirilgan.' },
      { id: 'unfollowers', icon: 'user-minus', title: 'Kim obunani bekor qildi', text: 'Obunachilarni telefonda solishtirish. Hozircha sinov: bu versiyada hali ishlamaydi.', test: true },
      { id: 'anti_unsend', icon: 'trash', title: 'O‘chirishga qarshi', text: 'Suhbatdosh o‘chirgan xabarni saqlab qolishga harakat qiladi. Hozircha sinov.', test: true },
    ],
    compare: [
      { topic: 'Hikoyalarni yashirin ko‘rish', official: 'Muallif seni ko‘radi', ours: '«Ko‘rildi»siz' },
      { topic: 'Bir martalik rasm', official: 'Yo‘qoladi', ours: 'Yana ochish mumkin' },
      { topic: 'Skrinshotlar', official: 'Ba’zan taqiqlanadi', ours: 'Ruxsat etilgan' },
      { topic: 'Ikkinchi Instagram', official: 'Faqat bitta ilova', ours: 'Yonida o‘rnatiladi' },
      { topic: 'Hikoyalardagi musiqa', official: 'Faqat katalogdan', ours: 'Telefondagi o‘z treking' },
      { topic: 'Shriftlar', official: 'Tizim shrifti', ours: 'To‘plam + o‘z .ttf' },
      { topic: 'Kim obunani bekor qildi', official: 'Yo‘q', ours: 'Sinov', test: true },
    ],
    changelog: {
      version: '1.0.0', date: '27.10.2026',
      items: ['Ilk reliz: Instagram yonidagi alohida ilova', 'Hikoya va Direct «ko‘rildi»siz, «yozmoqda…»ni yashirish', 'Bir martalik rasmni qayta ko‘rish', 'Skrinshotlarga ruxsat', 'Ekrandagi rasmni galereyaga saqlash'],
    },
  },
  en: {
    name: 'Andusta',
    platform: 'for Instagram',
    price: PRICE.andusta,
    tagline: 'A second Instagram with features of its own',
    lead: 'A separate Instagram app that installs next to the regular one. Stories without the “seen” mark, view-once photos again, your own music, your own fonts and other touches the original lacks.',
    version: '1.0.0', size: '370 MB', android: '8.0+', updated: '27.10.2026',
    points: ['Stories without “seen”', 'View-once photos again', 'Your own music in stories', 'Save photos from the screen', 'Installs next to Instagram'],
    top: [
      { id: 'ghost_mode', icon: 'ghost', title: 'Stories in ghost mode', text: 'Watch stories without the “seen” mark — you won’t appear in the viewers list.' },
      { id: 'view_once', icon: 'eye', title: 'View-once photos, again', text: 'A view-once photo in Direct doesn’t burn after the first look: you can open it again.' },
      { id: 'music_unlocker', icon: 'music', title: 'Your own music in stories', text: 'Pick a track from your phone — while you record a story it replaces the sound or mixes with your voice.' },
      { id: 'save_photo', icon: 'image', title: 'Photos from the screen — to the gallery', text: 'Save the photo you see on the screen straight to your gallery. Screenshots aren’t blocked.' },
      { id: 'fonts', icon: 'type', title: 'Your own fonts and bigger avatars', text: 'A set of fonts or your own .ttf; a bigger avatar on long press.' },
    ],
    more: [
      { id: 'twin', icon: 'layout', title: 'Next to Instagram', text: 'A separate app: the regular Instagram stays where it is.' },
      { id: 'voice', icon: 'mic', title: 'Voice changer in Direct', text: 'Send voice messages in another voice.' },
      { id: 'ads', icon: 'shield', title: 'Less tracking', text: 'Some ad trackers are switched off.' },
      { id: 'unfollowers', icon: 'user-minus', title: 'Who unfollowed', text: 'Followers compared on your phone. Still a beta: it doesn’t work in this version yet.', test: true },
      { id: 'anti_unsend', icon: 'trash', title: 'Anti-unsend', text: 'Tries to keep a message the other person deleted. Still a beta.', test: true },
    ],
    compare: [
      { topic: 'Watch stories secretly', official: 'The author sees you', ours: 'No “seen” mark' },
      { topic: 'View-once photo', official: 'Burns', ours: 'Can be opened again' },
      { topic: 'Screenshots', official: 'Sometimes blocked', ours: 'Allowed' },
      { topic: 'A second Instagram', official: 'One app only', ours: 'Installs alongside' },
      { topic: 'Music in stories', official: 'Catalog only', ours: 'Your own track' },
      { topic: 'Fonts', official: 'System font', ours: 'A set + your own .ttf' },
      { topic: 'Who unfollowed', official: 'No', ours: 'Beta', test: true },
    ],
    changelog: {
      version: '1.0.0', date: '27.10.2026',
      items: ['First release: a separate app next to Instagram', 'Stories and Direct without “seen”, hide “typing…”', 'Reopen view-once photos', 'Screenshots allowed', 'Save photos from the screen to the gallery'],
    },
  },
};

/* Andeo — the video & music player (repo Bgnnrscrt/andeo). On sale since 01.12.2026 (owner: «Andeo уже готов к продаже») for 300 ★;
 * until then it was «coming soon».
 * Claims follow the app's code (10.11.2026): see /root/Apps/andeo/CLAUDE.md. Size = the release APK (4 956 610 B). */
const ANDEO: Record<Language, AppCopy> = {
  ru: {
    name: 'Andeo',
    platform: 'видео и музыка',
    rival: 'Галерея',
    compareTitle: 'Сравнение с обычной галереей',
    price: PRICE.andeo,
    tagline: 'Плеер, который хранит твои секреты',
    lead: 'Видео- и музыкальный плеер для Android. Прячет файлы в зашифрованный Сейф под PIN-кодом, спасает удалённые видео и хранит их без срока, управляется жестами. Без аккаунтов и облаков — всё остаётся на твоём телефоне.',
    version: '1.0', size: '4,7 МБ', android: '7.0+', updated: '10.11.2026',
    points: ['Сейф с шифрованием под PIN-кодом', 'Корзина без срока хранения', 'Сейф и корзина переживают переустановку', 'Ускорение и перемотка пальцем', 'Музыка в фоне и виджет'],
    top: [
      { id: 'vault', icon: 'lock', title: 'Сейф под PIN-кодом', text: 'Спрячь видео, музыку или целую папку: файлы шифруются (AES-256) и исчезают из галереи и других приложений. Смотреть и слушать их можно прямо в Сейфе — он запирается, как только сворачиваешь приложение.' },
      { id: 'trash', icon: 'trash', title: 'Неуязвимая корзина', text: 'Видео длиннее 3 секунд, удалённые в галерее, Andeo копирует к себе и хранит без срока, пока ты сам их не удалишь. Восстановить — одним нажатием, на прежнее место и с прежним именем.' },
      { id: 'reinstall', icon: 'restore', title: 'Переживает переустановку', text: 'Сейф и корзина лежат в скрытой папке на телефоне. Удалил Andeo и поставил снова — корзина вернётся сама, а Сейф откроется прежним PIN-кодом. Нужно разрешение «Доступ ко всем файлам».' },
      { id: 'gestures', icon: 'hand', title: 'Управление жестами', text: 'У левого края — яркость, у правого — громкость, свайп по центру — переключение видео. Двойной тап — ±10 секунд, тройной — ±1 минута, двумя пальцами — зум.' },
      { id: 'speed', icon: 'fast', title: 'Ускорение пальцем', text: 'Держи палец справа — видео ускоряется (от 1,5x до 10x, обычно 2x), слева — плавно идёт назад. Отпустил — обычная скорость.' },
    ],
    more: [
      { id: 'music', icon: 'music', title: 'Музыка в фоне', text: 'Играет со свёрнутым приложением, на экране блокировки и в шторке, слушается кнопок наушников. Есть виджет на рабочий стол.' },
      { id: 'view', icon: 'expand', title: 'Картинка как надо', text: 'Пропорции 16:9, 9:16, 1:1, 3:4 или по размеру экрана, картинка в картинке, блокировка экрана от случайных касаний.' },
      { id: 'audio', icon: 'audio', title: 'Звук из видео', text: 'Достаёт звук из видео в файл M4A и кладёт в «Музыку».' },
      { id: 'trim', icon: 'scissors', title: 'Обрезка без потерь', text: 'Вырежи нужный кусок видео — без перекодирования, качество не падает.' },
      { id: 'playlists', icon: 'playlist', title: 'Плейлисты', text: 'Собирай видео и музыку в одни плейлисты, играй подряд или вперемешку.' },
      { id: 'files', icon: 'folder', title: 'Файлы под контролем', text: 'Перенос, копирование и переименование с отменой. Имя занято — «оставить оба», «заменить» или «пропустить».' },
    ],
    compare: [
      { topic: 'Шифровать скрытые файлы', official: 'Нет', ours: 'AES-256, ключ под PIN-кодом' },
      { topic: 'Удалённые видео', official: 'Через 30 дней — навсегда', ours: 'Хранятся без срока' },
      { topic: 'Ускорение удержанием', official: 'Нет', ours: 'Вперёд до 10x и назад' },
      { topic: 'Звук из видео', official: 'Нет', ours: 'В M4A, в «Музыку»' },
      { topic: 'Музыка в фоне', official: 'Нет', ours: 'Экран блокировки, наушники, виджет' },
      { topic: 'Плейлисты', official: 'Нет', ours: 'Видео и музыка вместе' },
    ],
    changelog: {
      version: '1.0', date: '10.11.2026',
      items: ['Зоны жестов: яркость и громкость у краёв, переключение видео в центре', 'Сейф и корзина переживают переустановку', 'Сейф запирается, как только сворачиваешь приложение', 'Звук из видео — в M4A', 'Поддержка Android 16'],
    },
  },
  uz: {
    name: 'Andeo',
    platform: 'video va musiqa',
    rival: 'Galereya',
    compareTitle: 'Oddiy galereya bilan taqqoslash',
    price: PRICE.andeo,
    tagline: 'Sirlaringni saqlaydigan pleyer',
    lead: 'Android uchun video va musiqa pleyeri. Fayllarni PIN-kod ostidagi shifrlangan Seyfga yashiradi, o‘chirilgan videolarni qutqaradi va muddatsiz saqlaydi, imo-ishoralar bilan boshqariladi. Akkaunt va bulutlarsiz — hammasi telefoningda qoladi.',
    version: '1.0', size: '4,7 MB', android: '7.0+', updated: '10.11.2026',
    points: ['PIN-kodli shifrlangan Seyf', 'Muddatsiz savat', 'Seyf va savat qayta o‘rnatishdan keyin ham qoladi', 'Barmoq bilan tezlatish va orqaga o‘tkazish', 'Fonda musiqa va vidjet'],
    top: [
      { id: 'vault', icon: 'lock', title: 'PIN-kod ostidagi Seyf', text: 'Video, musiqa yoki butun jildni yashir: fayllar shifrlanadi (AES-256) va galereya hamda boshqa ilovalardan yo‘qoladi. Ularni Seyfning o‘zida ko‘rish va tinglash mumkin — ilovani yig‘ishing bilan u qulflanadi.' },
      { id: 'trash', icon: 'trash', title: 'Yo‘qolmaydigan savat', text: 'Galereyada o‘chirilgan 3 soniyadan uzun videolarni Andeo o‘ziga nusxalaydi va sen o‘zing o‘chirmaguningcha muddatsiz saqlaydi. Tiklash — bir bosishda, avvalgi joyiga va avvalgi nomi bilan.' },
      { id: 'reinstall', icon: 'restore', title: 'Qayta o‘rnatishdan keyin ham qoladi', text: 'Seyf va savat telefondagi yashirin jildda turadi. Andeoni o‘chirib, qayta o‘rnatsang — savat o‘zi qaytadi, Seyf esa avvalgi PIN-kod bilan ochiladi. «Barcha fayllarga kirish» ruxsati kerak.' },
      { id: 'gestures', icon: 'hand', title: 'Imo-ishoralar bilan boshqaruv', text: 'Chap chetda — yorqinlik, o‘ng chetda — ovoz balandligi, markazda surish — videoni almashtirish. Ikki marta bosish — ±10 soniya, uch marta — ±1 daqiqa, ikki barmoq — kattalashtirish.' },
      { id: 'speed', icon: 'fast', title: 'Barmoq bilan tezlatish', text: 'Barmog‘ingni o‘ngda ushlab tur — video tezlashadi (1,5x dan 10x gacha, odatda 2x), chapda — silliq orqaga ketadi. Qo‘yib yubording — oddiy tezlik.' },
    ],
    more: [
      { id: 'music', icon: 'music', title: 'Fonda musiqa', text: 'Ilova yig‘ilganda, qulf ekranida va bildirishnomalar panelida ijro etiladi, quloqchin tugmalariga bo‘ysunadi. Ish stoli uchun vidjet bor.' },
      { id: 'view', icon: 'expand', title: 'Tasvir qanday kerak bo‘lsa', text: '16:9, 9:16, 1:1, 3:4 nisbatlari yoki ekran bo‘yicha, rasm ichida rasm, tasodifiy bosishlardan ekran qulfi.' },
      { id: 'audio', icon: 'audio', title: 'Videodan ovoz', text: 'Videodan ovozni M4A faylga ajratib, «Musiqa» jildiga qo‘yadi.' },
      { id: 'trim', icon: 'scissors', title: 'Sifatni yo‘qotmay qirqish', text: 'Videoning kerakli qismini qirqib ol — qayta kodlashsiz, sifat pasaymaydi.' },
      { id: 'playlists', icon: 'playlist', title: 'Pleylistlar', text: 'Video va musiqani bitta pleylistga yig‘, ketma-ket yoki aralash ijro et.' },
      { id: 'files', icon: 'folder', title: 'Fayllar nazoratda', text: 'Ko‘chirish, nusxalash va qayta nomlash — bekor qilish imkoni bilan. Nom band bo‘lsa — «ikkalasini qoldirish», «almashtirish» yoki «o‘tkazib yuborish».' },
    ],
    compare: [
      { topic: 'Yashirin fayllarni shifrlash', official: 'Yo‘q', ours: 'AES-256, kalit PIN-kod ostida' },
      { topic: 'O‘chirilgan videolar', official: '30 kundan keyin — butunlay', ours: 'Muddatsiz saqlanadi' },
      { topic: 'Ushlab turib tezlatish', official: 'Yo‘q', ours: 'Oldinga 10x gacha va orqaga' },
      { topic: 'Videodan ovoz', official: 'Yo‘q', ours: 'M4A, «Musiqa»ga' },
      { topic: 'Fonda musiqa', official: 'Yo‘q', ours: 'Qulf ekrani, quloqchin, vidjet' },
      { topic: 'Pleylistlar', official: 'Yo‘q', ours: 'Video va musiqa birga' },
    ],
    changelog: {
      version: '1.0', date: '10.11.2026',
      items: ['Imo-ishora zonalari: yorqinlik va ovoz — chetlarda, videoni almashtirish — markazda', 'Seyf va savat qayta o‘rnatishdan keyin ham qoladi', 'Ilovani yig‘ishing bilan Seyf qulflanadi', 'Videodan ovoz — M4A formatida', 'Android 16 qo‘llab-quvvatlanadi'],
    },
  },
  en: {
    name: 'Andeo',
    platform: 'video & music',
    rival: 'Gallery',
    compareTitle: 'Compared with the stock gallery',
    price: PRICE.andeo,
    tagline: 'A player that keeps your secrets',
    lead: 'A video and music player for Android. It hides files in an encrypted PIN-locked Vault, rescues deleted videos and keeps them with no time limit, and runs on gestures. No accounts, no clouds — everything stays on your phone.',
    version: '1.0', size: '4.7 MB', android: '7.0+', updated: '10.11.2026',
    points: ['Encrypted Vault behind a PIN', 'A trash bin with no time limit', 'Vault and trash survive a reinstall', 'Speed up and rewind with a finger', 'Background music and a widget'],
    top: [
      { id: 'vault', icon: 'lock', title: 'A PIN-locked Vault', text: 'Hide videos, music or a whole folder: files get encrypted (AES-256) and vanish from the gallery and other apps. Watch and listen right inside the Vault — it locks as soon as you leave the app.' },
      { id: 'trash', icon: 'trash', title: 'A trash bin that doesn’t forget', text: 'Videos longer than 3 seconds deleted in the gallery are copied into Andeo and kept with no time limit until you delete them yourself. Restoring takes one tap — back to the same folder, with the same name.' },
      { id: 'reinstall', icon: 'restore', title: 'Survives a reinstall', text: 'The Vault and the trash live in a hidden folder on the phone. Uninstall Andeo and install it again — the trash comes back by itself, and the Vault opens with your old PIN. Needs the “All files access” permission.' },
      { id: 'gestures', icon: 'hand', title: 'Gesture control', text: 'Left edge — brightness, right edge — volume, swipe in the middle — switch videos. Double tap — ±10 seconds, triple tap — ±1 minute, two fingers — zoom.' },
      { id: 'speed', icon: 'fast', title: 'Speed up with a finger', text: 'Hold your finger on the right — the video speeds up (1.5x to 10x, 2x by default); on the left — it rewinds smoothly. Let go — normal speed.' },
    ],
    more: [
      { id: 'music', icon: 'music', title: 'Background music', text: 'Keeps playing with the app minimized, on the lock screen and in the notification shade, and obeys your headphone buttons. There’s a home-screen widget.' },
      { id: 'view', icon: 'expand', title: 'The picture you want', text: '16:9, 9:16, 1:1, 3:4 or fit to screen, picture-in-picture and a screen lock against accidental taps.' },
      { id: 'audio', icon: 'audio', title: 'Sound from video', text: 'Pulls the sound out of a video into an M4A file and puts it in Music.' },
      { id: 'trim', icon: 'scissors', title: 'Lossless trim', text: 'Cut out the part of a video you need — no re-encoding, no quality loss.' },
      { id: 'playlists', icon: 'playlist', title: 'Playlists', text: 'Mix videos and music in one playlist, play in order or shuffled.' },
      { id: 'files', icon: 'folder', title: 'Files under control', text: 'Move, copy and rename with undo. Name taken — “keep both”, “replace” or “skip”.' },
    ],
    compare: [
      { topic: 'Encrypt hidden files', official: 'No', ours: 'AES-256, key behind a PIN' },
      { topic: 'Deleted videos', official: 'Gone after 30 days', ours: 'Kept with no time limit' },
      { topic: 'Hold to speed up', official: 'No', ours: 'Forward up to 10x and back' },
      { topic: 'Sound from video', official: 'No', ours: 'M4A, into Music' },
      { topic: 'Background music', official: 'No', ours: 'Lock screen, headphones, widget' },
      { topic: 'Playlists', official: 'No', ours: 'Videos and music together' },
    ],
    changelog: {
      version: '1.0', date: '10.11.2026',
      items: ['Gesture zones: brightness and volume at the edges, switching videos in the middle', 'Vault and trash survive a reinstall', 'The Vault locks as soon as you leave the app', 'Sound from video — as M4A', 'Android 16 support'],
    },
  },
};

/* AndoLoad — video & sound from the web (/root/Apps/andoload, branch feat/app). In development: test builds on the owner's
 * phone (0.5.x, 03–04.12.2026). Claims follow the code and the phone checks: built-in browser with a download button,
 * «Поделиться → AndoLoad» (ACTION_SEND), quality list 360p…2160p with sizes or sound only, queue (two at once) that goes on
 * with the screen off, ad blocking in the browser, opening sites blocked in the visitor's network (owner 21.11), whole-screen
 * video, the download engine updates itself. minSdk 24 → Android 7.0+. Not on sale → no price. */
const ANDOLOAD: Record<Language, AppCopy> = {
  ru: {
    name: 'AndoLoad',
    platform: 'видео и звук из интернета',
    price: '',
    tagline: 'Скачивай видео и звук прямо с сайтов',
    lead: 'Встроенный браузер с кнопкой загрузки: открыл ролик — сохранил в нужном качестве или только звук. Всё скачивается на самом телефоне, без чужих серверов и без рекламы. Приложение в разработке: тестовые сборки уже работают на телефоне.',
    version: '0.6 · тест', size: '—', android: '7.0+', updated: '04.12.2026',
    points: ['Браузер с кнопкой «Скачать»', 'Любое качество или только звук', 'Качает в фоне, даже с погашенным экраном', 'Без рекламы — и прячет её на сайтах', 'Открывает сайты, закрытые в твоей сети'],
    top: [
      { id: 'browser', icon: 'globe', title: 'Браузер с кнопкой загрузки', text: 'Открой YouTube, TikTok или любой сайт прямо в AndoLoad. Нашёл видео — нажми «Скачать». Ссылку из другого приложения можно отправить через «Поделиться → AndoLoad».' },
      { id: 'quality', icon: 'sliders', title: 'Качество на выбор', text: 'Список от 360p до 4K с размером каждого файла — или только звук. Что скачать, решаешь ты.' },
      { id: 'background', icon: 'moon', title: 'Загрузки в фоне', text: 'Очередь: два файла качаются сразу, остальные ждут. Сверни приложение или погаси экран — загрузка продолжится.' },
      { id: 'adblock', icon: 'shield', title: 'Без рекламы', text: 'В самом AndoLoad рекламы нет, а на сайтах её прячет встроенная защита.' },
      { id: 'unblock', icon: 'door', title: 'Открывает закрытые сайты', text: 'Если сайт не открывается в твоей сети, AndoLoad сам пробует обходные пути — без отдельного VPN.' },
    ],
    more: [
      { id: 'fullscreen', icon: 'expand', title: 'Видео на весь экран', text: 'Ролик во встроенном браузере разворачивается на весь экран и сам поворачивается по форме видео.' },
      { id: 'engine', icon: 'restore', title: 'Движок обновляется сам', text: 'Сайты часто меняются — движок загрузки обновляется без новой версии приложения.' },
      { id: 'tabs', icon: 'hand', title: 'Вкладки и долгое нажатие', text: 'Несколько сайтов во вкладках, как в обычном браузере. Задержи палец на видео или ссылке — «Скачать видео», «Новая вкладка» или «В список желаний», не уходя со страницы.' },
    ],
    compare: [],
    changelog: { version: '0.6', date: '04.12.2026', items: ['Вкладки, как в обычном браузере', 'Меню по долгому нажатию: «Скачать видео» прямо со страницы', 'Список желаний — ролики на потом', 'Кнопку загрузки можно передвинуть пальцем', 'Видео на весь экран, реклама на сайтах спрятана, загрузки быстрее'] },
  },
  uz: {
    name: 'AndoLoad',
    platform: 'internetdan video va ovoz',
    price: '',
    tagline: 'Video va ovozni to‘g‘ridan-to‘g‘ri saytlardan yukla',
    lead: 'Yuklab olish tugmali ichki brauzer: rolikni ochding — kerakli sifatda yoki faqat ovozini saqlading. Hammasi telefonning o‘zida yuklanadi, begona serverlarsiz va reklamasiz. Ilova ishlab chiqilmoqda: sinov versiyalari telefonda ishlayapti.',
    version: '0.6 · sinov', size: '—', android: '7.0+', updated: '04.12.2026',
    points: ['«Yuklab olish» tugmali brauzer', 'Istalgan sifat yoki faqat ovoz', 'Fonda, hatto ekran o‘chiq bo‘lsa ham yuklaydi', 'Reklamasiz — saytlardagisini ham yashiradi', 'Tarmog‘ingda yopiq saytlarni ochadi'],
    top: [
      { id: 'browser', icon: 'globe', title: 'Yuklab olish tugmali brauzer', text: 'YouTube, TikTok yoki istalgan saytni to‘g‘ridan-to‘g‘ri AndoLoad’da och. Video topding — «Yuklab olish»ni bos. Boshqa ilovadagi havolani «Ulashish → AndoLoad» orqali yuborish mumkin.' },
      { id: 'quality', icon: 'sliders', title: 'Sifatni o‘zing tanla', text: '360p dan 4K gacha ro‘yxat, har bir faylning hajmi bilan — yoki faqat ovoz. Nimani yuklashni o‘zing hal qilasan.' },
      { id: 'background', icon: 'moon', title: 'Fonda yuklash', text: 'Navbat: ikki fayl birdaniga yuklanadi, qolganlari kutadi. Ilovani yig‘ yoki ekranni o‘chir — yuklash davom etadi.' },
      { id: 'adblock', icon: 'shield', title: 'Reklamasiz', text: 'AndoLoad’ning o‘zida reklama yo‘q, saytlardagi reklamani esa ichki himoya yashiradi.' },
      { id: 'unblock', icon: 'door', title: 'Yopiq saytlarni ochadi', text: 'Sayt tarmog‘ingda ochilmasa, AndoLoad o‘zi aylanma yo‘llarni sinab ko‘radi — alohida VPN’siz.' },
    ],
    more: [
      { id: 'fullscreen', icon: 'expand', title: 'Video butun ekranga', text: 'Ichki brauzerdagi rolik butun ekranga yoyiladi va video shakliga qarab o‘zi buriladi.' },
      { id: 'engine', icon: 'restore', title: 'Dvigatel o‘zi yangilanadi', text: 'Saytlar tez-tez o‘zgaradi — yuklash dvigateli ilovaning yangi versiyasisiz yangilanadi.' },
      { id: 'tabs', icon: 'hand', title: 'Varaqlar va uzoq bosish', text: 'Oddiy brauzerdagidek bir nechta sayt varaqlarda. Video yoki havolani bosib turing — «Videoni yuklab olish», «Yangi varaq» yoki «Istaklar ro‘yxatiga», sahifadan chiqmasdan.' },
    ],
    compare: [],
    changelog: { version: '0.6', date: '04.12.2026', items: ['Oddiy brauzerdagidek varaqlar', 'Uzoq bosish menyusi: «Videoni yuklab olish» to‘g‘ridan-to‘g‘ri sahifadan', 'Istaklar ro‘yxati — keyinroq ko‘rish uchun', 'Yuklash tugmasini barmoq bilan surish mumkin', 'Video butun ekranga, saytlardagi reklama yashirildi, yuklash tezroq'] },
  },
  en: {
    name: 'AndoLoad',
    platform: 'video & sound from the web',
    price: '',
    tagline: 'Save video and sound straight from websites',
    lead: 'A built-in browser with a download button: open a video, save it in the quality you want or just its sound. Everything downloads on the phone itself — no third-party servers, no ads. In development: test builds already run on a phone.',
    version: '0.6 · test', size: '—', android: '7.0+', updated: '04.12.2026',
    points: ['A browser with a “Download” button', 'Any quality or sound only', 'Downloads in the background, even with the screen off', 'No ads — and hides them on websites', 'Opens sites blocked in your network'],
    top: [
      { id: 'browser', icon: 'globe', title: 'A browser with a download button', text: 'Open YouTube, TikTok or any site right inside AndoLoad. Found a video — tap “Download”. A link from another app can be sent with “Share → AndoLoad”.' },
      { id: 'quality', icon: 'sliders', title: 'Pick the quality', text: 'A list from 360p to 4K with the size of each file — or sound only. You decide what to download.' },
      { id: 'background', icon: 'moon', title: 'Background downloads', text: 'A queue: two files at once, the rest wait. Minimise the app or turn the screen off — the download goes on.' },
      { id: 'adblock', icon: 'shield', title: 'No ads', text: 'There are no ads in AndoLoad itself, and the built-in protection hides them on websites.' },
      { id: 'unblock', icon: 'door', title: 'Opens blocked sites', text: 'If a site doesn’t open in your network, AndoLoad tries a way around by itself — no separate VPN.' },
    ],
    more: [
      { id: 'fullscreen', icon: 'expand', title: 'Full-screen video', text: 'A video in the built-in browser goes full screen and turns by itself to the shape of the video.' },
      { id: 'engine', icon: 'restore', title: 'The engine updates itself', text: 'Sites change often — the download engine updates without a new version of the app.' },
      { id: 'tabs', icon: 'hand', title: 'Tabs and long press', text: 'Several sites in tabs, like in a normal browser. Hold a finger on a video or a link — «Download video», «New tab» or «Add to wish list», without leaving the page.' },
    ],
    compare: [],
    changelog: { version: '0.6', date: '04.12.2026', items: ['Tabs, like in a normal browser', 'Long-press menu: «Download video» right from the page', 'A wish list for clips to watch later', 'The download button can be moved with a finger', 'Full-screen video, ads on sites hidden, faster downloads'] },
  },
};

/* AndoVizor — the open recorder (/root/Apps/andovizor, branch feat/app). In development: milestones 1–5 built and checked on the
 * owner's second phone (03–04.12.2026): screen + mic / phone sound, back or front camera in the background, «Экран + лицо»,
 * dictaphone + the phone's own sound, PIN vault (folder hidden from the gallery, other apps and USB), ring recorder (5-min parts,
 * keep 15 min…2 h), start by motion / sound / time. An OPEN recorder: the system indicator and the notification are always
 * visible (owner 03.12 — no disguise, no hidden recording). minSdk 24 → Android 7.0+. Not on sale → no price. */
const ANDOVIZOR: Record<Language, AppCopy> = {
  ru: {
    name: 'AndoVizor',
    platform: 'запись экрана, камер и звука',
    price: '',
    tagline: 'Пиши экран, камеры и звук — честно',
    lead: 'Записывает экран, заднюю или фронтальную камеру, экран с кружком лица, диктофон и звук самого телефона. Камеры и звук пишут в фоне, записи лежат в сейфе под PIN-кодом. Без рекламы и подписок. Приложение в разработке.',
    version: '0.1 · тест', size: '—', android: '7.0+', updated: '04.12.2026',
    points: ['Экран, камеры и звук — в разных сочетаниях', 'Камеры пишут в фоне', 'Экран с кружком лица', 'Сейф для записей под PIN-кодом', 'Регистратор: хранит последние минуты'],
    top: [
      { id: 'screen', icon: 'monitor', title: 'Запись экрана', text: 'С микрофоном, со звуком самого телефона или с обоими сразу. Размер видео подбирается под твой телефон.' },
      { id: 'cameras', icon: 'video', title: 'Камеры в фоне', text: 'Задняя или фронтальная камера продолжает писать, даже когда приложение свёрнуто.' },
      { id: 'face', icon: 'scan', title: 'Экран + лицо', text: 'Запись экрана с кружком фронтальной камеры поверх — для обзоров и уроков.' },
      { id: 'audio', icon: 'mic', title: 'Диктофон и звук телефона', text: 'Только звук: микрофон, звук самого телефона без потерь или оба вместе.' },
      { id: 'vault', icon: 'lock', title: 'Сейф под PIN-кодом', text: 'Записи лежат в закрытой папке: их не видят галерея, другие приложения и компьютер по проводу. Открываются по PIN-коду.' },
    ],
    more: [
      { id: 'ring', icon: 'history', title: 'Регистратор', text: 'Камера или диктофон пишут по кругу: хранятся последние 15 минут — 2 часа, нужный кусок оставляешь навсегда.' },
      { id: 'motion', icon: 'activity', title: 'Старт по движению и звуку', text: 'Запись начинается сама, когда в кадре движение, в комнате звук или пришло время.' },
      { id: 'honest', icon: 'eye', title: 'Честный рекордер', text: 'Значок записи и уведомление видны всегда. AndoVizor — для своих записей, а не для слежки за людьми.' },
    ],
    compare: [],
    changelog: { version: '0.1', date: '04.12.2026', items: ['Запись экрана, камер и звука', 'Сейф под PIN-кодом', 'Регистратор и старт по движению'] },
  },
  uz: {
    name: 'AndoVizor',
    platform: 'ekran, kamera va ovoz yozuvi',
    price: '',
    tagline: 'Ekran, kamera va ovozni yoz — halol',
    lead: 'Ekranni, orqa yoki old kamerani, yuz doirachasi bilan ekranni, diktofon va telefonning o‘z ovozini yozadi. Kameralar va ovoz fonda yoziladi, yozuvlar PIN-kod ostidagi seyfda turadi. Reklama va obunasiz. Ilova ishlab chiqilmoqda.',
    version: '0.1 · sinov', size: '—', android: '7.0+', updated: '04.12.2026',
    points: ['Ekran, kamera va ovoz — turli birikmalarda', 'Kameralar fonda yozadi', 'Yuz doirachasi bilan ekran', 'Yozuvlar uchun PIN-kodli seyf', 'Registrator: oxirgi daqiqalarni saqlaydi'],
    top: [
      { id: 'screen', icon: 'monitor', title: 'Ekran yozuvi', text: 'Mikrofon bilan, telefonning o‘z ovozi bilan yoki ikkalasi bilan birga. Video o‘lchami telefoningga moslanadi.' },
      { id: 'cameras', icon: 'video', title: 'Kameralar fonda', text: 'Orqa yoki old kamera ilova yig‘ilgan bo‘lsa ham yozishda davom etadi.' },
      { id: 'face', icon: 'scan', title: 'Ekran + yuz', text: 'Ustida old kamera doirachasi bo‘lgan ekran yozuvi — sharhlar va darslar uchun.' },
      { id: 'audio', icon: 'mic', title: 'Diktofon va telefon ovozi', text: 'Faqat ovoz: mikrofon, telefonning o‘z ovozi yo‘qotishsiz yoki ikkalasi birga.' },
      { id: 'vault', icon: 'lock', title: 'PIN-kodli seyf', text: 'Yozuvlar yopiq papkada turadi: ularni galereya, boshqa ilovalar va sim orqali ulangan kompyuter ko‘rmaydi. PIN-kod bilan ochiladi.' },
    ],
    more: [
      { id: 'ring', icon: 'history', title: 'Registrator', text: 'Kamera yoki diktofon aylana bo‘yicha yozadi: oxirgi 15 daqiqa — 2 soat saqlanadi, kerakli bo‘lakni abadiy qoldirasan.' },
      { id: 'motion', icon: 'activity', title: 'Harakat va ovozdan boshlash', text: 'Kadrda harakat, xonada ovoz paydo bo‘lsa yoki vaqt kelsa, yozuv o‘zi boshlanadi.' },
      { id: 'honest', icon: 'eye', title: 'Halol rekorder', text: 'Yozuv belgisi va bildirishnoma doim ko‘rinib turadi. AndoVizor — o‘z yozuvlaring uchun, odamlarni kuzatish uchun emas.' },
    ],
    compare: [],
    changelog: { version: '0.1', date: '04.12.2026', items: ['Ekran, kamera va ovoz yozuvi', 'PIN-kodli seyf', 'Registrator va harakatdan boshlash'] },
  },
  en: {
    name: 'AndoVizor',
    platform: 'screen & camera recorder',
    price: '',
    tagline: 'Record the screen, cameras and sound — honestly',
    lead: 'Records the screen, the back or the front camera, the screen with a face bubble, a dictaphone and the phone’s own sound. Cameras and sound keep recording in the background, recordings live in a PIN vault. No ads, no subscriptions. In development.',
    version: '0.1 · test', size: '—', android: '7.0+', updated: '04.12.2026',
    points: ['Screen, cameras and sound — in different combinations', 'Cameras record in the background', 'Screen with a face bubble', 'A PIN vault for recordings', 'Dashcam mode: keeps the last minutes'],
    top: [
      { id: 'screen', icon: 'monitor', title: 'Screen recording', text: 'With the microphone, with the phone’s own sound or with both. The video size fits your phone.' },
      { id: 'cameras', icon: 'video', title: 'Cameras in the background', text: 'The back or the front camera keeps recording even when the app is minimised.' },
      { id: 'face', icon: 'scan', title: 'Screen + face', text: 'A screen recording with a front-camera bubble on top — for reviews and lessons.' },
      { id: 'audio', icon: 'mic', title: 'Dictaphone and phone sound', text: 'Sound only: the microphone, the phone’s own sound without loss, or both together.' },
      { id: 'vault', icon: 'lock', title: 'A PIN vault', text: 'Recordings live in a closed folder: the gallery, other apps and a computer over a cable don’t see them. They open with a PIN.' },
    ],
    more: [
      { id: 'ring', icon: 'history', title: 'Dashcam mode', text: 'A camera or the dictaphone records in a loop: the last 15 minutes — 2 hours are kept, the part you need you keep for good.' },
      { id: 'motion', icon: 'activity', title: 'Start on motion and sound', text: 'Recording starts by itself when there is motion in the frame, sound in the room or the time comes.' },
      { id: 'honest', icon: 'eye', title: 'An honest recorder', text: 'The recording indicator and the notification are always visible. AndoVizor is for your own recordings, not for watching people.' },
    ],
    compare: [],
    changelog: { version: '0.1', date: '04.12.2026', items: ['Screen, camera and sound recording', 'A PIN vault', 'Dashcam mode and start on motion'] },
  },
};

/* AndoNFC — NFC tags (the owner's plan PROJECT_PLAN.md v1.0.0; built by Antigravity on the owner's laptop, no code on the
 * servers). PLANNED: every claim below is a plan, and the texts say so. No price, version or size yet. */
const ANDONFC: Record<Language, AppCopy> = {
  ru: {
    name: 'AndoNFC',
    platform: 'NFC-метки',
    price: '',
    tagline: 'Наклейка за копейки — пульт для телефона',
    lead: 'Приложи телефон к NFC-метке — и сработает твой сценарий: «В машине», «Сон», «Работа». Визитка и Wi-Fi для гостей одним касанием, замок приложений по метке. Приложение в планах: рассказываем, что оно будет уметь.',
    version: '—', size: '—', android: '7.0+', updated: '—',
    points: ['Чтение и запись NFC-меток', 'Сценарии одним касанием', 'Визитка и Wi-Fi для гостей', 'Замок приложений по метке', 'Экспертный режим для памяти метки'],
    top: [
      { id: 'inspect', icon: 'nfc', title: 'Всё о метке', text: 'Тип чипа, номер, объём памяти и проверка, оригинальная ли метка.' },
      { id: 'write', icon: 'contact', title: 'Визитка, Wi-Fi, ссылки', text: 'Запиши на метку визитку, Wi-Fi для гостей, ссылку или геометку «Где машина».' },
      { id: 'scenes', icon: 'zap', title: 'Сценарии', text: 'Одно касание — цепочка действий: «Не беспокоить», яркость, громкость, фонарик, нужное приложение.' },
      { id: 'lock', icon: 'lock', title: 'Замок по метке', text: 'Пароль на саму метку и замок на выбранные приложения: открываются касанием твоей метки.' },
      { id: 'expert', icon: 'binary', title: 'Экспертный режим', text: 'Память метки целиком, экспорт и импорт — для тех, кто хочет всё видеть сам.' },
    ],
    more: [],
    compare: [],
    changelog: { version: '—', date: '', items: [] },
  },
  uz: {
    name: 'AndoNFC',
    platform: 'NFC-teglar',
    price: '',
    tagline: 'Arzimas stiker — telefon uchun pult',
    lead: 'Telefonni NFC-tegga tegizing — ssenariying ishga tushadi: «Mashinada», «Uyqu», «Ish». Bir teginishda vizitka va mehmonlar uchun Wi-Fi, teg bilan ilovalarni qulflash. Ilova rejada: u nima qila olishini aytib beramiz.',
    version: '—', size: '—', android: '7.0+', updated: '—',
    points: ['NFC-teglarni o‘qish va yozish', 'Bir teginishda ssenariylar', 'Mehmonlar uchun vizitka va Wi-Fi', 'Teg bilan ilovalarni qulflash', 'Teg xotirasi uchun ekspert rejimi'],
    top: [
      { id: 'inspect', icon: 'nfc', title: 'Teg haqida hammasi', text: 'Chip turi, raqami, xotira hajmi va teg asl ekanini tekshirish.' },
      { id: 'write', icon: 'contact', title: 'Vizitka, Wi-Fi, havolalar', text: 'Tegga vizitka, mehmonlar uchun Wi-Fi, havola yoki «Mashina qayerda» geobelgisini yoz.' },
      { id: 'scenes', icon: 'zap', title: 'Ssenariylar', text: 'Bir teginish — amallar zanjiri: «Bezovta qilmang», yorqinlik, ovoz, chiroq, kerakli ilova.' },
      { id: 'lock', icon: 'lock', title: 'Teg bilan qulf', text: 'Tegning o‘ziga parol va tanlangan ilovalarga qulf: ular sening teging bilan ochiladi.' },
      { id: 'expert', icon: 'binary', title: 'Ekspert rejimi', text: 'Teg xotirasi to‘liq, eksport va import — hammasini o‘zi ko‘rmoqchi bo‘lganlar uchun.' },
    ],
    more: [],
    compare: [],
    changelog: { version: '—', date: '', items: [] },
  },
  en: {
    name: 'AndoNFC',
    platform: 'NFC tags',
    price: '',
    tagline: 'A cheap sticker becomes your phone’s remote',
    lead: 'Touch an NFC tag with your phone and your scenario runs: “In the car”, “Sleep”, “Work”. A business card and guest Wi-Fi in one touch, apps locked by a tag. The app is planned: here is what it will do.',
    version: '—', size: '—', android: '7.0+', updated: '—',
    points: ['Read and write NFC tags', 'Scenarios in one touch', 'Business card and guest Wi-Fi', 'Lock apps with a tag', 'Expert mode for the tag’s memory'],
    top: [
      { id: 'inspect', icon: 'nfc', title: 'All about the tag', text: 'Chip type, ID, memory size and a check whether the tag is genuine.' },
      { id: 'write', icon: 'contact', title: 'Card, Wi-Fi, links', text: 'Write a business card, guest Wi-Fi, a link or a “Where’s my car” geotag to a tag.' },
      { id: 'scenes', icon: 'zap', title: 'Scenarios', text: 'One touch — a chain of actions: Do Not Disturb, brightness, volume, torch, the app you need.' },
      { id: 'lock', icon: 'lock', title: 'Lock by tag', text: 'A password on the tag itself and a lock on chosen apps: they open with a touch of your tag.' },
      { id: 'expert', icon: 'binary', title: 'Expert mode', text: 'The tag’s whole memory, export and import — for those who want to see everything themselves.' },
    ],
    more: [],
    compare: [],
    changelog: { version: '—', date: '', items: [] },
  },
};

/* Andoloda — the owner's own offline card games against bots (/root/Apps/andoloda, read its CLAUDE.md). Facts from the code
 * 0.2.1 (18.12.2026): five games — «108» by his rules, дурак, бура by his rules, 21 очко, poker (hold'em on 36 cards); 1–7 bots,
 * five levels; play money only; the game is kept after every move. minSdk 26 → Android 8.0+. Not on sale → no price. */
const ANDOLODA: Record<Language, AppCopy> = {
  ru: {
    name: 'Andoloda',
    platform: 'карточные игры без интернета',
    price: '',
    tagline: 'Карты против ботов — без интернета и без доната',
    lead: 'Пять карточных игр на одном столе: «108», дурак, бура, 21 очко и покер. Играешь против ботов — от новичка до очень сильного, интернет не нужен. Ставки — игровыми монетами, без настоящих денег и рекламы. Приложение в разработке: тестовые сборки уже играют на телефоне.',
    version: '0.2 · тест', size: '1,5 МБ', android: '8.0+', updated: '18.12.2026',
    points: ['Пять игр: «108», дурак, бура, 21 очко, покер', 'Играет без интернета', 'От 1 до 7 ботов за столом', 'Пять уровней ботов', 'Игровые монеты вместо денег'],
    top: [
      { id: 'games', icon: 'cards', title: 'Пять игр', text: '«108» и бура — по правилам, как играют у нас во дворе, а ещё дурак, 21 очко и покер. Свои карты и свой стол, ничего не скопировано из чужих игр.' },
      { id: 'offline', icon: 'offline', title: 'Без интернета', text: 'Всё играется на самом телефоне: в дороге, в самолёте, где нет сети.' },
      { id: 'bots', icon: 'bot', title: 'Боты на любой вкус', text: 'От 1 до 7 соперников и пять уровней — от Новичка, который нарочно ошибается, до очень сильного.' },
      { id: 'coins', icon: 'coins', title: 'Игровые монеты', text: 'Ставь монеты, выигрывай монеты. Настоящих денег, доната и рекламы нет.' },
      { id: 'resume', icon: 'restore', title: 'Партия не пропадёт', text: 'Игра сохраняется после каждого хода: закрыл приложение — потом продолжишь с того же места.' },
    ],
    more: [],
    compare: [],
    changelog: { version: '0.2', date: '18.12.2026', items: ['Дурак, бура, 21 очко и покер рядом с «108»', 'Бура — по правилам владельца: четыре карты, пробить все или пас', 'Боты пяти уровней во всех играх'] },
  },
  uz: {
    name: 'Andoloda',
    platform: 'internetsiz karta o‘yinlari',
    price: '',
    tagline: 'Botlarga qarshi karta — internetsiz va donatsiz',
    lead: 'Bitta stolda beshta karta o‘yini: «108», durak, bura, 21 ochko va poker. Botlarga qarshi o‘ynaysan — yangi boshlovchidan juda kuchligacha, internet kerak emas. Tikish — o‘yin tangalari bilan, haqiqiy pulsiz va reklamasiz. Ilova ishlab chiqilmoqda: sinov versiyalari telefonda o‘ynayapti.',
    version: '0.2 · sinov', size: '1,5 MB', android: '8.0+', updated: '18.12.2026',
    points: ['Beshta o‘yin: «108», durak, bura, 21 ochko, poker', 'Internetsiz o‘ynaydi', 'Stolda 1 dan 7 gacha bot', 'Botlarning beshta darajasi', 'Pul o‘rniga o‘yin tangalari'],
    top: [
      { id: 'games', icon: 'cards', title: 'Beshta o‘yin', text: '«108» va bura — mahallada qanday o‘ynalsa, shunday qoidalar bilan, yana durak, 21 ochko va poker. O‘z kartalarimiz va o‘z stolimiz, boshqa o‘yinlardan hech narsa ko‘chirilmagan.' },
      { id: 'offline', icon: 'offline', title: 'Internetsiz', text: 'Hammasi telefonning o‘zida o‘ynaladi: yo‘lda, samolyotda, tarmoq yo‘q joyda.' },
      { id: 'bots', icon: 'bot', title: 'Har xil botlar', text: '1 dan 7 gacha raqib va beshta daraja — ataylab xato qiladigan Yangi boshlovchidan juda kuchligacha.' },
      { id: 'coins', icon: 'coins', title: 'O‘yin tangalari', text: 'Tanga tik, tanga yut. Haqiqiy pul, donat va reklama yo‘q.' },
      { id: 'resume', icon: 'restore', title: 'O‘yin yo‘qolmaydi', text: 'O‘yin har bir yurishdan keyin saqlanadi: ilovani yopding — keyin o‘sha joydan davom etasan.' },
    ],
    more: [],
    compare: [],
    changelog: { version: '0.2', date: '18.12.2026', items: ['«108» yonida durak, bura, 21 ochko va poker', 'Bura — egasining qoidalari bilan: to‘rt karta, hammasini ur yoki pas', 'Barcha o‘yinlarda besh darajali botlar'] },
  },
  en: {
    name: 'Andoloda',
    platform: 'offline card games',
    price: '',
    tagline: 'Cards against bots — no internet, no pay-to-win',
    lead: 'Five card games at one table: “108”, durak, bura, twenty-one and poker. You play against bots — from a beginner to a very strong one, no internet needed. Stakes are play coins: no real money, no ads. The app is in development: test builds already play on a phone.',
    version: '0.2 · test', size: '1.5 MB', android: '8.0+', updated: '18.12.2026',
    points: ['Five games: “108”, durak, bura, twenty-one, poker', 'Plays offline', '1 to 7 bots at the table', 'Five bot levels', 'Play coins instead of money'],
    top: [
      { id: 'games', icon: 'cards', title: 'Five games', text: '“108” and bura by the rules people play in our yards, plus durak, twenty-one and poker. Our own cards and table, nothing copied from other games.' },
      { id: 'offline', icon: 'offline', title: 'No internet', text: 'Everything plays on the phone itself: on the road, on a plane, where there is no signal.' },
      { id: 'bots', icon: 'bot', title: 'Bots for every taste', text: '1 to 7 opponents and five levels — from a Beginner who makes mistakes on purpose to a very strong one.' },
      { id: 'coins', icon: 'coins', title: 'Play coins', text: 'Bet coins, win coins. No real money, no in-app purchases, no ads.' },
      { id: 'resume', icon: 'restore', title: 'A game is never lost', text: 'The game is saved after every move: close the app and carry on later from the same place.' },
    ],
    more: [],
    compare: [],
    changelog: { version: '0.2', date: '18.12.2026', items: ['Durak, bura, twenty-one and poker next to “108”', 'Bura by the owner’s rules: four cards, beat them all or pass', 'Five bot levels in every game'] },
  },
};

/* AnDub (was «Ando Перевод»; the owner's name and icon «R → Я», 18.12.2026) — English videos into Russian on the phone
 * (/root/Apps/andoperevod, read its CLAUDE.md). Facts from 0.1 on his 14T Pro (15.12): modes «Речь» (Russian voice + subtitles),
 * «Только текст» (the words in the frame replaced in place, in the same style), «Речь и текст»; the models (~6.3 GB) download
 * once, then it works offline. 0.2 (Google translation + honest swearing) is being built. minSdk 28 → Android 9+. No price. */
const ANDUB: Record<Language, AppCopy> = {
  ru: {
    name: 'AnDub',
    platform: 'перевод видео на русский',
    price: '',
    tagline: 'Английские видео — на русском, прямо на телефоне',
    lead: 'Выбираешь ролик на английском — AnDub переводит его на русский: озвучивает русским голосом с субтитрами или меняет надписи в кадре на русские. Всё считается на самом телефоне, бесплатно и без лимитов. Приложение в разработке: тестовые сборки уже переводят на телефоне.',
    version: '0.1 · тест', size: '—', android: '9.0+', updated: '15.12.2026',
    points: ['Русский голос и субтитры', 'Надписи в кадре — на русском', 'Работает на самом телефоне', 'Бесплатно и без лимитов', 'Готовое видео — в галерею'],
    top: [
      { id: 'voice', icon: 'mic', title: 'Русская озвучка', text: 'Режим «Речь»: английскую речь слышно по-русски, а внизу идут русские субтитры.' },
      { id: 'text', icon: 'captions', title: 'Надписи в кадре', text: 'Режим «Только текст»: английские надписи на видео заменяются русскими — на том же месте и тем же стилем.' },
      { id: 'both', icon: 'translate', title: 'Речь и текст сразу', text: 'Можно и то и другое в одном ролике: голос, субтитры и надписи на русском.' },
      { id: 'offline', icon: 'offline', title: 'На самом телефоне', text: 'Модели скачиваются один раз (около 6 ГБ), дальше перевод идёт без интернета и без чужих серверов.' },
      { id: 'free', icon: 'zap', title: 'Без лимитов', text: 'Ни подписок, ни минут на месяц: переводи столько видео, сколько нужно.' },
    ],
    more: [],
    compare: [],
    changelog: { version: '0.1', date: '15.12.2026', items: ['Режимы «Речь», «Только текст» и «Речь и текст»', 'Перевод прямо на телефоне, без интернета', 'Готовое видео сохраняется в галерею'] },
  },
  uz: {
    name: 'AnDub',
    platform: 'videoni rus tiliga tarjima',
    price: '',
    tagline: 'Inglizcha videolar — rus tilida, to‘g‘ridan-to‘g‘ri telefonda',
    lead: 'Inglizcha rolikni tanlaysan — AnDub uni rus tiliga tarjima qiladi: rus ovozida subtitrlar bilan ovozlashtiradi yoki kadrdagi yozuvlarni ruschaga almashtiradi. Hammasi telefonning o‘zida hisoblanadi, bepul va cheklovsiz. Ilova ishlab chiqilmoqda: sinov versiyalari telefonda tarjima qilyapti.',
    version: '0.1 · sinov', size: '—', android: '9.0+', updated: '15.12.2026',
    points: ['Rus ovozi va subtitrlar', 'Kadrdagi yozuvlar — rus tilida', 'Telefonning o‘zida ishlaydi', 'Bepul va cheklovsiz', 'Tayyor video — galereyaga'],
    top: [
      { id: 'voice', icon: 'mic', title: 'Ruscha ovozlashtirish', text: '«Nutq» rejimi: inglizcha nutq ruscha eshitiladi, pastda esa ruscha subtitrlar chiqadi.' },
      { id: 'text', icon: 'captions', title: 'Kadrdagi yozuvlar', text: '«Faqat matn» rejimi: videodagi inglizcha yozuvlar ruschasiga almashadi — o‘sha joyda va o‘sha uslubda.' },
      { id: 'both', icon: 'translate', title: 'Nutq va matn birga', text: 'Bitta rolikda ikkalasi ham bo‘lishi mumkin: ovoz, subtitrlar va yozuvlar rus tilida.' },
      { id: 'offline', icon: 'offline', title: 'Telefonning o‘zida', text: 'Modellar bir marta yuklanadi (taxminan 6 GB), keyin tarjima internetsiz va begona serverlarsiz ishlaydi.' },
      { id: 'free', icon: 'zap', title: 'Cheklovsiz', text: 'Obuna ham, oylik daqiqalar ham yo‘q: kerakli miqdorda video tarjima qil.' },
    ],
    more: [],
    compare: [],
    changelog: { version: '0.1', date: '15.12.2026', items: ['«Nutq», «Faqat matn» va «Nutq va matn» rejimlari', 'Tarjima to‘g‘ridan-to‘g‘ri telefonda, internetsiz', 'Tayyor video galereyaga saqlanadi'] },
  },
  en: {
    name: 'AnDub',
    platform: 'video translation into Russian',
    price: '',
    tagline: 'English videos in Russian, right on your phone',
    lead: 'Pick a video in English and AnDub turns it into Russian: a Russian voice-over with subtitles, or the words in the frame replaced with Russian ones. Everything runs on the phone itself, free and without limits. The app is in development: test builds already translate on a phone.',
    version: '0.1 · test', size: '—', android: '9.0+', updated: '15.12.2026',
    points: ['Russian voice and subtitles', 'Words in the frame in Russian', 'Runs on the phone itself', 'Free, no limits', 'The finished video goes to the gallery'],
    top: [
      { id: 'voice', icon: 'mic', title: 'Russian voice-over', text: '“Speech” mode: you hear the English speech in Russian, with Russian subtitles at the bottom.' },
      { id: 'text', icon: 'captions', title: 'Words in the frame', text: '“Text only” mode: English captions on the video are replaced with Russian ones — in the same place and the same style.' },
      { id: 'both', icon: 'translate', title: 'Speech and text together', text: 'You can have both in one video: voice, subtitles and captions in Russian.' },
      { id: 'offline', icon: 'offline', title: 'On the phone itself', text: 'The models download once (about 6 GB); after that translation runs offline, without anyone else’s servers.' },
      { id: 'free', icon: 'zap', title: 'No limits', text: 'No subscription, no monthly minutes: translate as many videos as you need.' },
    ],
    more: [],
    compare: [],
    changelog: { version: '0.1', date: '15.12.2026', items: ['“Speech”, “Text only” and “Speech and text” modes', 'Translation right on the phone, offline', 'The finished video is saved to the gallery'] },
  },
};

export const APPS: Record<SiteAppId, Record<Language, AppCopy>> = {
  andogram: ANDOGRAM, andusta: ANDUSTA, andeo: ANDEO, andoload: ANDOLOAD, andovizor: ANDOVIZOR, andonfc: ANDONFC,
  andoloda: ANDOLODA, andub: ANDUB,
};

/** Apps on sale (the access window → the bot: buy_<app>). */
export const APP_IDS: AppId[] = ['andogram', 'andusta', 'andeo'];

/** Every app on the site, in display order (the apps list, «Проекты ▾», menu, footer): on sale first, then in development,
 *  then planned. A new app = its APPS entry + its id here + APP_STATUS + its look (APP_ICON, colours in site.css). */
export const SITE_APP_IDS: SiteAppId[] = ['andogram', 'andusta', 'andeo', 'andoload', 'andovizor', 'andoloda', 'andub', 'andonfc'];

/** Where each app is (owner 04.12.2026: «у нас их сейчас 5… андовизор тоже готовится, андонфс в планах»). Only `sale` apps are
 *  in APP_IDS (the access window, buy buttons). 22.12.2026: + Andoloda and AnDub, in development. */
export const APP_STATUS: Record<SiteAppId, AppStatus> = {
  andogram: 'sale', andusta: 'sale', andeo: 'sale', andoload: 'ready', andovizor: 'dev', andoloda: 'dev', andub: 'dev', andonfc: 'plan',
};

export const isOnSale = (id: SiteAppId): id is AppId => (APP_IDS as SiteAppId[]).includes(id);

/** The lowest price among the apps on sale («300 ★») — «от 300 ★» on the home page's buy bar. */
export const lowestPrice = (lang: Language): string =>
  APP_IDS.map((id) => APPS[id][lang].price).sort((a, b) => parseInt(a, 10) - parseInt(b, 10))[0];

export const BOT_URL = 'https://t.me/andouzbot';
