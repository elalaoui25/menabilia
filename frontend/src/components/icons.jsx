const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

export function IconDashboard(props) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="12.5" r="8.5" />
      <path d="M12 12.5 15.8 8.2" />
      <circle cx="12" cy="12.5" r="1.3" fill="currentColor" stroke="none" />
      <path d="M8.5 6.5 9.3 7.6M15.5 6.5 14.7 7.6M5.5 12.5h1.7M16.8 12.5h1.7" />
    </svg>
  );
}

export function IconPersonnel(props) {
  return (
    <svg {...base} {...props}>
      <rect x="6" y="3.5" width="12" height="17" rx="2.5" />
      <path d="M9.5 3.5V2.7a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v.8" />
      <circle cx="12" cy="10" r="2.2" />
      <path d="M8.7 16.2c.6-1.7 1.9-2.6 3.3-2.6s2.7.9 3.3 2.6" />
    </svg>
  );
}

export function IconUsine(props) {
  return (
    <svg {...base} {...props}>
      <path d="M3 21V10l5 3.5V10l5 3.5V10l6 4v7H3Z" />
      <path d="M7 21v-4M12 21v-4M17 21v-4" />
    </svg>
  );
}

export function IconDepot(props) {
  return (
    <svg {...base} {...props}>
      <path d="M3 9.5 12 4l9 5.5V20a1 1 0 0 1-1 1h-4v-6H8v6H4a1 1 0 0 1-1-1V9.5Z" />
    </svg>
  );
}

export function IconClient(props) {
  return (
    <svg {...base} {...props}>
      <circle cx="9" cy="8" r="3.25" />
      <path d="M3.5 20c.7-3.2 3-5 5.5-5s4.8 1.8 5.5 5" />
      <circle cx="17" cy="8.5" r="2.5" />
      <path d="M15.7 12.3c2.1.2 3.9 1.9 4.5 4.7" />
    </svg>
  );
}

export function IconAdministration(props) {
  return (
    <svg {...base} {...props}>
      <path d="M12 3.5 5 6v5.2c0 4.4 3 7.7 7 9.3 4-1.6 7-4.9 7-9.3V6l-7-2.5Z" />
      <path d="m9.25 12 1.9 1.9 3.6-3.9" />
    </svg>
  );
}

export function IconSav(props) {
  return (
    <svg {...base} {...props}>
      <path d="M4 13v-1a8 8 0 0 1 16 0v1" />
      <rect x="2.5" y="13" width="4" height="6" rx="1.5" />
      <rect x="17.5" y="13" width="4" height="6" rx="1.5" />
      <path d="M20 19.5a4 4 0 0 1-4 3.5h-2.2" />
    </svg>
  );
}

export const MODULE_ICONS = {
  USINE: IconUsine,
  DEPOT: IconDepot,
  CLIENT: IconClient,
  ADMINISTRATION: IconAdministration,
  SAV: IconSav,
};

export function IconHome(props) {
  return (
    <svg {...base} {...props}>
      <path d="m4 11 8-6.5L20 11" />
      <path d="M6 9.5V19a1 1 0 0 0 1 1h3v-5h4v5h3a1 1 0 0 0 1-1V9.5" />
    </svg>
  );
}

export function IconChevronRight(props) {
  return (
    <svg {...base} {...props}>
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}

export function IconMenu(props) {
  return (
    <svg {...base} {...props}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

export function IconSearch(props) {
  return (
    <svg {...base} {...props}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m20 20-4.3-4.3" />
    </svg>
  );
}

export function IconExpand(props) {
  return (
    <svg {...base} {...props}>
      <path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" />
    </svg>
  );
}

export function IconGlobe(props) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.4 2.3 3.7 5.3 3.7 8.5s-1.3 6.2-3.7 8.5c-2.4-2.3-3.7-5.3-3.7-8.5S9.6 5.8 12 3.5Z" />
    </svg>
  );
}

export function IconBell(props) {
  return (
    <svg {...base} {...props}>
      <path d="M6 10a6 6 0 1 1 12 0c0 4 1.5 5.5 1.5 5.5H4.5S6 14 6 10Z" />
      <path d="M10 19a2 2 0 0 0 4 0" />
    </svg>
  );
}

export function IconMail(props) {
  return (
    <svg {...base} {...props}>
      <rect x="3" y="5.5" width="18" height="13" rx="2" />
      <path d="m3.5 6.5 8.5 6.5 8.5-6.5" />
    </svg>
  );
}
