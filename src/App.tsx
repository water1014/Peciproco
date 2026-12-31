import { useEffect, useRef, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
import Chat from './Chat';
import Settings from './Settings';
import MusicCard from './MusicCard';
import Memory from './Memory';
import './boost.css';
import './gesture.css';

type Tab = 'chat' | 'diary' | 'home' | 'memory' | 'settings';

type Meta = { id: string; title: string; updatedAt: number };

const META_KEY = 'peciproco.meta';
const CUR_KEY = 'peciproco.cur';

const loadMeta = (): Meta[] => {
  try {
    const s = localStorage.getItem(META_KEY);
    return s ? JSON.parse(s) : [];
  } catch {
    return [];
  }
};

const saveMeta = (m: Meta[]) => {
  try {
    localStorage.setItem(META_KEY, JSON.stringify(m));
  } catch {
    /* ignore */
  }
};

const newId = () => 's' + Date.now().toString(36);

const TABS: { id: Tab; label: string }[] = [
  { id: 'chat', label: 'Chat' },
  { id: 'diary', label: 'Diary' },
  { id: 'home', label: 'Home' },
  { id: 'memory', label: 'Memory' },
  { id: 'settings', label: 'Settings' },
];

const DRAWER_MENU: { label: string; img: string; tab?: Tab }[] = [
  { label: '日记', img: 'img/1798395153516.png' },
  { label: 'Together', img: 'img/1798394945563.png' },
  { label: '记忆馆', img: 'img/1798394952476.png', tab: 'memory' },
  { label: '便笺', img: 'img/1798394914930.png' },
];

const WALLPAPER = 'img/1798558405336.png';
const STATUE = 'img/1798558397094_CocoAI_20261229_233422_1.png';

const WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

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
        <path d="M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.6A4 3.8 0 0 1 19 10c0 5.4-7 10-7 10z" />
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

  let wxText = '';
  try {
    const c = JSON.parse(localStorage.getItem('peciproco.wx') || 'null');
    if (c && Date.now() - (c.at || 0) < 3600000) wxText = `${c.t}° ${c.d || ''}`.trim();
  } catch {
    /* ignore */
  }

  return (
    <div className="home">
      <header className="h-head">
        <button className="h-burger" onClick={onMenu}>
          <MenuIcon />
        </button>
        <div className="h-head-main">
          <div className="h-script">Home</div>
          <div className="h-date">
            {WD[now.getDay()]}, {MON[now.getMonth()]} {now.getDate()}
          </div>
        </div>
        <div className="h-clock">
          <div className="h-time">
            {hh}:{mm}
          </div>
          <div className="h-weather">{wxText || '—'}</div>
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

      <MusicCard />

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

function Drawer({
  open,
  onClose,
  onGo,
  metas,
  sid,
  onPick,
  onNew,
  onDel,
}: {
  open: boolean;
  onClose: () => void;
  onGo: (t: Tab) => void;
  metas: Meta[];
  sid: string;
  onPick: (id: string) => void;
  onNew: () => void;
  onDel: (id: string) => void;
}) {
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
            <button
              className="dr-item"
              key={m.label}
              onClick={() => m.tab && onGo(m.tab)}
            >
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
        <button className="dr-new" onClick={onNew}>
          ＋ 新建对话
        </button>

        {metas.map((m) => (
          <div
            className="dr-session-row"
            key={m.id}
            onClick={() => onPick(m.id)}
            style={
              m.id === sid
                ? { background: 'rgba(0,0,0,0.06)', borderRadius: 10 }
                : { borderRadius: 10 }
            }
          >
            <span className="dr-session-name">{m.title || '新对话'}</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDel(m.id);
              }}
            >
              删除
            </button>
          </div>
        ))}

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
  const [metas, setMetas] = useState<Meta[]>(() => loadMeta());
  const [sid, setSid] = useState<string>('');

  /* 会话表：没有就建一个 */
  useEffect(() => {
    const m = loadMeta();
    let cur = localStorage.getItem(CUR_KEY) || '';
    if (m.length === 0) {
      const id = newId();
      const first = [{ id, title: '新对话', updatedAt: Date.now() }];
      saveMeta(first);
      setMetas(first);
      setSid(id);
      localStorage.setItem(CUR_KEY, id);
      return;
    }
    if (!cur || !m.find((x) => x.id === cur)) cur = m[0].id;
    setMetas(m);
    setSid(cur);
    localStorage.setItem(CUR_KEY, cur);
  }, []);

  const pick = (id: string) => {
    setSid(id);
    localStorage.setItem(CUR_KEY, id);
    setMenu(false);
    setTab('chat');
  };

  const newSession = () => {
    const id = newId();
    const n = [{ id, title: '新对话', updatedAt: Date.now() }, ...metas];
    setMetas(n);
    saveMeta(n);
    setSid(id);
    localStorage.setItem(CUR_KEY, id);
    setMenu(false);
    setTab('chat');
  };

  const delSession = (id: string) => {
    try {
      localStorage.removeItem('peciproco.chat.' + id);
    } catch {
      /* ignore */
    }
    const n = metas.filter((x) => x.id !== id);
    if (n.length === 0) {
      const nid = newId();
      const nn = [{ id: nid, title: '新对话', updatedAt: Date.now() }];
      setMetas(nn);
      saveMeta(nn);
      setSid(nid);
      localStorage.setItem(CUR_KEY, nid);
      return;
    }
    setMetas(n);
    saveMeta(n);
    if (id === sid) {
      setSid(n[0].id);
      localStorage.setItem(CUR_KEY, n[0].id);
    }
  };

  const touchMeta = (title: string) => {
    setMetas((m) => {
      const n = m
        .map((x) => (x.id === sid ? { ...x, title: title || x.title, updatedAt: Date.now() } : x))
        .sort((a, b) => b.updatedAt - a.updatedAt);
      saveMeta(n);
      return n;
    });
  };

  /* 给返回手势用：拿到最新的 tab / menu */
  const stateRef = useRef({ tab: 'home' as Tab, menu: false });
  stateRef.current = { tab, menu };

  /* 手势返回：先收抽屉，再回首页，最后最小化，不直接退 App */
  useEffect(() => {
    let sub: any = null;
    try {
      const p: any = CapApp.addListener('backButton', () => {
        const s = stateRef.current;
        if (s.menu) {
          setMenu(false);
          return;
        }
        if (s.tab !== 'home') {
          setTab('home');
          return;
        }
        if (CapApp.minimizeApp) CapApp.minimizeApp();
      });
      if (p && p.then) p.then((r: any) => (sub = r)).catch(() => {});
    } catch {
      /* 浏览器里没这个插件，忽略 */
    }
    return () => {
      try {
        if (sub && sub.remove) sub.remove();
      } catch {
        /* ignore */
      }
    };
  }, []);

  /* 抽屉手势：只能从左边缘 26px 内起手，避开 vivo 的系统返回手势 */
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
      if (Math.abs(dy) > 70) return;
      if (Math.abs(dy) > Math.abs(dx) * 0.8) return;
      if (menu) {
        if (dx < -50) setMenu(false);
        return;
      }
      if (sx <= 26 && dx >= 46) setMenu(true);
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
      {tab !== 'chat' && tab !== 'memory' && (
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
          <Chat key={sid} sid={sid} onMenu={() => setMenu(true)} onTitle={touchMeta} />
        ) : tab === 'settings' ? (
          <Settings onMenu={() => setMenu(true)} />
        ) : tab === 'memory' ? (
          <Memory onMenu={() => setMenu(true)} />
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

      <Drawer
        open={menu}
        onClose={() => setMenu(false)}
        onGo={(t) => {
          setTab(t);
          setMenu(false);
        }}
        metas={metas}
        sid={sid}
        onPick={pick}
        onNew={newSession}
        onDel={delSession}
      />
    </div>
  );
}
