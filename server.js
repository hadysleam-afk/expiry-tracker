const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const L = require('./lib');
const DATA = process.env.DATA_FILE || path.join(__dirname, 'data.json');
const PORT = process.env.PORT || 3000;
const PASS = process.env.APP_PASSWORD; // secrets only from environment
if (process.env.NODE_ENV === 'production' && !PASS && process.env.DEMO !== '1') { console.error('APP_PASSWORD is required in production'); process.exit(1); }
const sessions = new Set();
const load = () => { try { return JSON.parse(fs.readFileSync(DATA, 'utf8')); } catch { return []; } };
const save = d => fs.writeFileSync(DATA, JSON.stringify(d));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css' };
const HDR = { 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer', 'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Permissions-Policy': 'geolocation=(), camera=(), microphone=()',
  'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'" };
function send(res, code, body, type = 'application/json') { res.writeHead(code, { ...HDR, 'Content-Type': type }); res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body)); }
function readBody(req) { return new Promise((ok, no) => { let s = ''; req.on('data', c => { s += c; if (s.length > 20000) { no(new Error('big')); req.destroy(); } }); req.on('end', () => { try { ok(s ? JSON.parse(s) : {}); } catch (e) { no(e); } }); }); }
const authed = req => !PASS || sessions.has((req.headers.cookie || '').match(/sid=([a-f0-9]+)/)?.[1]);
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  try {
    if (url.pathname === '/api/login' && req.method === 'POST') {
      const b = await readBody(req);
      const a = Buffer.from(String(b.password || '')), p = Buffer.from(PASS || '');
      if (PASS && !(a.length === p.length && crypto.timingSafeEqual(a, p))) return send(res, 401, { error: 'bad' });
      const sid = crypto.randomBytes(16).toString('hex'); sessions.add(sid);
      res.setHeader('Set-Cookie', `sid=${sid}; HttpOnly; SameSite=Strict; Path=/`);
      return send(res, 200, { ok: true });
    }
    if (url.pathname.startsWith('/api/')) {
      if (!authed(req)) return send(res, 401, { error: 'auth' });
      if (url.pathname === '/api/items' && req.method === 'GET') return send(res, 200, L.enrich(load()).sort((a, b) => a.days - b.days));
      if (url.pathname === '/api/items' && req.method === 'POST') {
        const { errors, value } = L.validate(await readBody(req));
        if (errors.length) return send(res, 400, { errors });
        const d = load(); d.push({ id: crypto.randomUUID(), ...value }); save(d); return send(res, 201, { ok: true });
      }
      const m = url.pathname.match(/^\/api\/items\/([\w-]+)$/);
      if (m && req.method === 'DELETE') { save(load().filter(i => i.id !== m[1])); return send(res, 200, { ok: true }); }
      if (url.pathname === '/api/summary') return send(res, 200, L.summary(load()));
      if (url.pathname === '/api/returns') return send(res, 200, L.returnsBySupplier(load()));
      return send(res, 404, { error: 'nf' });
    }
    const f = url.pathname === '/' ? '/index.html' : url.pathname;
    const fp = path.join(__dirname, 'public', path.normalize(f).replace(/^(\.\.[\/\\])+/, ''));
    if (!fp.startsWith(path.join(__dirname, 'public')) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) return send(res, 404, 'Not found', 'text/plain');
    send(res, 200, fs.readFileSync(fp), MIME[path.extname(fp)] || 'application/octet-stream');
  } catch { send(res, 400, { error: 'bad request' }); }
});
if (process.env.DEMO === '1' && load().length === 0) {
  const d = n => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
  const rows = [['بنادول إكسترا',-12,'A1','شركة النيل للأدوية',24,38],['أوجمنتين 1جم',9,'B7','الشرق للتوزيع',12,95],['فيتامين د3',21,'C3','الشرق للتوزيع',30,60],['كونجستال شراب',48,'D2','شركة النيل للأدوية',18,42],['ديتول 500مل',75,'E5','المتحدة للتجارة',40,55],['كلورهيكسيدين',140,'F9','المتحدة للتجارة',22,48],['باراسيتامول 500',365,'G1','شركة النيل للأدوية',90,25],['قطرة عين مرطبة',-3,'H4','الشرق للتوزيع',8,70],['أنسولين مكسترد',17,'I2','الشرق للتوزيع',10,210],['مضاد حيوي سيروب',33,'J6','المتحدة للتجارة',16,66],['فيتامين سي فوار',88,'K1','شركة النيل للأدوية',50,34],['كريم مرطب',120,'L3','المتحدة للتجارة',28,80],['باندول ريليف',-30,'M5','شركة النيل للأدوية',14,52],['شاش طبي معقم',210,'N7','المتحدة للتجارة',60,12]];
  save(rows.map((r, i) => ({ id: crypto.randomUUID(), name: r[0], expiry: d(r[1]), batch: r[2], supplier: r[3], qty: r[4], price: r[5], barcode: '62210000' + (1000 + i) })));
}
if (require.main === module) server.listen(PORT, () => console.log('http://localhost:' + PORT));
module.exports = server;
