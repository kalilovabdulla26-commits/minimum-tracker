const API = 'https://kpkzlfyaumkgpkyszdds.supabase.co/rest/v1/rpc/';
const API_KEY = 'sb_publishable_jKbd0YN7fFQYkKVlspSDoQ_bsCe7Z4T';
async function rpc(name, body) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 8000);
  try {
    const r = await fetch(API + name, {
      method: 'POST', signal: ctl.signal,
      headers: { apikey: API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const text = await r.text();
    const data = text ? JSON.parse(text) : null;
    if (!r.ok) throw new Error((data && data.message) || 'http');
    return data;
  } finally { clearTimeout(t); }
}
function el(parent, tag, text, cls) {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  if (cls) e.className = cls;
  parent.append(e);
  return e;
}
const LETTERS = ['А', 'Б', 'В', 'Г'];
// Таймер түндүк түрүндө
function ring(parent) {
  const w = el(parent, 'div', '', 'ring');
  w.innerHTML = '<svg viewBox="0 0 120 120" aria-hidden="true"><circle class="rb" cx="60" cy="60" r="52"/><g class="rl"><path d="M42 21Q50 60 42 99M60 17V103M78 21Q70 60 78 99M21 42Q60 50 99 42M17 60H103M21 78Q60 70 99 78"/></g><circle class="rc" cx="60" cy="60" r="25"/><circle class="rp" cx="60" cy="60" r="52" pathLength="1" transform="rotate(-90 60 60)"/><text x="60" y="60" text-anchor="middle" dominant-baseline="central"></text></svg>';
  const p = w.querySelector('.rp'), t = w.querySelector('text');
  return (sec, frac) => {
    t.textContent = sec;
    p.style.strokeDashoffset = 1 - Math.max(0, Math.min(1, frac));
    w.classList.toggle('hurry', sec <= 5);
  };
}
