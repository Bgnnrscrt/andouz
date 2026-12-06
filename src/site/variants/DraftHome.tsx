import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  ArrowRight, Bell, BookOpen, Box, Calendar, Camera, ChevronLeft, ChevronRight, Cloud, Gamepad2, Image, KeyRound, Mail, Map,
  Mic, Music2, Search, Shield, Sparkles, Wallet, Wand2, Wifi,
} from 'lucide-react';
import type { SiteAppId } from '../../types';
import { demoHref } from '../../components/sandbox/demos';
import { APPS, APP_STATUS, SITE_APP_IDS, type AppStatus } from '../copy';
import { Link, useSite } from '../context';
import { APP_ICON } from '../icons';
import { Hero } from '../Hero';
import { Faq } from '../Home';
import { Price } from '../parts';
import { Sheet } from '../Sheet';
import { appHref } from '../router';
import './variants.css';

/*
 * ЧЕРНОВИК (только сборка VITE_DRAFT=1, на ando.uz не попадает). Владелец 06.12: «сейчас там на списке 6 приложений, а что
 * будет когда их станет больше 10? нужен другой подход, а ещё на сайте слишком много текста… сделай 5 разных вариантов, я выберу».
 * Общая часть всех пяти: штора без абзаца, «Попробуй сам» одной строкой названий, «Как получить» тремя короткими шагами,
 * вопросы свёрнуты; «Возможности» и длинные описания уходят на страницы приложений. Разное — как показан каталог приложений.
 * Полоса «Вариант N из 5» и переключатель «6 | 24» (24 = 6 настоящих + 18 «Пример N», чтобы увидеть рост) — только здесь.
 */

type Item = {
  key: string;
  app?: SiteAppId;
  name: string;
  purpose: string;
  price: string;
  status: AppStatus;
  color: string;
  Icon: LucideIcon;
  cat: string;
  words: string;
};

const COLOR: Record<SiteAppId, string> = {
  andogram: '#23395d', andusta: '#7a2c3a', andeo: '#7a4a1f', andoload: '#0f4c4a', andovizor: '#2b2725', andonfc: '#2b2760',
};
const CAT: Record<SiteAppId, string> = {
  andogram: 'Общение', andusta: 'Общение', andeo: 'Видео и музыка', andoload: 'Видео и музыка', andovizor: 'Запись', andonfc: 'Инструменты',
};
const WORDS: Record<SiteAppId, string> = {
  andogram: 'telegram телеграм мессенджер чаты', andusta: 'instagram инстаграм сторис', andeo: 'плеер видео музыка сейф',
  andoload: 'скачать загрузка видео звук', andovizor: 'запись экрана камера диктофон', andonfc: 'nfc метки',
};
const EX_ICONS: LucideIcon[] = [Sparkles, Camera, Shield, Music2, Image, Wand2, Gamepad2, Cloud, Mail, Map, Wallet, BookOpen, Mic, Bell, Calendar, KeyRound, Wifi, Box];
const EX_COLORS = ['#3f5a40', '#5a3f5e', '#55592c', '#2f4858', '#5c3d2e', '#3d3d5c'];
const EX_CATS = ['Общение', 'Видео и музыка', 'Запись', 'Инструменты', 'Безопасность', 'Фото'];
const NAMES = ['Значки', 'Прайс-лист', 'Полки', 'Поиск', 'Ящик'];

function useItems(many: boolean): Item[] {
  const { lang } = useSite();
  return useMemo(() => {
    const real: Item[] = SITE_APP_IDS.map((id) => {
      const a = APPS[id][lang];
      return { key: id, app: id, name: a.name, purpose: a.platform, price: a.price, status: APP_STATUS[id], color: COLOR[id], Icon: APP_ICON[id], cat: CAT[id], words: WORDS[id] };
    });
    if (!many) return real;
    const ex: Item[] = Array.from({ length: 18 }, (_, i) => ({
      key: `ex${i}`,
      name: `Пример ${i + 7}`,
      purpose: 'место для будущего приложения',
      price: i % 3 === 0 ? '500 ★' : '',
      status: (['sale', 'dev', 'plan'] as const)[i % 3],
      color: EX_COLORS[i % EX_COLORS.length],
      Icon: EX_ICONS[i % EX_ICONS.length],
      cat: EX_CATS[(i + 1) % EX_CATS.length],
      words: '',
    }));
    return [...real, ...ex];
  }, [lang, many]);
}

const match = (it: Item, q: string) => !q || `${it.name} ${it.purpose} ${it.cat} ${it.words}`.toLowerCase().includes(q.trim().toLowerCase());

/** Где приложение: цена — или «В разработке» / «В планах». */
function Sub({ it }: { it: Item }) {
  const { t } = useSite();
  return it.status === 'sale' ? <Price value={it.price} /> : <span className="vx-status">{t.apps.status[it.status]}</span>;
}

/** Значок приложения: цветная плитка с белым рисунком. */
function Ico({ it, size = 'md' }: { it: Item; size?: 'sm' | 'md' | 'lg' }) {
  const px = size === 'lg' ? 34 : size === 'sm' ? 20 : 26;
  return (
    <span className={`vx-ico vx-ico--${size}`} style={{ '--c': it.color } as CSSProperties} aria-hidden="true">
      <it.Icon size={px} strokeWidth={1.6} />
    </span>
  );
}

/** Настоящее приложение — ссылка на его страницу; «Пример» — просто картинка. */
function Go({ it, className, children, style }: { it: Item; className: string; children: ReactNode; style?: CSSProperties }) {
  // Link сайта не принимает style: цвет приложения (--c) передаём через невидимую обёртку (display: contents)
  return it.app ? (
    <Link to={appHref(it.app)} className={className}>
      <span style={{ display: 'contents', ...style }}>{children}</span>
    </Link>
  ) : (
    <span className={`${className} is-example`} style={style} title="Пример — такого приложения нет">
      {children}
    </span>
  );
}

function SearchBox({ q, setQ, big }: { q: string; setQ: (v: string) => void; big?: boolean }) {
  const { t } = useSite();
  return (
    <label className={`vx-search${big ? ' vx-search--big' : ''}`}>
      <Search size={big ? 22 : 18} aria-hidden="true" />
      <input type="search" value={q} placeholder={big ? 'Telegram, видео, запись…' : t.apps.search} aria-label={t.apps.search} onChange={(e) => setQ(e.target.value)} />
    </label>
  );
}

function Empty() {
  const { t } = useSite();
  return <p className="vx-empty">{t.apps.empty}</p>;
}

/* ---------------- 1. Значки — как экран телефона / магазин приложений ---------------- */
function V1({ items }: { items: Item[] }) {
  const { t } = useSite();
  const [f, setF] = useState<'all' | 'sale' | 'soon'>('all');
  const [q, setQ] = useState('');
  const pass = (it: Item) => (f === 'all' || (f === 'sale') === (it.status === 'sale')) && match(it, q);
  const list = items.filter(pass);
  const n = (k: 'all' | 'sale' | 'soon') => items.filter((it) => k === 'all' || (k === 'sale') === (it.status === 'sale')).length;
  return (
    <section className="section vx vx1" id="apps" aria-labelledby="vx-title">
      <div className="wrap">
        <h2 className="vx-h2" id="vx-title">
          {t.apps.kicker} <span className="vx-count">{items.length}</span>
        </h2>
        <div className="vx-tools">
          <div className="vx-seg" role="group" aria-label="Показать">
            {(['all', 'sale', 'soon'] as const).map((k) => (
              <button key={k} type="button" aria-pressed={f === k} onClick={() => setF(k)}>
                {k === 'all' ? 'Все' : k === 'sale' ? 'В продаже' : 'Скоро'} <span>{n(k)}</span>
              </button>
            ))}
          </div>
          {items.length > 8 && <SearchBox q={q} setQ={setQ} />}
        </div>
        <ul className="vx1-grid">
          {list.map((it) => (
            <li key={it.key}>
              <Go it={it} className="vx1-tile">
                <Ico it={it} size="lg" />
                <span className="vx1-name">{it.name}</span>
                <span className="vx1-sub">
                  <Sub it={it} />
                </span>
              </Go>
            </li>
          ))}
        </ul>
        {list.length === 0 && <Empty />}
      </div>
    </section>
  );
}

/* ---------------- 2. Прайс-лист — строки по разделам, как каталог ---------------- */
function V2({ items }: { items: Item[] }) {
  const { t } = useSite();
  const [q, setQ] = useState('');
  const list = items.filter((it) => match(it, q));
  const cats = [...new Set(list.map((it) => it.cat))];
  return (
    <section className="section vx vx2" id="apps" aria-labelledby="vx-title">
      <div className="wrap">
        <div className="vx2-top">
          <h2 className="vx-h2" id="vx-title">
            {t.apps.kicker} <span className="vx-count">{items.length}</span>
          </h2>
          <SearchBox q={q} setQ={setQ} />
        </div>
        {cats.map((c) => (
          <div key={c} className="vx2-group">
            <h3 className="vx2-cat">
              {c} <span>{list.filter((it) => it.cat === c).length}</span>
            </h3>
            <ul className="vx2-list">
              {list
                .filter((it) => it.cat === c)
                .map((it) => (
                  <li key={it.key}>
                    <Go it={it} className="vx2-row">
                      <Ico it={it} size="sm" />
                      <span className="vx2-text">
                        <span className="vx2-name">{it.name}</span>
                        <span className="vx2-purpose">{it.purpose}</span>
                      </span>
                      <span className="vx2-price">
                        <Sub it={it} />
                      </span>
                      <ChevronRight size={18} aria-hidden="true" className="vx2-go" />
                    </Go>
                  </li>
                ))}
            </ul>
          </div>
        ))}
        {list.length === 0 && <Empty />}
      </div>
    </section>
  );
}

/* ---------------- 3. Полки — ряды, листаются пальцем вбок ---------------- */
function V3({ items }: { items: Item[] }) {
  const { t } = useSite();
  const shelves: { title: string; list: Item[] }[] = [
    { title: 'Можно купить сейчас', list: items.filter((it) => it.status === 'sale') },
    { title: 'Скоро', list: items.filter((it) => it.status !== 'sale') },
  ];
  if (items.length > 8) {
    for (const c of [...new Set(items.map((it) => it.cat))]) {
      const list = items.filter((it) => it.cat === c);
      if (list.length > 1) shelves.push({ title: c, list });
    }
  }
  return (
    <section className="section vx vx3" id="apps" aria-labelledby="vx-title">
      <div className="wrap">
        <h2 className="vx-h2" id="vx-title">
          {t.apps.kicker} <span className="vx-count">{items.length}</span>
        </h2>
      </div>
      {shelves.map((s) => (
        <div key={s.title} className="vx3-shelf">
          <div className="wrap vx3-head">
            <h3>{s.title}</h3>
            <span>{s.list.length}</span>
          </div>
          <ul className="vx3-row">
            {s.list.map((it) => (
              <li key={it.key}>
                <Go it={it} className="vx3-card" style={{ '--c': it.color } as CSSProperties}>
                  <span className="vx3-art" aria-hidden="true">
                    <it.Icon size={44} strokeWidth={1.4} />
                  </span>
                  <span className="vx3-name">{it.name}</span>
                  <span className="vx3-sub">
                    <Sub it={it} />
                  </span>
                </Go>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

/* ---------------- 4. Поиск — большое поле и разделы ---------------- */
function V4({ items }: { items: Item[] }) {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string | null>(null);
  const cats = [...new Set(items.map((it) => it.cat))];
  const filtered = items.filter((it) => (!cat || it.cat === cat) && match(it, q));
  const browsing = !q && !cat;
  const top = items.filter((it) => it.status === 'sale').slice(0, 3);
  return (
    <section className="section vx vx4" id="apps" aria-labelledby="vx-title">
      <div className="wrap">
        <h2 className="vx-h2" id="vx-title">
          Что ищешь? <span className="vx-count">{items.length}</span>
        </h2>
        <SearchBox q={q} setQ={setQ} big />
        <ul className="vx4-cats">
          {cats.map((c) => (
            <li key={c}>
              <button type="button" aria-pressed={cat === c} onClick={() => setCat(cat === c ? null : c)}>
                {c} <span>{items.filter((it) => it.cat === c).length}</span>
              </button>
            </li>
          ))}
        </ul>
        {browsing && (
          <>
            <h3 className="vx4-h3">Популярное</h3>
            <ul className="vx4-top">
              {top.map((it) => (
                <li key={it.key}>
                  <Go it={it} className="vx4-big" style={{ '--c': it.color } as CSSProperties}>
                    <Ico it={it} size="lg" />
                    <span className="vx4-big-text">
                      <span className="vx4-name">{it.name}</span>
                      <span className="vx4-purpose">{it.purpose}</span>
                    </span>
                    <span className="vx4-price">
                      <Sub it={it} />
                    </span>
                  </Go>
                </li>
              ))}
            </ul>
            <h3 className="vx4-h3">Все приложения</h3>
          </>
        )}
        <ul className="vx4-list">
          {filtered.map((it) => (
            <li key={it.key}>
              <Go it={it} className="vx4-item">
                <Ico it={it} size="sm" />
                <span className="vx4-item-text">
                  <span className="vx4-name">{it.name}</span>
                  <span className="vx4-sub">
                    <Sub it={it} />
                  </span>
                </span>
              </Go>
            </li>
          ))}
        </ul>
        {filtered.length === 0 && <Empty />}
      </div>
    </section>
  );
}

/* ---------------- 5. Ящик — несколько значков на главной, все — в выдвижном окне ---------------- */
const DOCK = 7;
function V5({ items }: { items: Item[] }) {
  const { t } = useSite();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const shown = items.slice(0, items.length > DOCK + 1 ? DOCK : DOCK + 1);
  const rest = items.length - shown.length;
  const list = items.filter((it) => match(it, q)).sort((a, b) => a.name.localeCompare(b.name, 'en')); // латиница (наши названия) — первой
  const letters = [...new Set(list.map((it) => it.name[0].toUpperCase()))];
  return (
    <section className="section vx vx5" id="apps" aria-labelledby="vx-title">
      <div className="wrap">
        <h2 className="vx-h2" id="vx-title">
          {t.apps.kicker} <span className="vx-count">{items.length}</span>
        </h2>
        <div className="vx5-dock">
          <ul className="vx5-grid">
            {shown.map((it) => (
              <li key={it.key}>
                <Go it={it} className="vx5-app">
                  <Ico it={it} size="lg" />
                  <span className="vx5-name">{it.name}</span>
                </Go>
              </li>
            ))}
            {rest > 0 && (
              <li>
                <button type="button" className="vx5-app vx5-more" onClick={() => setOpen(true)}>
                  <span className="vx-ico vx-ico--lg vx5-plus" aria-hidden="true">
                    +{rest}
                  </span>
                  <span className="vx5-name">ещё</span>
                </button>
              </li>
            )}
          </ul>
        </div>
        <button type="button" className="btn btn--primary btn--lg btn--block vx5-all" onClick={() => setOpen(true)}>
          Все приложения · {items.length}
        </button>
      </div>
      <Sheet open={open} onClose={() => setOpen(false)} closeLabel={t.access.close} labelledBy="vx5-title" className="vx5-sheet">
        <div className="vx5-body">
          <h2 className="vx-h2" id="vx5-title">
            Все приложения <span className="vx-count">{items.length}</span>
          </h2>
          <SearchBox q={q} setQ={setQ} />
          {letters.map((l) => (
            <div key={l} className="vx5-letter">
              <h3>{l}</h3>
              <ul className="vx5-grid">
                {list
                  .filter((it) => it.name[0].toUpperCase() === l)
                  .map((it) => (
                    <li key={it.key}>
                      <Go it={it} className="vx5-app">
                        <Ico it={it} size="lg" />
                        <span className="vx5-name">{it.name}</span>
                        <span className="vx5-sub">
                          <Sub it={it} />
                        </span>
                      </Go>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
          {list.length === 0 && <Empty />}
        </div>
      </Sheet>
    </section>
  );
}

/* ---------------- общая короткая часть ---------------- */
function TryRow() {
  const { t } = useSite();
  return (
    <section className="section vx-try" id="demos" aria-labelledby="vx-try-title">
      <div className="wrap">
        <h2 className="vx-h2" id="vx-try-title">
          {t.demos.kicker}
        </h2>
        <ul className="vx-chips">
          {t.demos.items.map((it) => (
            <li key={it.id}>
              <Link to={demoHref(it.id)} className="vx-chip">
                {it.title}
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Steps() {
  const { t, openAccess } = useSite();
  const s = t.install;
  return (
    <section className="section vx-steps" id="install" aria-labelledby="vx-steps-title">
      <div className="wrap">
        <h2 className="vx-h2" id="vx-steps-title">
          {s.title}
        </h2>
        <ol className="vx-steps-row">
          {s.steps.map((st, i) => (
            <li key={st.title}>
              <span className="vx-step-num">{i + 1}</span>
              {st.title}
            </li>
          ))}
        </ol>
        <button type="button" className="btn btn--primary btn--lg btn--leather" onClick={() => openAccess()}>
          {s.cta}
        </button>
      </div>
    </section>
  );
}

/* ---------------- полоса черновика: «‹ Вариант N из 5 · имя ›» и «6 | 24» ---------------- */
function readV() {
  const fromUrl = Number(new URLSearchParams(location.search).get('v'));
  if (fromUrl >= 1 && fromUrl <= 5) return fromUrl;
  const saved = Number(localStorage.getItem('ando_draft_variant'));
  return saved >= 1 && saved <= 5 ? saved : 1;
}
function VariantBar({ v, setV, many, setMany }: { v: number; setV: (n: number) => void; many: boolean; setMany: (b: boolean) => void }) {
  return (
    <div className="vx-bar" role="group" aria-label="Черновик: варианты главной">
      <button type="button" aria-label="Предыдущий вариант" onClick={() => setV(v === 1 ? 5 : v - 1)}>
        <ChevronLeft size={18} />
      </button>
      <span className="vx-bar-name">
        Вариант {v} из 5 · <b>{NAMES[v - 1]}</b>
      </span>
      <button type="button" aria-label="Следующий вариант" onClick={() => setV(v === 5 ? 1 : v + 1)}>
        <ChevronRight size={18} />
      </button>
      <span className="vx-bar-sep" />
      <button type="button" className="vx-bar-n" aria-pressed={!many} onClick={() => setMany(false)}>
        6
      </button>
      <button type="button" className="vx-bar-n" aria-pressed={many} onClick={() => setMany(true)} title="6 настоящих + 18 примеров">
        24
      </button>
    </div>
  );
}

export default function DraftHome() {
  const [v, setVState] = useState(readV);
  const [many, setManyState] = useState(() => localStorage.getItem('ando_draft_many') === '1');
  const items = useItems(many);
  useEffect(() => {
    document.documentElement.classList.add('lux');
    // эта главная грузится отдельным куском — адрес раздела (#/apps, #/demos…) прокручиваем, когда она уже на месте
    const m = location.hash.match(/^#\/(apps|demos|install|faq)$/);
    if (m) requestAnimationFrame(() => document.getElementById(m[1])?.scrollIntoView({ block: 'start' }));
  }, []);
  const setV = (n: number) => {
    setVState(n);
    localStorage.setItem('ando_draft_variant', String(n));
    const u = new URL(location.href);
    u.searchParams.set('v', String(n));
    history.replaceState(history.state, '', u);
  };
  const setMany = (b: boolean) => {
    setManyState(b);
    localStorage.setItem('ando_draft_many', b ? '1' : '0');
  };
  const C = [V1, V2, V3, V4, V5][v - 1];
  return (
    <>
      <Hero lead={false} />
      <C items={items} key={`${v}-${many}`} />
      <TryRow />
      <Steps />
      <Faq />
      <VariantBar v={v} setV={setV} many={many} setMany={setMany} />
    </>
  );
}
