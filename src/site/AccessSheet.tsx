import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Check, ChevronDown, ExternalLink, Star, Ticket } from 'lucide-react';
import type { AppId, Language } from '../types';
import { APPS, APP_IDS, BOT_URL, COPY, isOnSale } from './copy';
import { AppEmblem } from './icons';
import { Price } from './parts';
import { Sheet } from './Sheet';
import './access.css';

/*
 * «Получить доступ» window. Since 11.11 the site only sends the visitor to the bot (owner: «APK only through the
 * bot, the site sends buyers to the bot»): choose the app, see its price, «Оплатить в боте» →
 * t.me/andouzbot?start=buy_<app>. The bot takes the Stars and sends the activation code AND the APK file (its
 * APK shelf). A coupon or a promo code is entered in the bot too (?start=redeem). On a computer a QR of the same link opens the
 * bot on the phone, where the app gets installed. No downloads, codes or API calls on the site.
 *
 * How the app is chosen (the owner's pick of 01.12 out of three live looks; his first order was «в окне тоже должна
 * быть кнопка «Проекты», при нажатии открывается список приложений», and a home-made mix of a value, a word and a pile
 * of cards he rejected: «ничего не понятно, сделай нормально»):
 *   - the general «Получить доступ» opens on the list itself — «Проекты · выбери приложение», a row per app with its
 *     price; the price block and the pay button appear after the choice;
 *   - once an app is chosen (or the window was opened for a certain app — from its card or its page) the list folds
 *     into an ordinary field «Проекты»: the chosen app and a «v»; a tap opens the same list as a small floating menu
 *     with a tick on the chosen app.
 * Each app has its own price (AndoGram, Andusta — 1000 ★, Andeo — 300 ★), so the price and the pay link follow the choice.
 */

/** The list of the apps: a row per app — emblem, name, purpose, price; the chosen one has a tick. */
function AppMenu({
  lang,
  selected,
  floating,
  onPick,
  onClose,
}: {
  lang: Language;
  selected: AppId | null;
  floating: boolean;
  onPick: (id: AppId) => void;
  onClose: () => void;
}) {
  const t = COPY[lang];
  const ref = useRef<HTMLDivElement>(null);

  // A floating list takes the focus (the chosen app, else the first one), so the arrows and Enter work at once.
  useEffect(() => {
    if (!floating) return;
    const list = ref.current;
    (list?.querySelector<HTMLElement>('[aria-selected="true"]') ?? list?.querySelector<HTMLElement>('button:not([disabled])'))?.focus({
      preventScroll: true,
    });
  }, [floating]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && floating) {
      e.preventDefault();
      e.stopPropagation(); // the list closes, the window stays
      onClose();
      return;
    }
    if (e.key === 'Tab' && floating) {
      onClose();
      return;
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'Home' && e.key !== 'End') return;
    const rows = Array.from(ref.current?.querySelectorAll<HTMLElement>('button:not([disabled])') ?? []);
    if (rows.length === 0) return;
    e.preventDefault();
    const at = rows.indexOf(document.activeElement as HTMLElement);
    const last = rows.length - 1;
    const next = e.key === 'Home' ? 0 : e.key === 'End' ? last : e.key === 'ArrowDown' ? (at >= last ? 0 : at + 1) : at <= 0 ? last : at - 1;
    rows[next].focus({ preventScroll: true });
  };

  return (
    <div
      id="access-apps"
      ref={ref}
      role="listbox"
      aria-label={t.access.whichApp}
      className={`app-menu${floating ? ' is-floating' : ''}`}
      onKeyDown={onKeyDown}
    >
      {/* only the apps on sale: an app in development or planned has no price yet (since 04.12, five-plus apps on the site) */}
      {APP_IDS.map((id) => {
        const app = APPS[id][lang];
        const sale = isOnSale(id);
        const on = selected === id;
        return (
          <button
            key={id}
            type="button"
            role="option"
            aria-selected={on}
            disabled={!sale}
            data-app={id}
            className={`app-opt${on ? ' is-on' : ''}`}
            onClick={() => sale && onPick(id)}
          >
            <AppEmblem app={id} size="sm" />
            <span className="app-pick-text">
              <span className="app-pick-name">{app.name}</span>
              <span className="app-pick-platform">{app.platform}</span>
            </span>
            {!sale && <span className="soon-tag">{t.apps.soonShort}</span>}
            <span className="app-opt-price"><Price value={app.price} /></span>
            <span className="app-opt-check" aria-hidden="true">
              {on && <Check size={18} strokeWidth={2.4} />}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function AccessPanel({ lang, initialApp }: { lang: Language; initialApp?: AppId }) {
  const t = COPY[lang];
  const a = t.access;
  // Nothing is chosen until the visitor picks — unless the window was opened for a certain app.
  const [selected, setSelected] = useState<AppId | null>(initialApp ?? null);
  // «дорогой» вид: список сложился в поле в этом окне — новые части приходят; приложение сменили — новая цена приходит
  const [stepped, setStepped] = useState(false);
  const [swapped, setSwapped] = useState(false);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  // «дорогой» вид, телефон: окно стоит на нижнем краю и растёт вверх при выборе — запоминаем, где был его верх (FLIP)
  const flipFrom = useRef<number | null>(null);
  const info = selected ? APPS[selected][lang] : null;
  const buyUrl = selected ? `${BOT_URL}?start=buy_${selected}` : '';

  // A tap outside the chooser closes the list.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  const close = () => {
    setOpen(false);
    btnRef.current?.focus({ preventScroll: true });
  };
  const pick = (id: AppId) => {
    if (!selected) {
      setStepped(true);
      const panel = rootRef.current?.closest<HTMLElement>('.sheet-panel');
      if (panel && window.innerWidth < 700 && document.documentElement.classList.contains('lux') && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        flipFrom.current = panel.getBoundingClientRect().top;
      }
    }
    else if (id !== selected) setSwapped(true);
    setSelected(id);
    setOpen(false);
    // the button appears / changes with the choice: give it the focus on the next frame
    requestAnimationFrame(() => btnRef.current?.focus({ preventScroll: true }));
  };
  // до отрисовки: верхний край окна плавно поднимается с прежнего места, а не прыгает (260 мс, кривая шторки)
  useLayoutEffect(() => {
    const from = flipFrom.current;
    flipFrom.current = null;
    const panel = rootRef.current?.closest<HTMLElement>('.sheet-panel');
    if (from === null || !panel || panel.getAnimations().length > 0) return; // ещё выезжает — не мешаем
    const d = from - panel.getBoundingClientRect().top;
    if (d > 1) {
      panel.animate([{ transform: `translateY(${d}px)` }, { transform: 'translateY(0)' }], { duration: 260, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' });
    }
  }, [selected]);
  const trigger = {
    ref: btnRef,
    type: 'button' as const,
    'aria-haspopup': 'listbox' as const,
    'aria-expanded': open,
    'aria-controls': open ? 'access-apps' : undefined,
    onClick: () => setOpen((v) => !v),
    onKeyDown: (e: KeyboardEvent) => {
      if (open && e.key === 'Escape') {
        e.stopPropagation();
        close();
      } else if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
        e.preventDefault();
        setOpen(true);
      }
    },
  };

  return (
    <div className={`access-body${stepped ? ' is-stepped' : ''}`}>
      <h2 id="access-title" className="access-title">
        {a.title}
      </h2>

      {!info ? (
        // nothing chosen yet: the list itself is the first step
        <div className="app-select" ref={rootRef}>
          <span className="access-label">
            {t.nav.projects} · {a.choose}
          </span>
          <AppMenu lang={lang} selected={null} floating={false} onPick={pick} onClose={close} />
        </div>
      ) : (
        <div className="app-select" ref={rootRef}>
          <span className="access-label" id="access-app-label">
            {t.nav.projects}
          </span>
          <button {...trigger} className="app-field" aria-labelledby="access-app-label access-app-value">
            <AppEmblem app={selected!} size="sm" />
            <span className="app-pick-text" id="access-app-value">
              <span className="app-pick-name">{info.name}</span>
              <span className="app-pick-platform">{info.platform}</span>
            </span>
            <ChevronDown size={22} strokeWidth={1.7} aria-hidden="true" className="drop-chev" />
          </button>
          {open && <AppMenu lang={lang} selected={selected} floating onPick={pick} onClose={close} />}
        </div>
      )}

      {info && (
        <>
          <div className="price">
            <span key={info.price} className={`price-value${swapped ? ' is-swapped' : ''}`}>
              <Price value={info.price} />
            </span>
            <span className="price-note">{a.priceNote}</span>
          </div>

          <a className="btn btn--brass btn--block btn--lg btn--leather" href={buyUrl} target="_blank" rel="noopener noreferrer" data-autofocus>
            <Star size={18} fill="currentColor" aria-hidden="true" />
            {a.pay}
            <ExternalLink size={16} aria-hidden="true" />
          </a>
          <p className="access-hint">{a.payHint}</p>
        </>
      )}

      <a className="promo-link" href={`${BOT_URL}?start=redeem`} target="_blank" rel="noopener noreferrer">
        <Ticket size={18} aria-hidden="true" />
        {a.promo}
      </a>

      {info && (
        <div className="qr-box">
          <div className="qr">
            <QRCodeSVG value={buyUrl} size={112} level="M" bgColor="#faf7f0" fgColor="#17251e" title={info.name} />
          </div>
          <p className="qr-side">{a.qrHint}</p>
        </div>
      )}
    </div>
  );
}

export default function AccessSheet({
  open,
  app,
  lang,
  onClose,
}: {
  open: boolean;
  /** The app the window was opened for (its card, its page); none — the general «Получить доступ»: the visitor chooses first. */
  app?: AppId;
  lang: Language;
  onClose: () => void;
}) {
  // A fresh panel on every opening (it starts from the requested app): a render-time update.
  const [session, setSession] = useState(0);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setSession((s) => s + 1);
  }
  return (
    <Sheet open={open} onClose={onClose} closeLabel={COPY[lang].access.close} labelledBy="access-title" className="access">
      <AccessPanel key={session} lang={lang} initialApp={app} />
    </Sheet>
  );
}
