import { ArrowRight, Check, Clock, Plus, X } from 'lucide-react';
import type { SiteAppId } from '../types';
import { demoHref } from '../components/sandbox/demos';
import { APPS } from './copy';
import { Link, useSite } from './context';
import { Hero } from './Hero';
import { Catalog, Numbers, Steps, Why } from './Catalog';
import { SectionHead } from './parts';

/*
 * Home (owner 06.12 — the look «Ящик + карусель» out of the draft variants; before it: «сайт кажется пустым… много белого
 * пустого фона» and «что будет, когда приложений станет больше 10?»): the curtain (on a phone the lead rises with the
 * headline, so the paper under it is not empty), the catalogue (Catalog.tsx: a box of icons, «Все приложения» 4 in a row,
 * the cards to swipe), the numbers, «Попробуй сам», «Почему ANDO», three short steps, the questions. The long «Возможности»
 * and the step texts live on the app pages and in the bot now.
 */
export function Home() {
  return (
    <>
      <Hero fill />
      <Catalog />
      <Numbers />
      <Demos />
      <Why />
      <Steps />
      <Faq />
    </>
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
