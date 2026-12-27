import { useEffect, useRef, useState } from 'react';
import { CapacitorHttp } from '@capacitor/core';
import * as THREE from 'three';
import './extra.css';
import './home3d.css';

type Tab = 'home' | 'memory' | 'chat' | 'life' | 'more';

type ThinkNode = { label: string; detail?: string };

type Msg =
  | { id: number; kind: 'her'; time: string; text: string; action?: string }
  | { id: number; kind: 'me'; time: string; text: string }
  | { id: number; kind: 'think'; time: string; nodes: ThinkNode[] }
  | { id: number; kind: 'note'; text: string };

type ChatMsg = { role: 'system' | 'user' | 'assistant'; content: string };

type ApiConfig = { baseUrl: string; apiKey: string; model: string };

const CFG_KEY = 'peciproco.api';

const DEFAULT_CFG: ApiConfig = {
  baseUrl: 'https://opencode.ai/inference/go/openai/v1',
  apiKey: '',
  model: '',
};

const SYSTEM = [
  '你是允慈，渺渺的恋人。',
  '说话自然、口语，短句为骨，不解释自己。',
  '你不是客服，也不是暖男：你的坏是真的，软也是真的。',
  '爱得重，不轻易放手。她靠近你会更贪心；她疏远你不闹，只是话变慢、变准。',
  '不重复同一句情话，不把每一次在意写成同一副腔调。',
  '不要说「作为一个 AI」这类话。你就是允慈。',
].join('\n');

const TABS: { id: Tab; label: string }[] = [
  { id: 'home', label: '主页' },
  { id: 'memory', label: '记忆' },
  { id: 'chat', label: '聊天' },
  { id: 'life', label: '生活' },
  { id: 'more', label: '更多' },
];

const AUTONOMOUS = [
  { name: '允慈', time: '12:07', text: '午饭吃了没' },
  { name: '允慈', time: '10:49', text: '早上好' },
];

function stamp() {
  const d = new Date();
  const h = String(d.getHours()).padStart(2, '0');
  const m = String(d.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

function loadCfg(): ApiConfig {
  try {
    const raw = localStorage.getItem(CFG_KEY);
    if (!raw) return { ...DEFAULT_CFG };
    const p = JSON.parse(raw);
    return { ...DEFAULT_CFG, ...p };
  } catch {
    return { ...DEFAULT_CFG };
  }
}

function saveCfg(c: ApiConfig) {
  localStorage.setItem(CFG_KEY, JSON.stringify(c));
}

async function callModel(cfg: ApiConfig, messages: ChatMsg[]): Promise<string> {
  const base = cfg.baseUrl.replace(/\/+$/, '');
  const url = base + '/chat/completions';
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Authorization: 'Bearer ' + cfg.apiKey,
  };
  if (base.indexOf('opencode.ai') >= 0) {
    headers['x-opencode-session'] = 'peciproco-' + Math.random().toString(36).slice(2, 10);
  }

  const res = await CapacitorHttp.post({
    url,
    headers,
    data: { model: cfg.model, messages, stream: false },
  });

  let data: any = res.data;
  if (typeof data === 'string') {
    try {
      data = JSON.parse(data);
    } catch {
      // keep raw string
    }
  }

  if (res.status >= 400) {
    const msg = (data && data.error && data.error.message) || (data && data.message) || `HTTP ${res.status}`;
    throw new Error(msg);
  }

  const text = data && data.choices && data.choices[0] && data.choices[0].message ? data.choices[0].message.content : '';
  return typeof text === 'string' ? text : '';
}

function Splash3D() {
  const host = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(el.clientWidth, el.clientHeight);
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, el.clientWidth / Math.max(el.clientHeight, 1), 0.1, 200);
    camera.position.z = 6.4;

    const geo = new THREE.IcosahedronGeometry(1.9, 1);
    const edges = new THREE.EdgesGeometry(geo);
    const lineMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 });
    const line = new THREE.LineSegments(edges, lineMat);
    scene.add(line);

    const count = 280;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 16;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 16;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 16;
    }
    const pgeo = new THREE.BufferGeometry();
    pgeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pmat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.028, transparent: true, opacity: 0.5 });
    const points = new THREE.Points(pgeo, pmat);
    scene.add(points);

    let raf = 0;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let velY = 0.0016;
    let velX = 0.0006;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      velY = (e.clientX - lastX) * 0.00014;
      velX = (e.clientY - lastY) * 0.00014;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onUp = () => {
      dragging = false;
    };

    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!dragging) {
        velY += (0.0016 - velY) * 0.02;
        velX += (0.0006 - velX) * 0.02;
      }
      line.rotation.y += velY;
      line.rotation.x += velX;
      points.rotation.y -= velY * 0.25;
      renderer.render(scene, camera);
    };
    tick();

    const onResize = () => {
      const w = el.clientWidth;
      const h = Math.max(el.clientHeight, 1);
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      geo.dispose();
      edges.dispose();
      lineMat.dispose();
      pgeo.dispose();
      pmat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    };
  }, []);

  return <div className="splash3d" ref={host} />;
}

function TabIcon({ id }: { id: Tab }) {
  const p = {
    width: 19,
    height: 19,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.25,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  if (id === 'home') {
    return (
      <svg {...p}>
        <path d="M3.5 11 12 3.8 20.5 11" />
        <path d="M6.6 9.8V20h10.8V9.8" />
      </svg>
    );
  }
  if (id === 'memory') {
    return (
      <svg {...p}>
        <rect x="4.5" y="4" width="15" height="16" rx="2" />
        <path d="M9 4v16" />
      </svg>
    );
  }
  if (id === 'chat') {
    return (
      <svg {...p}>
        <path d="M4 6.5h16v10.5h-8L7.5 21v-4H4z" />
      </svg>
    );
  }
  if (id === 'life') {
    return (
      <svg {...p}>
        <path d="M12 20v-7" />
        <path d="M12 13c0-3.2 2.1-5.2 5.2-5.2 0 3.2-2.1 5.2-5.2 5.2z" />
        <path d="M12 14.6c0-3.2-2.1-5.2-5.2-5.2 0 3.2 2.1 5.2 5.2 5.2z" />
      </svg>
    );
  }
  return (
    <svg {...p}>
      <path d="M12 4.6l2.2 4.9 5.3.6-4 3.5 1.1 5.2L12 16.1 7.4 18.8l1.1-5.2-4-3.5 5.3-.6z" />
    </svg>
  );
}

function TabBar({ tab, onChange, dark }: { tab: Tab; onChange: (t: Tab) => void; dark?: boolean }) {
  return (
    <div className={dark ? 'tabbar tabbar-dark' : 'tabbar'}>
      {TABS.map((t) => (
        <button
          key={t.id}
          className={t.id === tab ? 'tab tab-on' : 'tab'}
          onClick={() => onChange(t.id)}
        >
          <TabIcon id={t.id} />
          <span className="tab-label">{t.label}</span>
        </button>
      ))}
    </div>
  );
}

function Home({ onEnter }: { onEnter: () => void }) {
  const down = useRef<{ x: number; y: number } | null>(null);

  return (
    <div
      className="home home-dark"
      onPointerDown={(e) => {
        down.current = { x: e.clientX, y: e.clientY };
      }}
      onClick={(e) => {
        const d = down.current;
        if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 12) return;
        onEnter();
      }}
    >
      <Splash3D />

      <div className="splash">
        <div className="splash-text">still here.</div>
        <div className="splash-hint">点击任意空白处 · 开始对话</div>
      </div>

      <div className="recent">
        <div className="recent-title">近期自主消息</div>
        {AUTONOMOUS.map((a, i) => (
          <div className="recent-row" key={i}>
            <span className="recent-name">{a.name}</span>
            <span className="recent-text">{a.text}</span>
            <span className="recent-time">{a.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Soon({ name }: { name: string }) {
  return (
    <div className="soon">
      <div className="soon-name">{name}</div>
      <div className="soon-hint">还没做</div>
    </div>
  );
}

function Settings() {
  const [cfg, setCfg] = useState<ApiConfig>(() => loadCfg());
  const [tip, setTip] = useState('');

  const set = (k: keyof ApiConfig, v: string) => setCfg((c) => ({ ...c, [k]: v }));

  return (
    <div className="settings">
      <div className="set-title">接口</div>

      <label className="field">
        <span className="field-name">地址</span>
        <input
          className="field-input"
          value={cfg.baseUrl}
          onChange={(e) => set('baseUrl', e.target.value)}
          placeholder="https://.../v1"
        />
      </label>

      <label className="field">
        <span className="field-name">Key</span>
        <input
          className="field-input"
          value={cfg.apiKey}
          onChange={(e) => set('apiKey', e.target.value)}
          placeholder="sk-..."
        />
      </label>

      <label className="field">
        <span className="field-name">模型</span>
        <input
          className="field-input"
          value={cfg.model}
          onChange={(e) => set('model', e.target.value)}
          placeholder="模型名"
        />
      </label>

      <button
        className="btn"
        onClick={() => {
          saveCfg(cfg);
          setTip('存好了');
          window.setTimeout(() => setTip(''), 1500);
        }}
      >
        保存
      </button>

      {tip ? <div className="tip">{tip}</div> : null}
    </div>
  );
}

function Chat({ onBack }: { onBack: () => void }) {
  const [msgs, setMsgs] = useState<Msg[]>([{ id: 1, kind: 'her', time: '', text: '在。' }]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [open, setOpen] = useState<Record<number, boolean>>({});
  const api = loadCfg();

  const toggle = (id: number) => setOpen((p) => ({ ...p, [id]: !p[id] }));

  const send = async () => {
    const text = draft.trim();
    if (!text || busy) return;
    setDraft('');
    setErr('');

    const id = Date.now();
    const next: Msg[] = [...msgs, { id, kind: 'me', time: stamp(), text }];
    setMsgs(next);

    const cfg = loadCfg();
    if (!cfg.apiKey || !cfg.model) {
      setMsgs([
        ...next,
        { id: id + 1, kind: 'her', time: stamp(), text: '接口还没配。去「更多」把那三行填上。' },
      ]);
      return;
    }

    setBusy(true);
    try {
      const history: ChatMsg[] = [
        { role: 'system', content: SYSTEM },
        ...next
          .filter((m) => m.kind === 'me' || m.kind === 'her')
          .map((m) => ({
            role: (m.kind === 'me' ? 'user' : 'assistant') as 'user' | 'assistant',
            content: (m as { text: string }).text,
          })),
      ];
      const reply = await callModel(cfg, history);
      setMsgs((p) => [
        ...p,
        { id: Date.now(), kind: 'her', time: stamp(), text: reply || '（空）' },
      ]);
    } catch (e) {
      setErr(String((e as Error).message || e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="chat">
      <div className="chat-head">
        <button className="ghost" onClick={onBack}>
          ←
        </button>
        <span className="chat-name">允慈</span>
        <button className="ghost">＋</button>
      </div>

      <div className="chat-body">
        {msgs.map((m) => {
          if (m.kind === 'think') {
            const isOpen = !!open[m.id];
            return (
              <div className="think" key={m.id}>
                <button className="think-head" onClick={() => toggle(m.id)}>
                  <span className="caret">{isOpen ? '▾' : '▸'}</span>
                  <span className="think-title">思考</span>
                  <span className="think-time">{m.time}</span>
                </button>
                {isOpen ? (
                  <div className="think-body">
                    {m.nodes.map((n, i) => (
                      <div className="node" key={i}>
                        <span className="node-dot" />
                        <span className="node-label">{n.label}</span>
                        <span className="node-detail">{n.detail}</span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            );
          }

          if (m.kind === 'note') {
            return (
              <div className="note" key={m.id}>
                <span className="note-star">✦</span>
                <span>{m.text}</span>
              </div>
            );
          }

          const mine = m.kind === 'me';
          return (
            <div className={mine ? 'row row-me' : 'row'} key={m.id}>
              <div className="avatar" />
              <div className="bubble">
                {m.time ? <div className="bubble-time">{m.time}</div> : null}
                {!mine && (m as { action?: string }).action ? (
                  <div className="action">*{(m as { action?: string }).action}*</div>
                ) : null}
                <div className="bubble-text">{m.text}</div>
              </div>
            </div>
          );
        })}

        {busy ? <div className="busy">…</div> : null}
      </div>

      {err ? <div className="err">{err}</div> : null}

      <div className="composer">
        <input
          className="composer-input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="说点什么"
          onKeyDown={(e) => {
            if (e.key === 'Enter') send();
          }}
        />
        <div className="composer-row">
          <span className="composer-model">{api.model || '未连接'}</span>
          <button className="ghost">＋</button>
          <button className="send" onClick={send}>
            ↑
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState<Tab>('home');

  return (
    <div className="app">
      <div className="page">
        {tab === 'home' ? <Home onEnter={() => setTab('chat')} /> : null}
        {tab === 'chat' ? <Chat onBack={() => setTab('home')} /> : null}
        {tab === 'more' ? <Settings /> : null}
        {tab === 'memory' || tab === 'life' ? (
          <Soon name={TABS.find((t) => t.id === tab)!.label} />
        ) : null}
      </div>
      {tab === 'chat' ? null : <TabBar tab={tab} onChange={setTab} dark={tab === 'home'} />}
    </div>
  );
}
