export type Language = 'ru' | 'uz' | 'en';

/** Apps sold through the «Получить доступ» window (bot `?start=buy_<app>`). All three since 01.12.2026, when Andeo went on sale. */
export type AppId = 'andogram' | 'andusta' | 'andeo';

/** Every app shown on the site: the ones on sale plus those that are «coming soon» (no buy button yet) — none right now. */
export type SiteAppId = AppId;
