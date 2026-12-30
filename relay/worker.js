// وسيط على كلاود فلير: بيرد على تيليجرام فورًا، وبعدها يوصّل الرسالة لـ Apps Script.
// لازم لأن Apps Script بيرد بتحويل، وتيليجرام مابيقبلوش.
// المتغيرات: APPS_SCRIPT_URL و RELAY_KEY و TG_SECRET
export default {
  async fetch(request, env, ctx) {
    if (request.method !== 'POST') return new Response('ok');
    if (!env.TG_SECRET || request.headers.get('X-Telegram-Bot-Api-Secret-Token') !== env.TG_SECRET) return new Response('forbidden', { status: 403 });
    const body = await request.text();
    ctx.waitUntil(forward(body, env));
    return new Response('ok');
  },
};

async function forward(body, env) {
  const url = `${env.APPS_SCRIPT_URL}?k=${encodeURIComponent(env.RELAY_KEY)}`;
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body });
      if (r.ok && (await r.json()).ok) return;
    } catch {}
    await new Promise((done) => setTimeout(done, 3000 * (i + 1)));
  }
}
