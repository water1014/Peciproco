import './settings.css';

const WALL = 'img/1798558405336.png';

const LEFT = [
  {
    no: '01',
    name: '日常',
    items: [
      { en: 'TOGETHER', zh: '一起听 · 共读' },
      { en: 'DIARY', zh: '日记' },
      { en: 'LEDGER', zh: '小账本' },
    ],
  },
  {
    no: '03',
    name: '外观',
    items: [
      { en: 'COLLECTION', zh: '外观仓库' },
      { en: 'WARDROBE', zh: '衣橱' },
    ],
  },
];

const RIGHT = [
  {
    no: '02',
    name: '收藏',
    items: [
      { en: 'WORLDBOOK', zh: '世界书' },
      { en: 'NOTES', zh: '便笺' },
    ],
  },
  {
    no: '04',
    name: '系统',
    items: [
      { en: 'PERMISSIONS', zh: '权限与工具' },
      { en: 'CONNECTIONS', zh: 'MCP 连接' },
      { en: 'MODELS', zh: '模型供应商' },
    ],
  },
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

function Column({ groups }: { groups: typeof LEFT }) {
  return (
    <div className="set-col">
      {groups.map((g) => (
        <section key={g.no}>
          <div className="set-sec">
            <span className="set-sec-name">{g.name}</span>
            <span className="set-sec-no">{g.no}</span>
            <i className="set-sec-line" />
          </div>
          {g.items.map((it) => (
            <button className="set-card" key={it.en}>
              <span className="set-paper" />
              <span className="set-tape" />
              <span className="set-en">{it.en}</span>
              <span className="set-zh">{it.zh}</span>
              <span className="set-hatch" />
            </button>
          ))}
        </section>
      ))}
    </div>
  );
}

export default function Settings({ onMenu }: { onMenu: () => void }) {
  return (
    <div className="set">
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <filter id="set-torn" x="-5%" y="-10%" width="110%" height="120%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.014 0.36"
            numOctaves="3"
            seed="7"
            result="n"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="n"
            scale="6"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </svg>

      <header className="set-head" style={{ backgroundImage: `url(${WALL})` }}>
        <button className="set-menu" onClick={onMenu}>
          <MenuIcon />
        </button>
        <span className="set-kicker">YUNCI / PERSONAL</span>
        <div className="set-script">Settings</div>
        <div className="set-sub">个人设置</div>
      </header>

      <div className="set-cols">
        <Column groups={LEFT} />
        <Column groups={RIGHT} />
      </div>
    </div>
  );
}
