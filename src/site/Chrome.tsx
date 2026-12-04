import { useEffect, useRef, useState, type FocusEvent, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { ArrowRight, Check, ChevronDown, Languages, Menu, Send } from 'lucide-react';
import type { AppId, Language, SiteAppId } from '../types';
import { APPS, APP_STATUS, BOT_URL, SITE_APP_IDS, lowestPrice } from './copy';
import { Link, useSite } from './context';
import { AndoLogo, AppEmblem } from './icons';
import { Price } from './parts';
import { Sheet } from './Sheet';
import { appHref, homeHref, sectionHref } from './router';

/* The site's frame: top bar, language menu, phone menu, sticky phone CTA, footer. */

/* Russian first: it is the language the site opens in (Site.tsx, DEFAULT_LANG). */
const LANGS: { code: Language; label: string }[] = [
  { code: 'ru', label: 'Русский' },
  { code: 'uz', label: 'O‘zbekcha' },
  { code: 'en', label: 'English' },
];

export function Brand({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Link to={homeHref} className="brand" ariaLabel="ANDO" onNavigate={onNavigate}>
      <AndoLogo className="brand-logo" />
    </Link>
  );
}

/**
 * A small list under a button of the top bar (language, projects). It closes on a tap outside, on Esc (focus
 * goes back to the button), when focus moves to something outside it and when the address changes. A blur with no new target (a tap on
 * a link in Safari, which doesn't focus links) is left to the tap handler — closing there would eat the tap.
 */
function useDropdown() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        btnRef.current?.focus({ preventScroll: true });
      }
    };
    // the page under the list changed (the browser's Back / Forward): the list goes away with it
    const onHash = () => setOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    window.addEventListener('hashchange', onHash);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('hashchange', onHash);
    };
  }, [open]);

  const onBlur = (e: FocusEvent) => {
    const next = e.relatedTarget as Node | null;
    if (open && next && !rootRef.current?.contains(next)) setOpen(false);
  };
  return { open, setOpen, rootRef, btnRef, onBlur };
}

function LangMenu() {
  const { lang, setLang, t } = useSite();
  const { open, setOpen, rootRef, btnRef, onBlur } = useDropdown();

  const current = LANGS.find((l) => l.code === lang) ?? LANGS[0];
  return (
    <div className="lang" ref={rootRef} onBlur={onBlur}>
      <button
        ref={btnRef}
        type="button"
        className="lang-btn"
        aria-expanded={open}
        aria-controls={open ? 'lang-list' : undefined}
        aria-label={`${t.nav.language}: ${current.label}`}
        onClick={() => setOpen((v) => !v)}
      >
        <Languages size={17} strokeWidth={1.6} aria-hidden="true" />
        <span>{lang.toUpperCase()}</span>
        <ChevronDown size={15} strokeWidth={1.8} aria-hidden="true" className="drop-chev" />
      </button>
      {open && (
        <ul id="lang-list" className="lang-list">
          {LANGS.map((l) => (
            <li key={l.code}>
              <button
                type="button"
                lang={l.code}
                aria-current={l.code === lang || undefined}
                onClick={() => {
                  setLang(l.code);
                  setOpen(false);
                  btnRef.current?.focus({ preventScroll: true });
                }}
              >
                <span>{l.label}</span>
                {l.code === lang && <Check size={16} aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** One app in a list of projects: its emblem, name, what it is for and, for an app not on sale, where it is («В разработке», «В планах»). */
function ProjectRow({ id }: { id: SiteAppId }) {
  const { t, lang } = useSite();
  const a = APPS[id][lang];
  return (
    <>
      <AppEmblem app={id} size="sm" />
      <span className="proj-text">
        <span className="proj-name">{a.name}</span>
        <span className="proj-platform">{a.platform}</span>
      </span>
      {APP_STATUS[id] !== 'sale' && <span className="soon-tag">{t.apps.status[APP_STATUS[id]]}</span>}
    </>
  );
}

/**
 * «Проекты ▾» in the top bar (owner 25.11: one button instead of the row of app names). The button opens the
 * list of every app on the site (SITE_APP_IDS); ↓ on the button opens it too, ↑ ↓ Home End move inside it.
 */
function ProjectsMenu() {
  const { t, currentApp } = useSite();
  const { open, setOpen, rootRef, btnRef, onBlur } = useDropdown();
  const listRef = useRef<HTMLUListElement>(null);
  const focusFirst = useRef(false);

  useEffect(() => {
    if (!open || !focusFirst.current) return;
    focusFirst.current = false;
    listRef.current?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true });
  }, [open]);

  const onKeyDown = (e: ReactKeyboardEvent) => {
    if (!open) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        focusFirst.current = true;
        setOpen(true);
      }
      return;
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'Home' && e.key !== 'End') return;
    const links = Array.from(listRef.current?.querySelectorAll<HTMLElement>('a') ?? []);
    if (links.length === 0) return;
    e.preventDefault();
    const at = links.indexOf(document.activeElement as HTMLElement);
    const last = links.length - 1;
    const next =
      e.key === 'Home' ? 0 : e.key === 'End' ? last : e.key === 'ArrowDown' ? (at >= last ? 0 : at + 1) : at <= 0 ? last : at - 1;
    links[next].focus({ preventScroll: true });
  };

  return (
    <div className={`topnav-drop${currentApp ? ' is-current' : ''}`} ref={rootRef} onBlur={onBlur} onKeyDown={onKeyDown}>
      <button
        ref={btnRef}
        type="button"
        className="topnav-btn"
        aria-expanded={open}
        aria-controls={open ? 'projects-list' : undefined}
        onClick={() => setOpen((v) => !v)}
      >
        <span>{t.nav.projects}</span>
        <ChevronDown size={14} strokeWidth={1.9} aria-hidden="true" className="drop-chev" />
      </button>
      {open && (
        <ul id="projects-list" className="proj-list" ref={listRef}>
          {SITE_APP_IDS.map((id) => (
            <li key={id}>
              <Link to={appHref(id)} className="proj-item" current={currentApp === id} onNavigate={() => setOpen(false)}>
                <ProjectRow id={id} />
              </Link>
            </li>
          ))}
          <li className="proj-all-row">
            <Link to={sectionHref('apps')} className="proj-all" onNavigate={() => setOpen(false)}>
              {t.apps.all}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </li>
        </ul>
      )}
    </div>
  );
}

export function TopBar({ menuOpen, onMenu }: { menuOpen: boolean; onMenu: () => void }) {
  const { t, openAccess } = useSite();
  return (
    <header className="topbar">
      <div className="topbar-in wrap">
        <Brand />
        <nav className="topnav" aria-label={t.nav.menu}>
          <ProjectsMenu />
          <Link to={sectionHref('demos')}>{t.nav.demos}</Link>
          <Link to={sectionHref('install')}>{t.nav.install}</Link>
          <Link to={sectionHref('faq')}>{t.nav.faq}</Link>
        </nav>
        <div className="topbar-actions">
          <LangMenu />
          <button type="button" className="btn btn--primary btn--sm topbar-buy" onClick={() => openAccess()}>
            {t.nav.getAccess}
          </button>
          <button
            type="button"
            className="icon-btn topbar-menu"
            aria-label={t.nav.menu}
            aria-expanded={menuOpen}
            onClick={onMenu}
          >
            <Menu size={22} strokeWidth={1.6} aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}

/**
 * The phone menu's links. «Проекты» is one row that opens the list of apps right under it — the same single
 * button as in the top bar. It starts closed; on an app page (or its demo) it starts open, with that app marked.
 * Lives inside the Sheet, so every opening of the menu starts fresh.
 */
function MenuNav({ onClose }: { onClose: () => void }) {
  const { t, currentApp } = useSite();
  const [projectsOpen, setProjectsOpen] = useState(Boolean(currentApp));
  const after: [string, string][] = [
    [sectionHref('demos'), t.nav.demos],
    [sectionHref('install'), t.nav.install],
    [sectionHref('faq'), t.nav.faq],
  ];
  const num = (n: number) => (
    <span className="menu-num" aria-hidden="true">
      {String(n).padStart(2, '0')}
    </span>
  );
  return (
    <nav className="menu-nav" aria-label={t.nav.menu}>
      <Link to={homeHref} className="menu-link" onNavigate={onClose}>
        {num(1)}
        <span>{t.nav.home}</span>
      </Link>
      <button
        type="button"
        className="menu-link menu-drop"
        aria-expanded={projectsOpen}
        aria-controls={projectsOpen ? 'menu-projects' : undefined}
        onClick={() => setProjectsOpen((v) => !v)}
      >
        {num(2)}
        <span>{t.nav.projects}</span>
        <ChevronDown size={22} strokeWidth={1.6} aria-hidden="true" className="drop-chev" />
      </button>
      {projectsOpen && (
        <ul id="menu-projects" className="menu-projects">
          {SITE_APP_IDS.map((id) => (
            <li key={id}>
              <Link to={appHref(id)} className="menu-project" current={currentApp === id} onNavigate={onClose}>
                <ProjectRow id={id} />
              </Link>
            </li>
          ))}
          <li className="menu-all-row">
            <Link to={sectionHref('apps')} className="menu-all" onNavigate={onClose}>
              {t.apps.all}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </li>
        </ul>
      )}
      {after.map(([to, label], i) => (
        <Link key={to} to={to} className="menu-link" onNavigate={onClose}>
          {num(i + 3)}
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}

export function MenuSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, lang, setLang, openAccess } = useSite();
  return (
    <Sheet open={open} onClose={onClose} variant="menu" closeLabel={t.nav.close} ariaLabel={t.nav.menu} className="menu">
      <div className="menu-head">
        <Brand onNavigate={onClose} />
      </div>
      <MenuNav onClose={onClose} />
      <div className="menu-langs" role="group" aria-label={t.nav.language}>
        {LANGS.map((l) => (
          <button
            key={l.code}
            type="button"
            lang={l.code}
            className={`menu-lang${l.code === lang ? ' is-on' : ''}`}
            aria-pressed={l.code === lang}
            onClick={() => setLang(l.code)}
          >
            {l.code.toUpperCase()}
          </button>
        ))}
      </div>
      <div className="menu-foot">
        <button
          type="button"
          className="btn btn--brass btn--block btn--leather"
          onClick={() => {
            onClose();
            openAccess();
          }}
        >
          {t.nav.getAccess}
          <ArrowRight size={18} aria-hidden="true" />
        </button>
        <a className="menu-bot" href={BOT_URL} target="_blank" rel="noopener noreferrer">
          <Send size={16} strokeWidth={1.7} aria-hidden="true" />
          <span>{t.nav.support}: @Andouzbot</span>
        </a>
      </div>
    </Sheet>
  );
}

/**
 * Phones: a slim «Получить доступ · от 300 ★» bar at the bottom once the hero's own buttons
 * have scrolled away; it steps aside over the footer.
 */
/** `app`: on an app page the bar shows that app's price and opens the access window with that app chosen. */
export function StickyCta({ enabled, app }: { enabled: boolean; app?: AppId }) {
  const { t, lang, openAccess } = useSite();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const footer = document.querySelector('.footer');
      const footerTop = footer ? footer.getBoundingClientRect().top : Infinity;
      // Home: only once the hero's own buttons have gone up under the top bar; other pages: after 520 px.
      const heroActions = document.querySelector('.hero-after .hero-actions');
      const past = heroActions ? heroActions.getBoundingClientRect().bottom < 64 : window.scrollY > 520;
      setShow(past && footerTop > window.innerHeight - 40);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [enabled]);

  const visible = enabled && show;
  return (
    <div className={`sticky-cta${visible ? ' is-shown' : ''}`} aria-hidden={!visible}>
      <button type="button" className={`btn btn--primary btn--block${app ? '' : ' btn--leather'}`} tabIndex={visible ? 0 : -1} onClick={() => openAccess(app)}>
        <span>{t.sticky.text}</span>
        <span className="sticky-price"><Price value={app ? APPS[app][lang].price : t.sticky.from(lowestPrice(lang))} /></span>
      </button>
    </div>
  );
}

export function Footer() {
  const { t, lang } = useSite();
  return (
    <footer className="footer" id="contact">
      <div className="wrap footer-in">
        <div className="footer-brand">
          <Brand />
          <p>{t.footer.about}</p>
        </div>
        {/* two short columns side by side on a phone, two columns of the footer grid on a wide screen */}
        <div className="footer-links">
          <div className="footer-col">
            <h2 className="footer-title">{t.nav.projects}</h2>
            <ul>
              {SITE_APP_IDS.map((id) => (
                <li key={id}><Link to={appHref(id)}>{APPS[id][lang].name}</Link></li>
              ))}
            </ul>
          </div>
          <div className="footer-col">
            <h2 className="footer-title">{t.footer.sections}</h2>
            <ul>
              <li><Link to={sectionHref('demos')}>{t.nav.demos}</Link></li>
              <li><Link to={sectionHref('install')}>{t.nav.install}</Link></li>
              <li><Link to={sectionHref('faq')}>{t.nav.faq}</Link></li>
            </ul>
          </div>
        </div>
        <div className="footer-col">
          <h2 className="footer-title">{t.footer.contact}</h2>
          <a className="footer-bot" href={BOT_URL} target="_blank" rel="noopener noreferrer">
            <Send size={16} strokeWidth={1.7} aria-hidden="true" />
            <span>{t.footer.bot}</span>
          </a>
        </div>
      </div>
      <div className="wrap footer-base">
        <p>{t.footer.disclaimer}</p>
        <p>{t.footer.rights}</p>
      </div>
      <div className="footer-mark" aria-hidden="true">ANDO</div>
    </footer>
  );
}
