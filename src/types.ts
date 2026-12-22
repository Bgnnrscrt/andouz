export type Language = 'ru' | 'uz' | 'en';

/** Apps sold through the «Получить доступ» window (bot `?start=buy_<app>`). All three since 01.12.2026, when Andeo went on sale. */
export type AppId = 'andogram' | 'andusta' | 'andeo';

/** Every app shown on the site: the ones on sale plus those in development or planned (no buy button yet).
 *  Since 04.12.2026: AndoLoad and AndoVizor (in development), AndoNFC (planned); since 22.12.2026: Andoloda (card games) and
 *  AnDub (video translation), both in development. Status — APP_STATUS in site/copy.ts. */
export type SiteAppId = AppId | 'andoload' | 'andovizor' | 'andonfc' | 'andoloda' | 'andub';
