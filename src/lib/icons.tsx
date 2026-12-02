import * as React from 'react';

const P: Record<string, React.ReactNode> = {
  // nav
  command: <><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>,
  shield: <><path d="M12 2l8 4v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6z"/><path d="M9 12l2 2 4-4"/></>,
  layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/></>,
  works: <><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></>,
  rupee: <><path d="M6 4h12M6 8h12M9 4c4 0 4 8 0 8h-1l6 8"/></>,
  users: <><circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-5 6-5s6 1.7 6 5"/><path d="M16 5.5a3 3 0 0 1 0 5M22 20c0-2.6-1.6-4.2-4-4.8"/></>,
  cart: <><circle cx="9" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/><path d="M3 4h2l2.2 11.2a1.5 1.5 0 0 0 1.5 1.2h7.8a1.5 1.5 0 0 0 1.47-1.18L21 8H6"/></>,
  griev: <><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></>,
  // utility
  building: <><rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2"/></>,
  mappin: <><path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z"/><circle cx="12" cy="10" r="2.6"/></>,
  map: <><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z"/><path d="M9 4v14M15 6v14"/></>,
  target: <><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></>,
  doc: <><path d="M6 2h8l4 4v16H6z"/><path d="M14 2v4h4M9 12h6M9 16h6"/></>,
  health: <><rect x="3.5" y="6" width="17" height="14" rx="2.5"/><path d="M8 6V4.5A1.5 1.5 0 0 1 9.5 3h5A1.5 1.5 0 0 1 16 4.5V6"/><path d="M12 10v6M9 13h6"/></>,
  download: <><path d="M12 3v12M7 11l5 5 5-5"/><path d="M5 21h14"/></>,
  search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/></>,
  close: <><path d="M6 6l12 12M18 6 6 18"/></>,
  chevronDown: <><path d="m6 9 6 6 6-6"/></>,
  chevronRight: <><path d="m9 6 6 6-6 6"/></>,
  arrowUpRight: <><path d="M7 17 17 7M8 7h9v9"/></>,
  arrowRight: <><path d="M5 12h14M13 6l6 6-6 6"/></>,
  filter: <><path d="M3 5h18l-7 8v6l-4 2v-8L3 5Z"/></>,
  check: <><path d="m5 12 5 5 9-11"/></>,
  alert: <><path d="M12 3 2 20h20L12 3Z"/><path d="M12 10v5M12 18h.01"/></>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  bolt: <><path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z"/></>,
  spark: <><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/></>,
  pie: <><path d="M12 3v9l7.5 4.5"/><path d="M21 12a9 9 0 1 1-9-9"/></>,
  list: <><path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/></>,
  link: <><path d="M10 13a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1-1"/></>,
};
export type IconName = keyof typeof P;

export function Icon({ name, size = 20, className = '', strokeWidth = 1.8 }: { name: string; size?: number; className?: string; strokeWidth?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {P[name] ?? null}
    </svg>
  );
}

/** Chandrapur DMF placeholder emblem — mountain + ascending bars in a ring (minerals + monitoring).
 *  Swap for the official Chandrapur DMF Trust / Government of Maharashtra emblem when supplied. */
export function DmfMark({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 44 44" aria-label="Chandrapur DMF" role="img">
      <circle cx="22" cy="22" r="21" fill="#144a9c" stroke="#b6d3fb" strokeWidth="2" />
      <path d="M9 30 L17 18 L23 26 L29 17 L35 30 Z" fill="#ffffff" />
      <circle cx="22" cy="13" r="2" fill="#ffffff" />
      <rect x="13" y="31" width="3.4" height="4" rx="1" fill="#b6d3fb" />
      <rect x="20.3" y="29" width="3.4" height="6" rx="1" fill="#b6d3fb" />
      <rect x="27.6" y="27" width="3.4" height="8" rx="1" fill="#b6d3fb" />
    </svg>
  );
}
