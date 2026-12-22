import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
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
 * The big cards ride the page scroll (owner 22.12: «скролл вниз делал скролл вправо… когда список закончится, скролл
 * продолжает идти вниз как раньше») — usePan below.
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

/**
 * Scroll down → the cards go right (owner 22.12). In `is-pan` the stage with the cards sticks in the middle of the
 * screen (between the top bar and, on a phone, the bottom button), the page scroll moves the row to the left 1:1, and
 * the wrapper is as tall as the stage plus that way — so after the last card the page goes on down. A sideways swipe
 * (it stops on a card) and a trackpad's sideways scroll move the page the same way; Tab to a card brings it in.
 * With «меньше движения», with no room for the stage (a phone on its side, a low window) or when every card fits,
 * the row stays the old one, swiped by hand (overflow-x + snap).
 */
function usePan(ref: RefObject<HTMLDivElement | null>) {
  useLayoutEffect(() => {
    const wrap = ref.current;
    const stage = wrap?.querySelector<HTMLElement>('.cat-pan-stage');
    const row = wrap?.querySelector<HTMLElement>('.cat-row');
    const room = wrap?.querySelector<HTMLElement>('.cat-pan-room');
    if (!wrap || !stage || !row || !room) return undefined;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let on = false;
    let D = 0; // how far the row travels, px
    let stick = 0; // the stage's sticky top, px
    let padL = 0;
    let padR = 0;
    let starts: number[] = []; // the row offset that brings each card to the left edge
    let shown = -1;
    let raf = 0;
    const clamp = (T: number) => Math.min(D, Math.max(0, T));
    /** where the row is now, 0…D */
    const offset = () => clamp(stick - wrap.getBoundingClientRect().top);
    /** the page scroll that puts the row at offset T */
    const yFor = (T: number) => window.scrollY + wrap.getBoundingClientRect().top - stick + T;
    const pinned = () => Math.abs(stage.getBoundingClientRect().top - stick) < 1;
    const paint = () => {
      raf = 0;
      if (!on) return;
      const r = window.devicePixelRatio || 1;
      const T = Math.round(offset() * r) / r;
      if (T === shown) return;
      shown = T;
      row.style.transform = `translate3d(${-T}px, 0, 0)`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const measure = () => {
      const cs = getComputedStyle(row);
      padL = parseFloat(cs.paddingLeft) || 0;
      padR = parseFloat(cs.paddingRight) || 0;
      const items = Array.from(row.children) as HTMLElement[];
      const last = items[items.length - 1];
      D = last ? Math.max(0, Math.ceil(last.offsetLeft + last.offsetWidth + padR - row.clientWidth)) : 0;
      starts = [...new Set(items.map((li) => clamp(li.offsetLeft - padL)))];
      const sh = stage.offsetHeight;
      const next = !reduce.matches && D > 1 && sh <= room.offsetHeight;
      if (next !== on) {
        on = next;
        wrap.classList.toggle('is-pan', on);
        if (!on) {
          wrap.style.removeProperty('height');
          row.style.removeProperty('transform');
        }
      }
      if (on) {
        wrap.style.setProperty('--sh', `${sh}px`);
        wrap.style.height = `${sh + D}px`;
        stick = parseFloat(getComputedStyle(stage).top) || 0;
      }
      shown = -1;
      onScroll();
    };

    // a sideways swipe moves the page (the vertical one stays the browser's: touch-action pan-y); on release — to a card
    let drag: { id: number; x0: number; x: number; t: number; v: number; moved: boolean } | null = null;
    let swallow = 0; // a swipe that ended on a card must not open it
    const onDown = (e: PointerEvent) => {
      swallow = 0; // a new touch is a new tap
      drag = on && e.pointerType !== 'mouse' && pinned() ? { id: e.pointerId, x0: e.clientX, x: e.clientX, t: e.timeStamp, v: 0, moved: false } : null;
    };
    const onMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.moved && Math.abs(e.clientX - drag.x0) < 8) return;
      drag.moved = true;
      const dx = e.clientX - drag.x;
      const dt = e.timeStamp - drag.t;
      if (dt > 0) drag.v = 0.7 * (dx / dt) + 0.3 * drag.v;
      drag.x = e.clientX;
      drag.t = e.timeStamp;
      const T = offset();
      const by = clamp(T - dx) - T;
      if (by) window.scrollBy(0, by);
    };
    const onUp = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag;
      drag = null;
      if (!d.moved) return;
      swallow = e.timeStamp;
      if (e.type === 'pointercancel') return;
      const T = offset();
      const v = e.timeStamp - d.t < 120 ? d.v : 0; // px per ms; a finger that stopped before lifting does not throw
      const target =
        v < -0.2
          ? (starts.find((s) => s > T + 1) ?? D)
          : v > 0.2
            ? ([...starts].reverse().find((s) => s < T - 1) ?? 0)
            : starts.reduce((a, s) => (Math.abs(s - T) < Math.abs(a - T) ? s : a), 0);
      window.scrollTo({ top: yFor(target), behavior: 'smooth' });
    };
    const onClick = (e: MouseEvent) => {
      if (swallow && e.timeStamp - swallow < 600) {
        e.preventDefault();
        e.stopPropagation();
      }
      swallow = 0;
    };
    // a trackpad's sideways scroll (and Shift + wheel) — the same as the page scroll, inside the list's way
    const onWheel = (e: WheelEvent) => {
      if (!on || Math.abs(e.deltaX) <= Math.abs(e.deltaY) || !pinned()) return;
      const T = offset();
      const by = clamp(T + e.deltaX * (e.deltaMode === 1 ? 16 : 1)) - T;
      if (!by) return;
      e.preventDefault();
      window.scrollBy(0, by);
    };
    // Tab to a card off the screen: bring it in (after the browser's own focus scroll)
    const onFocus = (e: FocusEvent) => {
      const li = (e.target as Element | null)?.closest('li');
      if (!on || !li || li.parentElement !== row) return;
      requestAnimationFrame(() => {
        if (!on) return;
        const T = offset();
        const left = li.offsetLeft - padL;
        const right = li.offsetLeft + li.offsetWidth + padR - row.clientWidth;
        const target = clamp(left < T ? left : right > T ? right : T);
        if (target !== T || !pinned()) window.scrollTo({ top: yFor(target), behavior: 'smooth' });
      });
    };

    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);
    reduce.addEventListener('change', measure);
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    ro.observe(row);
    stage.addEventListener('pointerdown', onDown);
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerup', onUp);
    stage.addEventListener('pointercancel', onUp);
    stage.addEventListener('click', onClick, true);
    stage.addEventListener('wheel', onWheel, { passive: false });
    row.addEventListener('focusin', onFocus);
    let alive = true;
    document.fonts?.ready.then(() => alive && measure());
    return () => {
      alive = false;
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
      reduce.removeEventListener('change', measure);
      ro.disconnect();
      stage.removeEventListener('pointerdown', onDown);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerup', onUp);
      stage.removeEventListener('pointercancel', onUp);
      stage.removeEventListener('click', onClick, true);
      stage.removeEventListener('wheel', onWheel);
      row.removeEventListener('focusin', onFocus);
      if (raf) cancelAnimationFrame(raf);
      wrap.classList.remove('is-pan');
      wrap.style.removeProperty('height');
      wrap.style.removeProperty('--sh');
      row.style.removeProperty('transform');
    };
  }, [ref]);
}

/** The catalogue section (#apps): the box of icons, «Все приложения», the cards to swipe. */
export function Catalog() {
  const { t, lang } = useSite();
  const c = t.catalog;
  const [open, setOpen] = useState(false);
  const pan = useRef<HTMLDivElement>(null);
  usePan(pan);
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
      </div>
      <div className="cat-pan" ref={pan}>
        <span className="cat-pan-room" aria-hidden="true" />
        <div className="cat-pan-stage">
          <div className="wrap">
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
        </div>
      </div>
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
