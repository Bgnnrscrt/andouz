import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { AppId, Language } from '../types';
import { getDemoPageCopy } from '../components/sandbox/demoPages';
import { isOverlayEntry } from '../hooks/useBackToClose';
import { APPS, COPY, isOnSale } from './copy';
import { SiteContext, type SiteApi } from './context';
import { ChunkBoundary } from './ChunkBoundary';
import { Footer, MenuSheet, StickyCta, TopBar } from './Chrome';
import { Home } from './Home';
import { AppPage } from './AppPage';
import { DraftSwitch } from './DraftSwitch';
import { pageKey, parseHash, type Route } from './router';

/*
 * The ANDO site (rebuilt from scratch on 2026-11-09, «Старые деньги» style, phone first).
 * One page per route: home (sections), an app page, a demo page (lazy). The access
 * window and the demo pages load on first use.
 */

const DemoPage = lazy(() => import('./DemoPage'));
const AccessSheet = lazy(() => import('./AccessSheet'));

/*
 * The language. The site ALWAYS opens in Russian (owner 25.11: «по умолчанию всегда и везде на русском, менять
 * можно только по желанию») — no guessing from the browser, the phone or Telegram. Another language shows up only
 * after the visitor picked it in the language menu; that own choice is remembered (LANG_KEY) for the next visits.
 * The old key held choices made while the site opened in Uzbek: it is dropped, so everyone starts from Russian.
 */
const DEFAULT_LANG: Language = 'ru';
const LANGUAGES: Language[] = ['ru', 'uz', 'en'];
const LANG_KEY = 'ando_lang_choice';
const OLD_LANG_KEY = 'ando_lang';

const readSavedLang = (): Language => {
  try {
    localStorage.removeItem(OLD_LANG_KEY);
    const saved = localStorage.getItem(LANG_KEY) as Language | null;
    return saved && LANGUAGES.includes(saved) ? saved : DEFAULT_LANG;
  } catch {
    return DEFAULT_LANG;
  }
};

const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

export function Site() {
  const [lang, setLangState] = useState<Language>(readSavedLang);
  const [route, setRoute] = useState<Route>(() => parseHash());
  const [menuOpen, setMenuOpen] = useState(false);
  const [access, setAccess] = useState<{ open: boolean; app?: AppId }>({ open: false });
  const [accessLoaded, setAccessLoaded] = useState(false);
  const t = COPY[lang];

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {
      // private mode
    }
  }, []);

  const navigate = useCallback((hash: string) => {
    setMenuOpen(false);
    if (isOverlayEntry()) {
      // From the open menu: take the menu's own history entry, so one Back later returns here.
      window.history.replaceState(null, '', hash);
      setRoute(parseHash(hash));
    } else if (window.location.hash === hash || (hash === '#/' && window.location.hash === '')) {
      setRoute(parseHash(hash)); // same address: scroll to it again
    } else {
      window.location.hash = hash;
    }
  }, []);

  /** `app` — the window opens for that app (its card, its page); without it the visitor chooses first. */
  const openAccess = useCallback((app?: AppId) => {
    setMenuOpen(false);
    setAccess({ open: true, app });
    setAccessLoaded(true);
  }, []);

  /** Each app has its own look on its pages (owner 11.11): its page and its demo pages carry data-app (site.css «per-app pages»). */
  const appTheme = route.page === 'app' || route.page === 'demo' ? route.app : undefined;

  const api = useMemo<SiteApi>(
    () => ({ lang, t, setLang, navigate, openAccess, currentApp: appTheme }),
    [lang, t, setLang, navigate, openAccess, appTheme],
  );

  useEffect(() => {
    const onHash = () => {
      setRoute(parseHash());
      setMenuOpen(false);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    document.title =
      route.page === 'home'
        ? t.titles.home
        : route.page === 'app'
          ? t.titles.app(APPS[route.app][lang].name)
          : t.titles.demo(getDemoPageCopy(route.demo, lang).title);
  }, [route, lang, t]);

  useEffect(() => {
    const root = document.documentElement;
    if (appTheme) root.dataset.app = appTheme;
    else delete root.dataset.app;
  }, [appTheme]);

  // A new page starts at the top; a section address scrolls to its section.
  const key = pageKey(route);
  const lastKey = useRef(key);
  useEffect(() => {
    const section = route.page === 'home' ? route.section : route.page === 'app' && route.features ? 'features' : undefined;
    const pageChanged = lastKey.current !== key;
    lastKey.current = key;
    if (section) {
      const id = window.requestAnimationFrame(() => {
        document.getElementById(section)?.scrollIntoView({ behavior: prefersReducedMotion() || pageChanged ? 'auto' : 'smooth', block: 'start' });
      });
      return () => window.cancelAnimationFrame(id);
    }
    if (pageChanged) window.scrollTo(0, 0);
    return undefined;
  }, [route, key]);

  return (
    <SiteContext.Provider value={api}>
      <a
        href="#main"
        className="skip-link"
        onClick={(e) => {
          e.preventDefault();
          const main = document.getElementById('main');
          if (!main) return;
          main.setAttribute('tabindex', '-1');
          main.addEventListener('blur', () => main.removeAttribute('tabindex'), { once: true });
          main.focus();
          main.scrollIntoView();
        }}
      >
        {t.skip}
      </a>
      <TopBar menuOpen={menuOpen} onMenu={() => setMenuOpen(true)} />
      <main id="main" className={`page page--${route.page}`} data-app={appTheme}>
        {route.page === 'home' && <Home />}
        {route.page === 'app' && <AppPage key={route.app} app={route.app} />}
        {route.page === 'demo' && (
          <ChunkBoundary lang={lang} key={route.demo}>
            <Suspense fallback={<div className="page-loading" aria-hidden="true" />}>
              <DemoPage demo={route.demo} />
            </Suspense>
          </ChunkBoundary>
        )}
      </main>
      <Footer />
      {/* только черновик для владельца (VITE_DRAFT=1): «Сейчас | Дорого»; в обычную сборку не попадает */}
      {import.meta.env.VITE_DRAFT === '1' && <DraftSwitch />}
      {/* not on a demo page, and not on the page of an app that isn't on sale (AndoLoad, AndoVizor, AndoNFC since 04.12) */}
      <StickyCta
        enabled={route.page !== 'demo' && !(route.page === 'app' && !isOnSale(route.app)) && !menuOpen && !access.open}
        app={route.page === 'app' && isOnSale(route.app) ? route.app : undefined}
      />
      <MenuSheet open={menuOpen} onClose={() => setMenuOpen(false)} />
      {accessLoaded && (
        <ChunkBoundary
          lang={lang}
          modal
          onClose={() => {
            setAccess((s) => ({ ...s, open: false }));
            setAccessLoaded(false);
          }}
        >
          <Suspense fallback={null}>
            <AccessSheet open={access.open} app={access.app} lang={lang} onClose={() => setAccess((s) => ({ ...s, open: false }))} />
          </Suspense>
        </ChunkBoundary>
      )}
    </SiteContext.Provider>
  );
}
