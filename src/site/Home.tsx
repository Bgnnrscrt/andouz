import { Suspense, lazy, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowRight, Check, Clock, Plus, Search, X } from 'lucide-react';
import type { SiteAppId } from '../types';
import { demoHref, isListedDemo } from '../components/sandbox/demos';
import { APPS, APP_STATUS, SITE_APP_IDS, isOnSale } from './copy';
import { Link, useSite } from './context';
import { Icon } from './icons';
import { Hero } from './Hero';
import { MemberCard, Price, SectionHead } from './parts';
import { tieDash } from '../lib/text';
import { appHref } from './router';

const ROMAN = ['I', 'II', 'III', 'IV'];

function Highlights() {
  const { t } = useSite();
  const h = t.highlights;
  return (
    <section className="section" id="features" aria-labelledby="features-title">
      <div className="wrap">
        <SectionHead kicker={h.kicker} title={h.title} id="features-title" />
        <ul className="feat-grid">
          {h.items.map((it) => (
            <li key={it.title} className="feat">
              <span className="feat-icon">
                <Icon name={it.icon} size={22} />
              </span>
              <h3 className="feat-title">{tieDash(it.title)}</h3>
              <p className="feat-text">{it.text}</p>
              <Link to={it.demo ? demoHref(it.demo) : appHref(it.app)} className="text-link">
                {it.demo ? h.try : h.open}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Demos() {
  const { t } = useSite();
  const d = t.demos;
  return (
    <section className="section section--leather" id="demos" aria-labelledby="demos-title">
      <div className="wrap">
        <SectionHead kicker={d.kicker} title={d.title} lead={d.lead} id="demos-title" />
        <ul className="demo-rail">
          {d.items.map((it, i) => (
            <li key={it.id}>
              <Link to={demoHref(it.id)} className="demo-card">
                <span className="demo-num">№ {i + 1}</span>
                <span className="demo-card-title">{it.title}</span>
                <span className="demo-card-text">{it.text}</span>
                <span className="demo-card-foot">
                  <span className="demo-time">
                    <Clock size={15} strokeWidth={1.7} aria-hidden="true" />
                    {it.time}
                  </span>
                  <span className="demo-go">
                    {d.start}
                    <ArrowRight size={16} aria-hidden="true" />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** The search field of the apps list shows up from this many apps on (owner 04.12: «в будущем будет десятки или сотни
 *  приложений»). With fewer, the row of names is enough. */
const SEARCH_FROM = 9;
const prefersReduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The apps list (owner 04.12: «нужен список приложений, в котором пользователь выбирает, о каком приложении он хочет узнать,
 *  и, выбирая его, получает всю информацию о нём» — like the comparison tabs he pointed at). A row of names (scrolls sideways on
 *  a phone, search from SEARCH_FROM apps on) → the chosen app: its club card, where it is (price / in development / planned),
 *  tagline, text, buttons, its five main points and its comparison. Replaces the three cards «Выбери своё» and the separate
 *  «Сравнение» section (its anchor #/compare points at the comparison inside). */
function Apps() {
  const { t, lang, openAccess } = useSite();
  const [which, setWhich] = useState<SiteAppId>(SITE_APP_IDS[0]);
  const [q, setQ] = useState('');
  const rowRef = useRef<HTMLDivElement>(null);
  const query = q.trim().toLowerCase();
  const list = query
    ? SITE_APP_IDS.filter((id) => {
        const x = APPS[id][lang];
        return `${x.name} ${x.platform} ${x.tagline}`.toLowerCase().includes(query);
      })
    : SITE_APP_IDS;

  const pick = (id: SiteAppId, focus = false) => {
    setWhich(id);
    requestAnimationFrame(() => {
      const tab = document.getElementById(`app-tab-${id}`);
      if (focus) tab?.focus({ preventScroll: true });
      // keep the chosen name in view inside the row, without moving the page
      const row = rowRef.current;
      if (tab && row) {
        const left = tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2;
        row.scrollTo({ left, behavior: prefersReduced() ? 'auto' : 'smooth' });
      }
    });
  };
  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const i = list.indexOf(which);
    let next = -1;
    if (e.key === 'ArrowRight') next = (i + 1) % list.length;
    else if (e.key === 'ArrowLeft') next = (i - 1 + list.length) % list.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = list.length - 1;
    if (next < 0) return;
    e.preventDefault();
    pick(list[next], true);
  };

  const a = APPS[which][lang];
  const status = APP_STATUS[which];
  const firstDemo = a.top.find((f) => f.demo && isListedDemo(f.demo))?.demo;
  return (
    <section className="section" id="apps" aria-labelledby="apps-title">
      <div className="wrap">
        <SectionHead kicker={t.apps.kicker} title={t.apps.title} lead={t.apps.lead} id="apps-title" />
        {SITE_APP_IDS.length >= SEARCH_FROM && (
          <label className="appx-search">
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              value={q}
              placeholder={t.apps.search}
              aria-label={t.apps.search}
              onChange={(e) => {
                setQ(e.target.value);
                const qq = e.target.value.trim().toLowerCase();
                const found = SITE_APP_IDS.filter((id) => {
                  const x = APPS[id][lang];
                  return `${x.name} ${x.platform} ${x.tagline}`.toLowerCase().includes(qq);
                });
                if (found.length && !found.includes(which)) setWhich(found[0]);
              }}
            />
          </label>
        )}
        <div className="appx-row" ref={rowRef}>
          <div className="appx-tabs" role="tablist" aria-labelledby="apps-title">
            {list.map((id) => {
              const x = APPS[id][lang];
              const st = APP_STATUS[id];
              const on = which === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  id={`app-tab-${id}`}
                  aria-selected={on}
                  aria-controls="app-panel"
                  tabIndex={on ? 0 : -1}
                  className={`appx-tab appx-tab--${st}${on ? ' is-on' : ''}`}
                  onClick={() => pick(id)}
                  onKeyDown={onKey}
                >
                  <span className="appx-tab-name">{x.name}</span>
                  <span className="appx-tab-sub">{st === 'sale' ? <Price value={x.price} /> : t.apps.status[st]}</span>
                </button>
              );
            })}
          </div>
          {list.length === 0 && <p className="appx-empty">{t.apps.empty}</p>}
        </div>

        <div id="app-panel" role="tabpanel" aria-labelledby={`app-tab-${which}`} className="appx-panel" key={which}>
          <div className="appx-top">
            <div className="appx-card">
              <MemberCard app={which} num={SITE_APP_IDS.indexOf(which) + 1} />
            </div>
            <div className="appx-info">
              <p className={`appx-status appx-status--${status}`}>
                <span className="appx-dot" aria-hidden="true" />
                {t.apps.status[status]}
                {status === 'sale' && (
                  <>
                    {' · '}
                    <Price value={a.price} />
                  </>
                )}
              </p>
              <h3 className="appx-tagline">{a.tagline}</h3>
              <p className="appx-lead">{a.lead}</p>
              <div className="appx-actions">
                {isOnSale(which) && (
                  <button type="button" className="btn btn--primary" onClick={() => openAccess(which)}>
                    {t.apps.buy} · <Price value={a.price} />
                  </button>
                )}
                <Link to={appHref(which)} className="btn btn--outline">
                  {t.apps.details}
                </Link>
                {firstDemo && (
                  <Link to={demoHref(firstDemo)} className="text-link">
                    {t.appPage.tryDemo}
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>
          </div>
          <div className="appx-main">
            <h4 className="appx-h">{t.apps.main}</h4>
            <ul className="appx-points">
              {a.points.map((pt) => (
                <li key={pt}>
                  <Check size={17} strokeWidth={2} aria-hidden="true" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
          {a.compare.length > 0 && (
            <div className="appx-compare" id="compare">
              <h4 className="appx-h">{a.compareTitle ?? t.compare.title}</h4>
              <CompareList app={which} />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function CompareList({ app }: { app: SiteAppId }) {
  const { lang } = useSite();
  const a = APPS[app][lang];
  const official = a.rival ?? (app === 'andogram' ? 'Telegram' : 'Instagram');
  return (
    <div className="cmp">
      <div className="cmp-head" aria-hidden="true">
        <span />
        <span>{official}</span>
        <span>{a.name}</span>
      </div>
      <ul className="cmp-list">
        {a.compare.map((r) => (
          <li key={r.topic} className="cmp-row">
            <span className="cmp-topic">{r.topic}</span>
            <span className="cmp-cell cmp-cell--off">
              <span className="cmp-label sr-only">{official}</span>
              <span className="cmp-val">
                <X size={15} strokeWidth={2} aria-hidden="true" />
                {r.official}
              </span>
            </span>
            <span className={`cmp-cell cmp-cell--ours${r.test ? ' is-test' : ''}`}>
              <span className="cmp-label sr-only">{a.name}</span>
              <span className="cmp-val">
                <Check size={15} strokeWidth={2.2} aria-hidden="true" />
                {r.ours}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Install() {
  const { t, openAccess } = useSite();
  const s = t.install;
  return (
    <section className="section" id="install" aria-labelledby="install-title">
      <div className="wrap">
        <SectionHead kicker={s.kicker} title={s.title} id="install-title" />
        <ol className="steps">
          {s.steps.map((step, i) => (
            <li key={step.title} className="step">
              <span className="step-num" aria-hidden="true">{ROMAN[i]}</span>
              <div>
                <h3 className="step-title">{tieDash(step.title)}</h3>
                <p>{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="install-cta">
          <button type="button" className="btn btn--primary btn--lg" onClick={() => openAccess()}>
            {s.cta}
          </button>
          <p className="note">{s.note}</p>
        </div>
      </div>
    </section>
  );
}

export function Faq() {
  const { t } = useSite();
  return (
    <section className="section section--paper" id="faq" aria-labelledby="faq-title">
      <div className="wrap faq">
        <SectionHead kicker={t.faq.kicker} title={t.faq.title} id="faq-title" />
        <div className="faq-list">
          {t.faq.items.map((it) => (
            <details key={it.q} className="faq-item">
              <summary>
                <span>{it.q}</span>
                <Plus size={20} strokeWidth={1.6} aria-hidden="true" className="faq-plus" />
              </summary>
              <p>{it.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Only on the draft address (VITE_DRAFT=1, 06.12): five looks of a shorter home page with a catalogue that holds dozens of
 *  apps (owner: «что будет когда их станет больше 10? … на сайте слишком много текста, сделай 5 разных вариантов»). */
const DraftHome = import.meta.env.VITE_DRAFT === '1' ? lazy(() => import('./variants/DraftHome')) : null;

export function Home() {
  if (DraftHome) {
    return (
      <Suspense fallback={null}>
        <DraftHome />
      </Suspense>
    );
  }
  return (
    <>
      <Hero />
      <Highlights />
      <Demos />
      <Apps />
      <Install />
      <Faq />
    </>
  );
}
