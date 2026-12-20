import type { SVGProps } from 'react';

const base = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: false } as const;
type P = SVGProps<SVGSVGElement>;

export const IconCheck = (p: P) => (<svg {...base} {...p}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>);
export const IconAlert = (p: P) => (<svg {...base} {...p}><path d="M12 4 2.8 19.5h18.4L12 4Z" /><path d="M12 10v4.5M12 17.4v.1" /></svg>);
export const IconClock = (p: P) => (<svg {...base} {...p}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>);
export const IconInfo = (p: P) => (<svg {...base} {...p}><circle cx="12" cy="12" r="8.5" /><path d="M12 11v5M12 7.8v.1" /></svg>);
export const IconHome = (p: P) => (<svg {...base} {...p}><path d="M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4v-5.5H9V20H5a1 1 0 0 1-1-1v-7.5Z" /></svg>);
export const IconUsers = (p: P) => (<svg {...base} {...p}><circle cx="9" cy="8.5" r="3.2" /><path d="M3.5 19c.5-3 2.7-4.7 5.5-4.7s5 1.7 5.5 4.7" /><path d="M16 5.6a3 3 0 0 1 0 5.8M17.5 14.5c1.7.6 2.7 2 3 4.5" /></svg>);
export const IconCalendar = (p: P) => (<svg {...base} {...p}><rect x="3.5" y="5" width="17" height="15" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>);
export const IconShield = (p: P) => (<svg {...base} {...p}><path d="M12 3.5 5 6v5.5c0 4.2 2.8 7.4 7 9 4.2-1.6 7-4.8 7-9V6l-7-2.5Z" /><path d="m9 12 2.2 2.2L15.5 10" /></svg>);
export const IconBriefcase = (p: P) => (<svg {...base} {...p}><rect x="3.5" y="7.5" width="17" height="12" rx="2.5" /><path d="M9 7.5V6a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 6v1.5M3.5 13h17" /></svg>);
export const IconSun = (p: P) => (<svg {...base} {...p}><circle cx="12" cy="12" r="4" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" /></svg>);
export const IconMoon = (p: P) => (<svg {...base} {...p}><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" /></svg>);
export const IconWhatsapp = (p: P) => (<svg {...base} {...p}><path d="M4 20l1.2-4.1A8 8 0 1 1 8.2 19L4 20Z" /><path d="M9.2 9c.2 2.4 2.6 4.8 5.6 5.6l1-1.4-2-1-.9.8c-.9-.4-1.7-1.2-2.1-2.1l.8-.9-1-2L9.2 9Z" /></svg>);
export const IconTrash = (p: P) => (<svg {...base} {...p}><path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.8 12.5h9.4L17.5 7M10 11v5M14 11v5" /></svg>);
export const IconClose = (p: P) => (<svg {...base} {...p}><path d="m6 6 12 12M18 6 6 18" /></svg>);
export const IconPlus = (p: P) => (<svg {...base} {...p}><path d="M12 5v14M5 12h14" /></svg>);
export const IconEdit = (p: P) => (<svg {...base} {...p}><path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3Z" /><path d="m13.5 8.5 3 3" /></svg>);
export const IconSearch = (p: P) => (<svg {...base} {...p}><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></svg>);
export const IconFile = (p: P) => (<svg {...base} {...p}><path d="M7 3.5h6.5L18 8v11.5a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1Z" /><path d="M13.5 3.5V8H18M9 13h6M9 16.5h4" /></svg>);
export const IconArrowLeft = (p: P) => (<svg {...base} {...p}><path d="M19 12H5M11 6l-6 6 6 6" /></svg>);
export const IconArrowRight = (p: P) => (<svg {...base} {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>);
export const IconBuilding = (p: P) => (<svg {...base} {...p}><path d="M5 20V5.5A1.5 1.5 0 0 1 6.5 4h7A1.5 1.5 0 0 1 15 5.5V20M15 9h3.5A1.5 1.5 0 0 1 20 10.5V20M3.5 20h17M8.5 8h3M8.5 12h3M8.5 16h3" /></svg>);
export const IconLock = (p: P) => (<svg {...base} {...p}><rect x="5" y="10.5" width="14" height="9.5" rx="2.5" /><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" /></svg>);

export const IconBell = (p: P) => (<svg {...base} {...p}><path d="M6 16.5V11a6 6 0 1 1 12 0v5.5l1.5 2h-15L6 16.5Z" /><path d="M10 20.5a2.2 2.2 0 0 0 4 0" /></svg>);
export const IconHelmet = (p: P) => (<svg {...base} {...p}><path d="M4.5 16.5C4.5 10.5 7.7 6.5 12 6.5s7.5 4 7.5 10" /><path d="M10.5 6.5v5M13.5 6.5v5M3 16.5h18v2.5H3z" /></svg>);
export const IconChart = (p: P) => (<svg {...base} {...p}><path d="M4 20V4M4 20h16" /><path d="M8 16v-4M12.5 16V8M17 16v-6.5" /></svg>);
export const IconClipboard = (p: P) => (<svg {...base} {...p}><rect x="5" y="4.5" width="14" height="16" rx="2.5" /><path d="M9 4.5h6v2.5H9zM8.5 12l1.8 1.8L14 10M8.5 17h7" /></svg>);
export const IconPen = (p: P) => (<svg {...base} {...p}><path d="M3.5 18.5c2.5 0 3-5 5-5.5s1.5 3 3.5 2.5 2-6 4.5-6" /><path d="M3.5 21h17" /></svg>);
export const IconPulse = (p: P) => (<svg {...base} {...p}><path d="M3 12h4l2.2-5 4 11 2.3-6H21" /></svg>);
export const IconGrid = (p: P) => (<svg {...base} {...p}><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></svg>);
export const IconBox = (p: P) => (<svg {...base} {...p}><path d="M12 3.5 20 7.5v9L12 20.5 4 16.5v-9l8-4Z" /><path d="m4 7.5 8 4 8-4M12 11.5v9" /></svg>);
export const IconStamp = (p: P) => (<svg {...base} {...p}><path d="M9 4.5h6l-.8 6H9.8L9 4.5Z" /><path d="M6 13.5h12a1.5 1.5 0 0 1 1.5 1.5v1.5h-15V15A1.5 1.5 0 0 1 6 13.5ZM5 20h14" /></svg>);
export const IconPhone = (p: P) => (<svg {...base} {...p}><rect x="7" y="3" width="10" height="18" rx="2.5" /><path d="M11 18h2" /></svg>);
export const IconX = (p: P) => (<svg {...base} {...p}><path d="m7 7 10 10M17 7 7 17" /></svg>);
