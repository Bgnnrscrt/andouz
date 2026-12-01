import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Check, ChevronDown, ExternalLink, Star, Ticket } from 'lucide-react';
import type { AppId, Language } from '../types';
import { APPS, BOT_URL, COPY, SITE_APP_IDS, isOnSale } from './copy';
import { AppEmblem } from './icons';
import { Sheet } from './Sheet';
import './access.css';

/*
 * «Получить доступ» window. Since 11.11 the site only sends the visitor to the bot (owner: «APK only through the
 * bot, the site sends buyers to the bot»): choose the app, see its price, «Оплатить в боте» →
 * t.me/andouzbot?start=buy_<app>. The bot takes the Stars and sends the activation code AND the APK file (its
 * APK shelf). A coupon or a promo code is entered in the bot too (?start=redeem). On a computer a QR of the same link opens the
 * bot on the phone, where the app gets installed. No downloads, codes or API calls on the site.
 *
 * The app is chosen with ONE button, like in the top bar (owner 01.12: «в окне тоже должна быть кнопка «Проекты», при
 * нажатии открывается список приложений»): the button shows the chosen app and the word «Проекты ▾»; a tap opens the
 * list of every app of the site under it, a tap on an app chooses it and closes the list. Each app has its own price
 * (AndoGram, Andusta — 1000 ★, Andeo — 300 ★), so the price block and the pay link follow the choice. An app that
 * is not on sale yet (none right now) would be a row that cannot be chosen — «Скоро» and its price instead of the tick.
 */

function AccessPanel({ lang, initialApp }: { lang: Language; initialApp: AppId }) {
  const t = COPY[lang];
  const a = t.access;
  const [selected, setSelected] = useState<AppId>(initialApp);
  const [open, setOpen] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLFieldSetElement>(null);
  /** Opened from the keyboard: the focus goes to the chosen app in the list. */
  const focusList = useRef(false);
  /** The choice came from a tap or a click (not from the arrow keys, which only walk the list). */
  const byPointer = useRef(false);
  const info = APPS[selected][lang];
  const buyUrl = `${BOT_URL}?start=buy_${selected}`;

  useEffect(() => {
    if (!open || !focusList.current) return;
    focusList.current = false;
    listRef.current?.querySelector<HTMLElement>('input:checked')?.focus({ preventScroll: true });
  }, [open]);

  const close = (focusButton: boolean) => {
    setOpen(false);
    if (focusButton) btnRef.current?.focus({ preventScroll: true });
  };
  const onToggle = (e: MouseEvent) => {
    focusList.current = !open && e.detail === 0; // Enter / Space on the button
    setOpen((v) => !v);
  };
  // In the list: Enter or Space confirm the app the arrows stopped on; Esc closes the list only (not the window).
  const onListKey = (e: KeyboardEvent) => {
    byPointer.current = false;
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      close(true);
    }
  };

  return (
    <div className="access-body">
      <h2 id="access-title" className="access-title">
        {a.title}
      </h2>

      <div className="app-select">
        <button
          ref={btnRef}
          type="button"
          className="app-select-btn"
          aria-expanded={open}
          aria-controls={open ? 'access-apps' : undefined}
          aria-label={`${t.nav.projects}: ${info.name}, ${info.platform}`}
          onClick={onToggle}
          onKeyDown={(e) => {
            if (open && e.key === 'Escape') {
              e.stopPropagation();
              close(true);
            }
          }}
        >
          <AppEmblem app={selected} size="sm" />
          <span className="app-pick-text">
            <span className="app-pick-name">{info.name}</span>
            <span className="app-pick-platform">{info.platform}</span>
          </span>
          <span className="app-select-more">
            {t.nav.projects}
            <ChevronDown size={14} strokeWidth={1.9} aria-hidden="true" className="drop-chev" />
          </span>
        </button>

        {open && (
          <fieldset id="access-apps" className="app-picks" ref={listRef} onKeyDown={onListKey}>
            <legend className="sr-only">{a.whichApp}</legend>
            {SITE_APP_IDS.map((id) => {
              const app = APPS[id][lang];
              if (!isOnSale(id)) {
                return (
                  <label key={id} className="app-pick is-soon">
                    <input type="radio" name="access-app" value={id} disabled className="app-pick-input" />
                    <AppEmblem app={id} size="sm" />
                    <span className="app-pick-text">
                      <span className="app-pick-name">{app.name}</span>
                      <span className="app-pick-platform">{app.platform}</span>
                    </span>
                    <span className="app-pick-soon">
                      <span className="soon-tag">{t.apps.soonShort}</span>
                      <span className="app-pick-price">{app.price}</span>
                    </span>
                  </label>
                );
              }
              return (
                <label
                  key={id}
                  className={`app-pick${selected === id ? ' is-on' : ''}`}
                  onPointerDown={() => {
                    byPointer.current = true;
                  }}
                >
                  <input
                    type="radio"
                    name="access-app"
                    value={id}
                    checked={selected === id}
                    onChange={() => setSelected(id)}
                    onClick={() => {
                      // a tap chooses and closes (also on the app that is already chosen); the arrow keys only walk
                      if (!byPointer.current) return;
                      byPointer.current = false;
                      close(true);
                    }}
                    className="app-pick-input"
                  />
                  <AppEmblem app={id} size="sm" />
                  <span className="app-pick-text">
                    <span className="app-pick-name">{app.name}</span>
                    <span className="app-pick-platform">{app.platform}</span>
                  </span>
                  <span className="app-pick-price">{app.price}</span>
                  <span className="app-pick-mark" aria-hidden="true">
                    {selected === id && <Check size={16} strokeWidth={2.2} />}
                  </span>
                </label>
              );
            })}
          </fieldset>
        )}
      </div>

      <div className="price">
        <span className="price-value">{info.price}</span>
        <span className="price-note">{a.priceNote}</span>
      </div>

      <a className="btn btn--brass btn--block btn--lg" href={buyUrl} target="_blank" rel="noopener noreferrer" data-autofocus>
        <Star size={18} fill="currentColor" aria-hidden="true" />
        {a.pay}
        <ExternalLink size={16} aria-hidden="true" />
      </a>
      <p className="access-hint">{a.payHint}</p>

      <a className="promo-link" href={`${BOT_URL}?start=redeem`} target="_blank" rel="noopener noreferrer">
        <Ticket size={18} aria-hidden="true" />
        {a.promo}
      </a>

      <div className="qr-box">
        <div className="qr">
          <QRCodeSVG value={buyUrl} size={112} level="M" bgColor="#faf7f0" fgColor="#17251e" title={info.name} />
        </div>
        <p className="qr-side">{a.qrHint}</p>
      </div>
    </div>
  );
}

export default function AccessSheet({ open, app, lang, onClose }: { open: boolean; app: AppId; lang: Language; onClose: () => void }) {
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
