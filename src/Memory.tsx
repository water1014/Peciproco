import './memory.css';

function MenuIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.1}
      strokeLinecap="round"
    >
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

export default function Memory({ onMenu }: { onMenu: () => void }) {
  return (
    <div className="mem">
      <iframe className="mem-frame" src="memory/book.html" title="永恒之书" />
      <button className="mem-menu" onClick={onMenu} aria-label="侧栏">
        <MenuIcon />
      </button>
    </div>
  );
}
