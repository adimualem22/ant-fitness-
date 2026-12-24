// AntFit – שולח תזכורות לטלפונים מחוברים, גם כשהאפליקציה סגורה (Web Push, ללא שרת וללא ספריות).
// רץ מ-GitHub Actions (.github/workflows/reminders.yml). כל טלפון שמור כסוד PUSH_SUB_1..5 (קוד החיבור מהאפליקציה).
import crypto from 'node:crypto';

const TZ = 'Asia/Jerusalem';
const SLOTS = Object.fromEntries([8, 10, 12, 14, 16, 18, 20, 22].map(h => ['h' + h, h * 60])); // כל שעתיים 08:00–22:00 שעון ישראל
const b64u = b => Buffer.from(b).toString('base64url');
const ub = s => Buffer.from(s, 'base64url');

export function localMinutes(now = new Date()) {
  const p = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now);
  return +p.find(x => x.type === 'hour').value * 60 + +p.find(x => x.type === 'minute').value;
}

// כל זמן מופיע פעמיים ב-cron (שעון חורף/קיץ); שולחים רק כשהשעה בישראל בתוך שעה מזמן התזכורת.
export function pickSlot(now = new Date()) {
  const m = localMinutes(now);
  for (const [k, v] of Object.entries(SLOTS)) if (m >= v && m < v + 60) return k;
  return null;
}

export function vapidJwt(aud, k) {
  const h = b64u(JSON.stringify({ typ: 'JWT', alg: 'ES256' }));
  const c = b64u(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: 'https://adimualem22.github.io/ant-fitness-/' }));
  const key = crypto.createPrivateKey({ key: { kty: 'EC', crv: 'P-256', d: k.d, x: k.x, y: k.y }, format: 'jwk' });
  const sig = crypto.sign('sha256', Buffer.from(h + '.' + c), { key, dsaEncoding: 'ieee-p1363' });
  return h + '.' + c + '.' + b64u(sig);
}

// הצפנת התוכן לפי RFC 8291 (aes128gcm)
export function encrypt(sub, data) {
  const ua = ub(sub.keys.p256dh), auth = ub(sub.keys.auth);
  const ecdh = crypto.createECDH('prime256v1'), asPub = ecdh.generateKeys(), secret = ecdh.computeSecret(ua);
  const salt = crypto.randomBytes(16);
  const ikm = Buffer.from(crypto.hkdfSync('sha256', secret, auth, Buffer.concat([Buffer.from('WebPush: info\0'), ua, asPub]), 32));
  const cek = Buffer.from(crypto.hkdfSync('sha256', ikm, salt, Buffer.from('Content-Encoding: aes128gcm\0'), 16));
  const nonce = Buffer.from(crypto.hkdfSync('sha256', ikm, salt, Buffer.from('Content-Encoding: nonce\0'), 12));
  const c = crypto.createCipheriv('aes-128-gcm', cek, nonce);
  const ct = Buffer.concat([c.update(Buffer.concat([Buffer.from(data), Buffer.from([2])])), c.final(), c.getAuthTag()]);
  const rs = Buffer.alloc(4); rs.writeUInt32BE(4096);
  return Buffer.concat([salt, rs, Buffer.from([asPub.length]), asPub, ct]);
}

export async function sendOne(code, slot, fetchFn = fetch) {
  const { s, k } = JSON.parse(code);
  const pub = b64u(Buffer.concat([Buffer.from([4]), ub(k.x), ub(k.y)]));
  const r = await fetchFn(s.endpoint, {
    method: 'POST',
    headers: {
      TTL: '7200', Urgency: 'high', 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream',
      Authorization: 'vapid t=' + vapidJwt(new URL(s.endpoint).origin, k) + ', k=' + pub,
    },
    body: encrypt(s, JSON.stringify({ slot })),
  });
  return r.status;
}

async function main() {
  const slot = process.env.FORCE_SLOT || pickSlot();
  if (!slot) { console.log('Not reminder time in Israel right now, nothing to send.'); return; }
  const codes = [1, 2, 3, 4, 5].map(i => [i, (process.env['PUSH_SUB_' + i] || '').trim()]).filter(x => x[1]);
  if (!codes.length) { console.log('No phone connected yet: in AntFit open Settings > "חבר תזכורות ברקע" and save the code as the secret PUSH_SUB_1.'); return; }
  let ok = 0;
  for (const [i, c] of codes) {
    try {
      const st = await sendOne(c, slot);
      console.log(`PUSH_SUB_${i}: HTTP ${st}` + (st === 404 || st === 410 ? ' (this phone is no longer connected: create a new code in the app and replace this secret)' : ''));
      if (st >= 200 && st < 300) ok++;
    } catch (e) { console.log(`PUSH_SUB_${i}: failed (${e.message}). Check that the secret holds the full code from the app.`); }
  }
  if (!ok && process.env.FORCE_SLOT) process.exitCode = 1; // בדיקה ידנית שנכשלה מסומנת באדום
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
