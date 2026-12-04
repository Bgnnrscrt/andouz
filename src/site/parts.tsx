import type { ReactNode } from 'react';
import type { SiteAppId } from '../types';
import { APPS } from './copy';
import { useSite } from './context';
import { AppEmblem } from './icons';
import { tieDash } from '../lib/text';

/** Kicker + serif title (+ lead) that opens every section. */
export function SectionHead({ kicker, title, lead, id }: { kicker: string; title: string; lead?: string; id?: string }) {
  return (
    <header className="shead">
      <p className="kicker">{kicker}</p>
      <h2 className="h2" id={id}>
        {tieDash(title)}
      </h2>
      {lead && <p className="lead shead-lead">{lead}</p>}
    </header>
  );
}

/**
 * An app as a private-club membership card: navy for AndoGram, burgundy for Andusta, cognac for Andeo,
 * a brass frame, the emblem, «№ 01», the name and the platform. Extra content (points,
 * facts) goes below the name.
 */
export function MemberCard({ app, num, big, children }: { app: SiteAppId; num: number; big?: boolean; children?: ReactNode }) {
  const { lang } = useSite();
  const a = APPS[app][lang];
  return (
    <div className={`mcard mcard--${app}${big ? ' mcard--big' : ''}`}>
      <div className="mcard-top">
        <AppEmblem app={app} size={big ? 'lg' : 'md'} />
        <span className="mcard-num">№ {String(num).padStart(2, '0')}</span>
      </div>
      <div className="mcard-id">
        <div className="mcard-name">{a.name}</div>
        <div className="mcard-platform">{a.platform}</div>
      </div>
      {children}
    </div>
  );
}

/** A price like «1000 ★» or «от 300 ★»: the star is drawn (Cormorant and Jost have no ★, phones drew a foreign glyph).
 *  The text stays «1000 ★» for screen readers, copy-paste and the e2e checks. */
export function Price({ value }: { value: string }) {
  const at = value.indexOf('★');
  if (at < 0) return <span className="price-tag">{value}</span>;
  // the star keeps its place: «1000 ★», «от 300 ★», «300 ★ dan» (uz)
  const before = value.slice(0, at).replace(/\s+$/, '');
  const after = value.slice(at + 1);
  return (
    <span className="price-tag">
      {before}
      <span className="sr-only"> ★</span>
      <svg className="star" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
        <path d="M10 1.9l1.94 5.93h6.24l-5.04 3.69 1.92 5.94L10 13.8l-5.06 3.66 1.92-5.94-5.04-3.69h6.24z" />
      </svg>
      {after}
    </span>
  );
}
