import { useState, type CSSProperties, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { ArrowRight, Download, FlaskConical, KeyRound, Search, ShieldCheck, Star } from 'lucide-react';
import type { SiteAppId } from '../types';
import { APPS, APP_STATUS, SITE_APP_IDS, type AppStatus } from './copy';
import { Link, useSite } from './context';
import { Icon } from './icons';
import { Price } from './parts';
import { Sheet } from './Sheet';
import { appHref } from './router';
import './catalog.css';

/*
 * The catalogue of the home page — the owner's pick of 06.12 out of the draft looks («Ящик + карусель»):
 *   «сайт: четвёртый вариант понравился, реализуй его… сделай список из 16 приложений: сейчас у нас 6 приложений, 4 готово
 *   включая andoload, андовизор в разработке, andoNFC в планах, остальные 10 с иконкой вопросительного знака со статусом
 *   „в будущем“; в списке, где откроется все приложения, убери алфавит… пускай откроется как на первом варианте, по 4,
 *   андограм на первом месте, и иконки пускай все будут реальными».
 * A box of icons (the first seven places + «+N ещё»), «Все приложения» opens the whole list 4 in a row, big cards of the
 * apps to swipe; then numbers, «Почему ANDO» and three short steps. The icons are the apps' own launcher icons (AndoGram,
 * Andusta «Камера-призрак», Andeo, AndoLoad «Робот-загрузчик», AndoVizor, Andoloda, AnDub «R → Я»; the adaptive ones cropped
 * to the inner 66 of 108, as a launcher shows them); AndoNFC is not built yet — its icon is drawn in the same style.
 */

const ICON: Record<SiteAppId, string> = {
  andogram: '/icons/andogram.svg', andusta: '/icons/andusta.svg', andeo: '/icons/andeo.png',
  andoload: '/icons/andoload.svg', andovizor: '/icons/andovizor.svg', andonfc: '/icons/andonfc.svg',
  andoloda: '/icons/andoloda.svg', andub: '/icons/andub.svg',
};
/** The card colours of the carousel: the app's own room colour and its accent (as on its page). */
const COLOR: Record<SiteAppId, string> = {
  andogram: '#23395d', andusta: '#7a2c3a', andeo: '#7a4a1f', andoload: '#0f4c4a', andovizor: '#2b2725', andonfc: '#2b2760',
  andoloda: '#1c4a35', andub: '#163628',
};
const ACCENT: Record<SiteAppId, string> = {
  andogram: '#8fd0ff', andusta: '#c6f25a', andeo: '#f4b04a', andoload: '#6ee0c8', andovizor: '#ff7a70', andonfc: '#c4b5fd',
  andoloda: '#ffb4ac', andub: '#d8b878',
};
/** 16 places: the eight apps and eight «?» «В будущем». */
export const CATALOG_SIZE = 16;
const DOCK = 7;

type Item = { key: string; app?: SiteAppId; status: AppStatus | 'future' };
const ITEMS: Item[] = [
  ...SITE_APP_IDS.map((id) => ({ key: id, app: id, status: APP_STATUS[id] as AppStatus | 'future' })),
  ...Array.from({ length: CATALOG_SIZE - SITE_APP_IDS.length }, (_, i) => ({ key: `future-${i}`, status: 'future' as const })),
];

/** Under an icon: the price of an app on sale, or where it is — «Готово», «В разработке», «В планах». */
function Sub({ it }: { it: Item }) {
  const { t, lang } = useSite();
  if (!it.app) return null;
  return it.status === 'sale' ? <Price value={APPS[it.app][lang].price} /> : <span className="cat-status">{t.apps.status[it.status as AppStatus]}</span>;
}

function AppIcon({ it, size = 64 }: { it: Item; size?: number }) {
  return (
    <img
      className="cat-icon"
      src={it.app ? ICON[it.app] : '/icons/future.svg'}
      width={size}
      height={size}
      alt=""
      loading="lazy"
      decoding="async"
    />
  );
}

/** One place of the box / the list: an app is a link to its page; a «?» place is just a picture. */
function Tile({ it, sub, onNavigate }: { it: Item; sub?: boolean; onNavigate?: () => void }) {
  const { t, lang } = useSite();
  const name = it.app ? APPS[it.app][lang].name : t.catalog.future;
  const body = (
    <>
      <AppIcon it={it} />
      <span className="cat-name">{name}</span>
      {sub && it.app && (
        <span className="cat-sub">
          <Sub it={it} />
        </span>
      )}
    </>
  );
  return it.app ? (
    <Link to={appHref(it.app)} className="cat-tile" onNavigate={onNavigate}>
      {body}
    </Link>
  ) : (
    <span className="cat-tile is-future" aria-label={t.catalog.future}>
      {body}
    </span>
  );
}

/** «Все приложения»: the whole list 4 in a row (AndoGram first, no alphabet), a search field. */
function AllApps({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, lang } = useSite();
  const [q, setQ] = useState('');
  const query = q.trim().toLowerCase();
  const list = query
    ? ITEMS.filter((it) => {
        if (!it.app) return false;
        const a = APPS[it.app][lang];
        return `${a.name} ${a.platform} ${a.tagline}`.toLowerCase().includes(query);
      })
    : ITEMS;
  return (
    <Sheet open={open} onClose={onClose} closeLabel={t.access.close} labelledBy="cat-all-title" className="cat-sheet">
      <div className="cat-sheet-body">
        <h2 className="cat-h2" id="cat-all-title">
          {t.catalog.all} <span className="cat-count">{ITEMS.length}</span>
        </h2>
        <label className="cat-search">
          <Search size={18} aria-hidden="true" />
          <input type="search" value={q} placeholder={t.apps.search} aria-label={t.apps.search} onChange={(e) => setQ(e.target.value)} />
        </label>
        <ul className="cat-grid cat-grid--all">
          {list.map((it) => (
            <li key={it.key}>
              <Tile it={it} sub onNavigate={onClose} />
            </li>
          ))}
        </ul>
        {list.length === 0 && <p className="cat-empty">{t.apps.empty}</p>}
      </div>
    </Sheet>
  );
}

/** The catalogue section (#apps): the box of icons, «Все приложения», the cards to swipe. */
export function Catalog() {
  const { t, lang } = useSite();
  const c = t.catalog;
  const [open, setOpen] = useState(false);
  const shown = ITEMS.slice(0, DOCK);
  const rest = ITEMS.length - shown.length;
  return (
    <section className="section cat" id="apps" aria-labelledby="cat-title">
      <div className="wrap">
        <p className="cat-kicker">
          {c.kicker} · {ITEMS.length}
        </p>
        <h2 className="cat-h2" id="cat-title">
          {c.title}
        </h2>
        <div className="cat-dock">
          <ul className="cat-grid">
            {shown.map((it) => (
              <li key={it.key}>
                <Tile it={it} />
              </li>
            ))}
            <li>
              <button type="button" className="cat-tile cat-more" onClick={() => setOpen(true)}>
                <span className="cat-icon cat-plus" aria-hidden="true">
                  +{rest}
                </span>
                <span className="cat-name">{c.more}</span>
              </button>
            </li>
          </ul>
        </div>
        <button type="button" className="btn btn--primary btn--lg btn--block cat-all" onClick={() => setOpen(true)}>
          {c.all} · {ITEMS.length}
        </button>
        <p className="cat-kicker cat-swipe">{c.swipe}</p>
      </div>
      <ul className="cat-row" aria-label={c.title}>
        {SITE_APP_IDS.map((id) => {
          const a = APPS[id][lang];
          const it = ITEMS.find((x) => x.app === id)!;
          return (
            <li key={id}>
              <Link to={appHref(id)} className="cat-card" style={{ '--c': COLOR[id], '--a': ACCENT[id] } as CSSProperties}>
                <span className="cat-card-top">
                  <AppIcon it={it} size={54} />
                  <span className="cat-card-price">
                    <Sub it={it} />
                  </span>
                </span>
                <span className="cat-card-name">{a.name}</span>
                <span className="cat-card-tag">{a.tagline}</span>
                <span className="cat-card-points">
                  {a.top.slice(0, 3).map((f) => (
                    <span key={f.id}>
                      <Icon name={f.icon} size={15} />
                      {f.title}
                    </span>
                  ))}
                </span>
                <span className="cat-card-go">
                  {t.apps.details} <ArrowRight size={15} aria-hidden="true" />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <AllApps open={open} onClose={() => setOpen(false)} />
    </section>
  );
}

/** «N приложений в ANDO · N уже готовы · 1 оплата — навсегда · 0 подписок». */
export function Numbers() {
  const { t } = useSite();
  const n = t.catalog.nums;
  const ready = SITE_APP_IDS.filter((id) => APP_STATUS[id] === 'sale' || APP_STATUS[id] === 'ready').length;
  const nums: [string, string][] = [
    [String(SITE_APP_IDS.length), n.apps],
    [String(ready), n.ready],
    ['1', n.once],
    ['0', n.subs],
  ];
  return (
    <section className="cat-nums" aria-label={t.catalog.why.kicker}>
      <ul className="wrap cat-nums-row">
        {nums.map(([v, l]) => (
          <li key={l}>
            <b>{v}</b>
            <span>{l}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

const WHY_ICONS: LucideIcon[] = [Star, ShieldCheck, FlaskConical, Download];
export function Why() {
  const { t } = useSite();
  const w = t.catalog.why;
  return (
    <section className="section cat-why" aria-labelledby="cat-why-title">
      <div className="wrap">
        <p className="cat-kicker cat-kicker--light">{w.kicker}</p>
        <h2 className="cat-h2" id="cat-why-title">
          {w.title}
        </h2>
        <ul className="cat-why-grid">
          {w.items.map((it, i) => {
            const I = WHY_ICONS[i];
            return (
              <li key={it.title}>
                <span className="cat-why-ico">
                  <I size={24} strokeWidth={1.6} aria-hidden="true" />
                </span>
                <b>{it.title}</b>
                <span>{it.text}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

const STEP_ICONS: LucideIcon[] = [Star, Download, KeyRound];
/** «Как получить» (#install): three steps with icons and one short line each, then «Получить доступ». */
export function Steps({ extra }: { extra?: ReactNode }) {
  const { t, openAccess } = useSite();
  const s = t.install;
  return (
    <section className="section cat-steps" id="install" aria-labelledby="cat-steps-title">
      <div className="wrap">
        <p className="cat-kicker">{s.kicker}</p>
        <h2 className="cat-h2" id="cat-steps-title">
          {s.title}
        </h2>
        <ol className="cat-steps-row">
          {s.steps.map((st, i) => {
            const I = STEP_ICONS[i];
            return (
              <li key={st.title}>
                <span className="cat-step-ico">
                  <I size={22} strokeWidth={1.6} aria-hidden="true" />
                  <i>{i + 1}</i>
                </span>
                <span className="cat-step-text">
                  <b>{st.title}</b>
                  <span>{t.catalog.steps[i]}</span>
                </span>
              </li>
            );
          })}
        </ol>
        <button type="button" className="btn btn--primary btn--lg btn--leather" onClick={() => openAccess()}>
          {s.cta}
        </button>
        <p className="note">{s.note}</p>
        {extra}
      </div>
    </section>
  );
}
