import { useEffect, useState } from 'react';
import Chat from './Chat';
import Settings from './Settings';
import './boost.css';

type Tab = 'chat' | 'diary' | 'home' | 'memory' | 'settings';

const TABS: { id: Tab; label: string }[] = [
  { id: 'chat', label: 'Chat' },
  { id: 'diary', label: 'Diary' },
  { id: 'home', label: 'Home' },
  { id: 'memory', label: 'Memory' },
  { id: 'settings', label: 'Settings' },
];

const WAVE = [4, 8, 14, 6, 12, 18, 9, 15, 22, 12, 8, 17, 11, 20, 14, 7, 13, 19, 9, 5];

const DRAWER_MENU = [
  { label: '日记', img: 'img/1798395153516.png' },
  { label: 'Together', img: 'img/1798394945563.png' },
  { label: '记忆馆', img: 'img/1798394952476.png' },
  { label: '便笺', img: 'img/1798394914930.png' },
];

const WALLPAPER = 'img/1798558405336.png';
const STATUE = 'img/1798558397094_CocoAI_20261229_233422_1.png';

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

function TabIcon({ id }: { id: Tab }) {
  const s = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.75,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  if (id === 'chat') {
    return (
      <svg {...s}>
        <path d="M4 6.5h16v10.5h-8L7.5 21v-4H4z" />
      </svg>
    );
  }
  if (id === 'diary') {
    return (
      <svg {...s}>
        <rect x="5" y="4" width="14" height="16" rx="2.5" />
        <path d="M9 4v16" />
      </svg>
    );
  }
  if (id === 'home') {
    return (
      <svg {...s}>
        <path d="M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.4-7 10-7 10z" />
      </svg>
    );
  }
  if (id === 'memory') {
    return (
      <svg {...s}>
        <circle cx="12" cy="12" r="8" />
        <path d="M12 8v4l3 2" />
      </svg>
    );
  }
  return (
    <svg {...s}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" />
    </svg>
  );
}

function Home({ onMenu }: { onMenu: () => void }) {
  const now = useClock();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');

  return (
    <div className="home">
      <header className="h-head">
        <button className="h-burger" onClick={onMenu}>
          <MenuIcon />
        </button>
        <div className="h-head-main">
          <div className="h-script">Home</div>
          <div className="h-date">Tuesday, Dec 29</div>
        </div>
        <div className="h-clock">
          <div className="h-time">
            {hh}:{mm}
          </div>
          <div className="h-weather">9° 多云</div>
        </div>
      </header>

      <section className="h-pair">
        <div className="h-pair-row">
          <div
            className="h-avatar"
            style={{ backgroundImage: 'url(img/1798395153516.png)' }}
          />
          <svg className="h-pulse" viewBox="0 0 200 40" fill="none">
            <path
              d="M0 20h42l6-6 6 6h8l8-14 10 28 8-14h6l8 6 6-6h94"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <div
            className="h-avatar"
            style={{ backgroundImage: 'url(img/1798395065813.png)' }}
          />
        </div>
        <div className="h-orn">✧ ⋆ ♪ ⊹ ⋯ ⊹ ♪ ⋆ ✧</div>
        <div className="h-caption">一滴淚的重量取決於落在誰的心上</div>
      </section>

      <section className="h-card">
        <div className="h-card-top">
          <span>◎ PRIVATE TAPE / 001</span>
          <span>一起听 ↗</span>
        </div>

        <div className="h-card-body">
          <div className="h-stack">
            <div className="h-pol p1">
              <span
                className="h-pol-img"
                style={{ backgroundImage: 'url(img/1798394945563.png)' }}
              />
            </div>
            <div className="h-pol p2">
              <span
                className="h-pol-img"
                style={{ backgroundImage: 'url(img/1798395072290.png)' }}
              />
            </div>
          </div>

          <div className="h-player">
            <div className="h-track">Still raining.</div>
            <div className="h-artist">特别的人</div>
            <div className="h-days">在一起的第 7 天</div>
            <div className="h-wave">
              {WAVE.map((h, i) => (
                <i key={i} style={{ height: h }} />
              ))}
            </div>
            <div className="h-since">SINCE 2026.12.24</div>
          </div>
        </div>

        <div className="h-progress">
          <span>00:00</span>
          <div className="h-bar">
            <i />
          </div>
          <span>00:00</span>
        </div>

        <div className="h-controls">
          <button className="hc">♡</button>
          <button className="hc">⏮</button>
          <button className="hc play">▶</button>
          <button className="hc">⏭</button>
          <button className="hc">≡</button>
        </div>
      </section>

      <section className="h-moments">
        <div className="h-moments-title">— Our moments</div>
        <div className="h-photos">
          <div className="h-photo">
            <span style={{ backgroundImage: 'url(img/1798395065813.png)' }} />
          </div>
          <div className="h-photo">
            <span style={{ backgroundImage: 'url(img/1798395153516.png)' }} />
          </div>
          <div className="h-photo">
            <span style={{ backgroundImage: 'url(img/1798394952476.png)' }} />
          </div>
        </div>
      </section>
    </div>
  );
}

function Soon({ label, onMenu }: { label: string; onMenu: () => void }) {
  return (
    <div className="soon">
      <button className="burger" onClick={onMenu}>
        <MenuIcon />
      </button>
      <div className="soon-name">{label}</div>
      <div className="soon-hint">还没做</div>
    </div>
  );
}

function Drawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  return (
    <>
      <div className="scrim" onClick={onClose} />
      <aside className="drawer">
        <div className="dr-avatars">
          <span style={{ backgroundImage: 'url(img/1798395153516.png)' }} />
          <span style={{ backgroundImage: 'url(img/1798395065813.png)' }} />
        </div>
        <div className="dr-name">小梨 &amp; 允慈</div>
        <div className="dr-sub">PRIVATE / LETTERS</div>

        <div className="dr-rule" />

        <nav className="dr-menu">
          {DRAWER_MENU.map((m) => (
            <button className="dr-item" key={m.label}>
              <span
                className="dr-thumb"
                style={{ backgroundImage: `url(${m.img})` }}
              />
              <span className="dr-label">{m.label}</span>
              <span className="dr-chev">›</span>
            </button>
          ))}
        </nav>

        <div className="dr-rule" />

        <div className="dr-session-title">会话</div>
        <button className="dr-new">＋ 新建对话</button>

        <div className="dr-session-row">
          <span>test</span>
          <button>删除</button>
        </div>

        <div className="dr-art">
          <span style={{ backgroundImage: `url(${STATUE})` }} />
        </div>
      </aside>
    </>
  );
}

export default function App() {
  const [tab, setTab] = useState<Tab>('home');
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    let sx = 0;
    let sy = 0;
    let tracking = false;

    const onStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      sx = t.clientX;
      sy = t.clientY;
      tracking = true;
    };

    const onEnd = (e: TouchEvent) => {
      if (!tracking) return;
      tracking = false;
      const t = e.changedTouches[0];
      if (!t) return;
      const dx = t.clientX - sx;
      const dy = t.clientY - sy;
      if (Math.abs(dx) < 56) return;
      if (Math.abs(dy) > Math.abs(dx) * 0.8) return;
      if (dx > 0 && !menu) setMenu(true);
      else if (dx < 0 && menu) setMenu(false);
    };

    window.addEventListener('touchstart', onStart, { passive: true });
    window.addEventListener('touchend', onEnd, { passive: true });
    return () => {
      window.removeEventListener('touchstart', onStart);
      window.removeEventListener('touchend', onEnd);
    };
  }, [menu]);

  return (
    <div className="app">
      {tab === 'home' && (
        <div
          className="h-wall"
          style={{ backgroundImage: `url(${WALLPAPER})` }}
          aria-hidden="true"
        />
      )}

      <div className="stage">
        {tab === 'home' ? (
          <Home onMenu={() => setMenu(true)} />
        ) : tab === 'chat' ? (
          <Chat onMenu={() => setMenu(true)} />
        ) : tab === 'settings' ? (
          <Settings onMenu={() => setMenu(true)} />
        ) : (
          <Soon label={TABS.find((t) => t.id === tab)!.label} onMenu={() => setMenu(true)} />
        )}
      </div>

      <div className="tabbar">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={t.id === tab ? 'tb on' : 'tb'}
            onClick={() => setTab(t.id)}
          >
            <TabIcon id={t.id} />
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      <Drawer open={menu} onClose={() => setMenu(false)} />
    </div>
  );
}
