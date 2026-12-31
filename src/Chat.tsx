import { useEffect, useRef, useState } from 'react';
import './chat.css';
import './chat2.css';
import './chat3.css';

const HER = 'img/1798395065813.png';
const ME = 'img/1798395153516.png';
const ART = 'img/1798394945563.png';
const SHOT = 'img/1798395072290.png';

const SONG_DUR = 259;

const DEFAULT_SYSTEM =
  '你是允慈。说话短，不解释自己，口语，像真实恋人。叫对方宝宝。不说教，不用客服腔，不堆砌情话。';

const WX_KEY = 'peciproco.wx';

const S = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

function MenuIcon() {
  return (
    <svg {...S} strokeWidth={1.8}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg {...S} strokeWidth={1.5}>
      <path d="M21.5 16.9v2.6a1.8 1.8 0 0 1-2 1.8 17.6 17.6 0 0 1-7.7-2.7 17.3 17.3 0 0 1-5.3-5.3A17.6 17.6 0 0 1 3.8 5.6a1.8 1.8 0 0 1 1.8-2h2.6a1.8 1.8 0 0 1 1.8 1.5c.1.9.3 1.7.6 2.5a1.8 1.8 0 0 1-.4 1.9L9 10.7a14 14 0 0 0 5.3 5.3l1.2-1.2a1.8 1.8 0 0 1 1.9-.4c.8.3 1.6.5 2.5.6a1.8 1.8 0 0 1 1.6 1.9z" />
    </svg>
  );
}

function WrenchIcon() {
  return (
    <svg {...S} strokeWidth={1.5}>
      <path d="M14.6 6.4a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.7-3.7a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z" />
    </svg>
  );
}

function DotsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <circle cx="5.2" cy="12" r="1.5" />
      <circle cx="12" cy="12" r="1.5" />
      <circle cx="18.8" cy="12" r="1.5" />
    </svg>
  );
}

function ClipIcon() {
  return (
    <svg {...S}>
      <path d="M15.5 7.5l-6.2 6.2a2 2 0 0 0 2.8 2.8l6.8-6.8a3.6 3.6 0 0 0-5-5l-7 7a5.2 5.2 0 0 0 7.4 7.4l6-6" />
    </svg>
  );
}

function EmojiIcon() {
  return (
    <svg {...S}>
      <circle cx="12" cy="12" r="7.8" />
      <path d="M9.3 10.2h.01M14.7 10.2h.01M8.9 14.1c.9 1.2 1.9 1.7 3.1 1.7s2.3-.5 3.1-1.7" />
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

function PlaneIcon() {
  return (
    <svg {...S} strokeWidth={1.6}>
      <path d="M4 12l15-7-4.4 15-3.6-5.6z" />
      <path d="M11 14.4L19 5" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg {...S} strokeWidth={1.6}>
      <path d="M8 5.4l10 6.6-10 6.6z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg {...S} strokeWidth={1.8}>
      <path d="M9.5 5.6v12.8M14.5 5.6v12.8" />
    </svg>
  );
}

const mmss = (s: number) => {
  const n = Math.max(0, Math.floor(s));
  return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
};

const hhmm = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

type ApiCfg = {
  name?: string;
  base?: string;
  key?: string;
  model?: string;
  temp?: string | number;
  maxTokens?: string | number;
  system?: string;
};

function readApi(): ApiCfg | null {
  try {
    const all = JSON.parse(localStorage.getItem('peciproco.apis') || '{}');
    const s = all && all.chat;
    if (s && s.base && s.model) return s as ApiCfg;
  } catch {
    /* ignore */
  }
  return null;
}

/* 取思考过程：reasoning_content / reasoning / thinking / 正文里的 think 标签 */
function pickThinking(j: any, content: any): { thought: string; text: string } {
  const m = j && j.choices && j.choices[0] && j.choices[0].message;
  let thought = '';
  let body = '';

  if (Array.isArray(content)) {
    const bits: string[] = [];
    const ths: string[] = [];
    content.forEach((p: any) => {
      if (typeof p === 'string') {
        bits.push(p);
        return;
      }
      if (!p) return;
      if (p.thinking || (p.type && /think/i.test(String(p.type)))) {
        ths.push(String(p.thinking || p.text || ''));
      } else {
        bits.push(String(p.text || ''));
      }
    });
    body = bits.join('');
    thought = ths.join('\n').trim();
  } else {
    body = String(content == null ? '' : content);
  }

  if (!thought && m) {
    let r: any = m.reasoning_content ?? m.reasoning ?? m.thinking ?? '';
    if (Array.isArray(r)) {
      r = r
        .map((x: any) =>
          typeof x === 'string' ? x : (x && (x.text || x.reasoning || x.summary)) || ''
        )
        .join('\n');
    }
    if (!r && Array.isArray(m.reasoning_details)) {
      r = m.reasoning_details
        .map((x: any) => (x && (x.text || x.summary)) || '')
        .filter(Boolean)
        .join('\n');
    }
    thought = String(r || '').trim();
  }

  if (!thought) {
    const k = body.match(/<think(?:ing)?>([\s\S]*?)<\/think(?:ing)?>/i);
    if (k) {
      thought = k[1].trim();
      const at = k.index || 0;
      body = (body.slice(0, at) + body.slice(at + k[0].length)).trim();
    }
  }

  return { thought, text: body.trim() };
}

async function getWx(city: string): Promise<{ t: string; d: string } | null> {
  try {
    const c = JSON.parse(localStorage.getItem(WX_KEY) || 'null');
    if (c && c.city === city && Date.now() - (c.at || 0) < 600000) return c;
  } catch {
    /* ignore */
  }
  try {
    const r = await fetch(`https://wttr.in/${encodeURIComponent(city)}?format=j1`);
    const j: any = await r.json();
    const cur = j && j.current_condition && j.current_condition[0];
    if (!cur) return null;
    const out = {
      city,
      t: String(cur.temp_C),
      d: (cur.weatherDesc && cur.weatherDesc[0] && cur.weatherDesc[0].value) || '',
      at: Date.now(),
    };
    try {
      localStorage.setItem(WX_KEY, JSON.stringify(out));
    } catch {
      /* ignore */
    }
    return out;
  } catch {
    return null;
  }
}

/* 把观测坞里开着的那几项带进对话 */
async function buildContext(): Promise<string> {
  let obs: any = {};
  try {
    obs = JSON.parse(localStorage.getItem('peciproco.obs') || '{}');
  } catch {
    obs = {};
  }
  const on = (k: string, d: boolean) => (obs[k] === undefined ? d : !!obs[k]);
  const lines: string[] = [];

  if (on('time', true)) {
    const d = new Date();
    const wd = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'][d.getDay()];
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    const th = d.getHours() < 6 || d.getHours() >= 19 ? '深夜' : '白天';
    const days =
      Math.max(1, Math.floor((d.getTime() - new Date('2026-12-24T00:00:00').getTime()) / 86400000) + 1);
    lines.push(
      `【时间】${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${hh}:${mm} ${wd}，${th}。你们在一起第 ${days} 天。`
    );
  }

  if (on('weather', true)) {
    const city = obs.city || '衡阳';
    const wx = await getWx(city);
    if (wx) lines.push(`【天气】${city} ${wx.t}°C ${wx.d}`.trim());
  }

  if (on('phone', true)) {
    try {
      const b: any = await (navigator as any).getBattery();
      lines.push(
        `【她的手机】电量 ${Math.round(b.level * 100)}%${b.charging ? '，正在充电' : '，没在充电'}`
      );
    } catch {
      /* ignore */
    }
  }

  return lines.join('\n');
}

/* 动作描写：***xxx*** 渲染为浅色字 */
function Rich({ text }: { text: string }) {
  const parts = text.split(/(\*\*\*[^*]+\*\*\*)/g);
  return (
    <>
      {parts.map((p, i) =>
        p.length > 6 && p.startsWith('***') && p.endsWith('***') ? (
          <span className="op-act" key={i}>
            {p.slice(3, -3)}
          </span>
        ) : (
          <span key={i}>{p}</span>
        )
      )}
    </>
  );
}

type Card = { kind: 'song'; title: string; sub: string; dur: number };

type Item =
  | { type: 'day'; label: string }
  | { type: 'div'; text: string }
  | {
      type: 'msg';
      from: 'her' | 'me';
      text: string;
      time?: string;
      meta?: string;
      think?: string;
      thinkSec?: number;
    }
  | { type: 'img'; from: 'her' | 'me'; src: string; time?: string; lost?: boolean }
  | { type: 'voice'; from: 'her' | 'me'; dur: number; src?: string; time?: string }
  | { type: 'think'; sec: number; thought: string; time?: string }
  | { type: 'note'; text: string }
  | { type: 'call'; dur: number }
  | { type: 'card'; from: 'her' | 'me'; card: Card; time?: string };

type Sheet = 'profile' | 'more' | 'setting' | 'clip' | 'emoji' | 'note' | null;

const EMOJIS = [
  '😌', '😑', '🥲', '🙂', '😶', '😮‍💨',
  '🫠', '😴', '🥺', '😤', '😩', '😭',
  '🤍', '🖤', '✨', '🌙', '🕯', '🫧',
  '♪', '☕️', '🍜', '🌧', '🐈', '💤',
];

function loadItems(sid: string): Item[] {
  try {
    const s = localStorage.getItem('peciproco.chat.' + sid);
    return s ? (JSON.parse(s) as Item[]) : [];
  } catch {
    return [];
  }
}

function stripItems(list: Item[]): Item[] {
  return list.map((it) => {
    if (it.type === 'img' && (it.src.startsWith('data:') || it.src.startsWith('blob:'))) {
      return { ...it, src: '', lost: true };
    }
    if (it.type === 'voice' && it.src) {
      return { ...it, src: undefined };
    }
    return it;
  });
}

function CardView({
  card,
  playing,
  pos,
  onToggle,
}: {
  card: Card;
  playing: boolean;
  pos: number;
  onToggle: () => void;
}) {
  const cur = Math.min(pos, card.dur);
  const pct = Math.min(100, (cur / card.dur) * 100);
  return (
    <div className="ch-card ch-song">
      <div className="ch-card-row">
        <span className="ch-art" style={{ backgroundImage: `url(${ART})` }} />
        <span className="ch-card-text">
          <span className="ch-card-name">{card.title}</span>
          <span className="ch-card-meta">{card.sub}</span>
        </span>
        <button className="ch-card-btn" onClick={onToggle} aria-label={playing ? '暂停' : '播放'}>
          {playing ? <PauseIcon /> : <PlayIcon />}
        </button>
      </div>
      <div className="ch-song-bar">
        <span className="ch-card-meta">{mmss(cur)}</span>
        <span className="ch-line">
          <i style={{ width: `${pct}%` }} />
        </span>
        <span className="ch-card-meta">{mmss(card.dur)}</span>
      </div>
    </div>
  );
}

function VoiceView({ dur, on, onPlay }: { dur: number; on: boolean; onPlay: () => void }) {
  return (
    <button
      className={on ? 'ch-voice on' : 'ch-voice'}
      onClick={onPlay}
      aria-label="语音"
      style={{ width: `${Math.min(206, 88 + dur * 5)}px` }}
    >
      <span className="ch-voice-ic">{on ? <PauseIcon /> : <PlayIcon />}</span>
      <span className="ch-voice-wave">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => (
          <i key={i} style={{ height: `${6 + ((i * 7 + dur * 3) % 13)}px` }} />
        ))}
      </span>
      <span className="ch-voice-dur">{mmss(dur)}</span>
    </button>
  );
}

export default function Chat({
  onMenu,
  sid,
  onTitle,
}: {
  onMenu: () => void;
  sid?: string;
  onTitle?: (t: string) => void;
}) {
  const key = sid || 'default';
  const storeKey = 'peciproco.chat.' + key;

  const [items, setItems] = useState<Item[]>(() => loadItems(key));
  const [text, setText] = useState('');
  const [sheet, setSheet] = useState<Sheet>(null);
  const [openThink, setOpenThink] = useState<number | null>(null);
  const [pending, setPending] = useState(false);
  const [toast, setToast] = useState('');
  const [lightbox, setLightbox] = useState<string | null>(null);

  const [playing, setPlaying] = useState(false);
  const [pos, setPos] = useState(4);

  const [calling, setCalling] = useState(false);
  const [callSec, setCallSec] = useState<number | null>(null);

  const [recSec, setRecSec] = useState<number | null>(null);

  const [showTime, setShowTime] = useState(true);
  const [showUsage, setShowUsage] = useState(true);
  const [bigText, setBigText] = useState(false);

  const [voiceOn, setVoiceOn] = useState<string | null>(null);

  const body = useRef<HTMLDivElement>(null);
  const albumRef = useRef<HTMLInputElement>(null);
  const camRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recRef = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const recAt = useRef(0);
  const toastTimer = useRef<number | null>(null);
  const ctxRef = useRef('');
  const titleRef = useRef('');

  const flash = (m: string) => {
    setToast(m);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 2600);
  };

  const scrollDown = () =>
    requestAnimationFrame(() => {
      const el = body.current;
      if (el) el.scrollTop = el.scrollHeight;
    });

  /* 存盘 */
  useEffect(() => {
    try {
      localStorage.setItem(storeKey, JSON.stringify(stripItems(items)));
    } catch {
      /* 存不下就下次再说 */
    }
    const first = items.find((i) => i.type === 'msg' && i.from === 'me');
    const t = first && first.type === 'msg' ? first.text.replace(/\*\*\*/g, '').slice(0, 14) : '';
    if (t && t !== titleRef.current) {
      titleRef.current = t;
      onTitle && onTitle(t);
    }
  }, [items]);

  /* 开场先拉一次观测坞的上下文 */
  useEffect(() => {
    let alive = true;
    buildContext()
      .then((c) => {
        if (alive) ctxRef.current = c;
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const push = (it: Item) => {
    setItems((l) => [...l, it]);
    scrollDown();
  };

  /* 回复一个字一个字出 */
  const reveal = (full: string) => {
    const step = Math.max(1, Math.ceil(full.length / 42));
    let i = 0;
    const id = window.setInterval(() => {
      i = Math.min(full.length, i + step);
      const part = full.slice(0, i);
      setItems((l) => {
        const n = [...l];
        const last = n[n.length - 1];
        if (last && last.type === 'msg' && last.from === 'her') {
          n[n.length - 1] = { ...last, text: part };
        }
        return n;
      });
      if (i >= full.length) window.clearInterval(id);
    }, 26);
    scrollDown();
  };

  const send = async () => {
    const v = text.trim();
    if (!v || pending) return;

    const mine: Item = { type: 'msg', from: 'me', text: v, time: hhmm() };
    setText('');
    const next: Item[] = [...items, mine];
    setItems(next);
    scrollDown();

    const api = readApi();
    if (!api) {
      setItems((l) => l.slice(0, -1));
      setText(v);
      flash('还没填对话 API');
      return;
    }

    setPending(true);
    const t0 = Date.now();
    try {
      const msgs: { role: string; content: string }[] = [];
      const sys = [(api.system || '').trim() || DEFAULT_SYSTEM, ctxRef.current].filter(Boolean).join('\n');
      msgs.push({ role: 'system', content: sys });
      next.forEach((it) => {
        if (it.type === 'msg') {
          msgs.push({
            role: it.from === 'me' ? 'user' : 'assistant',
            content: it.text.replace(/\*\*\*/g, ''),
          });
        }
      });

      const base = String(api.base).replace(/\/+$/, '');
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (api.key) headers.Authorization = `Bearer ${api.key}`;

      const r = await fetch(`${base}/chat/completions`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: api.model,
          messages: msgs,
          temperature: Number(api.temp) || 0.9,
          max_tokens: Number(api.maxTokens) || 1024,
        }),
      });

      if (!r.ok) {
        const t = await r.text();
        throw new Error(`HTTP ${r.status} ${t.slice(0, 60)}`);
      }

      const j: any = await r.json();
      const m = j && j.choices && j.choices[0] && j.choices[0].message;
      const pick = pickThinking(j, m && m.content);
      if (!pick.text) throw new Error('空回复');

      const sec = Math.max(1, Math.round((Date.now() - t0) / 1000));
      setItems((l) => [
        ...l,
        {
          type: 'msg',
          from: 'her',
          text: '',
          time: hhmm(),
          think: pick.thought || undefined,
          thinkSec: pick.thought ? sec : undefined,
        },
      ]);
      reveal(pick.text);
    } catch (e: any) {
      setItems((l) => l.slice(0, -1));
      setText(v);
      flash('没连上 · ' + String((e && e.message) || '').slice(0, 48));
    } finally {
      setPending(false);
    }
  };

  const readFile = (f: File | undefined) => {
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      if (typeof r.result === 'string') push({ type: 'img', from: 'me', src: r.result, time: hhmm() });
    };
    r.readAsDataURL(f);
  };

  /* 歌曲卡片进度 */
  useEffect(() => {
    if (!playing) return;
    const t = window.setInterval(() => setPos((p) => p + 1), 1000);
    return () => window.clearInterval(t);
  }, [playing]);

  useEffect(() => {
    if (pos >= SONG_DUR) {
      setPlaying(false);
      setPos(0);
    }
  }, [pos]);

  /* 通话 */
  useEffect(() => {
    if (!calling) return;
    const t = window.setTimeout(() => {
      setCalling(false);
      setCallSec(0);
    }, 2200);
    return () => window.clearTimeout(t);
  }, [calling]);

  const inCall = callSec !== null;
  useEffect(() => {
    if (!inCall) return;
    const t = window.setInterval(() => setCallSec((s) => (s === null ? null : s + 1)), 1000);
    return () => window.clearInterval(t);
  }, [inCall]);

  const hangUp = () => {
    if (calling) {
      setCalling(false);
      return;
    }
    const d = callSec ?? 0;
    setCallSec(null);
    if (d > 0) push({ type: 'call', dur: d });
  };

  /* 录音 */
  const recording = recSec !== null;
  useEffect(() => {
    if (!recording) return;
    const t = window.setInterval(() => setRecSec((s) => (s === null ? null : s + 1)), 1000);
    return () => window.clearInterval(t);
  }, [recording]);

  const toggleRec = async () => {
    if (recording) {
      recRef.current?.stop();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunks.current = [];
      mr.ondataavailable = (e) => {
        if (e.data && e.data.size) chunks.current.push(e.data);
      };
      mr.onstop = () => {
        const dur = Math.max(1, Math.round((Date.now() - recAt.current) / 1000));
        const blob = new Blob(chunks.current, { type: mr.mimeType || 'audio/webm' });
        const src = blob.size > 0 ? URL.createObjectURL(blob) : undefined;
        stream.getTracks().forEach((t) => t.stop());
        setRecSec(null);
        push({ type: 'voice', from: 'me', dur, src, time: hhmm() });
      };
      recRef.current = mr;
      recAt.current = Date.now();
      mr.start();
      setRecSec(0);
      setSheet(null);
    } catch {
      flash('麦克风没打开');
    }
  };

  const playVoice = (src?: string) => {
    if (!src) {
      flash('这条语音没录到声音');
      return;
    }
    const a = audioRef.current || (audioRef.current = new Audio());
    a.onended = () => setVoiceOn(null);
    if (voiceOn === src) {
      a.pause();
      setVoiceOn(null);
      return;
    }
    a.src = src;
    a.play()
      .then(() => setVoiceOn(src))
      .catch(() => flash('播不出来'));
  };

  const copyAll = () => {
    const lines = items
      .map((it) => {
        if (it.type === 'msg') return `${it.from === 'me' ? '我' : '允慈'}：${it.text}`;
        if (it.type === 'img') return '[图片]';
        if (it.type === 'voice') return `[语音 ${mmss(it.dur)}]`;
        if (it.type === 'call') return `[通话 ${mmss(it.dur)}]`;
        if (it.type === 'note') return `· ${it.text}`;
        if (it.type === 'div') return `— ${it.text} —`;
        if (it.type === 'card') return `[歌曲] ${it.card.title} — ${it.card.sub}`;
        return '';
      })
      .filter(Boolean)
      .join('\n');
    const p = navigator.clipboard && navigator.clipboard.writeText(lines);
    if (p && typeof p.then === 'function') {
      p.then(() => flash('已复制')).catch(() => flash('复制不了'));
    } else {
      flash('复制不了');
    }
  };

  return (
    <div className={bigText ? 'chat big' : 'chat'}>
      <header className="ch-head">
        <button className="ch-square" onClick={onMenu} aria-label="侧栏">
          <MenuIcon />
        </button>

        <div className="ch-who">
          <button
            className="ch-ava"
            style={{ backgroundImage: `url(${HER})` }}
            onClick={() => setSheet('profile')}
            aria-label="资料"
          >
            <i />
          </button>
          <div className="ch-id">
            <div className="ch-name">允慈</div>
            <div className="ch-mood">● 想把手里的手机抢过来</div>
          </div>
        </div>

        <div className="ch-tools">
          <button className="ch-round" aria-label="通话" onClick={() => setCalling(true)}>
            <PhoneIcon />
          </button>
          <button className="ch-round" aria-label="聊天设置" onClick={() => setSheet('setting')}>
            <WrenchIcon />
          </button>
          <button className="ch-round" aria-label="更多" onClick={() => setSheet('more')}>
            <DotsIcon />
          </button>
        </div>
      </header>

      <div className="ch-body" ref={body}>
        {items.length === 0 && !pending && (
          <div className="op-empty">
            <div className="op-empty-t">还没有话。</div>
            <div className="op-empty-s">说一句，我就接。</div>
          </div>
        )}

        {items.map((it, i) => {
          if (it.type === 'day') {
            return (
              <div className="ch-day" key={i}>
                {it.label}
              </div>
            );
          }

          if (it.type === 'div') {
            return (
              <div className="op-div" key={i}>
                <div className="op-div-line">
                  <i />
                  <span className="op-div-star">✦</span>
                  <i />
                </div>
                <div className="op-div-text">{it.text}</div>
              </div>
            );
          }

          if (it.type === 'call') {
            return (
              <div className="ch-call-pill" key={i}>
                通话结束 · {mmss(it.dur)}
              </div>
            );
          }

          if (it.type === 'note') {
            return (
              <button className="ch-note" key={i} onClick={() => setSheet('note')}>
                {it.text}
              </button>
            );
          }

          if (it.type === 'think') {
            const open = openThink === i;
            return (
              <div className="op-msg her" key={i}>
                <button
                  className="op-think"
                  onClick={() => setOpenThink(open ? null : i)}
                  aria-label="Thinking"
                >
                  <span className="op-star">✦</span>
                  Think {it.sec}s
                </button>
                {open && <div className="op-thought">{it.thought}</div>}
              </div>
            );
          }

          if (it.type === 'voice') {
            const me = it.from === 'me';
            return (
              <div className={me ? 'op-msg me' : 'op-msg her'} key={i}>
                <div className={me ? 'op-row me' : 'op-row'}>
                  <span
                    className="op-ava"
                    style={{ backgroundImage: `url(${me ? ME : HER})` }}
                  />
                  <VoiceView
                    dur={it.dur}
                    on={!!it.src && voiceOn === it.src}
                    onPlay={() => playVoice(it.src)}
                  />
                </div>
                {showTime && it.time && (
                  <div className={me ? 'op-time me' : 'op-time her'}>{it.time}</div>
                )}
              </div>
            );
          }

          if (it.type === 'img') {
            const me = it.from === 'me';
            return (
              <div className={me ? 'op-msg me' : 'op-msg her'} key={i}>
                <div className={me ? 'op-row me' : 'op-row'}>
                  <span
                    className="op-ava"
                    style={{ backgroundImage: `url(${me ? ME : HER})` }}
                  />
                  {it.lost || !it.src ? (
                    <div className="op-lost">图片已清理</div>
                  ) : (
                    <button
                      className="op-img"
                      style={{ backgroundImage: `url(${it.src})` }}
                      onClick={() => setLightbox(it.src)}
                      aria-label="看大图"
                    />
                  )}
                </div>
                {showTime && it.time && (
                  <div className={me ? 'op-time me' : 'op-time her'}>{it.time}</div>
                )}
              </div>
            );
          }

          if (it.type === 'card') {
            const me = it.from === 'me';
            return (
              <div className={me ? 'op-msg me' : 'op-msg her'} key={i}>
                <div className={me ? 'op-row me' : 'op-row'}>
                  <span
                    className="op-ava"
                    style={{ backgroundImage: `url(${me ? ME : HER})` }}
                  />
                  <CardView
                    card={it.card}
                    playing={playing}
                    pos={pos}
                    onToggle={() => setPlaying((p) => !p)}
                  />
                </div>
                {showTime && it.time && (
                  <div className={me ? 'op-time me' : 'op-time her'}>{it.time}</div>
                )}
              </div>
            );
          }

          const me = it.from === 'me';
          const hasThink = !me && !!it.think;
          const thinkOpen = openThink === i;
          return (
            <div className={me ? 'op-msg me' : 'op-msg her'} key={i}>
              {hasThink && (
                <button
                  className="op-think"
                  onClick={() => setOpenThink(thinkOpen ? null : i)}
                  aria-label="Thinking"
                >
                  <span className="op-star">✦</span>
                  {it.thinkSec ? `Think ${it.thinkSec}s` : 'Think'}
                  <span className={thinkOpen ? 'op-caret open' : 'op-caret'}>⌄</span>
                </button>
              )}
              {hasThink && thinkOpen && <div className="op-thought">{it.think}</div>}
              <div className={me ? 'op-row me' : 'op-row'}>
                <span className="op-ava" style={{ backgroundImage: `url(${me ? ME : HER})` }} />
                <div className="op-bubble">
                  <Rich text={it.text} />
                </div>
              </div>
              {showTime && it.time && (
                <div className={me ? 'op-time me' : 'op-time her'}>{it.time}</div>
              )}
              {!me && showUsage && it.meta && <div className="op-meta">{it.meta}</div>}
            </div>
          );
        })}

        {pending && (
          <div className="op-msg her">
            <div className="op-think">
              <span className="op-star">✦</span>
              Thinking…
            </div>
          </div>
        )}
      </div>

      <div className="ch-compose">
        {recording ? (
          <div className="ch-bar ch-recbar">
            <span className="ch-recdot" />
            <span className="ch-rectext">录音中 {mmss(recSec ?? 0)}</span>
            <button className="ch-recsend" onClick={toggleRec}>
              发送
            </button>
          </div>
        ) : (
          <div className="ch-bar">
            <button className="ch-clip" aria-label="附件" onClick={() => setSheet('clip')}>
              <ClipIcon />
            </button>
            <input
              className="ch-field"
              placeholder="跟我说点什么吧…"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') send();
              }}
            />
            <button className="ch-in-btn" aria-label="表情" onClick={() => setSheet('emoji')}>
              <EmojiIcon />
            </button>
            <button className="ch-in-btn" aria-label="语音" onClick={() => toggleRec()}>
              <MicIcon />
            </button>
            <button className="ch-send" onClick={() => send()} aria-label="发送">
              <PlaneIcon />
            </button>
          </div>
        )}
      </div>

      <input
        ref={albumRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          readFile(e.target.files && e.target.files[0]);
          e.currentTarget.value = '';
        }}
      />
      <input
        ref={camRef}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={(e) => {
          readFile(e.target.files && e.target.files[0]);
          e.currentTarget.value = '';
        }}
      />

      {sheet && (
        <>
          <div className="ch-sheet-scrim" onClick={() => setSheet(null)} />
          <div className="ch-sheet">
            <div className="ch-sheet-handle" />

            {sheet === 'profile' && (
              <>
                <div className="ch-prof">
                  <span className="ch-prof-ava" style={{ backgroundImage: `url(${HER})` }} />
                  <div>
                    <div className="ch-prof-name">允慈</div>
                    <div className="ch-prof-sub">在一起第 7 天 · 自 2026.12.24</div>
                  </div>
                </div>
                <div className="ch-sheet-text">● 想把手里的手机抢过来</div>
                <div className="ch-sheet-text">不回消息的时候，多半是盯着屏幕等你先开口。</div>
              </>
            )}

            {sheet === 'more' && (
              <div className="ch-list">
                <button className="ch-item" onClick={copyAll}>
                  复制全部对话
                </button>
                <button
                  className="ch-item"
                  onClick={() => {
                    setItems([]);
                    setSheet(null);
                    flash('清空了');
                  }}
                >
                  清空这段对话
                </button>
              </div>
            )}

            {sheet === 'setting' && (
              <div className="ch-list">
                <button className="ch-item" onClick={() => setShowTime((v) => !v)}>
                  显示时间<span className="ch-sw">{showTime ? '开' : '关'}</span>
                </button>
                <button className="ch-item" onClick={() => setShowUsage((v) => !v)}>
                  显示用量<span className="ch-sw">{showUsage ? '开' : '关'}</span>
                </button>
                <button className="ch-item" onClick={() => setBigText((v) => !v)}>
                  气泡字号<span className="ch-sw">{bigText ? '大' : '标准'}</span>
                </button>
              </div>
            )}

            {sheet === 'clip' && (
              <div className="ch-list">
                <button
                  className="ch-item"
                  onClick={() => {
                    setSheet(null);
                    albumRef.current && albumRef.current.click();
                  }}
                >
                  从相册选一张
                </button>
                <button
                  className="ch-item"
                  onClick={() => {
                    setSheet(null);
                    camRef.current && camRef.current.click();
                  }}
                >
                  拍一张
                </button>
                <button
                  className="ch-item"
                  onClick={() => {
                    setSheet(null);
                    push({
                      type: 'card',
                      from: 'me',
                      card: { kind: 'song', title: 'Still raining.', sub: '特别的人', dur: 221 },
                      time: hhmm(),
                    });
                  }}
                >
                  发一张歌曲卡片
                </button>
              </div>
            )}

            {sheet === 'emoji' && (
              <div className="ch-emojis">
                {EMOJIS.map((e) => (
                  <button
                    className="ch-emoji"
                    key={e}
                    onClick={() => {
                      setText((t) => t + e);
                      setSheet(null);
                    }}
                  >
                    {e}
                  </button>
                ))}
              </div>
            )}

            {sheet === 'note' && (
              <>
                <div className="ch-sheet-title">偷走的</div>
                <div className="ch-noteview">
                  <span style={{ backgroundImage: `url(${SHOT})` }} />
                </div>
                <div className="ch-sheet-text">允慈 看了看，很喜欢，偷了。</div>
              </>
            )}
          </div>
        </>
      )}

      {lightbox && (
        <div className="ch-lightbox" onClick={() => setLightbox(null)}>
          <span style={{ backgroundImage: `url(${lightbox})` }} />
        </div>
      )}

      {(calling || inCall) && (
        <div className="ch-call">
          <div className="ch-call-inner">
            <span className="ch-call-ava" style={{ backgroundImage: `url(${HER})` }} />
            <div className="ch-call-name">允慈</div>
            <div className="ch-call-t">{calling ? '正在呼叫…' : mmss(callSec ?? 0)}</div>
            <button className="ch-call-hang" onClick={hangUp} aria-label="挂断">
              ✕
            </button>
          </div>
        </div>
      )}

      {toast && <div className="ch-toast">{toast}</div>}
    </div>
  );
}
