import React from 'react';

type IconName = 'hand'|'grid'|'calendar'|'clipboard'|'briefcase'|'users'|'wallet'|'settings'|'bell'|'message'|'search'|'heart'|'home'|'user'|'chevronLeft'|'chevronRight'|'star'|'clock'|'mapPin'|'whatsapp'|'menu'|'plus'|'check'|'close'|'sparkles'|'sun'|'moon'|'monitor'|'eye'|'eye-off'|'image'|'shield'|'log-out'|'nail-polish'|'brow'|'foot'|'brush';

const paths: Record<IconName, React.ReactNode> = {
  hand: <><path d="M8 12V6.5a1.5 1.5 0 0 1 3 0V11"/><path d="M11 10V5.5a1.5 1.5 0 0 1 3 0V11"/><path d="M14 10V7a1.5 1.5 0 0 1 3 0v6"/><path d="M8 11 6.7 9.8a1.5 1.5 0 0 0-2.2 2l4.2 6A5 5 0 0 0 12.8 20h2.1a4.1 4.1 0 0 0 4.1-4.1V13a1.5 1.5 0 0 0-3 0"/></>,
  grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
  calendar: <><rect x="3" y="4.5" width="18" height="17" rx="2"/><path d="M16 2.5v4M8 2.5v4M3 9h18"/></>,
  clipboard: <><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M8 9h8M8 13h8M8 17h5"/></>,
  briefcase: <><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2"/></>,
  users: <><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3.5 20c.6-3.3 2.4-5 5.5-5s4.9 1.7 5.5 5M14 15.5c2.7-.2 4.5 1.2 5 3.8"/></>,
  wallet: <><path d="M4 6.5A2.5 2.5 0 0 1 6.5 4H20v16H6.5A2.5 2.5 0 0 1 4 17.5z"/><path d="M4 7h13a2 2 0 0 1 2 2v2H16a2 2 0 0 0 0 4h3v2"/><circle cx="16.5" cy="13" r=".7" fill="currentColor" stroke="none"/></>,
  settings: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.8 1.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.1h-2.6V20a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1-1.8-1.8.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.6-1H6.3v-2.6h.1a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1 1.8-1.8.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.6V3h2.6v.1a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1 1.8 1.8-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.1v2.6H21a1.7 1.7 0 0 0-1.6 1.3z"/></>,
  bell: <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></>,
  message: <><path d="M5 5h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-4 3v-3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/><path d="M8 10h8M8 14h5"/></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
  heart: <path d="M20.8 8.9c0 5.5-8.8 10.6-8.8 10.6S3.2 14.4 3.2 8.9A4.7 4.7 0 0 1 12 6.7a4.7 4.7 0 0 1 8.8 2.2z"/>,
  home: <><path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9M9 20v-6h6v6"/></>,
  user: <><circle cx="12" cy="8" r="3.5"/><path d="M4 21c.8-4.2 3.4-6.5 8-6.5s7.2 2.3 8 6.5"/></>,
  chevronLeft: <path d="m14.5 5-7 7 7 7"/>,
  chevronRight: <path d="m9.5 5 7 7-7 7"/>,
  star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z"/>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  mapPin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.5"/></>,
  whatsapp: <path d="M20.5 11.8a8.4 8.4 0 0 1-12.6 7.3L4 20l1-3.7a8.4 8.4 0 1 1 15.5-4.5zM8.5 8.2c-.2.4-.4 1.1-.1 1.8.4 1 1.7 2.8 3.4 3.8 1.8 1 2.3.7 2.7.3l.8-.9c.2-.2.2-.5 0-.7l-1.2-.7c-.2-.1-.4-.1-.6.1l-.5.6c-.1.1-.3.1-.5 0-.6-.3-1.3-.7-1.9-1.3-.5-.5-.8-1.1-1-1.5-.1-.2-.1-.3.1-.5l.4-.5c.1-.2.1-.4 0-.6l-.6-1.3c-.1-.3-.5-.4-1-.2z"/>,
  menu: <><path d="M4 7h16M4 12h16M4 17h16"/></>,
  plus: <><path d="M12 5v14M5 12h14"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  close: <><path d="m6 6 12 12M18 6 6 18"/></>,
  'eye-off': <><path d="m3 3 18 18"/><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c6 0 9.5 7 9.5 7a16 16 0 0 1-3 3.8M6.2 6.2C3.9 7.8 2.5 12 2.5 12s3.5 7 9.5 7c1.4 0 2.6-.3 3.7-.9"/></>,
  eye: <><path d="M2.5 12s3.5-5 9.5-5 9.5 5 9.5 5-3.5 5-9.5 5-9.5-5-9.5-5z"/><circle cx="12" cy="12" r="2.5"/></>,
  image: <><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></>,
  shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z"/><path d="m9 12 2 2 4-4"/></>,
  'log-out': <><path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/></>,
  sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></>,
  moon: <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.7 8.7 0 1 0 20.5 14.2Z"/>,
  monitor: <><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></>,
  'nail-polish': <><path d="M9 3h6v4H9z"/><path d="M10 7v2H8.5A2.5 2.5 0 0 0 6 11.5v7A2.5 2.5 0 0 0 8.5 21h7a2.5 2.5 0 0 0 2.5-2.5v-7A2.5 2.5 0 0 0 15.5 9H14V7"/><path d="M9 14h6"/></>,
  brow: <><path d="M3 13c2.2-4.1 5.1-6.1 9-6.1 2.2 0 4.1.7 5.7 2.1"/><path d="M5 15.5c2-2.3 4.3-3.5 7-3.5 2.1 0 4 .7 5.8 2"/><path d="M19 8.5 21 7"/></>,
  foot: <><path d="M9.2 20.8c-2.7-.3-4.3-2.4-3.5-5.1.5-1.8 1.7-3.3 2.3-5.1.4-1.3.3-2.5.8-3.5.5-1.1 1.6-1.6 2.5-1.2 1 .4 1.3 1.5 1.1 2.8-.2 1.8-.2 3.2.8 4.1 1.2 1.1 3.4 1.6 4.1 3.3 1.1 2.8-1.2 5.2-4.2 5.1l-3.9-.4Z"/><circle cx="7.2" cy="5.3" r="1.1"/><circle cx="9.8" cy="3.5" r="1.05"/><circle cx="12.4" cy="3.2" r=".95"/><circle cx="14.7" cy="4.1" r=".85"/></>,
  brush: <><path d="m14.8 4.2 5 5-8.7 8.7-5-5z"/><path d="m6.1 12.9-2 2c-1.1 1.1-1.3 2.8-.5 4.1.8 1.3 2.4 1.7 3.7.9l2-1.2"/><path d="m14.8 4.2 2-2 5 5-2 2"/></>,
  sparkles: <><path d="m12 3 1.2 4.8L18 9l-4.8 1.2L12 15l-1.2-4.8L6 9l4.8-1.2z"/><path d="m19 15 .6 2.4L22 18l-2.4.6L19 21l-.6-2.4L16 18l2.4-.6z"/></>
};

export default function Icon({ name, size = 18, strokeWidth = 1.8, className }: { name: IconName; size?: number; strokeWidth?: number; className?: string }) {
  return <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
