import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import App from './App';
import './chatkit.css';

/* OpenCode Go 要求带 x-opencode-session，不然报 400 MissingSessionID */
const OC_KEY = 'peciproco.opencode.session';

function ocSession(): string {
  try {
    let s = localStorage.getItem(OC_KEY);
    if (!s) {
      s =
        (crypto as any).randomUUID
          ? (crypto as any).randomUUID()
          : 's' + Math.random().toString(36).slice(2) + Date.now().toString(36);
      localStorage.setItem(OC_KEY, s);
    }
    return s;
  } catch {
    return 's' + Date.now().toString(36);
  }
}

const rawFetch = window.fetch.bind(window);

window.fetch = (input: any, init?: any) => {
  try {
    const url = typeof input === 'string' ? input : (input && input.url) || '';
    if (/opencode\.ai/i.test(url)) {
      const src = new Headers(init?.headers || (input && input.headers) || {});
      if (!src.has('x-opencode-session')) {
        src.set('x-opencode-session', ocSession());
        const obj: Record<string, string> = {};
        src.forEach((v, k) => {
          obj[k] = v;
        });
        init = { ...(init || {}), headers: obj };
      }
    }
  } catch {
    /* 出问题就原样发出去 */
  }
  return rawFetch(input, init);
} as any;

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
