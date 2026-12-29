import { useEffect, useRef, useState } from 'react';
import './stackhome.css';

const A1 = 'img/1798395153516.png';
const A2 = 'img/1798395065813.png';
const P1 = 'img/1798394945563.png';
const P2 = 'img/1798395072290.png';
const P3 = 'img/1798394952476.png';

type Kind = 'pair' | 'day' | 'track' | 'wave' | 'photo' | 'note' | 'date';

type Item = {
  id: string;
  kind: Kind;
  img?: string;
  text?: string;
  x: number;
  y: number;
  r: number;
  tx: number;
  ty: number;
  tr: number;
};

type Group = { name: string; lx: number; ly: number; items: Item[] };

const GROUPS: Group[] = [
  {
    name: '我们',
    lx: 30,
    ly: 44,
    items: [
      { id: 'a1', kind: 'pair', x: 28, y: 70, r: -7, tx: 20, ty: 18, tr: -1.5 },
      { id: 'a2', kind: 'day', x: 42, y: 84, r: -9, tx: 232, ty: 18, tr: 1.2 },
    ],
  },
  {
    name: '唱片',
    lx: 206,
    ly: 122,
    items: [
      { id: 'b1', kind: 'track', x: 202, y: 148, r: 6, tx: 20, ty: 140, tr: 1.2 },
      { id: 'b2', kind: 'wave', x: 216, y: 162, r: 4, tx: 232, ty: 140, tr: -1.2 },
    ],
  },
  {
    name: '瞬间',
    lx: 74,
    ly: 274,
    items: [
      { id: 'c1', kind: 'photo', img: P1, x: 70, y: 300, r: -4, tx: 20, ty: 262, tr: -1.5 },
      { id: 'c2', kind: 'photo', img: P2, x: 84, y: 314, r: -6, tx: 232, ty: 262, tr: 1.2 },
    ],
  },
  {
    name: '便签',
    lx: 20,
    ly: 442,
    items: [
      { id: 'd1', kind: 'note', text: '夜里别熬了。', x: 16, y: 470, r: 8, tx: 20, ty: 384, tr: 1.2 },
      { id: 'd2', kind: 'note', text: '灯我留着。', x: 30, y: 484, r: 6, tx: 232, ty: 384, tr: -1.2 },
    ],
  },
  {
    name: '日历',
    lx: 212,
    ly: 442,
    items: [
      { id: 'e1', kind: 'date', x: 208, y: 470, r: -3, tx: 20, ty: 506, tr: -1.5 },
      { id: 'e2', kind: 'photo', img: P3, x: 222, y: 484, r: -5, tx: 232, ty: 506, tr: 1.2 },
    ],
  },
];

const BARS = [6, 12, 8, 16, 10, 18, 7, 13, 9, 15];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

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

function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 20000);
    return () => clearInterval(t);
  }, []);
  return now;
}

function Body({ it }: { it: Item }) {
  if (it.kind === 'pair') {
    return (
      <div className="c-pair">
        <span style={{ backgroundImage: `url(${A1})` }} />
        <svg viewBox="0 0 100 30" fill="none">
          <path
            d="M0 15h22l4-4 4 4h6l5-9 6 18 5-9h4l4 4 4-4h32"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span style={{ backgroundImage: `url(${A2})` }} />
      </div>
    );
  }
  if (it.kind === 'day') {
    return (
      <div className="c-day">
        <b>8</b>
        <i>在一起的第 8 天</i>
      </div>
    );
  }
  if (it.kind === 'track') {
    return (
      <div className="c-track">
        <em>PRIVATE TAPE / 001</em>
        <b>Still raining.</b>
        <i>特别的人</i>
      </div>
    );
  }
  if (it.kind === 'wave') {
    return (
      <div className="c-wave">
        {BARS.map((h, i) => (
          <i key={i} style={{ height: h * 1.6 }} />
        ))}
      </div>
    );
  }
  if (it.kind === 'photo') {
    return <span className="c-photo" style={{ backgroundImage: `url(${it.img})` }} />;
  }
  if (it.kind === 'note') {
    return <p className="c-note">{it.text}</p>;
  }
  return (
    <div className="c-date">
      <b>Wed</b>
      <i>12.30</i>
    </div>
  );
}

export default function StackHome({ onMenu }: { onMenu: () => void }) {
  const [open, setOpen] = useState(-1);
  const [sel, setSel] = useState<string | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const now = useClock();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const dateLine = `${DAYS[now.getDay()]}, ${MONTHS[now.getMonth()]} ${now.getDate()}`;

  useEffect(() => {
    const fit = () => {
      const el = wrap.current;
      const cv = canvas.current;
      if (!el || !cv) return;
      const k = Math.min(1, el.clientWidth / 440);
      cv.style.transform = k < 1 ? `scale(${k.toFixed(4)})` : '';
      el.style.height = `${Math.round(660 * k)}px`;
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);

  return (
    <div className="home stk-home">
      <header className="h-head">
        <button className="h-burger" onClick={onMenu}>
          <MenuIcon />
        </button>
        <div className="h-head-main">
          <div className="h-script">Home</div>
          <div className="h-date">{dateLine}</div>
        </div>
        <div className="h-clock">
          <div className="h-time">
            {hh}:{mm}
          </div>
          <div className="h-weather">9° 多云</div>
        </div>
      </header>

      <div
        className="stk-wrap"
        ref={wrap}
        onClick={() => {
          if (sel) setSel(null);
          else setOpen(-1);
        }}
      >
        <div className="stk-canvas" ref={canvas}>
          {GROUPS.map((g, gi) => (
            <div
              key={g.name}
              className={
                'stk-g' + (open === gi ? ' on' : '') + (open >= 0 && open !== gi ? ' dim' : '')
              }
            >
              <span className="stk-label" style={{ left: g.lx, top: g.ly }}>
                {g.name}
              </span>

              {g.items.map((it) => (
                <button
                  key={it.id}
                  className={`stk-card kind-${it.kind}${sel === it.id ? ' sel' : ''}`}
                  style={
                    {
                      '--x': `${it.x}px`,
                      '--y': `${it.y}px`,
                      '--r': `${it.r}deg`,
                      '--tx': `${it.tx}px`,
                      '--ty': `${it.ty}px`,
                      '--tr': `${it.tr}deg`,
                    } as React.CSSProperties
                  }
                  onClick={(e) => {
                    e.stopPropagation();
                    if (open === gi) setSel(sel === it.id ? null : it.id);
                    else {
                      setOpen(gi);
                      setSel(null);
                    }
                  }}
                >
                  <Body it={it} />
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
