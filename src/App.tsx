import { useState } from 'react';

type Tab = 'chat' | 'diary' | 'aerie' | 'dream' | 'settings';

type Line = { id: number; from: 'me' | 'her'; text: string };

const TABS: { id: Tab; label: string }[] = [
  { id: 'chat', label: '聊天' },
  { id: 'diary', label: '日记' },
  { id: 'aerie', label: '巢' },
  { id: 'dream', label: '梦' },
  { id: 'settings', label: '设置' },
];

const MENU = ['瞬间', '一起', '他的角落', '纪念物', '日历', '衣橱', '通知', '用量'];

function TabIcon({ id }: { id: Tab }) {
  const s = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.3,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  if (id === 'chat') {
    return (
      <svg {...s}>
        <path d="M4 6.5h16v10.5h-8L7.5 21v-4H4z" />
      </svg>
    );
  }
  if (id === 'diary') {
    return (
      <svg {...s}>
        <rect x="5" y="4" width="14" height="16" rx="2" />
        <path d="M9 4v16" />
      </svg>
    );
  }
  if (id === 'aerie') {
    return (
      <svg {...s}>
        <path d="M3.5 11 12 3.8 20.5 11" />
        <path d="M6.6 9.8V20h10.8V9.8" />
      </svg>
    );
  }
  if (id === 'dream') {
    return (
      <svg {...s}>
        <path d="M16.5 14.2A6.8 6.8 0 0 1 9.8 7.5c0-1 .2-2 .7-2.8A7 7 0 1 0 17.3 14c-.3.1-.6.2-.8.2z" />
      </svg>
    );
  }
  return (
    <svg {...s}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" />
    </svg>
  );
}

function ToolIcon({ kind }: { kind: 'clip' | 'smile' | 'cloud' | 'mic' }) {
  const s = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.4,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  if (kind === 'clip') {
    return (
      <svg {...s}>
        <path d="M20 11.5 12.5 19a4.5 4.5 0 0 1-6.4-6.4L13.7 5a3 3 0 0 1 4.2 4.2L10.6 16.4a1.5 1.5 0 0 1-2.1-2.1L15 7.8" />
      </svg>
    );
  }
  if (kind === 'smile') {
    return (
      <svg {...s}>
        <circle cx="12" cy="12" r="8" />
        <path d="M9 14.5c.9 1 1.9 1.5 3 1.5s2.1-.5 3-1.5" />
        <circle cx="9.6" cy="10" r="0.9" />
        <circle cx="14.4" cy="10" r="0.9" />
      </svg>
    );
  }
  if (kind === 'cloud') {
    return (
      <svg {...s}>
        <path d="M7.5 18a4 4 0 0 1-.3-8 5.5 5.5 0 0 1 10.5 1.4A3.5 3.5 0 0 1 17 18z" />
      </svg>
    );
  }
  return (
    <svg {...s}>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5.5 11a6.5 6.5 0 0 0 13 0" />
      <path d="M12 17.5V21" />
    </svg>
  );
}

function Chat() {
  const [lines, setLines] = useState<Line[]>([{ id: 1, from: 'her', text: '在。' }]);
  const [draft, setDraft] = useState('');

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
      <div className="chat-body">
        {lines.map((l) => (
          <div key={l.id} className={l.from === 'me' ? 'row me' : 'row her'}>
            {l.from === 'her' ? <div className="av" /> : null}
            <div className="bubble">{l.text}</div>
            {l.from === 'me' ? <div className="av av-me" /> : null}
          </div>
        ))}
        <div className="meta">允慈 · 入 0 出 0</div>
      </div>

      <div className="composer">
        <input
          className="compose-input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="别已读不回"
          onKeyDown={(e) => {
            if (e.key === 'Enter') send();
          }}
        />
        <div className="compose-row">
          <button className="compose-ico" onClick={send}>
            <ToolIcon kind="clip" />
          </button>
          <button className="compose-ico">
            <ToolIcon kind="smile" />
          </button>
          <button className="compose-ico">
            <ToolIcon kind="cloud" />
          </button>
          <span className="compose-spacer" />
          <span className="chip">未连接 ⌄</span>
          <button className="compose-ico">
            <ToolIcon kind="mic" />
          </button>
        </div>
      </div>
    </div>
  );
}

function Soon({ label }: { label: string }) {
  return (
    <div className="soon">
      <div className="soon-name">{label}</div>
      <div className="soon-hint">还没做</div>
    </div>
  );
}

function Drawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  return (
    <>
      <div className="scrim" onClick={onClose} />
      <aside className="drawer">
        <div className="drawer-avatar" />
        <div className="drawer-name">允慈 &amp; 淼淼</div>
        <div className="drawer-path">
          ~/peciproco · <span className="dot-on" /> online
        </div>

        <nav className="drawer-menu">
          {MENU.map((m) => (
            <button className="menu-item" key={m}>
              <span className="menu-ico">◇</span>
              <span className="menu-label">{m}</span>
              <span className="menu-chev">›</span>
            </button>
          ))}
        </nav>
      </aside>
    </>
  );
}

export default function App() {
  const [tab, setTab] = useState<Tab>('chat');
  const [drawer, setDrawer] = useState(false);
  const title = TABS.find((t) => t.id === tab)!.label;

  return (
    <div className="app">
      <header className="top">
        <button className="top-btn" onClick={() => setDrawer(true)}>
          ☰
        </button>
        <span className="top-title">{tab === 'chat' ? '允慈' : title}</span>
        <button className="top-btn">⌕</button>
        <button className="top-btn">⋯</button>
      </header>

      {tab === 'chat' ? <Chat /> : <Soon label={title} />}

      <div className="tabbar">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={t.id === tab ? 'tb on' : 'tb'}
            onClick={() => setTab(t.id)}
          >
            <TabIcon id={t.id} />
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      <Drawer open={drawer} onClose={() => setDrawer(false)} />
    </div>
  );
}
