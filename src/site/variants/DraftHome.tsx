import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  ArrowRight, Bell, BookOpen, Box, Calendar, Camera, ChevronLeft, ChevronRight, Cloud, Download, FlaskConical, Gamepad2, Image,
  KeyRound, Mail, Map, Mic, Music2, Search, Shield, ShieldCheck, Sparkles, Star, Wallet, Wand2, Wifi,
} from 'lucide-react';
import type { AppId, SiteAppId } from '../../types';
import { APPS, APP_STATUS, SITE_APP_IDS, isOnSale, type AppStatus } from '../copy';
import { Link, useSite } from '../context';
import { APP_ICON, Icon } from '../icons';
import { Hero } from '../Hero';
import { Demos, Faq } from '../Home';
import { MemberCard, Price } from '../parts';
import { Sheet } from '../Sheet';
import { appHref } from '../router';
import './variants.css';

/*
 * ЧЕРНОВИК (только сборка VITE_DRAFT=1, на ando.uz не попадает).
 * 06.12, раунд 1: пять способов показать каталог; владелец выбрал 4 («Поиск») и 5 («Ящик»).
 * 06.12, раунд 2 — его слова: «понравился 4 и 5 варианты, улучши эти два… способ показа приложений понравился, однако сайт
 * кажется пустым, ты убрал весь текст, много белого пустого фона, улучши и покажи 4 варианта, по два на каждого».
 * Поэтому: под шторой снова абзац и «Без Root · Android 8+ · Stars»; цветные витрины приложений в продаже (суть, три главных
 * умения, цена, кнопки); «Почему ANDO»; демо-карточки; три шага с иконками; вопросы. Текста больше, чем в раунде 1, но
 * короткими блоками, и фон почти везде занят цветом или карточками.
 *   4а — Поиск + витрина     4б — Поиск + разделы     5а — Ящик + телефон     5б — Ящик + карусель
 * Полоса «N из 4» и «6 | 24» (24 = 6 настоящих + 18 «Пример N») — только здесь.
 */

type Item = {
  key: string;
  app?: SiteAppId;
  name: string;
  purpose: string;
  price: string;
  status: AppStatus;
  color: string;
  accent: string;
  Icon: LucideIcon;
  cat: string;
  words: string;
};

const COLOR: Record<SiteAppId, string> = {
  andogram: '#23395d', andusta: '#7a2c3a', andeo: '#7a4a1f', andoload: '#0f4c4a', andovizor: '#2b2725', andonfc: '#2b2760',
};
const ACCENT: Record<SiteAppId, string> = {
  andogram: '#8fd0ff', andusta: '#c6f25a', andeo: '#f4b04a', andoload: '#6ee0c8', andovizor: '#ff7a70', andonfc: '#c4b5fd',
};
const CAT: Record<SiteAppId, string> = {
  andogram: 'Общение', andusta: 'Общение', andeo: 'Видео и музыка', andoload: 'Видео и музыка', andovizor: 'Запись', andonfc: 'Инструменты',
};
const CAT_ICON: Record<string, LucideIcon> = {
  Общение: Mail, 'Видео и музыка': Music2, Запись: Camera, Инструменты: Wand2, Безопасность: Shield, Фото: Image,
};
const WORDS: Record<SiteAppId, string> = {
  andogram: 'telegram телеграм мессенджер чаты', andusta: 'instagram инстаграм сторис', andeo: 'плеер видео музыка сейф',
  andoload: 'скачать загрузка видео звук', andovizor: 'запись экрана камера диктофон', andonfc: 'nfc метки',
};
const EX_ICONS: LucideIcon[] = [Sparkles, Camera, Shield, Music2, Image, Wand2, Gamepad2, Cloud, Mail, Map, Wallet, BookOpen, Mic, Bell, Calendar, KeyRound, Wifi, Box];
const EX_COLORS = ['#3f5a40', '#5a3f5e', '#55592c', '#2f4858', '#5c3d2e', '#3d3d5c'];
const EX_CATS = ['Общение', 'Видео и музыка', 'Запись', 'Инструменты', 'Безопасность', 'Фото'];
const NAMES = ['4а · Поиск + витрина', '4б · Поиск + разделы', '5а · Ящик + телефон', '5б · Ящик + карусель'];

function useItems(many: boolean): Item[] {
  const { lang } = useSite();
  return useMemo(() => {
    const real: Item[] = SITE_APP_IDS.map((id) => {
      const a = APPS[id][lang];
      return { key: id, app: id, name: a.name, purpose: a.platform, price: a.price, status: APP_STATUS[id], color: COLOR[id], accent: ACCENT[id], Icon: APP_ICON[id], cat: CAT[id], words: WORDS[id] };
    });
    if (!many) return real;
    const ex: Item[] = Array.from({ length: 18 }, (_, i) => ({
      key: `ex${i}`,
      name: `Пример ${i + 7}`,
      purpose: 'место для будущего приложения',
      price: i % 3 === 0 ? '500 ★' : '',
      status: (['sale', 'dev', 'plan'] as const)[i % 3],
      color: EX_COLORS[i % EX_COLORS.length],
      accent: '#eee6d4',
      Icon: EX_ICONS[i % EX_ICONS.length],
      cat: EX_CATS[(i + 1) % EX_CATS.length],
      words: '',
    }));
    return [...real, ...ex];
  }, [lang, many]);
}

const match = (it: Item, q: string) => !q || `${it.name} ${it.purpose} ${it.cat} ${it.words}`.toLowerCase().includes(q.trim().toLowerCase());
const cssVars = (it: Item) => ({ '--c': it.color, '--a': it.accent }) as CSSProperties;

function Sub({ it }: { it: Item }) {
  const { t } = useSite();
  return it.status === 'sale' ? <Price value={it.price} /> : <span className="vx-status">{t.apps.status[it.status]}</span>;
}

function Ico({ it, size = 'md' }: { it: Item; size?: 'sm' | 'md' | 'lg' }) {
  const px = size === 'lg' ? 34 : size === 'sm' ? 20 : 26;
  return (
    <span className={`vx-ico vx-ico--${size}`} style={cssVars(it)} aria-hidden="true">
      <it.Icon size={px} strokeWidth={1.6} />
    </span>
  );
}

/** Настоящее приложение — ссылка на его страницу; «Пример» — просто картинка. Цвет приложения (--c, --a) — на самой ссылке. */
function Go({ it, className, children, style }: { it: Item; className: string; children: ReactNode; style?: CSSProperties }) {
  return it.app ? (
    <Link to={appHref(it.app)} className={className} style={style}>
      {children}
    </Link>
  ) : (
    <span className={`${className} is-example`} style={style} title="Пример — такого приложения нет">
      {children}
    </span>
  );
}

function SearchBox({ q, setQ, big, placeholder }: { q: string; setQ: (v: string) => void; big?: boolean; placeholder?: string }) {
  const { t } = useSite();
  return (
    <label className={`vx-search${big ? ' vx-search--big' : ''}`}>
      <Search size={big ? 22 : 18} aria-hidden="true" />
      <input type="search" value={q} placeholder={placeholder ?? t.apps.search} aria-label={t.apps.search} onChange={(e) => setQ(e.target.value)} />
    </label>
  );
}

function Empty() {
  const { t } = useSite();
  return <p className="vx-empty">{t.apps.empty}</p>;
}

function Kicker({ children, light }: { children: ReactNode; light?: boolean }) {
  return <p className={`vx-kicker${light ? ' vx-kicker--light' : ''}`}>{children}</p>;
}

/* =========================================================================================================
 * Общие блоки
 * ========================================================================================================= */

/** Витрина приложения в продаже: цветная полоса — карта, суть, три умения, цена и кнопки. */
function Showcase({ items, title }: { items: Item[]; title?: boolean }) {
  const { t, lang, openAccess } = useSite();
  const sale = items.filter((it) => it.app && it.status === 'sale');
  return (
    <section className="vx-show" aria-label="Приложения в продаже">
      {title && (
        <div className="wrap vx-show-head">
          <Kicker>В продаже</Kicker>
          <h2 className="vx-h2">Готово к установке</h2>
        </div>
      )}
      {sale.map((it, i) => {
        const a = APPS[it.app!][lang];
        return (
          <article key={it.key} className={`vx-band${i % 2 ? ' vx-band--flip' : ''}`} style={cssVars(it)}>
            <div className="wrap vx-band-in">
              <div className="vx-band-card">
                <MemberCard app={it.app!} num={SITE_APP_IDS.indexOf(it.app!) + 1} />
              </div>
              <div className="vx-band-text">
                <p className="vx-band-kicker">
                  {a.name} · {a.platform}
                </p>
                <h3 className="vx-band-title">{a.tagline}</h3>
                <ul className="vx-band-points">
                  {a.top.slice(0, 3).map((f) => (
                    <li key={f.id}>
                      <span className="vx-band-ico">
                        <Icon name={f.icon} size={18} />
                      </span>
                      {f.title}
                    </li>
                  ))}
                </ul>
                <div className="vx-band-actions">
                  {isOnSale(it.app!) && (
                    <button type="button" className="btn btn--lg vx-band-buy" onClick={() => openAccess(it.app as AppId)}>
                      {t.apps.buy} · <Price value={a.price} />
                    </button>
                  )}
                  <Link to={appHref(it.app!)} className="vx-band-more">
                    {t.apps.details}
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </section>
  );
}

/** «Скоро в ANDO» — приложения в разработке и в планах. */
function SoonRow({ items }: { items: Item[] }) {
  const { lang } = useSite();
  const soon = items.filter((it) => it.status !== 'sale').slice(0, 9);
  return (
    <section className="section vx-soon" aria-labelledby="vx-soon-title">
      <div className="wrap">
        <Kicker>Скоро в ANDO</Kicker>
        <h2 className="vx-h2" id="vx-soon-title">
          Мы уже делаем
        </h2>
        <ul className="vx-soon-list">
          {soon.map((it) => (
            <li key={it.key}>
              <Go it={it} className="vx-soon-card" style={cssVars(it)}>
                <Ico it={it} size="md" />
                <span className="vx-soon-name">{it.name}</span>
                <span className="vx-soon-tag">{it.app ? APPS[it.app][lang].tagline : it.purpose}</span>
                <Sub it={it} />
              </Go>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const WHY: { Icon: LucideIcon; title: string; text: string }[] = [
  { Icon: Star, title: 'Платишь один раз', text: 'Никаких подписок: купил — пользуешься.' },
  { Icon: ShieldCheck, title: 'Без Root', text: 'Ставится рядом с обычными приложениями.' },
  { Icon: FlaskConical, title: 'Проверь до покупки', text: 'Живые демо прямо в браузере.' },
  { Icon: Download, title: 'Файл — от нас', text: 'Бот пришлёт приложение сразу после оплаты.' },
];
function Why({ dark }: { dark?: boolean }) {
  return (
    <section className={`section vx-why${dark ? ' vx-why--dark' : ''}`} aria-labelledby="vx-why-title">
      <div className="wrap">
        <Kicker light={dark}>Почему ANDO</Kicker>
        <h2 className="vx-h2" id="vx-why-title">
          Твой телефон — твои правила
        </h2>
        <ul className="vx-why-grid">
          {WHY.map((w) => (
            <li key={w.title}>
              <span className="vx-why-ico">
                <w.Icon size={24} strokeWidth={1.6} aria-hidden="true" />
              </span>
              <b>{w.title}</b>
              <span>{w.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Numbers({ items }: { items: Item[] }) {
  const sale = items.filter((it) => it.status === 'sale').length;
  const nums = [
    [String(items.length), 'приложений в ANDO'],
    [String(sale), 'уже в продаже'],
    ['1', 'оплата — навсегда'],
    ['0', 'подписок'],
  ];
  return (
    <section className="vx-nums" aria-label="ANDO в цифрах">
      <ul className="wrap vx-nums-row">
        {nums.map(([n, l]) => (
          <li key={l}>
            <b>{n}</b>
            <span>{l}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

const STEP_ICONS: LucideIcon[] = [Star, Download, KeyRound];
const STEP_LINES = ['Звёзды Telegram в боте @Andouzbot', 'Бот пришлёт файл — открой его', 'Код из бота — и приложение твоё'];
function Steps() {
  const { t, openAccess } = useSite();
  const s = t.install;
  return (
    <section className="section vx-steps" id="install" aria-labelledby="vx-steps-title">
      <div className="wrap">
        <Kicker>{s.kicker}</Kicker>
        <h2 className="vx-h2" id="vx-steps-title">
          {s.title}
        </h2>
        <ol className="vx-steps-row">
          {s.steps.map((st, i) => {
            const I = STEP_ICONS[i];
            return (
              <li key={st.title}>
                <span className="vx-step-ico">
                  <I size={22} strokeWidth={1.6} aria-hidden="true" />
                  <i>{i + 1}</i>
                </span>
                <span className="vx-step-text">
                  <b>{st.title}</b>
                  <span>{STEP_LINES[i]}</span>
                </span>
              </li>
            );
          })}
        </ol>
        <button type="button" className="btn btn--primary btn--lg btn--leather" onClick={() => openAccess()}>
          {s.cta}
        </button>
      </div>
    </section>
  );
}

/* =========================================================================================================
 * 4. Поиск
 * ========================================================================================================= */

/** Поле поиска + разделы чипами + «Популярное» большими карточками + все приложения (4а). */
function SearchChips({ items }: { items: Item[] }) {
  const { lang } = useSite();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string | null>(null);
  const cats = [...new Set(items.map((it) => it.cat))];
  const filtered = items.filter((it) => (!cat || it.cat === cat) && match(it, q));
  const browsing = !q && !cat;
  const top = items.filter((it) => it.app && it.status === 'sale').slice(0, 3);
  return (
    <section className="section vx vx4 vx4--dark" id="apps" aria-labelledby="vx-title">
      <div className="wrap">
        <Kicker light>Каталог · {items.length}</Kicker>
        <h2 className="vx-h2" id="vx-title">
          Что ищешь?
        </h2>
        <SearchBox q={q} setQ={setQ} big placeholder="Telegram, видео, запись…" />
        <ul className="vx4-cats">
          {cats.map((c) => {
            const CI = CAT_ICON[c] ?? Box;
            return (
              <li key={c}>
                <button type="button" aria-pressed={cat === c} onClick={() => setCat(cat === c ? null : c)}>
                  <CI size={16} aria-hidden="true" /> {c} <span>{items.filter((it) => it.cat === c).length}</span>
                </button>
              </li>
            );
          })}
        </ul>
        {browsing && (
          <>
            <h3 className="vx4-h3">Популярное</h3>
            <ul className="vx4-top">
              {top.map((it) => (
                <li key={it.key}>
                  <Go it={it} className="vx4-big" style={cssVars(it)}>
                    <Ico it={it} size="lg" />
                    <span className="vx4-big-text">
                      <span className="vx4-name">{it.name}</span>
                      <span className="vx4-purpose">{APPS[it.app!][lang].tagline}</span>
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

/** Поле поиска + большие плитки разделов со значками приложений внутри + список (4б). */
function SearchTiles({ items }: { items: Item[] }) {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string | null>(null);
  const cats = [...new Set(items.map((it) => it.cat))];
  const filtered = items.filter((it) => (!cat || it.cat === cat) && match(it, q));
  return (
    <section className="section vx vx4 vx4b" id="apps" aria-labelledby="vx-title">
      <div className="wrap">
        <Kicker>Каталог · {items.length}</Kicker>
        <h2 className="vx-h2" id="vx-title">
          Найди своё
        </h2>
        <SearchBox q={q} setQ={setQ} big placeholder="Telegram, видео, запись…" />
        <ul className="vx4b-tiles">
          {cats.map((c) => {
            const inCat = items.filter((it) => it.cat === c);
            const CI = CAT_ICON[c] ?? Box;
            return (
              <li key={c}>
                <button type="button" className="vx4b-tile" aria-pressed={cat === c} onClick={() => setCat(cat === c ? null : c)}>
                  <span className="vx4b-tile-top">
                    <CI size={22} strokeWidth={1.6} aria-hidden="true" />
                    <span>{inCat.length}</span>
                  </span>
                  <b>{c}</b>
                  <span className="vx4b-mini">
                    {inCat.slice(0, 4).map((it) => (
                      <Ico key={it.key} it={it} size="sm" />
                    ))}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <h3 className="vx4-h3">{cat ?? (q ? 'Найдено' : 'Все приложения')}</h3>
        <ul className="vx4-list vx4b-list">
          {filtered.map((it) => (
            <li key={it.key}>
              <Go it={it} className="vx4-item">
                <Ico it={it} size="md" />
                <span className="vx4-item-text">
                  <span className="vx4-name">{it.name}</span>
                  <span className="vx4-sub">{it.purpose}</span>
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

/** «Выбор ANDO» — одно приложение крупно: карта, суть, пять главных умений, цена (4б). */
function Featured() {
  const { t, lang, openAccess } = useSite();
  const id: AppId = 'andeo';
  const a = APPS[id][lang];
  return (
    <section className="section vx-feat" style={{ '--c': COLOR[id], '--a': ACCENT[id] } as CSSProperties} aria-labelledby="vx-feat-title">
      <div className="wrap vx-feat-in">
        <div>
          <Kicker light>Выбор ANDO</Kicker>
          <h2 className="vx-h2" id="vx-feat-title">
            {a.name} — {a.tagline.toLowerCase()}
          </h2>
          <p className="vx-feat-lead">{a.lead}</p>
          <ul className="vx-feat-points">
            {a.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <div className="vx-band-actions">
            <button type="button" className="btn btn--lg vx-band-buy" onClick={() => openAccess(id)}>
              {t.apps.buy} · <Price value={a.price} />
            </button>
            <Link to={appHref(id)} className="vx-band-more">
              {t.apps.details}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <div className="vx-feat-card">
          <MemberCard app={id} num={SITE_APP_IDS.indexOf(id) + 1} big />
        </div>
      </div>
    </section>
  );
}

/* =========================================================================================================
 * 5. Ящик
 * ========================================================================================================= */

function Drawer({ items, open, onClose }: { items: Item[]; open: boolean; onClose: () => void }) {
  const { t } = useSite();
  const [q, setQ] = useState('');
  const list = items.filter((it) => match(it, q)).sort((a, b) => a.name.localeCompare(b.name, 'en'));
  const letters = [...new Set(list.map((it) => it.name[0].toUpperCase()))];
  return (
    <Sheet open={open} onClose={onClose} closeLabel={t.access.close} labelledBy="vx5-title" className="vx5-sheet">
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
  );
}

function DockGrid({ items, onOpen, max = 7 }: { items: Item[]; onOpen: () => void; max?: number }) {
  const shown = items.slice(0, items.length > max + 1 ? max : max + 1);
  const rest = items.length - shown.length;
  return (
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
          <button type="button" className="vx5-app vx5-more" onClick={onOpen}>
            <span className="vx-ico vx-ico--lg vx5-plus" aria-hidden="true">
              +{rest}
            </span>
            <span className="vx5-name">ещё</span>
          </button>
        </li>
      )}
    </ul>
  );
}

/** 5а: «Всё — в одном телефоне» — нарисованный телефон с экраном значков; на компьютере слева текст. */
function PhoneDock({ items }: { items: Item[] }) {
  const { t } = useSite();
  const [open, setOpen] = useState(false);
  const sale = items.filter((it) => it.status === 'sale').length;
  return (
    <section className="section vx vx5a" id="apps" aria-labelledby="vx-title">
      <div className="wrap vx5a-in">
        <div className="vx5a-text">
          <Kicker light>Каталог · {items.length}</Kicker>
          <h2 className="vx-h2" id="vx-title">
            Всё — в одном телефоне
          </h2>
          <p className="vx5a-lead">
            {sale} уже можно поставить, остальные — в работе. Нажми на значок — откроется всё о приложении.
          </p>
          <ul className="vx5a-trust">
            {t.hero.trust.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
        <div className="vx5a-phone">
          <div className="vx5a-screen">
            <div className="vx5a-status">
              <span>9:41</span>
              <span>ANDO</span>
            </div>
            <DockGrid items={items} onOpen={() => setOpen(true)} max={11} />
            <button type="button" className="vx5a-all" onClick={() => setOpen(true)}>
              Все приложения · {items.length}
            </button>
          </div>
        </div>
      </div>
      <Drawer items={items} open={open} onClose={() => setOpen(false)} />
    </section>
  );
}

/** 5б: ящик значков + карусель больших цветных карточек всех приложений. */
function DockCarousel({ items }: { items: Item[] }) {
  const { t, lang } = useSite();
  const [open, setOpen] = useState(false);
  const real = items.filter((it) => it.app);
  return (
    <section className="section vx vx5" id="apps" aria-labelledby="vx-title">
      <div className="wrap">
        <Kicker>Каталог · {items.length}</Kicker>
        <h2 className="vx-h2" id="vx-title">
          Приложения ANDO
        </h2>
        <div className="vx5-dock">
          <DockGrid items={items} onOpen={() => setOpen(true)} />
        </div>
        <button type="button" className="btn btn--primary btn--lg btn--block vx5-all" onClick={() => setOpen(true)}>
          Все приложения · {items.length}
        </button>
        <h3 className="vx4-h3 vx5b-h3">Листай — каждое крупно</h3>
      </div>
      <ul className="vx5b-row" aria-label="Приложения крупно">
        {real.map((it) => {
          const a = APPS[it.app!][lang];
          return (
            <li key={it.key}>
              <Go it={it} className="vx5b-card" style={cssVars(it)}>
                <span className="vx5b-top">
                  <Ico it={it} size="md" />
                  <span className="vx5b-price">
                    <Sub it={it} />
                  </span>
                </span>
                <span className="vx5b-name">{a.name}</span>
                <span className="vx5b-tag">{a.tagline}</span>
                <span className="vx5b-points">
                  {a.top.slice(0, 3).map((f) => (
                    <span key={f.id}>
                      <Icon name={f.icon} size={15} />
                      {f.title}
                    </span>
                  ))}
                </span>
                <span className="vx5b-go">
                  {t.apps.details} <ArrowRight size={15} aria-hidden="true" />
                </span>
              </Go>
            </li>
          );
        })}
      </ul>
      <Drawer items={items} open={open} onClose={() => setOpen(false)} />
    </section>
  );
}

/* =========================================================================================================
 * Полоса черновика и сборка вариантов
 * ========================================================================================================= */

function readV() {
  const fromUrl = Number(new URLSearchParams(location.search).get('v'));
  if (fromUrl >= 1 && fromUrl <= 4) return fromUrl;
  const saved = Number(localStorage.getItem('ando_draft_variant2'));
  return saved >= 1 && saved <= 4 ? saved : 1;
}
function VariantBar({ v, setV, many, setMany }: { v: number; setV: (n: number) => void; many: boolean; setMany: (b: boolean) => void }) {
  return (
    <div className="vx-bar" role="group" aria-label="Черновик: варианты главной">
      <button type="button" aria-label="Предыдущий вариант" onClick={() => setV(v === 1 ? 4 : v - 1)}>
        <ChevronLeft size={18} />
      </button>
      <span className="vx-bar-name">
        {v} из 4 · <b>{NAMES[v - 1]}</b>
      </span>
      <button type="button" aria-label="Следующий вариант" onClick={() => setV(v === 4 ? 1 : v + 1)}>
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
    localStorage.setItem('ando_draft_variant2', String(n));
    const u = new URL(location.href);
    u.searchParams.set('v', String(n));
    history.replaceState(history.state, '', u);
  };
  const setMany = (b: boolean) => {
    setManyState(b);
    localStorage.setItem('ando_draft_many', b ? '1' : '0');
  };
  const k = `${v}-${many}`;
  return (
    <>
      <Hero fill />
      {v === 1 && (
        <>
          <SearchChips items={items} key={k} />
          <Showcase items={items} title />
          <SoonRow items={items} />
          <Why />
          <Demos />
          <Steps />
        </>
      )}
      {v === 2 && (
        <>
          <SearchTiles items={items} key={k} />
          <Featured />
          <Demos />
          <Why />
          <Steps />
        </>
      )}
      {v === 3 && (
        <>
          <PhoneDock items={items} key={k} />
          <Showcase items={items} />
          <Why />
          <Demos />
          <Steps />
        </>
      )}
      {v === 4 && (
        <>
          <DockCarousel items={items} key={k} />
          <Numbers items={items} />
          <Demos />
          <Why dark />
          <Steps />
        </>
      )}
      <Faq />
      <VariantBar v={v} setV={setV} many={many} setMany={setMany} />
    </>
  );
}
