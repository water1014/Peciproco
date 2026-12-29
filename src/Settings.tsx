import { useEffect, useRef, useState } from 'react';
import './settings.css';

type Card = { en: string; zh: string };

type Group = {
  name: string;
  no: string;
  bx: number;
  by: number;
  r0: number;
  items: Card[];
};

const GROUPS: Group[] = [
  {
    name: '日常',
    no: '01',
    bx: 26,
    by: 86,
    r0: -3,
    items: [
      { en: 'TOGETHER', zh: '一起听 · 共读' },
      { en: 'DIARY', zh: '日记' },
      { en: 'LEDGER', zh: '小账本' },
    ],
  },
  {
    name: '收藏',
    no: '02',
    bx: 228,
    by: 110,
    r0: 3,
    items: [
      { en: 'WORLDBOOK', zh: '世界书' },
      { en: 'NOTES', zh: '便笺' },
    ],
  },
  {
    name: '外观',
    no: '03',
    bx: 26,
    by: 410,
    r0: -4,
    items: [
      { en: 'COLLECTION', zh: '外观仓库' },
      { en: 'WARDROBE', zh: '衣橱' },
    ],
  },
  {
    name: '系统',
    no: '04',
    bx: 228,
    by: 350,
    r0: 3,
    items: [
      { en: 'PERMISSIONS', zh: '权限与工具' },
      { en: 'CONNECTIONS', zh: 'MCP 连接' },
      { en: 'MODELS', zh: '模型供应商' },
    ],
  },
];

/* 收起：每张错开 56px，露出上一条的标题 */
const DX = [0, 6, -4];
const DY = [0, 56, 112];
const DR = [0, 3.2, -2.4];

/* 摊开：每张只再拉开 100px，不加左右漂移 */
const OX = [0, -6, 5];
const OY = [0, 100, 200];
const OR = [0, 1.2, -1.4];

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
              <span className="stk-label" style={{ left: g.bx, top: g.by - 20 }}>
                {g.name}
                <i>{g.no}</i>
                <b />
              </span>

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
