import { useRef, useState } from 'react';

type AppId =
  | 'chat'
  | 'album'
  | 'music'
  | 'diary'
  | 'mail'
  | 'calendar'
  | 'memory'
  | 'settings';

type AppItem = { id: AppId; label: string };

const APPS: AppItem[] = [
  { id: 'chat', label: '聊天' },
  { id: 'album', label: '相册' },
  { id: 'music', label: '音乐' },
  { id: 'diary', label: '日记' },
  { id: 'mail', label: '信箱' },
  { id: 'calendar', label: '日历' },
  { id: 'memory', label: '记忆' },
  { id: 'settings', label: '设置' },
];

const DOCK: AppId[] = ['chat', 'music', 'album', 'settings'];

function findApp(id: AppId) {
  return APPS.find((a) => a.id === id)!;
}

function AppIcon({ id }: { id: AppId }) {
  const s = { viewBox: '0 0 24 24' };

  if (id === 'chat') {
    return (
      <svg {...s}>
        <path d="M4 6.5h16v10.5h-8L7.5 21v-4H4z" />
      </svg>
    );
  }
  if (id === 'album') {
    return (
      <svg {...s}>
        <rect x="4" y="5" width="16" height="14" rx="3" />
        <circle cx="9" cy="10" r="1.4" />
        <path d="M5 17l5-5 4 4 3-2 3 3" />
      </svg>
    );
  }
  if (id === 'music') {
    return (
      <svg {...s}>
        <path d="M9 18V7l9-2v11" />
        <circle cx="7" cy="18" r="2.2" />
        <circle cx="16" cy="16" r="2.2" />
      </svg>
    );
  }
  if (id === 'diary') {
    return (
      <svg {...s}>
        <rect x="5" y="4" width="14" height="16" rx="2" />
        <path d="M9 4v16" />
        <path d="M12 9h5M12 13h5" />
      </svg>
    );
  }
  if (id === 'mail') {
    return (
      <svg {...s}>
        <rect x="3.5" y="6" width="17" height="12" rx="2.5" />
        <path d="M4 8l8 5.5L20 8" />
      </svg>
    );
  }
  if (id === 'calendar') {
    return (
      <svg {...s}>
        <rect x="4" y="5.5" width="16" height="14" rx="3" />
        <path d="M8 3.5v4M16 3.5v4M4 10h16" />
      </svg>
    );
  }
  if (id === 'memory') {
    return (
      <svg {...s}>
        <path d="M6 4h9l4 4v12H6z" />
        <path d="M9 13h6M9 17h4" />
      </svg>
    );
  }
  return (
    <svg {...s}>
      <path d="M4 8h16M4 16h16" />
      <circle cx="9" cy="8" r="2" />
      <circle cx="15" cy="16" r="2" />
    </svg>
  );
}

type Line = { id: number; from: 'me' | 'her'; text: string };

function Chat() {
  const [lines, setLines] = useState<Line[]>([{ id: 1, from: 'her', text: '在。' }]);
  const [draft, setDraft] = useState('');
  const boxRef = useRef<HTMLDivElement | null>(null);

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    setDraft('');
    setLines((p) => [...p, { id: Date.now(), from: 'me', text }]);
    window.setTimeout(() => {
      setLines((p) => [...p, { id: Date.now() + 1, from: 'her', text: '（还没接上模型）' }]);
    }, 400);
  };

  return (
    <div className="chat">
      <div className="chat-body" ref={boxRef}>
        {lines.map((l) => (
          <div key={l.id} className={l.from === 'me' ? 'bubble me' : 'bubble her'}>
            {l.text}
          </div>
        ))}
      </div>

      <div className="composer">
        <input
          className="composer-input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="说点什么"
          onKeyDown={(e) => {
            if (e.key === 'Enter') send();
          }}
        />
        <button className="composer-send" onClick={send}>
          ↑
        </button>
      </div>
    </div>
  );
}

function Desktop({ onOpen }: { onOpen: (id: AppId) => void }) {
  return (
    <div className="home-screen">
      <div className="desktop-viewport">
        <div className="desktop-track">
          <div className="desktop-page">
            {APPS.map((a) => (
              <button className="app" key={a.id} onClick={() => onOpen(a.id)}>
                <span className="app-icon">
                  <span className="glyph">
                    <AppIcon id={a.id} />
                  </span>
                </span>
                <span className="app-label">{a.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="pagination-bar">
        <span className="dot active" />
        <span className="dot" />
      </div>

      <div className="dock-wrapper">
        <div className="dock">
          {DOCK.map((id) => (
            <div className="dock-slot" key={id}>
              <button className="app" onClick={() => onOpen(id)}>
                <span className="app-icon">
                  <span className="glyph">
                    <AppIcon id={id} />
                  </span>
                </span>
                <span className="app-label">{findApp(id).label}</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function AppScreen({ id, onBack }: { id: AppId; onBack: () => void }) {
  const app = findApp(id);
  return (
    <div className="app-screen">
      <div className="app-head">
        <button className="app-back" onClick={onBack}>
          ←
        </button>
        <span className="app-title">{app.label}</span>
      </div>

      {id === 'chat' ? (
        <Chat />
      ) : (
        <div className="app-body">
          <span className="app-todo">还没做</span>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [open, setOpen] = useState<AppId | null>(null);

  return (
    <div className="phone">
      <div
        className="wallpaper"
        style={{ backgroundImage: 'url(img/1798395065813.png)' }}
      />

      <Desktop onOpen={setOpen} />

      {open ? <AppScreen id={open} onBack={() => setOpen(null)} /> : null}
    </div>
  );
}
