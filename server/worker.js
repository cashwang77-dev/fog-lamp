// 霧裡的燈・燈火站：玩家互相扶持打氣（匿名）
const ORIG = ['https://cashwang77-dev.github.io', 'http://localhost', 'http://127.0.0.1'];
const hdr = o => ({ 'Access-Control-Allow-Origin': ORIG.some(x => (o || '').startsWith(x)) ? o : ORIG[0], 'Access-Control-Allow-Headers': 'Content-Type,x-admin', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Content-Type': 'application/json; charset=utf-8', 'Vary': 'Origin' });
export default {
  async fetch(req, env) {
    const o = req.headers.get('Origin'), H = hdr(o);
    if (req.method === 'OPTIONS') return new Response(null, { headers: H });
    const st = env.ST.get(env.ST.idFromName('station')), u = new URL(req.url);
    const r = await st.fetch('https://do' + u.pathname + u.search, { method: req.method, headers: { 'x-ip': req.headers.get('CF-Connecting-IP') || '0', 'x-adm': env.ADMIN && req.headers.get('x-admin') === env.ADMIN ? '1' : '', 'Content-Type': 'application/json' }, body: req.method === 'POST' ? await req.text() : undefined });
    return new Response(r.body, { status: r.status, headers: H });
  }
};
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s });
const CHEERS = ['hug', 'same', 'lamp', 'rest'];
const WHO = ['carer', 'family', 'patient', 'friend', 'pro', ''];
const DAY = () => new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10);
const BAD = /幹你|靠北|靠杯|操你|雞掰|機掰|垃圾人|去死|白癡|智障|腦殘|老番癲|婊|屌|fuck|shit|bitch|色情|約砲|賭場|博弈|代辦|貸款|加賴|加line|私訊我|line\s*id/i;
function clean(s, max) {
  s = String(s || '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
  return s.replace(/https?:\/\/\S+|www\.\S+|\S+\.(com|tw|net|org|io|cc|me)\S*/gi, '…').replace(/\S+@\S+/g, '…').replace(/\d[\d\s-]{6,}\d/g, '…');
}
export class Station {
  constructor(state) {
    this.sql = state.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS m(id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, who TEXT, nm TEXT, text TEXT, hug INTEGER DEFAULT 0, same INTEGER DEFAULT 0, lamp INTEGER DEFAULT 0, rest INTEGER DEFAULT 0, rep INTEGER DEFAULT 0, ip TEXT);
      CREATE TABLE IF NOT EXISTS r(id INTEGER PRIMARY KEY AUTOINCREMENT, mid INTEGER, t INTEGER, text TEXT, rep INTEGER DEFAULT 0, ip TEXT);
      CREATE TABLE IF NOT EXISTS n(id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, persp TEXT, text TEXT, warm INTEGER DEFAULT 0, rep INTEGER DEFAULT 0, ip TEXT);
      CREATE TABLE IF NOT EXISTS lim(k TEXT PRIMARY KEY, t INTEGER);
      CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY, v INTEGER);`);
  }
  hit(k, ms) {
    const now = Date.now(), row = [...this.sql.exec('SELECT t FROM lim WHERE k=?', k)][0];
    if (row && now - row.t < ms) return false;
    this.sql.exec('INSERT OR REPLACE INTO lim(k,t) VALUES(?,?)', k, now);
    if (Math.random() < .02) this.sql.exec('DELETE FROM lim WHERE t<?', now - 864e5 * 31);
    return true;
  }
  kv(k) { return ([...this.sql.exec('SELECT v FROM kv WHERE k=?', k)][0] || { v: 0 }).v }
  inc(k) { this.sql.exec('INSERT INTO kv(k,v) VALUES(?,1) ON CONFLICT(k) DO UPDATE SET v=v+1', k) }
  list(who) {
    const w = WHO.includes(who) && who ? who : null;
    const ms = [...(w ? this.sql.exec('SELECT id,t,who,nm,text,hug,same,lamp,rest FROM m WHERE rep<3 AND who=? ORDER BY id DESC LIMIT 40', w) : this.sql.exec('SELECT id,t,who,nm,text,hug,same,lamp,rest FROM m WHERE rep<3 ORDER BY id DESC LIMIT 40'))];
    if (ms.length) {
      const ids = ms.map(x => x.id), rs = [...this.sql.exec(`SELECT id,mid,t,text FROM r WHERE rep<3 AND mid IN (${ids.map(() => '?').join(',')}) ORDER BY id`, ...ids)];
      for (const m of ms) m.re = rs.filter(r => r.mid === m.id).slice(-6).map(({ id, t, text }) => ({ id, t, text }));
    }
    return J({ ok: 1, total: [...this.sql.exec('SELECT COUNT(*) c FROM m')][0].c, lit: this.kv('lit:' + DAY()), litAll: this.kv('lit'), posts: ms });
  }
  async fetch(req) {
    const u = new URL(req.url), p = u.pathname, q = u.searchParams, ip = req.headers.get('x-ip');
    const ids = k => (q.get(k) || '').split(',').map(x => +x | 0).filter(x => x > 0).slice(0, 60), ph = a => a.map(() => '?').join(',');
    if (req.method === 'GET') {
      if (p === '/posts') return this.list(q.get('who'));
      if (p === '/mine') {
        const mi = ids('m'), ni = ids('n');
        return J({ ok: 1, m: mi.length ? [...this.sql.exec(`SELECT id,hug+same+lamp+rest c,(SELECT COUNT(*) FROM r WHERE r.mid=m.id AND r.rep<3) n FROM m WHERE id IN (${ph(mi)})`, ...mi)] : [],
          n: ni.length ? [...this.sql.exec(`SELECT id,warm c FROM n WHERE id IN (${ph(ni)})`, ...ni)] : [] });
      }
      if (p === '/note') {
        const ex = ids('x'), want = q.get('persp'), rows = [...this.sql.exec('SELECT id,t,persp,text,warm FROM n WHERE rep<3 ORDER BY id DESC LIMIT 300')].filter(x => !ex.includes(x.id));
        const pref = rows.filter(x => x.persp === want), pool = pref.length ? pref : rows;
        return J({ ok: 1, note: pool.length ? pool[Math.random() * pool.length | 0] : null });
      }
      return J({ ok: 1, name: 'fog-lamp-station' });
    }
    let b; try { b = await req.json() } catch { return J({ ok: 0, err: 'bad' }, 400) }
    const id = +b.id | 0;
    if (p === '/posts') {
      const text = clean(b.text, 120);
      if (text.length < 2) return J({ ok: 0, err: '再多寫幾個字吧' }, 400);
      if (BAD.test(text)) return J({ ok: 0, err: '換個溫柔一點的說法好嗎？' }, 400);
      if (!this.hit('p:' + ip, 60e3)) return J({ ok: 0, err: '慢慢來，一分鐘後再寫' }, 429);
      let nm = clean(b.nm, 10); if (BAD.test(nm)) nm = '';
      this.sql.exec('INSERT INTO m(t,who,nm,text,ip) VALUES(?,?,?,?,?)', Date.now(), WHO.includes(b.who) ? b.who : '', nm, text, ip);
      this.sql.exec('DELETE FROM m WHERE id <= (SELECT id FROM m ORDER BY id DESC LIMIT 1 OFFSET 1000)');
      const nid = [...this.sql.exec('SELECT MAX(id) i FROM m')][0].i, res = await this.list().json();
      return J({ ...res, id: nid });
    }
    if (p === '/cheer') {
      if (!CHEERS.includes(b.kind)) return J({ ok: 0 }, 400);
      if (!this.hit(`c:${ip}:${id}:${b.kind}`, 864e5 * 30)) return J({ ok: 0, err: '已經送過囉' }, 429);
      this.sql.exec(`UPDATE m SET ${b.kind}=${b.kind}+1 WHERE id=?`, id);
      return J({ ok: 1 });
    }
    if (p === '/reply') {
      const text = clean(b.text, 50);
      if (text.length < 2 || BAD.test(text)) return J({ ok: 0, err: '換句溫柔一點的話吧' }, 400);
      if (!this.hit('r:' + ip, 20e3)) return J({ ok: 0, err: '稍等一下再回' }, 429);
      this.sql.exec('INSERT INTO r(mid,t,text,ip) VALUES(?,?,?,?)', id, Date.now(), text, ip);
      return this.list(b.who);
    }
    if (p === '/lit') {
      if (this.hit(`l:${ip}:${DAY()}`, 864e5)) { this.inc('lit:' + DAY()); this.inc('lit') }
      return J({ ok: 1, lit: this.kv('lit:' + DAY()), litAll: this.kv('lit') });
    }
    if (p === '/note') {
      const text = clean(b.text, 60);
      if (text.length < 2) return J({ ok: 0, err: '再多寫幾個字吧' }, 400);
      if (BAD.test(text)) return J({ ok: 0, err: '換句溫柔一點的話吧' }, 400);
      if (!this.hit('n:' + ip, 60e3)) return J({ ok: 0, err: '慢慢來，一分鐘後再寫' }, 429);
      this.sql.exec('INSERT INTO n(t,persp,text,ip) VALUES(?,?,?,?)', Date.now(), b.persp === 'patient' ? 'patient' : 'carer', text, ip);
      this.sql.exec('DELETE FROM n WHERE id <= (SELECT id FROM n ORDER BY id DESC LIMIT 1 OFFSET 2000)');
      return J({ ok: 1, id: [...this.sql.exec('SELECT MAX(id) i FROM n')][0].i });
    }
    if (p === '/warm') {
      if (this.hit(`w:${ip}:${id}`, 864e5 * 30)) this.sql.exec('UPDATE n SET warm=warm+1 WHERE id=?', id);
      return J({ ok: 1 });
    }
    const T = b.k === 'n' ? 'n' : b.r ? 'r' : 'm';
    if (p === '/del' && req.headers.get('x-adm') === '1') {
      this.sql.exec(`DELETE FROM ${T} WHERE id=?`, id);
      if (T === 'm') this.sql.exec('DELETE FROM r WHERE mid=?', id);
      return J({ ok: 1 });
    }
    if (p === '/report') {
      if (this.hit(`x:${ip}:${T}${id}`, 864e5 * 30)) this.sql.exec(`UPDATE ${T} SET rep=rep+1 WHERE id=?`, id);
      return J({ ok: 1 });
    }
    return J({ ok: 0 }, 404);
  }
}
