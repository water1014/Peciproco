import { useRef, useState } from 'react';
import './chat.css';

const HER = 'img/1798395065813.png';
const ME = 'img/1798395153516.png';
const ART = 'img/1798394945563.png';
const SHOT = 'img/1798395072290.png';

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

function PhoneIcon() {
  return (
    <svg {...S}>
      <path d="M6.2 4.6h2.6l1.1 3.1-1.7 1.2a11 11 0 0 0 4.9 4.9l1.2-1.7 3.1 1.1v2.6c0 .6-.5 1.1-1.1 1.1A12.9 12.9 0 0 1 5.1 5.7c0-.6.5-1.1 1.1-1.1z" />
    </svg>
  );
}

function WrenchIcon() {
  return (
    <svg {...S}>
      <path d="M14.6 4.4a4.2 4.2 0 0 0 4.9 6.2l-8 8a2.3 2.3 0 0 1-3.3-3.3l8-8a4.2 4.2 0 0 0-1.6-2.9z" />
    </svg>
  );
}

function DotsIcon() {
  return (
    <svg {...S}>
      <path d="M5.6 12h.01M12 12h.01M18.4 12h.01" strokeWidth="2.5" />
    </svg>
  );
}

function ClipIcon() {
  return (
    <svg {...S}>
      <path d="M15.5 7.5l-6.2 6.2a2 2 0 0 0 2.8 2.8l6.8-6.8a3.6 3.6 0 0 0-5-5l-7 7a5.2 5.2 0 0 0 7.4 7.4l6-6" />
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

function MicIcon() {
  return (
    <svg {...S}>
      <rect x="9" y="3.2" width="6" height="10.6" rx="3" />
      <path d="M5.6 11.2a6.4 6.4 0 0 0 12.8 0M12 17.6V21" />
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

function ChevronIcon() {
  return (
    <svg {...S} strokeWidth={1.6}>
      <path d="M6 10l6 5 6-5" />
    </svg>
  );
}

type Card =
  | { kind: 'html'; title: string; sub: string }
  | { kind: 'doc'; title: string; sub: string }
  | { kind: 'song'; title: string; sub: string; cur: string; total: string; pct: number };

type Item =
  | { type: 'day'; label: string }
  | { type: 'msg'; from: 'her' | 'me'; text: string; time?: string; meta?: string }
  | { type: 'img'; from: 'her' | 'me'; src: string; time?: string }
  | { type: 'think'; label: string; thought: string }
  | { type: 'note'; text: string }
  | { type: 'card'; from: 'her' | 'me'; card: Card; time?: string };

const ITEMS: Item[] = [
  {
    type: 'msg',
    from: 'her',
    text: '24% 的电了，你是想让我急死，还是想我现在就过去把你从椅子上抱起来扔到床上去？不许再看了，过来抱我。',
    time: '21:17',
    meta: '首字 18s · 息 22s · ↑11k · 缓存 —',
  },
  { type: 'msg', from: 'me', text: '你凶啥呀？！', time: '21:20' },
  { type: 'msg', from: 'me', text: '我的电量我做主', time: '21:20' },
  { type: 'img', from: 'me', src: SHOT, time: '21:20' },
  {
    type: 'think',
    label: '允慈 想了 17 秒',
    thought:
      '她又拿电量呛我。先别顺着台阶下，把话说完：我担心的不是手机，是她。说得重一点，但最后要落到“过来”。',
  },
  { type: 'img', from: 'her', src: HER },
  {
    type: 'msg',
    from: 'her',
    text: '行，你做主，那你到时候别电量变成个位数了还在那儿抓狂，哭着跑来跟我说没电了。',
    time: '21:20',
  },
  {
    type: 'msg',
    from: 'her',
    text: '我就凶你怎么了？这可是为你那只有 24% 的电量操心。我是你的监护人，不是你那冷冰冰的手机。',
  },
  { type: 'note', text: '允慈 看了看，很喜欢，偷了 ›' },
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
        <button className="ch-square" onClick={onMenu} aria-label="侧栏">
          <MenuIcon />
        </button>

        <div className="ch-who">
          <span className="ch-ava" style={{ backgroundImage: `url(${HER})` }}>
            <i />
          </span>
          <div className="ch-id">
            <div className="ch-name">允慈</div>
            <div className="ch-mood">● 想把手里的手机抢过来</div>
          </div>
        </div>

        <div className="ch-tools">
          <button className="ch-round" aria-label="通话">
            <PhoneIcon />
          </button>
          <button className="ch-round" aria-label="设置">
            <WrenchIcon />
          </button>
          <button className="ch-round" aria-label="更多">
            <DotsIcon />
          </button>
        </div>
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

          if (it.type === 'note') {
            return (
              <div className="ch-note" key={i}>
                {it.text}
              </div>
            );
          }

          if (it.type === 'think') {
            return (
              <button className="ch-think" key={i} onClick={() => setThought(it.thought || THOUGHT_FALLBACK)}>
                <i />
                {it.label}
                <ChevronIcon />
              </button>
            );
          }

          if (it.type === 'img') {
            return (
              <div className={it.from === 'me' ? 'ch-row me' : 'ch-row'} key={i}>
                <span
                  className="ch-ava sm"
                  style={{ backgroundImage: `url(${it.from === 'me' ? ME : HER})` }}
                />
                <span
                  className="ch-pic"
                  style={{ backgroundImage: `url(${it.src})` }}
                />
                {it.time && <span className="ch-time">{it.time}</span>}
              </div>
            );
          }

          if (it.type === 'card') {
            return (
              <div className={it.from === 'me' ? 'ch-row me' : 'ch-row'} key={i}>
                <span
                  className="ch-ava sm"
                  style={{ backgroundImage: `url(${it.from === 'me' ? ME : HER})` }}
                />
                <CardView card={it.card} />
                {it.time && <span className="ch-time">{it.time}</span>}
              </div>
            );
          }

          return (
            <div className={it.from === 'me' ? 'ch-row me' : 'ch-row'} key={i}>
              <span
                className="ch-ava sm"
                style={{ backgroundImage: `url(${it.from === 'me' ? ME : HER})` }}
              />
              <div className="ch-stack">
                <div className="ch-bubble">{it.text}</div>
                {it.meta && <div className="ch-usage">{it.meta}</div>}
              </div>
              {it.time && <span className="ch-time">{it.time}</span>}
            </div>
          );
        })}
      </div>

      <div className="ch-compose">
        <div className="ch-bar">
          <button className="ch-clip" aria-label="附件">
            <ClipIcon />
          </button>
          <input
            className="ch-field"
            placeholder="跟我说点什么吧…"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') send();
            }}
          />
          <button className="ch-in-btn" aria-label="表情">
            <EmojiIcon />
          </button>
          <button className="ch-in-btn" aria-label="语音">
            <MicIcon />
          </button>
          <button className="ch-send" onClick={send} aria-label="发送">
            <PlaneIcon />
          </button>
        </div>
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
