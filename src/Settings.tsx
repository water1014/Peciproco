import { useEffect, useRef, useState } from 'react';
import SystemPage, { type SystemKind } from './SystemPages';
import './settings.css';

type Card = { en: string; zh: string; page?: SystemKind };

type Group = {
  name: string;
  no: string;
  bx: number;
  by: number;
  r0: number;
  tape?: number;
  items: Card[];
};

const GROUPS: Group[] = [
  {
    name: '日常',
    no: '01',
    bx: 18,
    by: 44,
    r0: -2.5,
    tape: -4,
    items: [
      { en: 'TOGETHER', zh: '一起听 · 共读' },
      { en: 'DIARY', zh: '日记' },
      { en: 'LEDGER', zh: '小账本' },
    ],
  },
  {
    name: '收藏',
    no: '02',
    bx: 234,
    by: 84,
    r0: 2.5,
    items: [
      { en: 'WORLDBOOK', zh: '世界书' },
      { en: 'NOTES', zh: '便笺' },
    ],
  },
  {
    name: '外观',
    no: '03',
    bx: 18,
    by: 366,
    r0: -3,
    items: [
      { en: 'COLLECTION', zh: '外观仓库' },
      { en: 'WARDROBE', zh: '衣橱' },
    ],
  },
  {
    name: '系统',
    no: '04',
    bx: 234,
    by: 306,
    r0: 2.5,
    tape: 3,
    items: [
      { en: 'OBSERVATORY', zh: '观测坞', page: 'obs' },
      { en: 'CONNECTIONS', zh: 'MCP 连接', page: 'mcp' },
      { en: 'MODELS', zh: '模型供应商', page: 'models' },
    ],
  },
];

/* 收起：每张错开 92px（卡片高 100，压住 8px） */
const DX = [0, 5, -4];
const DY = [0, 92, 184];
const DR = [0, 3, -2.4];

/* 摊开：每张再拉开 16px，刚好不叠 */
const OX = [0, -4, 3];
const OY = [0, 108, 216];
const OR = [0, 1, -1.2];

const SLIDES = [
  'img/1798395153516.png',
  'img/1798395065813.png',
  'img/1798394945563.png',
  'img/1798395072290.png',
  'img/1798394952476.png',
];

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

function Album() {
  const [cur, setCur] = useState(0);
  const n = SLIDES.length;

  useEffect(() => {
    const t = setInterval(() => setCur((c) => (c + 1) % n), 3200);
    return () => clearInterval(t);
  }, [n]);

  return (
    <div className="alb-box">
      <div className="alb">
        {SLIDES.map((src, i) => {
          let d = i - cur;
          d = ((d % n) + n) % n;
          if (d > n / 2) d -= n;
          const ad = Math.abs(d);
          return (
            <button
              key={src}
              className="alb-item"
              onClick={() => setCur(i)}
              style={{
                backgroundImage: `url(${src})`,
                transform: `translateX(${d * 72}px) scale(${(1 - ad * 0.16).toFixed(3)}) rotate(${d * 3}deg)`,
                zIndex: 10 - ad,
                opacity: ad === 2 ? 0.55 : 1,
              }}
            />
          );
        })}
      </div>
      <div className="alb-dots">
        {SLIDES.map((_, i) => (
          <i key={i} className={i === cur ? 'on' : ''} />
        ))}
      </div>
    </div>
  );
}

export default function Settings({ onMenu }: { onMenu: () => void }) {
  const [open, setOpen] = useState(-1);
  const [sel, setSel] = useState<string | null>(null);
  const [page, setPage] = useState<SystemKind | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fit = () => {
      const el = wrap.current;
      const cv = canvas.current;
      if (!el || !cv) return;
      const k = Math.min(1, el.clientWidth / 440);
      cv.style.transform = k < 1 ? `scale(${k.toFixed(4)})` : '';
      el.style.height = `${Math.round(640 * k)}px`;
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);

  return (
    <div className="set">
      <header className="set-top">
        <button className="set-menu" onClick={onMenu}>
          <MenuIcon />
        </button>
        <div className="set-title">Settings</div>
        <div className="set-sub">个人设置</div>
      </header>

      <Album />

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
              <span className="stk-label" style={{ left: g.bx, top: g.by - 22 }}>
                {g.name}
                <i>{g.no}</i>
                <b />
              </span>

              {g.tape !== undefined && (
                <i
                  className="stk-tape"
                  style={{ left: g.bx + 64, top: g.by - 9, transform: `rotate(${g.tape}deg)` }}
                />
              )}

              {g.items.map((it, i) => (
                <button
                  key={it.en}
                  className={'stk-card' + (sel === `${gi}-${i}` ? ' sel' : '')}
                  style={
                    {
                      '--x': `${g.bx + DX[i]}px`,
                      '--y': `${g.by + DY[i]}px`,
                      '--r': `${g.r0 + DR[i]}deg`,
                      '--tx': `${g.bx + OX[i]}px`,
                      '--ty': `${g.by + OY[i]}px`,
                      '--tr': `${g.r0 * 0.4 + OR[i]}deg`,
                      '--d': `${i * 0.05}s`,
                    } as React.CSSProperties
                  }
                  onClick={(e) => {
                    e.stopPropagation();
                    if (it.page) {
                      setPage(it.page);
                      return;
                    }
                    if (open === gi) setSel(sel === `${gi}-${i}` ? null : `${gi}-${i}`);
                    else {
                      setOpen(gi);
                      setSel(null);
                    }
                  }}
                >
                  <span className="set-en">{it.en}</span>
                  <span className="set-zh">{it.zh}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>

      {page && <SystemPage kind={page} onClose={() => setPage(null)} />}
    </div>
  );
}
