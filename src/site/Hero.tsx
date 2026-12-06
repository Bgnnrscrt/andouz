import { useEffect, useRef, type CSSProperties, type ReactNode, type RefObject } from 'react';
import type { Language } from '../types';
import { Link, useSite } from './context';
import { HeroMedal } from './HeroMedal';
import { MemberCard } from './parts';
import { sectionHref } from './router';

/*
 * The home hero — a «curtain», as in the owner's reference video (10.11).
 *
 * First screen: a dark «leather» curtain with the medal on top (HeroMedal.tsx: a rosette and the logo's
 * robot — the owner's pick, 24.11; a phone with screenshots stood there before) and the headline at the bottom.
 * Scrolling: the headline goes up together with the curtain until it is in the middle of the screen and
 * stops there; the curtain goes on up, and its bottom edge repaints the letters on its way (light on the
 * curtain, dark on the paper); when the curtain is gone the headline holds a moment and then the page
 * scrolls on — the text and the buttons come up under it.
 *
 * The stage is pinned for the spacer's height; useCurtain turns the scroll position into transforms:
 * --m moves the curtain (1:1 with the scroll), --y the headline (1:1 until the middle, then 0). The headline
 * exists twice with the same markup — the real one on paper and a light copy (aria-hidden) inside the
 * curtain — so the curtain's edge cuts the letters exactly and both copies line up to the pixel.
 */

/** Title font size as a share of the title column width, per language: the longest line fills ~92 %. */
const FIT: Record<Language, number> = { ru: 0.158, uz: 0.133, en: 0.151 };
const BRANDS = /(Google|Meta|Telegram)/;
const OPENING_QUOTE = /^[«“"„']/;

/** The three club cards as a fanned stack — after the curtain, on wide screens only. */
function HeroArt() {
  return (
    <div className="hero-art" aria-hidden="true">
      <div className="hero-card hero-card--back">
        <MemberCard app="andeo" num={3} />
      </div>
      <div className="hero-card hero-card--mid">
        <MemberCard app="andusta" num={2} />
      </div>
      <div className="hero-card hero-card--front">
        <MemberCard app="andogram" num={1} />
      </div>
    </div>
  );
}

/** A title line; an opening quote hangs in the margin. */
const line = (text: string): ReactNode =>
  OPENING_QUOTE.test(text) ? (
    <>
      <span className="hero-hang">{text[0]}</span>
      {text.slice(1)}
    </>
  ) : (
    text
  );

/** Kicker + the 4-line title. `copy` = the light copy inside the curtain (aria-hidden, no h1). */
function HeroHead({ copy }: { copy?: boolean }) {
  const { t } = useSite();
  const h = t.hero;
  const [l1, l2, l3, l4] = h.title;
  const title = (
    <>
      <span className="hero-line">{line(l1)}</span> <span className="hero-line">{line(l2)}</span>{' '}
      <span className="hero-line">{line(l3)}</span> <em className="hero-line">{line(l4)}</em>
    </>
  );
  return (
    <div className="wrap hero-head" aria-hidden={copy ? true : undefined}>
      <p className="kicker hero-kicker">{h.kicker}</p>
      <div className="hero-title-box">
        {copy ? (
          <div className="hero-title">{title}</div>
        ) : (
          <h1 className="hero-title" id="hero-title">
            {title}
          </h1>
        )}
      </div>
    </div>
  );
}

/**
 * Scroll → the stage's custom properties: --m (curtain offset, px), --y (headline offset, px), --hem (edge
 * opacity); `is-lifted` on the section once the curtain is gone.
 */
function useCurtain(section: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = section.current;
    const pin = el?.querySelector<HTMLElement>('.hero-pin');
    const stage = el?.querySelector<HTMLElement>('.hero-stage');
    const spacer = el?.querySelector<HTMLElement>('.hero-spacer');
    const head = el?.querySelector<HTMLElement>('.hero-paper .hero-head');
    if (!el || !pin || !stage || !spacer || !head) return undefined;
    let docTop = 0;
    let stick = 0;
    let H = 1; // stage height = how far the curtain travels
    let L = 1; // pinned scroll length (curtain + a short hold)
    let rise = 0; // how far the headline travels before it stops in the middle
    let lastS = -1;
    let raf = 0;
    const measure = () => {
      docTop = pin.getBoundingClientRect().top + window.scrollY;
      stick = parseFloat(getComputedStyle(stage).top) || 0;
      H = Math.max(1, stage.offsetHeight);
      L = Math.max(H, spacer.offsetHeight);
      // the headline's place at the start (bottom of the screen) → its place in the middle
      rise = Math.max(0, head.offsetTop - (H - head.offsetHeight) / 2);
    };
    const update = () => {
      raf = 0;
      const s = Math.min(L, Math.max(0, window.scrollY + stick - docTop));
      if (s === lastS) return;
      lastS = s;
      const m = -Math.min(s, H);
      const y = -Math.min(s, rise);
      stage.style.setProperty('--m', `${m}px`);
      stage.style.setProperty('--y', `${y}px`);
      stage.style.setProperty('--hem', String(Math.min(1, Math.max(0, (H + m) / (0.08 * H)))));
      // the end of the headline's rise (0 → 1) and its height: for the text that fills the paper under it (draft, 06.12)
      stage.style.setProperty('--p', String(rise > 0 ? Math.min(1, Math.max(0, (s - rise * 0.8) / (rise * 0.35))) : 1));
      stage.style.setProperty('--hh', `${head.offsetHeight}px`);
      el.classList.toggle('is-lifted', s >= H);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      lastS = -1;
      onScroll();
    };
    measure();
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    const ro = new ResizeObserver(onResize);
    ro.observe(stage);
    ro.observe(head);
    let alive = true;
    document.fonts?.ready.then(() => alive && onResize());
    return () => {
      alive = false;
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      ro.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [section]);
}

/** `lead={false}` — без абзаца и строки «Без Root · Android 8+…» под шторой (варианты «меньше текста» на черновике, 06.12).
 *  `fill` — на телефоне абзац и эта строка встают на бумагу прямо под поднявшимся заголовком, чтобы под ним не было
 *  полэкрана пустоты (черновик, 06.12: «сайт кажется пустым… много белого пустого фона»). */
export function Hero({ lead = true, fill = false }: { lead?: boolean; fill?: boolean } = {}) {
  const { t, lang, openAccess } = useSite();
  const h = t.hero;
  const ref = useRef<HTMLElement>(null);
  useCurtain(ref);
  return (
    <section ref={ref} className={`hero${fill ? ' hero--fill' : ''}`} aria-labelledby="hero-title" style={{ '--fit': FIT[lang] } as CSSProperties}>
      <div className="hero-pin">
        <div className="hero-stage">
          <div className="hero-layer hero-paper">
            <div className="hero-room" />
            <HeroHead />
            {fill && (
              <div className="hero-fill" aria-hidden="true">
                <p className="hero-lead">{h.lead.split(BRANDS).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))}</p>
                <ul className="trust">
                  {h.trust.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div className="hero-layer hero-media">
            <div className="hero-room">
              <HeroMedal />
            </div>
            <HeroHead copy />
          </div>
          <div className="hero-hem" aria-hidden="true" />
        </div>
        <div className="hero-spacer" aria-hidden="true" />
      </div>
      <div className="wrap hero-after">
        <div className="hero-rest">
          {lead && <p className="hero-lead">{h.lead.split(BRANDS).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))}</p>}
          <div className="hero-actions">
            <button type="button" className="btn btn--primary btn--lg btn--leather" onClick={() => openAccess()}>
              {h.cta}
            </button>
            <Link to={sectionHref('demos')} className="btn btn--outline btn--lg">
              {h.ctaDemo}
            </Link>
          </div>
          {lead && (
            <ul className="trust">
              {h.trust.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          )}
        </div>
        <HeroArt />
      </div>
    </section>
  );
}
