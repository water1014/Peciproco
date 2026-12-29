import './chat.css';

const HER = 'img/1798395065813.png';
const ME = 'img/1798395153516.png';
const ART = 'img/1798394945563.png';

type Card =
  | { kind: 'html'; title: string; sub: string }
  | { kind: 'doc'; title: string; sub: string }
  | { kind: 'song'; title: string; sub: string; cur: string; total: string; pct: number };

type Item =
  | { type: 'day'; label: string }
  | { type: 'stamp'; label: string }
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
  { type: 'stamp', label: '12/30 00:58:02' },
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
  return (
    <div className="chat">
      <header className="ch-head">
        <button className="ch-btn ch-circle" onClick={onMenu}>
          ☰
        </button>
        <div className="ch-title">允慈</div>
        <div className="ch-tools">
          <button className="ch-btn">▤</button>
          <button className="ch-btn">☑</button>
          <button className="ch-btn">⋯</button>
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
                <span className="ch-cloud">☁</span>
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

      <div className="ch-input">
        <input className="ch-field" placeholder="Message..." />
        <div className="ch-bar">
          <button className="ch-ic">＋</button>
          <span className="ch-chip">未连接</span>
          <button className="ch-ic">◌</button>
          <button className="ch-send">↑</button>
        </div>
      </div>
    </div>
  );
}
