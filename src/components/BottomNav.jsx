const LINKS = [
  ['Rooms', 'M4 11l8-7 8 7v9h-5v-6H9v6H4z'],
  ['Cost', 'M4 5h16v4H4zM4 10h16v4H4zM4 15h16v4H4zM12 5v4M8 10v4M15 10v4M12 15v4'],
  ['Fit', 'M12 4v16M5 20h14M5 8l7-2 7-2M2.5 14l2.5-6 2.5 6zM16.5 10l2.5-6 2.5 6z'],
  ['Pay', 'M4 19h4v-4h4v-4h4V7h4'],
  ['Send', 'M4 12l16-8-6 16-3-7z'],
];

/** The menu at the bottom of the cost pages. */
export default function BottomNav({ v, current }) {
  return (
    <nav className="bottom-nav" aria-label={v.navL}>
      {LINKS.map(([page, icon]) => (
        <a key={page} href={`#/${page}`} aria-current={page === current ? 'page' : undefined}>
          <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d={icon} />
          </svg>
          <span style={{ lineHeight: v.nlh }}>{v['n' + page]}</span>
        </a>
      ))}
    </nav>
  );
}
