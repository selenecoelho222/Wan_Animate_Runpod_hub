// Selene Coelho page: zero-dependency server. Age gate + pass are signed, HttpOnly cookies.
// Locked media is only served by /media/:id after the server checks the pass.
const http = require('http'), crypto = require('crypto'), fs = require('fs'), path = require('path');
const LEGAL = require('./legal');
const PORT = +process.env.PORT || 3000;
const SECRET = process.env.SECRET || crypto.randomBytes(32).toString('hex'); // set SECRET in production
const MOCK_PAY = process.env.ENABLE_MOCK_PAY === '1'; // dev only. Real provider replaces /pay/mock later.
const SECURE = process.env.NODE_ENV === 'production' ? '; Secure' : '';
const PLANS = { day: ['Day pass', '€4.99', 86400], month: ['30 days', '€9.99', 30 * 86400], life: ['Lifetime', '€29', 20 * 365 * 86400] };
const ITEMS = [['Moonlit', 'photo', '24 photos'], ['After dark', 'video', '12:40'], ['Silk', 'photo', '31 photos'], ['Rooftop', 'video', '08:15'], ['Velvet room', 'photo', '18 photos'], ['Golden hour', 'photo', '27 photos']];
const HUES = [340, 225, 25, 180, 280, 350];

const sign = (v) => v + '.' + crypto.createHmac('sha256', SECRET).update(v).digest('base64url');
const unsign = (s) => { if (!s) return null; const i = s.lastIndexOf('.'); if (i < 0) return null; const v = s.slice(0, i), good = sign(v);
  return s.length === good.length && crypto.timingSafeEqual(Buffer.from(s), Buffer.from(good)) ? v : null; };
const cookies = (req) => Object.fromEntries((req.headers.cookie || '').split(/;\s*/).filter(Boolean).map((c) => { const i = c.indexOf('='); return [c.slice(0, i), c.slice(i + 1)]; }));
const setCookie = (name, val, maxAge) => `${name}=${sign(val)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${SECURE}`;
const isAdult = (req) => { const v = unsign(cookies(req).age); return !!v && +v > Date.now(); };
const strikes = new Map(), revoked = new Set(); // in memory for now; move to a database before launch
const MAX_STRIKES = 3;
// Owner alert. Set NOTIFY_WEBHOOK_URL to a Slack, Discord or Telegram-bridge incoming webhook. Sends text only, no personal data beyond the member ID.
const notify = (text) => { const u = process.env.NOTIFY_WEBHOOK_URL; if (!u) return; fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, content: text }) }).catch(() => {}); };
const pass = (req) => { const v = unsign(cookies(req).pass); if (!v) return null; const [exp, id] = v.split('|'); return +exp > Date.now() && !revoked.has(id) ? { exp: +exp, id } : null; };

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const head = (title) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow,noarchive"><meta name="rating" content="RTA-5042-1996-1400-1577-RTA"><title>${esc(title)}</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Inter:wght@400;600&display=swap"><link rel="stylesheet" href="/site.css"></head><body>`;
const foot = () => `<footer><div class="wrap"><p>${LEGAL.order.map((k) => `<a href="/legal/${k}">${LEGAL.pages[k].nav}</a>`).join(' · ')}</p><p>All performers are 18 or older. Sexually explicit material for adults only. Labelled RTA.</p><p>© 2026 Selene Coelho</p></div></footer></body></html>`;
const nav = (right) => `<div class="wrap"><div class="nav"><div class="brand"><span class="moon"></span>Selene Coelho</div><div>${right}</div></div></div>`;
const tiles = (locked) => ITEMS.map((it, i) => `<div class="tile${locked ? ' locked' : ''}">${locked ? `<img src="/preview/${i}" alt="" draggable="false">` : `<canvas class="art" data-src="/media/${i}" width="300" height="400" aria-label="${esc(it[0])}"></canvas>`}${locked ? '<div class="lock">Locked<br>18+</div>' : ''}<div class="cap"><span>${it[0]}</span><span>${it[2]}</span></div></div>`).join('');

const legalPage = (k) => { const l = LEGAL.pages[k]; return head(l.title) + nav('<a class="btn ghost" href="/">Back</a>') + `<div class="wrap band legal"><h2>${esc(l.title)}</h2><nav class="ltabs">${LEGAL.order.map((x) => `<a href="/legal/${x}"${x === k ? ' aria-current="page"' : ''}>${LEGAL.pages[x].nav}</a>`).join('')}</nav>${l.body}</div>` + foot(); };
const pages = {
  gate: (err) => head('Adults only') + `<main class="gate"><form class="gatebox" method="post" action="/gate"><div class="moon" style="--ms:72px"></div><span class="badge18">18+</span><h1>Adults only</h1><p>This page contains explicit adult material. Enter your date of birth. You must be 18 or older, or the age of majority where you live.</p><div class="dob"><input name="d" inputmode="numeric" maxlength="2" placeholder="DD" aria-label="Day" required><input name="m" inputmode="numeric" maxlength="2" placeholder="MM" aria-label="Month" required><input name="y" inputmode="numeric" maxlength="4" placeholder="YYYY" aria-label="Year" required></div><label class="chk"><input type="checkbox" name="ok" value="1" required> I am an adult, I choose to view adult content, and it is legal where I live. I accept the Terms.</label><div class="err" role="alert">${esc(err || '')}</div><div class="cta"><button class="btn">Enter</button><a class="btn ghost" href="/leave">Leave</a></div><p class="fine">Development build: date-of-birth check only. Production adds provider-verified age checks.</p><p class="fine">${LEGAL.order.slice(0, 2).map((k) => `<a href="/legal/${k}">${LEGAL.pages[k].nav}</a>`).join(' · ')}</p></form></main></body></html>`,
  landing: () => head('Selene Coelho') + nav('<span class="badge18" style="font-size:12px">18+</span> <a class="btn" href="/unlock">Unlock</a>') + `<div class="wrap"><div class="hero"><div class="moon" style="--ms:160px"></div><div class="eyebrow">Private page · Adults only</div><h1>Selene Coelho</h1><p class="lead">Photos and videos I don't post anywhere else. One small payment opens the whole page. Nothing renews on its own.</p><div class="cta"><a class="btn" href="/unlock">Unlock the page · from €4.99</a></div></div></div><div class="wrap band"><h2>Behind the lock</h2><p class="sub">Previews are blurred on the server. The real files never reach your browser until you unlock.</p><div class="grid">${tiles(true)}</div></div>` + foot(),
  unlock: (msg) => head('Unlock') + nav('<a class="btn ghost" href="/">Back</a>') + `<div class="wrap band"><div class="eyebrow">Step 2 of 3</div><h2 style="font-size:clamp(34px,6vw,60px);margin-top:8px">Unlock Selene's page</h2><p class="sub">Pay once. Nothing renews.</p>${msg ? `<p class="err">${esc(msg)}</p>` : ''}<div class="plans">${Object.entries(PLANS).map(([k, p]) => `<form class="plan${k === 'month' ? ' pop' : ''}" method="post" action="/pay/mock"><h3>${p[0]}</h3><div class="price">${p[1]}</div><ul><li>All photo sets</li><li>Streaming only</li><li>Discreet billing</li></ul><input type="hidden" name="plan" value="${k}"><button class="btn${k === 'month' ? '' : ' ghost'}">Choose</button></form>`).join('')}</div></div>` + foot(),
  members: (p) => head('Members').replace('<body>', `<body class="prot" data-mid="${esc(p.id)}">`) + nav(`<span class="pill">Unlocked · until ${new Date(p.exp).toISOString().slice(0, 10)}</span> <a class="btn ghost" href="/logout">Log out</a>`) + `<div class="wrap band"><h2>Welcome in</h2><p class="sub">Protected view. Screenshots, recording and sharing are blocked, and every image carries your member ID. Three capture attempts end your access.</p><div class="grid">${tiles(false)}</div></div><script src="/protect.js"></script>` + foot(),
};

function svg(i, label, blur, wm) { // placeholder cover; swap for real files later
  const h = HUES[i % HUES.length];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h},55%,32%)"/><stop offset="1" stop-color="hsl(${h},50%,8%)"/></linearGradient></defs><rect width="300" height="400" fill="url(#g)"/><circle cx="150" cy="170" r="${blur ? 70 : 60}" fill="hsl(${h},20%,85%)" opacity=".8"/>${wm ? `<text x="150" y="215" fill="#fff" fill-opacity=".3" font-family="sans-serif" font-size="16" text-anchor="middle" transform="rotate(-24 150 215)">MEMBER ${esc(wm)}</text>` : ''}</svg>`;
}

const send = (res, code, body, type = 'text/html; charset=utf-8', extra = {}) => {
  res.writeHead(code, { 'Content-Type': type, 'X-Robots-Tag': 'noindex, nofollow, noarchive', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer',
    'Content-Security-Policy': "default-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' blob:; frame-ancestors 'none'; form-action 'self'",
    'Cache-Control': 'no-store', ...extra });
  res.end(body);
};
const redirect = (res, to, extra) => send(res, 303, '', 'text/plain', { Location: to, ...extra });
const body = (req) => new Promise((ok) => { let b = ''; req.on('data', (c) => { b += c; if (b.length > 2000) req.destroy(); }); req.on('end', () => ok(new URLSearchParams(b))); });

const attempts = new Map(); // naive per-IP throttle for the gate and pay endpoints
const limited = (req) => { const ip = req.socket.remoteAddress, now = Date.now(), a = (attempts.get(ip) || []).filter((t) => now - t < 60000); a.push(now); attempts.set(ip, a); return a.length > 30; };

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x'), p = url.pathname;
  try {
    if (p === '/site.css') return send(res, 200, fs.readFileSync(path.join(__dirname, 'public/site.css')), 'text/css', { 'Cache-Control': 'public, max-age=300' });
    let lm; if ((lm = p.match(/^\/legal\/([a-z]+)$/)) && LEGAL.pages[lm[1]]) return send(res, 200, legalPage(lm[1])); // text only, readable before the age gate
    if (p === '/protect.js') return send(res, 200, fs.readFileSync(path.join(__dirname, 'public/protect.js')), 'application/javascript', { 'Cache-Control': 'no-cache' });
    if (p === '/leave') return redirect(res, 'https://www.google.com');
    if (p === '/logout') return redirect(res, '/', { 'Set-Cookie': 'pass=; Path=/; Max-Age=0' });
    if (p === '/gate') {
      if (req.method === 'POST') {
        if (limited(req)) return send(res, 429, 'Too many attempts');
        const f = await body(req), d = +f.get('d'), m = +f.get('m'), y = +f.get('y'), now = new Date();
        const dob = new Date(y, m - 1, d);
        if (!d || !m || !y || y < 1900 || dob.getDate() !== d || dob.getMonth() !== m - 1 || dob > now) return send(res, 400, pages.gate('Enter a valid date of birth.'));
        const age = now.getFullYear() - y - (now < new Date(now.getFullYear(), m - 1, d) ? 1 : 0);
        if (age < 18) return send(res, 403, pages.gate('You must be 18 or older to enter. Please leave this site.'));
        if (f.get('ok') !== '1') return send(res, 400, pages.gate('Tick the box to confirm and accept the Terms.'));
        return redirect(res, '/', { 'Set-Cookie': setCookie('age', String(Date.now() + 86400000), 86400) });
      }
      return send(res, 200, pages.gate());
    }
    if (!isAdult(req)) return redirect(res, '/gate'); // nothing below is shown before the age gate
    if (p === '/') return send(res, 200, pages.landing());
    if (p === '/unlock') return send(res, 200, pages.unlock());
    if (p === '/pay/mock' && req.method === 'POST') {
      if (!MOCK_PAY) return send(res, 404, 'Not found');
      if (limited(req)) return send(res, 429, 'Too many attempts');
      const plan = PLANS[(await body(req)).get('plan')]; if (!plan) return send(res, 400, 'Bad plan');
      const exp = Date.now() + plan[2] * 1000, id = crypto.randomInt(10000, 99999);
      return redirect(res, '/members', { 'Set-Cookie': setCookie('pass', `${exp}|${id}`, plan[2]) });
    }
    if (p === '/api/strike' && req.method === 'POST') {
      const pa0 = pass(req); if (!pa0) return send(res, 401, '{}', 'application/json');
      const n = (strikes.get(pa0.id) || 0) + 1; strikes.set(pa0.id, n);
      console.log(`strike ${n}/${MAX_STRIKES} member ${pa0.id}`);
      notify(`Capture attempt by member ${pa0.id}: strike ${n}/${MAX_STRIKES}${n >= MAX_STRIKES ? ' (access revoked)' : ''}`);
      if (n >= MAX_STRIKES) { revoked.add(pa0.id); return send(res, 200, JSON.stringify({ revoked: true }), 'application/json', { 'Set-Cookie': 'pass=; Path=/; Max-Age=0' }); }
      return send(res, 200, JSON.stringify({ strikes: n, max: MAX_STRIKES }), 'application/json');
    }
    let m;
    if ((m = p.match(/^\/preview\/(\d)$/)) && ITEMS[+m[1]]) return send(res, 200, svg(+m[1], '', true), 'image/svg+xml');
    const pa = pass(req);
    if (p === '/members' || p.startsWith('/media/')) {
      if (!pa) return redirect(res, '/unlock');
      if (p === '/members') return send(res, 200, pages.members(pa));
      if ((m = p.match(/^\/media\/(\d)$/)) && ITEMS[+m[1]]) return send(res, 200, svg(+m[1], '', false, pa.id), 'image/svg+xml', { 'Cache-Control': 'private, no-store', 'Cross-Origin-Resource-Policy': 'same-origin', 'Content-Disposition': 'inline; filename="x"' });
    }
    send(res, 404, 'Not found', 'text/plain');
  } catch (e) { console.error(e); send(res, 500, 'Server error', 'text/plain'); }
}).listen(PORT, () => console.log(`http://localhost:${PORT}  mockPay=${MOCK_PAY}`));
