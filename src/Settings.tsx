import { useEffect, useRef, useState } from 'react';
import './settings.css';

type Card = { en: string; zh: string };

type Group = {
  name: string;
  no: string;
  lx: number;
  ly: number;
  bx: number;
  by: number;
  r0: number;
  items: Card[];
};

const GROUPS: Group[] = [
  {
    name: '日常',
    no: '01',
    lx: 130,
    ly: 62,
    bx: 26,
    by: 86,
    r0: -6,
    items: [
      { en: 'TOGETHER', zh: '一起听 · 共读' },
      { en: 'DIARY', zh: '日记' },
      { en: 'LEDGER', zh: '小账本' },
    ],
  },
  {
    name: '收藏',
    no: '02',
    lx: 322,
    ly: 140,
    bx: 228,
    by: 164,
    r0: 5,
    items: [
      { en: 'WORLDBOOK', zh: '世界书' },
      { en: 'NOTES', zh: '便笺' },
    ],
  },
  {
    name: '外观',
    no: '03',
    lx: 120,
    ly: 300,
    bx: 26,
    by: 324,
    r0: 7,
    items: [
      { en: 'COLLECTION', zh: '外观仓库' },
      { en: 'WARDROBE', zh: '衣橱' },
    ],
  },
  {
    name: '系统',
    no: '04',
    lx: 322,
    ly: 440,
    bx: 228,
    by: 464,
    r0: -5,
    items: [
      { en: 'PERMISSIONS', zh: '权限与工具' },
      { en: 'CONNECTIONS', zh: 'MCP 连接' },
      { en: 'MODELS', zh: '模型供应商' },
    ],
  },
];

/* 摊开时的位置：两列三行 */
const OPEN_X = [20, 232, 20];
const OPEN_Y = [36, 172, 308];
const OPEN_R = [-1.5, 1.2, 1.2];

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

export default function Settings({ onMenu }: { onMenu: () => void }) {
  const [open, setOpen] = useState(-1);
  const [sel, setSel] = useState<string | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);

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
    <div className="set">
      <header className="set-top">
        <button className="set-menu" onClick={onMenu}>
          <MenuIcon />
        </button>
        <div className="set-title">Settings</div>
        <div className="set-sub">个人设置</div>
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
                <i>{g.no}</i>
              </span>

              {g.items.map((it, i) => (
                <button
                  key={it.en}
                  className={
                    'stk-card' + (sel === `${gi}-${i}` ? ' sel' : '')
                  }
                  style={
                    {
                      '--x': `${g.bx + i * 10}px`,
                      '--y': `${g.by + i * 12}px`,
                      '--r': `${g.r0 + i * 1.6}deg`,
                      '--tx': `${OPEN_X[i]}px`,
                      '--ty': `${OPEN_Y[i]}px`,
                      '--tr': `${OPEN_R[i]}deg`,
                    } as React.CSSProperties
                  }
                  onClick={(e) => {
                    e.stopPropagation();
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
    </div>
  );
}
