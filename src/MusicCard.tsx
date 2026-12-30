import { useEffect, useState } from 'react';
import './musiccard.css';

const PHOTO_A = 'img/1798394945563.png';
const PHOTO_B = 'img/1798395072290.png';

type Track = { script: string; cn: string; artist: string };

/* 之后接「一起听」：把 TRACKS 换成一起听返回的队列，
   playing / idx 传给播放器，这里只负责显示。 */
const TRACKS: Track[] = [
  { script: 'Still raining.', cn: '特别的人', artist: '在一起的第 7 天' },
  { script: 'Rain before dawn', cn: '雨停之前', artist: '双人频道' },
  { script: 'Lost signal', cn: '失去信号', artist: 'YOU + ME' },
];

const BARS = [7, 13, 9, 16, 10, 19, 8, 14, 11, 17, 9, 13, 6, 15, 10, 18, 8, 12, 6, 14];

const MODES = [
  { id: 'list', label: '列表循环' },
  { id: 'single', label: '单曲循环' },
  { id: 'shuffle', label: '随机播放' },
] as const;

type ModeId = (typeof MODES)[number]['id'];

function Svg({ d, w = 18 }: { d: string; w?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={w}
      height={w}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  );
}

const IC = {
  mail: 'M3.5 6.5h17v11h-17zM4 7l8 6.4L20 7',
  close: 'M6.5 6.5l11 11M17.5 6.5l-11 11',
  heart: 'M12 19.5s-6.6-4.3-6.6-9.4a3.8 3.8 0 0 1 6.6-2.4A3.8 3.8 0 0 1 18.6 10c0 5.1-6.6 9.5-6.6 9.5z',
  list: 'M4 7h16M4 12h16M4 17h11',
  prev: 'M18 6v12l-8.5-6zM6.4 6v12',
  next: 'M6 6v12l8.5-6zM17.6 6v12',
  play: 'M8.5 5.2L19 12 8.5 18.8z',
  pause: 'M9 5.5v13M15 5.5v13',
  loop: 'M4 9h12.5l-2.6-2.6M20 15H7.5l2.6 2.6',
  single: 'M4 9h12.5l-2.6-2.6M20 15H7.5l2.6 2.6',
  shuffle: 'M4 7h3.6l8.8 10H20M4 17h3.6l8.8-10H20',
  down: 'M6 10l6 5 6-5',
};

export default function MusicCard() {
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [liked, setLiked] = useState(false);
  const [mode, setMode] = useState<ModeId>('list');
  const [showList, setShowList] = useState(false);
  const [letter, setLetter] = useState(false);
  const [mini, setMini] = useState(false);

  const t = TRACKS[idx];
  const n = TRACKS.length;
  const two = (v: number) => String(v).padStart(2, '0');

  /* 真的接上一起听以后，这里换成读播放进度 */
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {}, 1000);
    return () => clearInterval(id);
  }, [playing]);

  const step = (dir: 1 | -1) => {
    if (mode === 'shuffle') {
      setIdx((i) => (i + 1 + Math.floor(Math.random() * (n - 1))) % n);
      return;
    }
    setIdx((i) => (i + dir + n) % n);
  };

  const cycleMode = () => {
    const k = MODES.findIndex((m) => m.id === mode);
    setMode(MODES[(k + 1) % MODES.length].id);
  };

  const modeIcon = mode === 'shuffle' ? IC.shuffle : mode === 'single' ? IC.single : IC.loop;

  if (mini) {
    return (
      <div className="mc-mini">
        <span className="mc-label">◎ PRIVATE TAPE / 001</span>
        <span className="mc-mini-title">{t.script}</span>
        <button className="mc-ic" onClick={() => setMini(false)} aria-label="展开">
          <Svg d={IC.down} w={16} />
        </button>
      </div>
    );
  }

  return (
    <section className="mc">
      <header className="mc-head">
        <span className="mc-label">◎ PRIVATE TAPE / 001</span>
        <div className="mc-head-btns">
          <button
            className={'mc-ic' + (liked ? ' on' : '')}
            onClick={() => setLiked((v) => !v)}
            aria-label="收藏"
          >
            <Svg d={IC.heart} w={15} />
          </button>
          <button
            className={'mc-ic' + (letter ? ' on' : '')}
            onClick={() => setLetter((v) => !v)}
            aria-label="未寄出的信"
          >
            <Svg d={IC.mail} w={15} />
          </button>
          <button className="mc-ic" onClick={() => setMini(true)} aria-label="收起">
            <Svg d={IC.close} w={15} />
          </button>
        </div>
      </header>

      <div className="mc-rule" />

      <div className="mc-body">
        <div className="mc-left">
          <div className="mc-shots">
            <figure className="mc-shot s1">
              <span className="mc-shot-img" style={{ backgroundImage: `url(${PHOTO_A})` }} />
              <figcaption>你</figcaption>
            </figure>
            <figure className="mc-shot s2">
              <span className="mc-shot-img" style={{ backgroundImage: `url(${PHOTO_B})` }} />
              <figcaption>我</figcaption>
            </figure>
            <i className="mc-away">AWAY.</i>
          </div>
          <div className="mc-cap">YOU + ME / LOST SIGNAL</div>
        </div>

        <div className="mc-right">
          <div className="mc-kicker">THE SONG WE LEFT BEHIND</div>
          <div className="mc-script">{t.script}</div>

          <div className="mc-div">
            <i />
            <Svg d="M5 15a7 7 0 0 1 14 0M4.4 14h3v5h-3zM16.6 14h3v5h-3z" w={13} />
            <i />
          </div>

          <div className="mc-cn">{t.cn}</div>
          <div className="mc-artist">{t.artist}</div>

          <div className={'mc-wave' + (playing ? ' on' : '')}>
            {BARS.map((h, i) => (
              <i key={i} style={{ height: h + 4, animationDelay: `${i * 0.06}s` }} />
            ))}
          </div>

          <div className="mc-meta">
            <span>待接入一起听</span>
            <span>
              {two(idx + 1)} / {two(n)}
            </span>
          </div>
        </div>
      </div>

      {letter && (
        <div className="mc-letter">
          <div className="mc-letter-top">
            <span>UNSENT LETTER / 01</span>
            <button onClick={() => setLetter(false)} aria-label="关上">
              <Svg d={IC.close} w={12} />
            </button>
          </div>
          <p>
            后来，我再也没有问过雨什么时候停。
            <br />
            只是每次经过那盏路灯，
            <br />
            还是会把手空出来。
          </p>
        </div>
      )}

      <div className="mc-prog">
        <span>00:00</span>
        <div className="mc-bar">
          <i />
        </div>
        <span>00:00</span>
      </div>

      <div className="mc-ctrl">
        <button className="mc-btn" onClick={cycleMode} aria-label={MODES.find((m) => m.id === mode)!.label}>
          <Svg d={modeIcon} w={18} />
        </button>

        <button className="mc-btn" onClick={() => step(-1)} aria-label="上一首">
          <Svg d={IC.prev} w={18} />
        </button>

        <button className="mc-play" onClick={() => setPlaying((v) => !v)} aria-label="播放">
          <Svg d={playing ? IC.pause : IC.play} w={20} />
        </button>

        <button className="mc-btn" onClick={() => step(1)} aria-label="下一首">
          <Svg d={IC.next} w={18} />
        </button>

        <button className="mc-btn" onClick={() => setShowList((v) => !v)} aria-label="歌单">
          <Svg d={IC.list} w={18} />
        </button>
      </div>

      {showList && (
        <div className="mc-list">
          <div className="mc-list-head">
            <span>OUR LITTLE LIST</span>
            <span>PRIVATE TAPE · {two(n)}</span>
          </div>
          {TRACKS.map((x, i) => (
            <button
              key={x.cn}
              className={'mc-row' + (i === idx ? ' on' : '')}
              onClick={() => {
                setIdx(i);
                setPlaying(true);
              }}
            >
              <span className="mc-row-no">{two(i + 1)}</span>
              <span className="mc-row-name">{x.cn}</span>
              <span className="mc-row-ar">{x.artist}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
