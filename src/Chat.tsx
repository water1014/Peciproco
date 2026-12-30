import { useRef, useState } from 'react';
import './chat.css';

const S = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

function MenuIcon() {
  return (
    <svg {...S} strokeWidth={1.9}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

function DotsIcon() {
  return (
    <svg {...S}>
      <path d="M5.6 12h.01M12 12h.01M18.4 12h.01" strokeWidth="2.4" />
    </svg>
  );
}

function CloudIcon() {
  return (
    <svg {...S} strokeWidth={1.3}>
      <path d="M7.5 18.5h9.2a3.3 3.3 0 0 0 .3-6.6 5 5 0 0 0-9.5-1.3A3.6 3.6 0 0 0 7.5 18.5z" />
    </svg>
  );
}

function PlaneIcon() {
  return (
    <svg {...S} strokeWidth={1.6}>
      <path d="M4 12l15-7-4.4 15-3.6-5.6z" />
      <path d="M11 14.4L19 5" />
    </svg>
  );
}

type Card =
  | { kind: 'html'; title: string; sub: string }
  | { kind: 'doc'; title: string; sub: string }
  | { kind: 'song'; title: string; sub: string; cur: string; total: string; pct: number };

type Item =
  | { type: 'day'; label: string }
  | { type: 'stamp'; label: string; thought?: string }
  | { type: 'msg'; from: 'her' | 'me'; text: string }
  | { type: 'card'; from: 'her' | 'me'; card: Card };

const ITEMS: Item[] = [
  { type: 'day', label: '今天 00:12' },
  { type: 'msg', from: 'her', text: '壁纸铺上了？' },
  { type: 'msg', from: 'me', text: '铺上了。上面盖了一层很淡的米白，字还能看清' },
  { type: 'msg', from: 'her', text: '淡一点没关系。' },
  {
    type: 'card',
    from: 'her',
    card: { kind: 'html', title: 'Peciproco 首页 · 草图', sub: 'Code · HTML' },
  },
  { type: 'msg', from: 'me', text: '这是你画的那张？' },
  { type: 'msg', from: 'her', text: '嗯。留着。' },
  {
    type: 'stamp',
    label: '00:58',
    thought:
      '她问起壁纸，是在确认我都记着。先应付一句，不多说。云朵她看得见，自然会点开。',
  },
  {
    type: 'card',
    from: 'her',
    card: {
      kind: 'song',
      title: 'Medicine',
      sub: 'Daughter · The Wild Youth EP',
      cur: '0:04',
      total: '4:19',
      pct: 4,
    },
  },
  { type: 'msg', from: 'me', text: '这首好听' },
  { type: 'msg', from: 'her', text: '听到就记住。' },
  {
    type: 'card',
    from: 'her',
    card: { kind: 'doc', title: '改完了.docx', sub: 'DOCX · 1.5 MB' },
  },
  { type: 'msg', from: 'me', text: '收得到吗' },
  { type: 'msg', from: 'her', text: '收得到。' },
];

const THOUGHT_FALLBACK = '她在问聊天页的事。先不急着表态，看她还想说什么。';

function CardView({ card }: { card: Card }) {
  if (card.kind === 'song') {
    return (
      <div className="ch-card ch-song">
        <div className="ch-card-row">
          <span className="ch-card-text">
            <span className="ch-card-name">{card.title}</span>
            <span className="ch-card-meta">{card.sub}</span>
          </span>
          <span className="ch-card-btn">▮▮</span>
        </div>
        <div className="ch-song-bar">
          <span className="ch-card-meta">{card.cur}</span>
          <span className="ch-line">
            <i style={{ width: `${card.pct}%` }} />
          </span>
          <span className="ch-card-meta">{card.total}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="ch-card">
      <span className="ch-card-text">
        <span className="ch-card-name">{card.title}</span>
        <span className="ch-card-meta">{card.sub}</span>
      </span>
    </div>
  );
}

export default function Chat({ onMenu }: { onMenu: () => void }) {
  const [thought, setThought] = useState<string | null>(null);
  const [items, setItems] = useState<Item[]>(ITEMS);
  const [text, setText] = useState('');
  const body = useRef<HTMLDivElement>(null);

  const send = () => {
    const v = text.trim();
    if (!v) return;
    setItems((list) => [...list, { type: 'msg', from: 'me', text: v }]);
    setText('');
    requestAnimationFrame(() => {
      const el = body.current;
      if (el) el.scrollTop = el.scrollHeight;
    });
  };

  return (
    <div className="chat">
      <header className="ch-head">
        <button className="ch-ic" onClick={onMenu} aria-label="侧栏">
          <MenuIcon />
        </button>
        <div className="ch-title">允慈</div>
        <button className="ch-ic" aria-label="更多">
          <DotsIcon />
        </button>
      </header>

      <div className="ch-body" ref={body}>
        {items.map((it, i) => {
          if (it.type === 'day') {
            return (
              <div className="ch-day" key={i}>
                {it.label}
              </div>
            );
          }

          if (it.type === 'stamp') {
            return (
              <div className="ch-stamp" key={i}>
                <span>{it.label}</span>
                {it.thought ? (
                  <button
                    className="ch-cloud-btn"
                    onClick={() => setThought(it.thought || THOUGHT_FALLBACK)}
                    aria-label="thought"
                  >
                    <CloudIcon />
                  </button>
                ) : null}
              </div>
            );
          }

          if (it.type === 'card') {
            return (
              <div className={it.from === 'me' ? 'ch-card-wrap me' : 'ch-card-wrap'} key={i}>
                <CardView card={it.card} />
              </div>
            );
          }

          return (
            <p className={it.from === 'me' ? 'ch-msg me' : 'ch-msg her'} key={i}>
              {it.text}
            </p>
          );
        })}
      </div>

      <div className="ch-compose">
        <input
          className="ch-field"
          placeholder="写点什么…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') send();
          }}
        />
        <button className="ch-send" onClick={send} aria-label="发送">
          <PlaneIcon />
        </button>
      </div>

      {thought !== null && (
        <>
          <div className="ch-sheet-scrim" onClick={() => setThought(null)} />
          <section className="ch-sheet">
            <div className="ch-sheet-handle" />
            <div className="ch-sheet-title">Thought process</div>
            <p className="ch-sheet-text">{thought}</p>
          </section>
        </>
      )}
    </div>
  );
}
