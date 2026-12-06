(() => {
  const TEST = new URLSearchParams(location.search).get('news') === 'test';
  const FEED = TEST ? 'https://news.4chan-next.com/feed-test.json' : 'https://news.4chan-next.com/feed.json';
  const MAX = 3;
  const LABEL = { news: 'News', announcement: 'Update', urgent: 'Urgent' };
  const section = document.getElementById('news');
  const list = document.getElementById('news-list');
  if (!section || !list) return;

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

  const link = (href, text) => {
    const a = el('a', null, text);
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

  const valid = (m, now) =>
    m && typeof m.title === 'string' && m.title && LABEL[m.type] && !m.belowVersion &&
    time(m.posted) !== null && !(m.expires && time(m.expires) !== null && time(m.expires) <= now);

  const render = (feed) => {
    const now = Date.now();
    if (TEST) {
      section.classList.add('news-test');
      const status = section.querySelector('.win-status');
      if (status) status.textContent = 'test feed';
    }
    const items = (Array.isArray(feed?.messages) ? feed.messages : [])
      .filter((m) => valid(m, now))
      .sort((a, b) => time(b.posted) - time(a.posted))
      .slice(0, MAX);
    if (!items.length && TEST) {
      list.append(el('li', 'news-item news-empty', 'The test feed is empty. Post a test message to see it here.'));
      section.hidden = false;
      return;
    }
    if (!items.length) return;
    for (const m of items) {
      const li = el('li', `news-item type-${m.type}`);
      const head = el('div', 'news-head');
      head.append(el('span', 'news-tag', LABEL[m.type]), el('span', 'news-when', when(time(m.posted), now)));
      li.append(head, el('h3', 'news-title', m.title));
      if (typeof m.body === 'string' && m.body) {
        const body = el('p', 'news-body');
        linkify(body, m.body);
        li.append(body);
      }
      if (m.link && typeof m.link.url === 'string' && /^https:\/\//.test(m.link.url) && typeof m.link.label === 'string') {
        const a = link(m.link.url, m.link.label);
        a.className = 'news-link';
        li.append(a);
      }
      list.append(li);
    }
    section.hidden = false;
  };

  fetch(TEST ? `${FEED}?t=${Date.now()}` : FEED, { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : null))
    .then(render)
    .catch(() => {});
})();
