import { useEffect, useId, useRef, useState, type RefObject } from 'react';

/*
 * The medal on the hero curtain — the owner's pick (24.11.2026) instead of screenshots in a phone.
 *
 * A banknote rosette draws itself; then the robot — the «n» of the logo — comes in in its middle and wakes up
 * as in the logo clip (a stretch, both eyes open, the right one winks and opens again). After that it lives:
 * it blinks, glances around, and when a finger or the mouse moves it opens its eyes wide and follows it; a tap
 * on it = a wink and a hop.
 *
 * Decorative (aria-hidden). No pause button — the owner's word (24.11): «убери плей/паузу, она должна работать
 * всегда». It only rests while it is off screen (the curtain gone, the page scrolled on), where nobody sees it;
 * with reduced motion (the visitor's own phone setting) nothing moves. Styles: «hero: the medal» in site.css.
 */

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

/** The rosette is mostly drawn by then — the robot comes in. */
const WAKE_MS = 1350;
/** How far the eyes turn after a finger, in logo units (an eye is 50 in radius). The owner (24.11): «сделай
 *  глаза активнее, чтобы реакция на движение была ярче» — it was 17 × 12. They stay inside the head: its
 *  outline is 38 away from an eye in the worst direction. */
const LOOK_X = 30;
const LOOK_Y = 22;
/** A finger this far from the face (px) already turns the eyes all the way (it was 150). */
const NEAR = 90;
/** After the last move the eyes stay wide open this long, then the robot calms down and looks ahead. */
const ALERT_MS = 1100;

/* The robot = the «n» of the logo (LOGO.n / LOGO.antennae in icons.tsx — the same outline, logo units, the
   letter stands on y = 0). The eyes are drawn apart, a hole and an upper lid each, so that they can move. */
const BOT = {
  antL: 'M689.19 -411.03L632.85 -516.98A30 30 0 0 1 685.83 -545.15L742.16 -439.2Z',
  antR: 'M921.84 -439.2L978.17 -545.15A30 30 0 0 1 1031.15 -516.98L974.81 -411.03Z',
  body: 'M582 0L582 -262A250 250 0 0 1 1082 -262L1082 0L942 0L942 -204A110 96 0 0 0 722 -204L722 0Z',
};
const EYES = [728, 936];
/** 24 ellipses turned by 7.5° each: the woven band of a banknote rosette, with a clear middle. */
const RING = Array.from({ length: 24 }, (_, i) => i * 7.5);

/** While `alive`: the robot blinks, glances around, and follows the finger / the mouse with wide-open eyes. */
function useRobotLife(svg: RefObject<SVGSVGElement | null>, alive: boolean) {
  useEffect(() => {
    const el = svg.current;
    if (!el || !alive) return undefined;
    let timer = 0;
    let back = 0; // a glance returns to the middle
    let unblink = 0;
    let calm = 0;
    let raf = 0;
    let lastMove = 0;
    let alert = false;
    let px = 0;
    let py = 0;
    let ex = 0;
    let ey = 0;
    const look = (x: number, y: number) => {
      // a finger that drags steadily moves the eyes by a fraction of a pixel a frame: skip those writes
      // (every write is a repaint on the main thread, and the curtain scrolls at the same time)
      if (Math.abs(x - ex) < 1 && Math.abs(y - ey) < 1 && (x !== 0 || y !== 0)) return;
      ex = x;
      ey = y;
      el.style.setProperty('--ex', x.toFixed(1));
      el.style.setProperty('--ey', y.toFixed(1));
    };
    const relax = () => {
      alert = false;
      el.classList.remove('is-alert');
      look(0, 0);
    };
    // once a frame at most: where the finger is, seen from the robot's face
    const follow = () => {
      raf = 0;
      if (!alert) return; // it has calmed down meanwhile (a frame that came late): nothing to follow
      const r = el.getBoundingClientRect();
      const dx = px - (r.left + r.width / 2);
      const dy = py - (r.top + r.height * 0.36);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / NEAR);
      window.clearTimeout(back); // a glance that was on its way back must not pull the eyes off the finger
      look((dx / d) * LOOK_X * k, (dy / d) * LOOK_Y * k);
    };
    const onMove = (e: PointerEvent | TouchEvent) => {
      const p = 'touches' in e ? e.touches[0] : e;
      if (!p) return;
      px = p.clientX;
      py = p.clientY;
      lastMove = performance.now();
      if (!alert) {
        alert = true;
        el.classList.add('is-alert'); // the lids go up: wide-open eyes
      }
      // calm down ALERT_MS after the LAST move — re-armed here, not in the frame callback: on a slow phone an
      // old timer could fire between this event and its frame and close the eyes under a moving finger
      window.clearTimeout(calm);
      calm = window.setTimeout(relax, ALERT_MS);
      if (!raf) raf = requestAnimationFrame(follow);
    };
    const idle = () => {
      const quiet = performance.now() - lastMove > ALERT_MS + 400;
      if (quiet && Math.random() < 0.55) {
        look((Math.random() * 2 - 1) * 28, (Math.random() * 2 - 1) * 12);
        back = window.setTimeout(() => look(0, 0), 800);
      } else {
        el.classList.add('is-blink');
        unblink = window.setTimeout(() => el.classList.remove('is-blink'), 150);
      }
      timer = window.setTimeout(idle, 1300 + Math.random() * 2000);
    };
    timer = window.setTimeout(idle, 2600); // after the wake-up
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onMove, { passive: true });
    window.addEventListener('touchmove', onMove, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(back);
      window.clearTimeout(unblink);
      window.clearTimeout(calm);
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onMove);
      window.removeEventListener('touchmove', onMove);
      el.classList.remove('is-blink');
      relax();
    };
  }, [svg, alive]);
}

export function HeroMedal() {
  const box = useRef<HTMLDivElement>(null);
  const bot = useRef<SVGSVGElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [still] = useState(reducedMotion);
  const [awake, setAwake] = useState(still);
  const [seen, setSeen] = useState(true);
  const moving = !still && seen;

  useEffect(() => {
    if (still) return undefined;
    const id = window.setTimeout(() => setAwake(true), WAKE_MS);
    return () => window.clearTimeout(id);
  }, [still]);

  // rest while off screen (the curtain gone or the page scrolled on)
  useEffect(() => {
    const el = box.current;
    if (!el || still || typeof IntersectionObserver !== 'function') return undefined;
    const io = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [still]);

  useRobotLife(bot, awake && moving);

  /** A tap on the robot: the upper lid of the right eye comes down (a wink) and it hops. */
  const wink = () => {
    const el = bot.current;
    if (!el || !awake || !moving) return;
    el.classList.remove('is-wink', 'is-hop');
    void el.getBoundingClientRect(); // so that a second tap restarts the hop
    el.classList.add('is-wink', 'is-hop');
    window.setTimeout(() => el.classList.remove('is-wink'), 320);
    window.setTimeout(() => el.classList.remove('is-hop'), 520);
  };

  return (
    <div className="hero-medal-room">
      <div ref={box} className={`hero-medal${moving ? '' : ' is-resting'}`} aria-hidden="true">
        <svg className="hero-rose" viewBox="0 0 400 400" focusable="false">
          <circle className="hero-rose-ticks" cx={200} cy={200} r={194} />
          <circle className="hero-rose-line" cx={200} cy={200} r={187} pathLength={1} />
          <circle className="hero-rose-line" cx={200} cy={200} r={181} pathLength={1} style={{ animationDelay: '0.08s' }} />
          {RING.map((deg, i) => (
            <ellipse
              key={deg}
              className="hero-rose-line"
              cx={200}
              cy={200}
              rx={176}
              ry={114}
              pathLength={1}
              transform={`rotate(${deg} 200 200)`}
              style={{ animationDelay: `${(0.16 + i * 0.045).toFixed(3)}s` }}
            />
          ))}
          <circle className="hero-rose-line" cx={200} cy={200} r={108} pathLength={1} style={{ animationDelay: '1.1s' }} />
          <circle className="hero-rose-line hero-rose-line--fine" cx={200} cy={200} r={102} pathLength={1} style={{ animationDelay: '1.2s' }} />
        </svg>
        <svg ref={bot} className={`hero-bot${awake ? ' is-awake' : ''}`} viewBox="552 -590 560 606" focusable="false" onClick={wink}>
          <g className="hero-bot-g">
            <g className="hero-bot-in">
              <path className="hero-bot-ant hero-bot-ant--l" d={BOT.antL} />
              <path className="hero-bot-ant hero-bot-ant--r" d={BOT.antR} />
              <path className="hero-bot-body" d={BOT.body} />
              {EYES.map((cx, i) => (
                <g key={cx} className="hero-bot-eye">
                  <clipPath id={`${uid}e${i}`}>
                    <circle cx={cx} cy={-386} r={50} />
                  </clipPath>
                  <g clipPath={`url(#${uid}e${i})`}>
                    <circle className="hero-bot-hole" cx={cx} cy={-386} r={50} />
                    {/* the upper lid: its lower edge is the flat top of the logo's eye; it comes DOWN to blink / wink */}
                    <rect className={`hero-bot-lid${i ? ' hero-bot-lid--r' : ''}`} x={cx - 58} y={-536} width={116} height={122} />
                  </g>
                </g>
              ))}
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
}
