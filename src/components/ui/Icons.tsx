/** İnce çizgili, sade ikon seti — 24px ızgara, 1.25px çizgi */
type P = { className?: string };
const base = { width: 24, height: 24, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.25, "aria-hidden": true } as const;

export const SearchIcon = (p: P) => (
  <svg {...base} {...p}><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 21 21" /></svg>
);
export const HeartIcon = (p: P) => (
  <svg {...base} {...p}><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20Z" /></svg>
);
export const BagIcon = (p: P) => (
  <svg {...base} {...p}><path d="M4.5 8h15l-1 12.5h-13z" /><path d="M8.5 8V6.5a3.5 3.5 0 0 1 7 0V8" /></svg>
);
export const MenuIcon = (p: P) => (
  <svg {...base} {...p}><path d="M3 8h18M3 16h18" /></svg>
);
export const CloseIcon = (p: P) => (
  <svg {...base} {...p}><path d="m5 5 14 14M19 5 5 19" /></svg>
);
export const ArrowRight = (p: P) => (
  <svg {...base} width={18} height={18} {...p}><path d="M3 12h17M14 6l6 6-6 6" /></svg>
);
export const ArrowLeft = (p: P) => (
  <svg {...base} width={18} height={18} {...p}><path d="M21 12H4M10 6l-6 6 6 6" /></svg>
);
export const UserIcon = (p: P) => (
  <svg {...base} {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21c1.2-4 4.2-6 8-6s6.8 2 8 6" /></svg>
);
