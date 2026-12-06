(() => {
  /**
   * @typedef {{ id: string, type: string, title: string, body?: string, posted: string | number,
   *   expires?: string | number, belowVersion?: string, link?: { url: string, label: string } }} NewsMessage
   */
  const TEST = new URLSearchParams(location.search).get('news') === 'test';
  const FEED = TEST ? 'https://news.4chan-next.com/feed-test.json' : 'https://news.4chan-next.com/feed.json';
  const MAX = 3;
  const DISMISS_KEY = 'next-site-dismissed';
  const section = document.getElementById('news');
  const list = document.getElementById('news-list');
  const banners = document.getElementById('banners');
  if (!section || !list || !banners) return;

  const time = (v) => {
    const t = typeof v === 'number' ? v : Date.parse(v);
    return Number.isFinite(t) ? t : null;
  };

  const when = (posted, now) => {
    const mins = Math.floor(Math.max(0, now - posted) / 60000);
    const ago = (n, unit) => `${n} ${unit}${n === 1 ? '' : 's'} ago`;
    if (mins < 1) return 'just now';
    if (mins < 60) return ago(mins, 'minute');
    const hours = Math.floor(mins / 60);
    if (hours < 24) return ago(hours, 'hour');
    const days = Math.floor(hours / 24);
    if (days === 1) return 'yesterday';
    if (days < 7) return ago(days, 'day');
    return new Date(posted).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  const link = (href, text, cls) => {
    const a = el('a', cls, text);
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    return a;
  };

  const linkify = (parent, text) => {
    let last = 0;
    for (const m of text.matchAll(/https:\/\/[^\s<>"]+/g)) {
      if (m.index > last) parent.append(text.slice(last, m.index));
      parent.append(link(m[0], m[0]));
      last = m.index + m[0].length;
    }
    if (last < text.length) parent.append(text.slice(last));
  };

  /** @param {NewsMessage} m */
  const goodLink = (m) => m.link && typeof m.link.url === 'string' && /^https:\/\//.test(m.link.url) && typeof m.link.label === 'string' && m.link.label;

  const dismissed = () => {
    try { const v = JSON.parse(localStorage.getItem(DISMISS_KEY) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; }
  };
  const dismiss = (id) => {
    try { localStorage.setItem(DISMISS_KEY, JSON.stringify([...dismissed().filter((x) => x !== id), id].slice(-50))); } catch {}
  };

  /**
   * @param {NewsMessage} m
   * @param {number} now
   */
  const valid = (m, now) =>
    m && typeof m.id === 'string' && typeof m.title === 'string' && m.title &&
    ['news', 'announcement', 'urgent'].includes(m.type) && !m.belowVersion &&
    time(m.posted) !== null && !(m.expires && time(m.expires) !== null && time(m.expires) <= now);

  /**
   * @param {NewsMessage} m
   * @param {number} now
   */
  const banner = (m, now) => {
    const b = el('div', `banner banner-${m.type}`);
    b.setAttribute('role', m.type === 'urgent' ? 'alert' : 'status');
    const wrap = el('div', 'banner-wrap');
    const inner = el('div', 'banner-inner');
    const head = el('div', 'banner-head');
    head.append(el('span', 'banner-tag', m.type === 'urgent' ? 'Urgent' : 'Update'), el('strong', 'banner-title', m.title), el('span', 'banner-when', when(time(m.posted), now)));
    inner.append(head);
    const hasBody = typeof m.body === 'string' && m.body;
    if (hasBody || goodLink(m)) {
      const text = el('p', 'banner-text');
      if (hasBody) {
        const body = el('span', 'banner-body');
        linkify(body, m.body);
        text.append(body);
      }
      if (goodLink(m)) text.append(link(m.link.url, m.link.label, 'banner-link'));
      inner.append(text);
    }
    const close = el('button', 'banner-close', '\u2715');
    close.type = 'button';
    close.title = 'Dismiss';
    close.setAttribute('aria-label', 'Dismiss');
    close.addEventListener('click', () => { if (!TEST) dismiss(m.id); b.remove(); });
    wrap.append(inner, close);
    b.append(wrap);
    return b;
  };

  const ago = (p, now) => {
    const m = Math.floor(Math.max(0, now - p) / 6e4);
    if (m < 1) return 'now';
    if (m < 60) return `${m}m`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h`;
    if (h < 24 * 7) return `${Math.floor(h / 24)}d`;
    const d = new Date(p);
    const md = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return d.getFullYear() === new Date(now).getFullYear() ? md : `${md} ${d.getFullYear()}`;
  };

  /**
   * @param {NewsMessage} m
   * @param {number} now
   */
  const logLine = (m, now) => {
    const line = el('li', 'news-line');
    const stamp = el('time', 'news-time', ago(time(m.posted), now));
    stamp.dateTime = new Date(time(m.posted)).toISOString();
    stamp.title = when(time(m.posted), now);
    line.append(stamp, el('span', 'news-title', m.title));
    if (typeof m.body === 'string' && m.body) {
      const body = el('span', 'news-body');
      linkify(body, m.body);
      line.append(body);
    }
    if (goodLink(m)) line.append(link(m.link.url, m.link.label, 'news-link'));
    return line;
  };

  /** @param {{ messages?: NewsMessage[] } | null} feed */
  const render = (feed) => {
    const now = Date.now();
    const all = (Array.isArray(feed?.messages) ? feed.messages : [])
      .filter((m) => valid(m, now))
      .sort((a, b) => time(b.posted) - time(a.posted));
    const hidden = TEST ? [] : dismissed();
    for (const type of ['urgent', 'announcement']) {
      const m = all.find((x) => x.type === type && !hidden.includes(x.id));
      if (m) banners.append(banner(m, now));
    }
    const news = all.filter((m) => m.type === 'news').slice(0, MAX);
    if (TEST) {
      section.classList.add('news-test');
      const status = section.querySelector('.win-status');
      if (status) status.textContent = 'test feed';
    }
    if (!news.length && !TEST) return;
    if (!news.length) list.append(el('li', 'news-line news-empty', 'The test feed has no News posts. Post one to see it here.'));
    for (const m of [...news].reverse()) list.append(logLine(m, now));
    section.hidden = false;
  };

  fetch(TEST ? `${FEED}?t=${Date.now()}` : FEED, { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : null))
    .then(render)
    .catch(() => {});
})();
