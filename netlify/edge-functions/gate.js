// נעילת האתר: רק מכשירים שפתחו פעם אחת את קישור המפתח של ארז נכנסים.
// הקישור: https://grapearts.com/?k=<המפתח>. הוא שומר עוגייה לשנה, וכל השאר רואים דף "האתר סגור".
// כדי לפתוח את האתר לכולם: מוחקים את הקובץ הזה.
const HASH = '89ffc7ddf2b7a816672147a1f4c9998c6d902eb10176dcef0be1a9170b3bdfc0';
const COOKIE = 'ga_gate';

async function sha(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
}

const LOCKED = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Grape Arts</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#F4EFE7;color:#1F1B2D;font-family:Heebo,Arial,sans-serif;text-align:center;padding:24px}h1{font-family:Georgia,serif;font-weight:500;letter-spacing:.12em;margin:0 0 10px}p{margin:0;color:#5B5466}</style></head>
<body><div><h1>GRAPE ARTS</h1><p>האתר בהכנה ועוד לא פתוח לציבור.</p></div></body></html>`;

export default async (req, context) => {
  const url = new URL(req.url);
  const k = url.searchParams.get('k');
  if (k && (await sha(k)) === HASH) {
    url.searchParams.delete('k');
    return new Response(null, {
      status: 302,
      headers: {
        location: url.pathname + (url.search || ''),
        'set-cookie': `${COOKIE}=${HASH}; Path=/; Max-Age=31536000; Secure; HttpOnly; SameSite=Lax`,
        'cache-control': 'no-store',
      },
    });
  }
  const c = req.headers.get('cookie') || '';
  if (c.split(/;\s*/).includes(`${COOKIE}=${HASH}`)) return context.next();
  return new Response(LOCKED, { status: 403, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
};

export const config = { path: '/*', excludedPath: ['/api/*'] };
