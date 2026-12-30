import { useRef, useState } from 'react';
import './chat.css';

const HER = 'img/1798395065813.png';
const ME = 'img/1798395153516.png';
const ART = 'img/1798394945563.png';

const S = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

function BackIcon() {
  return (
    <svg {...S} strokeWidth={2.1}>
      <path d="M14.6 5.8L8.4 12l6.2 6.2" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg {...S}>
      <path d="M6.2 4.6h2.6l1.1 3.1-1.7 1.2a11 11 0 0 0 4.9 4.9l1.2-1.7 3.1 1.1v2.6c0 .6-.5 1.1-1.1 1.1A12.9 12.9 0 0 1 5.1 5.7c0-.6.5-1.1 1.1-1.1z" />
    </svg>
  );
}

function VideoIcon() {
  return (
    <svg {...S}>
      <rect x="4.2" y="7" width="9.8" height="10" rx="2.2" />
      <path d="M14 11l4.6-2.6v7.2L14 13z" />
    </svg>
  );
}

function DotsIcon() {
  return (
    <svg {...S}>
      <path d="M5.6 12h.01M12 12h.01M18.4 12h.01" strokeWidth="2.6" />
    </svg>
  );
}

function MicIcon() {
  return (
    <svg {...S}>
      <rect x="9" y="3.2" width="6" height="10.6" rx="3" />
      <path d="M5.6 11.2a6.4 6.4 0 0 0 12.8 0M12 17.6V21" />
    </svg>
  );
}

function EmojiIcon() {
  return (
    <svg {...S}>
      <circle cx="12" cy="12" r="7.8" />
      <path d="M9.3 10.2h.01M14.7 10.2h.01M8.9 14.1c.9 1.2 1.9 1.7 3.1 1.7s2.3-.5 3.1-1.7" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg {...S}>
      <path d="M12 5.5v13M5.5 12h13" />
    </svg>
  );
}

function CloudIcon() {
  return (
    <svg {...S} strokeWidth={1.5}>
      <path d="M7.5 18.5h9.2a3.3 3.3 0 0 0 .3-6.6 5 5 0 0 0-9.5-1.3A3.6 3.6 0 0 0 7.5 18.5z" />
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
  { type: 'msg', from: 'me', text: '铺上了，上面盖了一层很淡的米白，字还能看清' },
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
          <span className="ch-art" style={{ backgroundImage: `url(${ART})` }} />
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
      <span className="ch-card-ico">{card.kind === 'html' ? '<>' : '≡'}</span>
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
        <button className="ch-head-btn" onClick={onMenu} aria-label="侧栏">
          <BackIcon />
        </button>
        <div className="ch-who">
          <div className="ch-name">允慈</div>
          <div className="ch-status">● 在线</div>
        </div>
        <div className="ch-tools">
          <button className="ch-head-btn" aria-label="语音通话">
            <PhoneIcon />
          </button>
          <button className="ch-head-btn" aria-label="视频通话">
            <VideoIcon />
          </button>
          <button className="ch-head-btn" aria-label="更多">
            <DotsIcon />
          </button>
        </div>
      </header>

      <div className="ch-body" ref={body}>
        {items.map((it, i) => {
          if (it.type === 'day') {
            return (
              <div className="ch-day" key={i}>
                <span>{it.label}</span>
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
              <div className={it.from === 'me' ? 'ch-row me' : 'ch-row'} key={i}>
                <span
                  className="ch-face"
                  style={{ backgroundImage: `url(${it.from === 'me' ? ME : HER})` }}
                />
                <CardView card={it.card} />
              </div>
            );
          }

          return (
            <div className={it.from === 'me' ? 'ch-row me' : 'ch-row'} key={i}>
              <span
                className="ch-face"
                style={{ backgroundImage: `url(${it.from === 'me' ? ME : HER})` }}
              />
              <div className="ch-bubble">{it.text}</div>
            </div>
          );
        })}
      </div>

      <div className="ch-compose">
        <button className="ch-round" aria-label="语音">
          <MicIcon />
        </button>
        <div className="ch-entry">
          <input
            className="ch-field"
            placeholder="发消息…"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') send();
            }}
          />
          <button className="ch-in-btn" aria-label="表情">
            <EmojiIcon />
          </button>
        </div>
        <button className="ch-round" onClick={send} aria-label="发送">
          <PlusIcon />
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
