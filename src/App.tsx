import { useState } from 'react';

type Tab = 'home' | 'memory' | 'chat' | 'life' | 'more';

type ThinkNode = { label: string; detail?: string };

type Msg =
  | { id: number; kind: 'her'; time: string; text: string; action?: string }
  | { id: number; kind: 'me'; time: string; text: string }
  | { id: number; kind: 'think'; time: string; nodes: ThinkNode[] }
  | { id: number; kind: 'note'; text: string };

const TABS: { id: Tab; label: string }[] = [
  { id: 'home', label: '主页' },
  { id: 'memory', label: '记忆' },
  { id: 'chat', label: '聊天' },
  { id: 'life', label: '生活' },
  { id: 'more', label: '更多' },
];

const AUTONOMOUS = [
  { name: '允慈', time: '12:07', text: '午饭吃了没' },
  { name: '允慈', time: '10:49', text: '早上好' },
];

const DEMO: Msg[] = [
  { id: 1, kind: 'me', time: '13:29', text: '在吗' },
  {
    id: 2,
    kind: 'think',
    time: '13:30',
    nodes: [
      { label: '思考', detail: '她这时候还没睡' },
      { label: '记忆', detail: '翻了三条旧事' },
      { label: '工具', detail: '未调用' },
      { label: '正文', detail: '' },
    ],
  },
  {
    id: 3,
    kind: 'her',
    time: '13:30',
    action: '他把手机翻过来，看了一眼时间',
    text: '在。',
  },
  { id: 4, kind: 'note', text: '已写入记忆' },
  { id: 5, kind: 'me', time: '13:31', text: '你在干嘛' },
];

function stamp() {
  const d = new Date();
  const h = String(d.getHours()).padStart(2, '0');
  const m = String(d.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

function TabIcon({ id }: { id: Tab }) {
  const p = {
    width: 19,
    height: 19,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.25,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  if (id === 'home') {
    return (
      <svg {...p}>
        <path d="M3.5 11 12 3.8 20.5 11" />
        <path d="M6.6 9.8V20h10.8V9.8" />
      </svg>
    );
  }
  if (id === 'memory') {
    return (
      <svg {...p}>
        <rect x="4.5" y="4" width="15" height="16" rx="2" />
        <path d="M9 4v16" />
      </svg>
    );
  }
  if (id === 'chat') {
    return (
      <svg {...p}>
        <path d="M4 6.5h16v10.5h-8L7.5 21v-4H4z" />
      </svg>
    );
  }
  if (id === 'life') {
    return (
      <svg {...p}>
        <path d="M12 20v-7" />
        <path d="M12 13c0-3.2 2.1-5.2 5.2-5.2 0 3.2-2.1 5.2-5.2 5.2z" />
        <path d="M12 14.6c0-3.2-2.1-5.2-5.2-5.2 0 3.2 2.1 5.2 5.2 5.2z" />
      </svg>
    );
  }
  return (
    <svg {...p}>
      <path d="M12 4.6l2.2 4.9 5.3.6-4 3.5 1.1 5.2L12 16.1 7.4 18.8l1.1-5.2-4-3.5 5.3-.6z" />
    </svg>
  );
}

function TabBar({ tab, onChange }: { tab: Tab; onChange: (t: Tab) => void }) {
  return (
    <div className="tabbar">
      {TABS.map((t) => (
        <button
          key={t.id}
          className={t.id === tab ? 'tab tab-on' : 'tab'}
          onClick={() => onChange(t.id)}
        >
          <TabIcon id={t.id} />
          <span className="tab-label">{t.label}</span>
        </button>
      ))}
    </div>
  );
}

function Home({ onEnter }: { onEnter: () => void }) {
  return (
    <div className="home" onClick={onEnter}>
      <div className="splash">
        <div className="splash-text">still here.</div>
        <div className="splash-hint">点击任意空白处 · 开始对话</div>
      </div>

      <div className="recent">
        <div className="recent-title">近期自主消息</div>
        {AUTONOMOUS.map((a, i) => (
          <div className="recent-row" key={i}>
            <span className="recent-name">{a.name}</span>
            <span className="recent-text">{a.text}</span>
            <span className="recent-time">{a.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Soon({ name }: { name: string }) {
  return (
    <div className="soon">
      <div className="soon-name">{name}</div>
      <div className="soon-hint">还没做</div>
    </div>
  );
}

function Chat({ onBack }: { onBack: () => void }) {
  const [msgs, setMsgs] = useState<Msg[]>(DEMO);
  const [draft, setDraft] = useState('');
  const [open, setOpen] = useState<Record<number, boolean>>({});

  const toggle = (id: number) => setOpen((p) => ({ ...p, [id]: !p[id] }));

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    setDraft('');
    setMsgs((prev) => [...prev, { id: Date.now(), kind: 'me', time: stamp(), text }]);
    window.setTimeout(() => {
      setMsgs((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          kind: 'her',
          time: stamp(),
          action: '他抬起眼',
          text: '（还没接上模型，这句先落下。）',
        },
      ]);
    }, 400);
  };

  return (
    <div className="chat">
      <div className="chat-head">
        <button className="ghost" onClick={onBack}>
          ←
        </button>
        <span className="chat-name">允慈</span>
        <button className="ghost">＋</button>
      </div>

      <div className="chat-body">
        {msgs.map((m) => {
          if (m.kind === 'think') {
            const isOpen = !!open[m.id];
            return (
              <div className="think" key={m.id}>
                <button className="think-head" onClick={() => toggle(m.id)}>
                  <span className="caret">{isOpen ? '▾' : '▸'}</span>
                  <span className="think-title">思考</span>
                  <span className="think-time">{m.time}</span>
                </button>
                {isOpen ? (
                  <div className="think-body">
                    {m.nodes.map((n, i) => (
                      <div className="node" key={i}>
                        <span className="node-dot" />
                        <span className="node-label">{n.label}</span>
                        <span className="node-detail">{n.detail}</span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            );
          }

          if (m.kind === 'note') {
            return (
              <div className="note" key={m.id}>
                <span className="note-star">✦</span>
                <span>{m.text}</span>
              </div>
            );
          }

          const mine = m.kind === 'me';
          return (
            <div className={mine ? 'row row-me' : 'row'} key={m.id}>
              <div className="avatar" />
              <div className="bubble">
                <div className="bubble-time">{m.time}</div>
                {!mine && (m as { action?: string }).action ? (
                  <div className="action">*{(m as { action?: string }).action}*</div>
                ) : null}
                <div className="bubble-text">{m.text}</div>
              </div>
            </div>
          );
        })}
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
        <div className="composer-row">
          <span className="composer-model">允慈 · 未连接</span>
          <button className="ghost">＋</button>
          <button className="send" onClick={send}>
            ↑
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState<Tab>('home');

  return (
    <div className="app">
      <div className="page">
        {tab === 'home' ? <Home onEnter={() => setTab('chat')} /> : null}
        {tab === 'chat' ? <Chat onBack={() => setTab('home')} /> : null}
        {tab !== 'home' && tab !== 'chat' ? (
          <Soon name={TABS.find((t) => t.id === tab)!.label} />
        ) : null}
      </div>
      {tab === 'chat' ? null : <TabBar tab={tab} onChange={setTab} />}
    </div>
  );
}
