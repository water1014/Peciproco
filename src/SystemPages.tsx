import { useEffect, useState, type ReactNode } from 'react';
import './system.css';
import './slots.css';

export type SystemKind = 'obs' | 'mcp' | 'models';

const load = (k: string, d: any) => {
  try {
    const s = localStorage.getItem(k);
    return s ? JSON.parse(s) : d;
  } catch {
    return d;
  }
};

const save = (k: string, v: any) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* ignore */
  }
};

/* ---------------- 观测坞 ---------------- */

type Obs = {
  read: boolean;
  weather: boolean;
  time: boolean;
  memory: boolean;
  search: boolean;
  wake: boolean;
  map: boolean;
  phone: boolean;
  city: string;
  quiet: number;
  alarmOn: boolean;
  alarmAt: string;
};

const OBS_KEY = 'peciproco.obs';

const OBS_DEF: Obs = {
  read: true,
  weather: true,
  time: true,
  memory: true,
  search: true,
  wake: true,
  map: true,
  phone: true,
  city: '衡阳',
  quiet: 150,
  alarmOn: true,
  alarmAt: '08:00',
};

const TILES: { key: keyof Obs; name: string }[] = [
  { key: 'read', name: '网页阅读' },
  { key: 'weather', name: '天气' },
  { key: 'time', name: '时间感知' },
  { key: 'memory', name: 'Tether & Memory' },
  { key: 'search', name: '联网搜索' },
  { key: 'wake', name: '主动唤醒' },
  { key: 'map', name: '地图' },
  { key: 'phone', name: '手机监控' },
];

function Sw({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <button className={on ? 'sy-sw on' : 'sy-sw'} onClick={onClick} aria-label="开关">
      <i />
    </button>
  );
}

function CardRow({
  on,
  onToggle,
  title,
  desc,
  children,
}: {
  on: boolean;
  onToggle: () => void;
  title: string;
  desc: string;
  children?: ReactNode;
}) {
  return (
    <div className="sy-card">
      <div className="sy-card-h">
        <div className="sy-card-txt">
          <div className="sy-card-t">{title}</div>
          <div className="sy-card-d">{desc}</div>
        </div>
        <Sw on={on} onClick={onToggle} />
      </div>
      {on && children ? <div className="sy-body">{children}</div> : null}
    </div>
  );
}

function ObsPage({ onClose }: { onClose: () => void }) {
  const [cfg, setCfg] = useState<Obs>(() => ({ ...OBS_DEF, ...load(OBS_KEY, {}) }));
  const [now, setNow] = useState(() => new Date());
  const [wx, setWx] = useState<{ t?: string; d?: string; err?: boolean }>({});
  const [geo, setGeo] = useState<{ place?: string; err?: boolean }>({});
  const [bat, setBat] = useState<{ level?: number; charging?: boolean } | null>(null);
  const [cityDraft, setCityDraft] = useState(cfg.city);
  const [quietDraft, setQuietDraft] = useState(String(cfg.quiet));
  const [alarmDraft, setAlarmDraft] = useState(cfg.alarmAt);

  const patch = (p: Partial<Obs>) => {
    setCfg((c) => {
      const n = { ...c, ...p };
      save(OBS_KEY, n);
      return n;
    });
  };

  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    const nb: any = (navigator as any).getBattery;
    if (!nb) return;
    let b: any;
    const on = () => setBat({ level: b.level, charging: b.charging });
    nb.call(navigator)
      .then((res: any) => {
        b = res;
        on();
        res.addEventListener('levelchange', on);
        res.addEventListener('chargingchange', on);
      })
      .catch(() => {});
    return () => {
      if (b) {
        b.removeEventListener('levelchange', on);
        b.removeEventListener('chargingchange', on);
      }
    };
  }, []);

  const pullWeather = (city: string) => {
    setWx({});
    fetch(`https://wttr.in/${encodeURIComponent(city)}?format=j1`)
      .then((r) => r.json())
      .then((j: any) => {
        const c = j && j.current_condition && j.current_condition[0];
        if (!c) throw new Error('no data');
        setWx({ t: c.temp_C, d: (c.weatherDesc && c.weatherDesc[0] && c.weatherDesc[0].value) || '' });
      })
      .catch(() => setWx({ err: true }));
  };

  useEffect(() => {
    if (cfg.weather) pullWeather(cfg.city);
  }, [cfg.weather, cfg.city]);

  const pullGeo = () => {
    if (!navigator.geolocation) {
      setGeo({ err: true });
      return;
    }
    setGeo({});
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const lat = p.coords.latitude;
        const lon = p.coords.longitude;
        fetch(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=zh`
        )
          .then((r) => r.json())
          .then((j: any) =>
            setGeo({
              place:
                [j.city, j.principalSubdivision].filter(Boolean).join(' · ') ||
                `${lat.toFixed(3)}, ${lon.toFixed(3)}`,
            })
          )
          .catch(() => setGeo({ place: `${lat.toFixed(3)}, ${lon.toFixed(3)}` }));
      },
      () => setGeo({ err: true }),
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 }
    );
  };

  useEffect(() => {
    if (cfg.map) pullGeo();
  }, [cfg.map]);

  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const night = now.getHours() < 6 || now.getHours() >= 19;
  const days = Math.max(
    1,
    Math.floor((now.getTime() - new Date('2026-12-24T00:00:00').getTime()) / 86400000) + 1
  );

  const status = (k: keyof Obs) => {
    if (!cfg[k]) return '已关闭';
    if (k === 'read') return '已开启 · 自动解析';
    if (k === 'weather')
      return wx.t ? `${cfg.city} · ${wx.t}° ${wx.d || ''}`.trim() : wx.err ? '拉取失败' : '读取中…';
    if (k === 'time') return `${hh}:${mm} · ${night ? '夜' : '昼'}`;
    if (k === 'memory') return '协定与长期记忆';
    if (k === 'search') return '已开启 · 自主检索';
    if (k === 'wake') return `已开启 · 静默 ${cfg.quiet}m`;
    if (k === 'map') return geo.place ? `已定位 · ${geo.place}` : geo.err ? '未授权定位' : '定位中…';
    if (k === 'phone') return bat ? `已同步 · ${Math.round((bat.level || 0) * 100)}%` : '读取中…';
    return '';
  };

  return (
    <div className="sy">
      <header className="sy-top">
        <button className="sy-back" onClick={onClose} aria-label="返回">
          ‹
        </button>
        <div>
          <div className="sy-title">观测坞</div>
          <div className="sy-sub">BEND THE REALITY</div>
        </div>
      </header>

      <div className="sy-scroll">
        <div className="sy-block">
          <div className="sy-block-t">已开启功能</div>
          <div className="sy-grid">
            {TILES.map((t) => (
              <div className="sy-tile" key={String(t.key)}>
                <span className="sy-tile-n">{t.name}</span>
                <span className="sy-tile-s">{status(t.key)}</span>
              </div>
            ))}
          </div>
        </div>

        <CardRow
          on={cfg.read}
          onToggle={() => patch({ read: !cfg.read })}
          title="网页阅读"
          desc="聊天发送链接时，AI 自动打开网页阅读正文后回复。支持小红书、微信公众号、知乎、新闻资讯与博客链接。"
        />

        <CardRow
          on={cfg.weather}
          onToggle={() => patch({ weather: !cfg.weather })}
          title="天气"
          desc="实时感知你所在城市的晴雨与温差，赋予 AI 真实气象时空感。"
        >
          <div className="sy-row">
            <input
              className="sy-in"
              value={cityDraft}
              placeholder="城市"
              onChange={(e) => setCityDraft(e.target.value)}
            />
            <button
              className="sy-btn"
              onClick={() => {
                const c = cityDraft.trim();
                if (c) patch({ city: c });
              }}
            >
              锁定城市
            </button>
          </div>
          <div className="sy-read">
            <span>当前</span>
            <b>{wx.t ? `${cfg.city} · ${wx.t}°C ${wx.d || ''}` : wx.err ? '拉不到' : '读取中…'}</b>
          </div>
        </CardRow>

        <CardRow
          on={cfg.time}
          onToggle={() => patch({ time: !cfg.time })}
          title="时间感知"
          desc="把当下时刻、昼夜与你们在一起的天数告诉 AI。"
        >
          <div className="sy-read">
            <span>现在</span>
            <b>
              {hh}:{mm} · {night ? '夜' : '昼'}
            </b>
          </div>
          <div className="sy-read">
            <span>在一起</span>
            <b>第 {days} 天</b>
          </div>
        </CardRow>

        <CardRow
          on={cfg.memory}
          onToggle={() => patch({ memory: !cfg.memory })}
          title="Tether & Memory"
          desc="协定与长期记忆：把你们说定的事和旧事存下来，下次接着聊。"
        />

        <CardRow
          on={cfg.search}
          onToggle={() => patch({ search: !cfg.search })}
          title="联网搜索"
          desc="遇到未知事实或突发资讯时，AI 自主决定是否联网查证。"
        />

        <CardRow
          on={cfg.wake}
          onToggle={() => patch({ wake: !cfg.wake })}
          title="主动唤醒"
          desc="长时间未聊天时，AI 像现实好友一样主动找你发消息。"
        >
          <div className="sy-row">
            <span className="sy-lab">静默时长</span>
            <input
              className="sy-in sm"
              value={quietDraft}
              inputMode="numeric"
              onChange={(e) => setQuietDraft(e.target.value.replace(/[^0-9]/g, ''))}
            />
            <span className="sy-lab">分钟</span>
            <button
              className="sy-btn ghost"
              onClick={() => {
                const n = parseInt(quietDraft, 10);
                if (n > 0) patch({ quiet: n });
              }}
            >
              保存
            </button>
          </div>
          <div className="sy-row">
            <span className="sy-lab">定点叫醒</span>
            <input
              className="sy-in sm"
              value={alarmDraft}
              placeholder="08:00"
              onChange={(e) => setAlarmDraft(e.target.value)}
            />
            <Sw on={cfg.alarmOn} onClick={() => patch({ alarmOn: !cfg.alarmOn })} />
            <button
              className="sy-btn ghost"
              onClick={() => patch({ alarmAt: alarmDraft.trim() || cfg.alarmAt })}
            >
              保存
            </button>
          </div>
        </CardRow>

        <CardRow
          on={cfg.map}
          onToggle={() => patch({ map: !cfg.map })}
          title="地图"
          desc="实时感知你的经纬度与地标街区，赋予 AI 真实物理时空感。"
        >
          <div className="sy-row">
            <button className="sy-btn" onClick={pullGeo}>
              获取当前位置
            </button>
          </div>
          <div className="sy-read">
            <span>当前</span>
            <b>{geo.place || (geo.err ? '未授权定位' : '定位中…')}</b>
          </div>
        </CardRow>

        <CardRow
          on={cfg.phone}
          onToggle={() => patch({ phone: !cfg.phone })}
          title="手机监控"
          desc="读取手机的电量、应用与作息并注入 AI。"
        >
          <div className="sy-read">
            <span>电量</span>
            <b>
              {bat
                ? `${Math.round((bat.level || 0) * 100)}%${bat.charging ? ' · 充电中' : ''}`
                : '读取中…'}
            </b>
          </div>
          <div className="sy-read">
            <span>今日步数</span>
            <b>未上报</b>
          </div>
          <div className="sy-read">
            <span>睡眠 / 屏幕</span>
            <b>未上报</b>
          </div>
        </CardRow>

        <div className="sy-tip">
          开关存在本机。网页阅读、联网搜索、主动唤醒、Tether &amp;
          Memory 需要接上模型才会真的跑起来；天气、定位、电量、时间是现在就真的在拉。
        </div>
      </div>
    </div>
  );
}

/* ---------------- MCP 连接 ---------------- */

type Mcp = { id: string; name: string; url: string; kind: string };

function McpPage({ onClose }: { onClose: () => void }) {
  const [list, setList] = useState<Mcp[]>(() => load('peciproco.mcp', []));
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [kind, setKind] = useState('http');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState('');

  const persist = (l: Mcp[]) => {
    setList(l);
    save('peciproco.mcp', l);
  };

  const add = () => {
    const n = name.trim();
    const u = url.trim();
    if (!n || !u) {
      setMsg('名字和地址都要填');
      return;
    }
    persist([...list, { id: String(Date.now()), name: n, url: u, kind }]);
    setName('');
    setUrl('');
    setMsg('已添加');
  };

  const test = (m: Mcp) => {
    setBusy(m.id);
    setMsg('');
    fetch(m.url, { method: 'GET' })
      .then((r) => setMsg(`${m.name} · HTTP ${r.status}`))
      .catch(() =>
        fetch(m.url, { method: 'GET', mode: 'no-cors' })
          .then(() => setMsg(`${m.name} · 请求已发出（跳域读不到状态）`))
          .catch(() => setMsg(`${m.name} · 连不上`))
      )
      .finally(() => setBusy(''));
  };

  return (
    <div className="sy">
      <header className="sy-top">
        <button className="sy-back" onClick={onClose} aria-label="返回">
          ‹
        </button>
        <div>
          <div className="sy-title">MCP 连接</div>
          <div className="sy-sub">TOOLS</div>
        </div>
      </header>

      <div className="sy-scroll">
        <div className="sy-card">
          <div className="sy-card-t">添加一台</div>
          <div className="sy-body">
            <div className="sy-row">
              <input
                className="sy-in"
                placeholder="名字，比如 memory"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="sy-row">
              <input
                className="sy-in"
                placeholder="https://…"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
            </div>
            <div className="sy-row">
              <button
                className={kind === 'http' ? 'sy-chip on' : 'sy-chip'}
                onClick={() => setKind('http')}
              >
                HTTP
              </button>
              <button
                className={kind === 'sse' ? 'sy-chip on' : 'sy-chip'}
                onClick={() => setKind('sse')}
              >
                SSE
              </button>
              <button className="sy-btn" onClick={add}>
                添加
              </button>
            </div>
            {msg ? <div className="sy-msg">{msg}</div> : null}
          </div>
        </div>

        <div className="sy-card">
          <div className="sy-card-t">已连接</div>
          {list.length === 0 ? (
            <div className="sy-empty">还没有，先在上面添一台</div>
          ) : (
            list.map((m) => (
              <div className="sy-item" key={m.id}>
                <div className="sy-item-main">
                  <div className="sy-item-n">
                    {m.name} <span className="sy-tag">{m.kind}</span>
                  </div>
                  <div className="sy-item-u">{m.url}</div>
                </div>
                <button className="sy-test" onClick={() => test(m)} disabled={busy === m.id}>
                  {busy === m.id ? '…' : '测试'}
                </button>
                <button className="sy-del" onClick={() => persist(list.filter((x) => x.id !== m.id))}>
                  删
                </button>
              </div>
            ))
          )}
        </div>

        <div className="sy-tip">这一页只是把服务器地址存下来，真的调用要等模型接上以后。</div>
      </div>
    </div>
  );
}

/* ---------------- 模型供应商 ---------------- */

type SlotKey = 'chat' | 'tts' | 'asr' | 'vision' | 'image' | 'translate' | 'embed' | 'rerank';

type Slot = {
  name: string;
  base: string;
  key: string;
  model: string;
  temp: string;
  maxTokens: string;
  system: string;
};

const EMPTY_SLOT: Slot = {
  name: '',
  base: '',
  key: '',
  model: '',
  temp: '0.9',
  maxTokens: '1024',
  system: '',
};

const SLOTS: { k: SlotKey; label: string; hint: string }[] = [
  { k: 'chat', label: '对话 API', hint: '平时聊天用的主模型' },
  { k: 'tts', label: '语音生成 API', hint: '把文字念成语音' },
  { k: 'asr', label: '语音识别 API', hint: '把语音转成文字' },
  { k: 'vision', label: '识图 API', hint: '看图片、读截图' },
  { k: 'image', label: '生图 API', hint: '画图用的模型' },
  { k: 'translate', label: '翻译 API', hint: '外语转成中文' },
  { k: 'embed', label: '向量 API', hint: '记忆库检索用' },
  { k: 'rerank', label: '重排 API', hint: '检索结果排序' },
];

const SLOT_STORE = 'peciproco.apis';

function SlotEditor({
  label,
  hint,
  slot,
  onSave,
  onClear,
  onBack,
}: {
  label: string;
  hint: string;
  slot: Slot;
  onSave: (s: Slot) => void;
  onClear: () => void;
  onBack: () => void;
}) {
  const [d, setD] = useState<Slot>({ ...EMPTY_SLOT, ...slot });
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k: keyof Slot, v: string) => setD((s) => ({ ...s, [k]: v }));
  const ready = !!(d.base.trim() && d.model.trim());

  const test = () => {
    const base = d.base.trim().replace(/\/+$/, '');
    if (!base) {
      setMsg('先填地址');
      return;
    }
    setBusy(true);
    setMsg('');
    const h: any = { 'Content-Type': 'application/json' };
    if (d.key.trim()) h.Authorization = `Bearer ${d.key.trim()}`;
    fetch(`${base}/models`, { headers: h })
      .then(async (r) => {
        if (r.ok) {
          setMsg('通了');
          return;
        }
        const r2 = await fetch(`${base}/chat/completions`, {
          method: 'POST',
          headers: h,
          body: JSON.stringify({
            model: d.model.trim() || 'gpt-4o-mini',
            messages: [{ role: 'user', content: 'ping' }],
            max_tokens: 1,
          }),
        });
        if (r2.ok) setMsg('通了（对话接口）');
        else setMsg(`没通 · HTTP ${r.status} / ${r2.status}`);
      })
      .catch(() => setMsg('连不上'))
      .finally(() => setBusy(false));
  };

  return (
    <div className="sy">
      <header className="sy-top">
        <button className="sy-back" onClick={onBack} aria-label="返回">
          ‹
        </button>
        <div>
          <div className="sy-title">{label}</div>
          <div className="sy-sub">API SLOT</div>
        </div>
      </header>

      <div className="sy-scroll">
        <div className="sy-card">
          <div className="sy-card-h">
            <div className="sy-card-txt">
              <div className="sy-card-t">{hint}</div>
              <div className="sy-card-d">{ready ? `${d.model} · ${d.base}` : '还没填完'}</div>
            </div>
            <span className={ready ? 'as-state on' : 'as-state'}>{ready ? '已配置' : '未配置'}</span>
          </div>
        </div>

        <div className="sy-card">
          <div className="sy-body" style={{ marginTop: 0, paddingTop: 0, borderTop: 0 }}>
            <div className="as-field">
              <span className="as-lab">供应商名称</span>
              <input
                className="as-in"
                placeholder="列表右边显示的名字，比如 go / nai"
                value={d.name}
                onChange={(e) => set('name', e.target.value)}
              />
            </div>

            <div className="as-field">
              <span className="as-lab">BASE URL</span>
              <input
                className="as-in"
                placeholder="https://…/v1"
                value={d.base}
                onChange={(e) => set('base', e.target.value)}
              />
            </div>

            <div className="as-field">
              <span className="as-lab">API KEY</span>
              <input
                className="as-in"
                placeholder="sk-…"
                value={d.key}
                onChange={(e) => set('key', e.target.value)}
              />
            </div>

            <div className="as-field">
              <span className="as-lab">模型</span>
              <input
                className="as-in"
                placeholder="模型名"
                value={d.model}
                onChange={(e) => set('model', e.target.value)}
              />
            </div>

            <div className="as-two">
              <div className="as-field">
                <span className="as-lab">温度</span>
                <input
                  className="as-in"
                  inputMode="decimal"
                  placeholder="0.9"
                  value={d.temp}
                  onChange={(e) => set('temp', e.target.value.replace(/[^0-9.]/g, ''))}
                />
              </div>
              <div className="as-field">
                <span className="as-lab">最大输出</span>
                <input
                  className="as-in"
                  inputMode="numeric"
                  placeholder="1024"
                  value={d.maxTokens}
                  onChange={(e) => set('maxTokens', e.target.value.replace(/[^0-9]/g, ''))}
                />
              </div>
            </div>

            <div className="as-field">
              <span className="as-lab">系统提示词</span>
              <textarea
                className="as-area"
                placeholder="留空就用默认的允慈人设"
                value={d.system}
                onChange={(e) => set('system', e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="as-acts">
          <button className="as-btn ghost" onClick={test} disabled={busy}>
            {busy ? '测试中…' : '测试'}
          </button>
          <button
            className="as-btn"
            onClick={() => {
              onSave(d);
              setMsg('已保存');
            }}
          >
            保存
          </button>
        </div>

        <div className="as-acts">
          <button
            className="as-btn danger"
            onClick={() => {
              setD(EMPTY_SLOT);
              onClear();
              setMsg('已清空');
            }}
          >
            清空这一格
          </button>
        </div>

        {msg ? <div className="sy-msg">{msg}</div> : null}

        <div className="sy-tip">
          Key 只存在这台手机上。测试会先试 /models，不行再试 /chat/completions。
          对话 API 保存后，聊天页发消息就会真的请求它。
        </div>
      </div>
    </div>
  );
}

function ModelsPage({ onClose }: { onClose: () => void }) {
  const [all, setAll] = useState<Record<string, Slot>>(() => load(SLOT_STORE, {}));
  const [openK, setOpenK] = useState<SlotKey | null>(null);

  const persist = (n: Record<string, Slot>) => {
    setAll(n);
    save(SLOT_STORE, n);
  };

  if (openK) {
    const meta = SLOTS.find((s) => s.k === openK)!;
    return (
      <SlotEditor
        label={meta.label}
        hint={meta.hint}
        slot={all[openK] || EMPTY_SLOT}
        onBack={() => setOpenK(null)}
        onSave={(s) => persist({ ...all, [openK]: s })}
        onClear={() => {
          const n = { ...all };
          delete n[openK];
          persist(n);
        }}
      />
    );
  }

  return (
    <div className="sy">
      <header className="sy-top">
        <button className="sy-back" onClick={onClose} aria-label="返回">
          ‹
        </button>
        <div>
          <div className="sy-title">模型供应商</div>
          <div className="sy-sub">PROVIDERS</div>
        </div>
      </header>

      <div className="sy-scroll">
        <div className="sy-card" style={{ padding: '4px 15px' }}>
          {SLOTS.map((s) => {
            const v = all[s.k];
            const ready = !!(v && v.base && v.model);
            return (
              <button className="sy-item as-row" key={s.k} onClick={() => setOpenK(s.k)}>
                <div className="sy-item-main">
                  <div className="sy-item-n">{s.label}</div>
                  <div className="as-sub">{ready ? v!.model : s.hint}</div>
                </div>
                <span className="as-v">{v && v.name ? v.name : '未配置'}</span>
                <span className="as-chev">›</span>
              </button>
            );
          })}
        </div>

        <div className="sy-tip">
          点一行进去填：供应商名称、地址、Key、模型、温度、最大输出、系统提示词。
        </div>
      </div>
    </div>
  );
}

export default function SystemPage({ kind, onClose }: { kind: SystemKind; onClose: () => void }) {
  if (kind === 'mcp') return <McpPage onClose={onClose} />;
  if (kind === 'models') return <ModelsPage onClose={onClose} />;
  return <ObsPage onClose={onClose} />;
}
