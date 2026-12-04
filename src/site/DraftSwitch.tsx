import { useEffect, useState } from 'react';

/** Only on the draft address (built with VITE_DRAFT=1): «Сейчас | Дорого» — the owner compares the current look
 *  with the new one (lux.css) on the same page. The choice is remembered. Never part of the production build. */
export function DraftSwitch() {
  const [lux, setLux] = useState(() => localStorage.getItem('ando_draft_look') !== 'now');
  useEffect(() => {
    document.documentElement.classList.toggle('lux', lux);
    localStorage.setItem('ando_draft_look', lux ? 'lux' : 'now');
  }, [lux]);
  const btn = (on: boolean, label: string) => (
    <button
      type="button"
      onClick={() => setLux(on)}
      aria-pressed={lux === on}
      style={{
        minHeight: 32, padding: '4px 12px', border: 0, borderRadius: 999, font: '600 12px/1 Jost, sans-serif', letterSpacing: '0.04em',
        background: lux === on ? '#b08d57' : 'transparent', color: lux === on ? '#17120a' : '#eee6d4', cursor: 'pointer',
      }}
    >
      {label}
    </button>
  );
  return (
    <div
      role="group"
      aria-label="Черновик: вид сайта"
      style={{
        position: 'fixed', top: 'calc(var(--topbar-h) + 8px)', left: 8, zIndex: 120, display: 'flex', gap: 2, padding: 3,
        borderRadius: 999, background: 'rgba(24, 58, 44, 0.92)', boxShadow: '0 6px 18px -8px rgba(0,0,0,.5)',
      }}
    >
      {btn(false, 'Сейчас')}
      {btn(true, 'Дорого')}
    </div>
  );
}
