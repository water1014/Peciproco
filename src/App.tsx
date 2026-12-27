import { useEffect, useState } from 'react';
import { Device } from '@capacitor/device';

type AppId = 'home' | 'chat';

type Line = { id: number; from: 'me' | 'her'; text: string };

const WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

function two(n: number) {
  return String(n).padStart(2, '0');
}

function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 20000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

function useBattery() {
  const [pct, setPct] = useState<number | null>(null);
  useEffect(() => {
    let alive = true;
    Device.getBatteryInfo()
      .then((info) => {
        if (!alive) return;
        const level = info.batteryLevel;
        setPct(typeof level === 'number' ? Math.round(level * 100) : null);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  return pct;
}

function StatusBar() {
  const now = useClock();
  const pct = useBattery();
  return (
    <div className="statusbar">
      <span>
        {two(now.getHours())}:{two(now.getMinutes())}
      </span>
      <span>{pct === null ? '' : `${pct}%`}</span>
    </div>
  );
}

function Home({ onOpen }: { onOpen: (id: AppId) => void }) {
  const now = useClock();
  return (
    <div className="home">
      <div className="clock">
        <span className="clock-time">
          {two(now.getHours())}:{two(now.getMinutes())}
        </span>
        <span className="clock-date">
          {now.getMonth() + 1}月{now.getDate()}日 · {WEEKDAYS[now.getDay()]}
        </span>
      </div>

      <div className="grid">
        <button className="tile" onClick={() => onOpen('chat')}>
          <span className="tile-icon">✳</span>
          <span className="tile-name">聊天</span>
        </button>
        <div className="tile tile-off">
          <span className="tile-icon">✎</span>
          <span className="tile-name">日记</span>
        </div>
        <div className="tile tile-off">
          <span className="tile-icon">✉</span>
          <span className="tile-name">信箱</span>
        </div>
      </div>
    </div>
  );
}

function Chat({ onBack }: { onBack: () => void }) {
  const [lines, setLines] = useState<Line[]>([
    { id: 1, from: 'her', text: '骨架立起来了。这只是个壳，还没接上说话的那一头。' },
  ]);
  const [draft, setDraft] = useState('');

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    setDraft('');
    setLines((prev) => [...prev, { id: Date.now(), from: 'me', text }]);
    window.setTimeout(() => {
      setLines((prev) => [
        ...prev,
        { id: Date.now() + 1, from: 'her', text: '（还没接上模型，这句先落下。）' },
      ]);
    }, 400);
  };

  return (
    <div className="chat">
      <div className="chat-head">
        <button className="back" onClick={onBack}>
          ←
        </button>
        <span className="chat-title">允慈</span>
      </div>

      <div className="chat-body">
        {lines.map((l) => (
          <div key={l.id} className={l.from === 'me' ? 'bubble bubble-me' : 'bubble bubble-her'}>
            {l.text}
          </div>
        ))}
      </div>

      <div className="chat-foot">
        <input
          className="chat-input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="说点什么"
          onKeyDown={(e) => {
            if (e.key === 'Enter') send();
          }}
        />
        <button className="chat-send" onClick={send}>
          发
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [app, setApp] = useState<AppId>('home');
  return (
    <div className="phone">
      <StatusBar />
      {app === 'home' ? <Home onOpen={setApp} /> : <Chat onBack={() => setApp('home')} />}
    </div>
  );
}
