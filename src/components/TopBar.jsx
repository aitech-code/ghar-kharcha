/** Back arrow and language switch. `back` is a page name, or empty for the first page. */
export default function TopBar({ v, back }) {
  return (
    <div className="top-bar">
      <a href={`#/${back}`} aria-label={v.backL}>
        <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" style={{ transform: `scaleX(${v.mir})` }}>
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </a>
      <button type="button" onClick={v.flip}>{v.other}</button>
    </div>
  );
}
