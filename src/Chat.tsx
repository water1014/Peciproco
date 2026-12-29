import { useState } from 'react';
import './chat.css';

const HER = 'img/1798395065813.png';
const ME = 'img/1798395153516.png';
const ART = 'img/1798394945563.png';

const S = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.9,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

function MenuIcon() {
  return (
    <svg {...S}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

function NoteIcon() {
  return (
    <svg {...S}>
      <rect x="5" y="3.5" width="14" height="17" rx="3.5" />
      <path d="M9 9h6M9 13h6M9 17h3.5" />
    </svg>
  );
}

function CheckSquareIcon() {
  return (
    <svg {...S}>
      <rect x="4" y="4" width="16" height="16" rx="4.5" />
      <path d="M8.6 12.2l2.4 2.4 4.5-5" />
    </svg>
  );
}

function DotsIcon() {
  return (
    <svg {...S}>
      <path d="M5.5 12h.01M12 12h.01M18.5 12h.01" strokeWidth="2.6" />
    </svg>
  );
}

function CloudIcon() {
  return (
    <svg {...S}>
      <path d="M7.5 18.5h9.2a3.3 3.3 0 0 0 .3-6.6 5 5 0 0 0-9.5-1.3A3.6 3.6 0 0 0 7.5 18.5z" />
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

function MicIcon() {
  return (
    <svg {...S}>
      <rect x="9" y="3.2" width="6" height="10.6" rx="3" />
      <path d="M5.6 11.2a6.4 6.4 0 0 0 12.8 0M12 17.6V21" />
    </svg>
  );
}

function UpIcon() {
  return (
    <svg {...S} strokeWidth={2.2}>
      <path d="M12 19V5.5M6 11.5L12 5.5l6 6" />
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
  { type: 'day', label: '今天 · 00:12' },
  { type: 'stamp', label: '12/30 00:12:41' },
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
    label: '12/30 00:58:02',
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

const THOUGHT_FALLBACK =
  '她在问聊天页的事。先不急着表态，看她还想说什么。';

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
          <span className="ch-card-btn">∥</span>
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
      <span className="ch-card-ico">{card.kind === 'html' ? '<>' : '▤'}</span>
      <span className="ch-card-text">
        <span className="ch-card-name">{card.title}</span>
        <span className="ch-card-meta">{card.sub}</span>
      </span>
    </div>
  );
}

export default function Chat({ onMenu }: { onMenu: () => void }) {
  const [thought, setThought] = useState<string | null>(null);

  return (
    <div className="chat">
      <header className="ch-head">
        <button className="ch-btn ch-circle" onClick={onMenu}>
          <MenuIcon />
        </button>
        <div className="ch-title">允慈</div>
        <div className="ch-tools">
          <button className="ch-btn">
            <NoteIcon />
          </button>
          <button className="ch-btn">
            <CheckSquareIcon />
          </button>
          <button className="ch-btn">
            <DotsIcon />
          </button>
        </div>
      </header>

      <div className="ch-body">
        {ITEMS.map((it, i) => {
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
                <i />
                <span>{it.label}</span>
                {it.thought ? (
                  <button
                    className="ch-cloud-btn"
                    onClick={() => setThought(it.thought || THOUGHT_FALLBACK)}
                    aria-label="thought"
                  >
                    <CloudIcon />
                  </button>
                ) : (
                  <span className="ch-cloud">
                    <CloudIcon />
                  </span>
                )}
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
              {it.from === 'me' ? (
                <div className="ch-col">
                  <div className="ch-bubble">{it.text}</div>
                  <span className="ch-tick">✓</span>
                </div>
              ) : (
                <div className="ch-bubble">{it.text}</div>
              )}
            </div>
          );
        })}
      </div>

      <div className="ch-input">
        <input className="ch-field" placeholder="Message..." />
        <div className="ch-bar">
          <button className="ch-ic">
            <PlusIcon />
          </button>
          <span className="ch-chip">未连接</span>
          <button className="ch-ic">
            <MicIcon />
          </button>
          <button className="ch-send">
            <UpIcon />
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
