// sw.js — сайт как приложение (просьба пользователя 2026-12-30: значок, свой экран, последние данные без интернета). Работает в браузере отдельно от страницы, лежит на сайте рядом с ней.
// Хранит на устройстве последнюю страницу в том же шифрованном виде, что и на сайте: ключ знает только сама страница. Связь есть — сначала сверяет v.txt (12 знаков) и показывает свежее; нет или еле идёт — сохранённое. Правки (api.github.com) идут мимо
const C = 'koshelek-1', HOME = new URL('./', location).href;
const late = ms => new Promise((_, no) => setTimeout(no, ms, new Error('долго')));
// сохранить, если получится: память телефона полна — страница всё равно откроется свежей, только без интернета её не будет
const save = async (u, r) => { try { await (await caches.open(C)).put(u, r); } catch {} };
// страница целиком с сайта и на хранение. Чужой или оборванный ответ не сохраняется. how — сколько уже пришло, для заставки
async function load(e, how) {
  const r = await fetch(HOME, { cache: 'reload' }), t = how && r.body ? await read(r.body, how) : await r.text(), v = (/data-v="(\w{12})"/.exec(t.slice(0, 3000)) || [])[1];
  if (!r.ok || !v || !/<\/html>\s*$/.test(t)) throw new Error('не та страница');
  if (!await kept()) await save(HOME, page(t, v)); e.waitUntil(settle(t, v).catch(() => {})); return page(t, v);
}
const page = (t, v, ok) => new Response(t, { headers: { 'content-type': 'text/html; charset=utf-8', 'x-v': v, ...ok && { 'x-ok': '1' } } });
// новая страница встаёт на место прежней только вместе со своей заставкой (31.12.2026: после обновления заставка появилась лишь с пятого открытия — картинки качала страница, и закрытое приложение начинало сначала). Пока файлы идут, страница ждёт в NEXT: числа из неё уже на экране, а играет прежняя заставка.
// Список файлов — data-art в начале страницы; data-ok ставится здесь: всё для заставки на устройстве
const NEXT = HOME + '?next', going = {};
const settle = (t, v) => going[v] = going[v] || (async () => {
  const c = await caches.open(C), m = /data-art="(\w+) ([^"]+)"/.exec(t.slice(0, 3000)), q = m && '?s=' + m[1], need = [];
  for (const n of m ? m[2].split(' ') : []) { const u = new URL(n + q, HOME).href; if (!await c.match(u)) need.push(u); }
  if (need.length) { await save(NEXT, page(t, v)); await Promise.all(need.map(async u => { const r = await fetch(u); if (!r.ok) throw new Error('нет ' + u); await c.put(u, r); })); const n = await c.match(NEXT); if (!n || n.headers.get('x-v') !== v) return; }
  await save(HOME, page(m ? t.replace('<html ', '<html data-ok ') : t, v, 1)); await c.delete(NEXT);
})().finally(() => { delete going[v]; });
async function read(b, how) {
  const g = b.getReader(), d = new TextDecoder(); let t = ''; for (;;) { const { done, value } = await g.read(); if (done) return t + d.decode(); t += d.decode(value, { stream: true }); how(t.length); }
}
const kept = async () => { try { return await (await caches.open(C)).match(HOME); } catch {} };
// прежние версии заставки стираются при следующем открытии: в том, где пришла новая, они ещё играют. Порядок чтения важен: список, NEXT, потом страница — иначе можно стереть только что вставшую
async function sweep(t) {
  const of = x => (/data-art="(\w+) /.exec(x.slice(0, 3000)) || [])[1], c = await caches.open(C), ks = await c.keys(), n = await last(), h = await kept(), q = [t, n && await n.text(), h && await h.text()].map(x => x && of(x)); if (!q[0]) return;
  for (const k of ks) { const o = new URL(k.url); if (ART.test(o.pathname) && !q.some(x => x && o.search === '?s=' + x)) await c.delete(k); }
}
const last = async () => { try { return await (await caches.open(C)).match(NEXT); } catch {} };
// сохранённая, если на сайте та же версия, иначе новая. Страница ещё ждёт свою заставку — докачать
async function fresh(e, cur, isNew, how) {
  const spare = cur.headers.get('x-ok') ? null : cur.clone();
  const r = await fetch('v.txt?n=' + Date.now(), { cache: 'no-store' }), v = (await r.text()).trim();
  if (!r.ok || !/^\w{12}$/.test(v) || v === cur.headers.get('x-v')) { if (spare && r.ok) e.waitUntil(spare.text().then(t => settle(t, cur.headers.get('x-v'))).catch(() => {})); return cur; }
  if (isNew) isNew(); return load(e, how);
}
// начало страницы (заставка) уходит на экран сразу с устройства, а данные — следом, когда версия сверена: ждать сверку на пустом экране не нужно. Между ними — отметка CUT.
// Начало может быть от прежней сборки, а данные — от новой: данные зовут заставку только через sp (site.py), без неё страница открывается. Меняется их связь — сменить текст отметки здесь и в site.py, тогда страница придёт целиком
const CUT = '<!--данные-->', enc = new TextEncoder(), HEAD = { headers: { 'content-type': 'text/html; charset=utf-8' } };
async function show(e, old) {
  let t = '', out = null, seen = 0, open = true; const add = x => { if (open) try { out.enqueue(enc.encode(x)); } catch { open = false; } };
  const how = n => { if (!out) return; const p = Math.min(1, n / t.length); if (p - seen > .08) { seen = p; add(`<script>window.SPL&&SPL.p(${p.toFixed(2)})</script>`); } };
  const c = old.clone(), h = home(e, old, how); t = await c.text().catch(() => ''); e.waitUntil(sweep(t).catch(() => {})); const i = t.indexOf(CUT); if (i < 0) return h;      // сверка версии идёт, пока читается сохранённое
  const s = new ReadableStream({ start(c) { out = c; } }); add(t.slice(0, i));
  e.waitUntil(h.then(r => r === old ? t : r.text()).catch(() => t).then(n => { const j = n.indexOf(CUT); add(j < 0 ? t.slice(i) : n.slice(j)); if (open) out.close(); open = false; }));
  return new Response(s, HEAD);
}
// открытие: 2 секунды на сверку версии и ещё 2 на новую страницу. Не успела — сохранённая сразу, новая докачается, и страница перейдёт на неё сама (look в site.py)
async function home(e, old, how) {
  let more = false; const cur = await last() || old, f = fresh(e, cur, () => more = true, how); e.waitUntil(f.catch(() => {}));
  return Promise.race([f, late(2000).catch(x => { if (more) return late(2000); throw x; })]).catch(() => cur);
}
// шрифт: один раз с сайта Google, дальше с устройства; без связи не держит страницу
async function font(e) {
  const u = e.request.url; try { const h = await (await caches.open(C)).match(u, { ignoreVary: true }); if (h) return h; } catch {}
  const f = fetch(u, { mode: 'cors', credentials: 'omit', referrerPolicy: 'no-referrer' }).then(async r => { if (r.ok) await save(u, r.clone()); return r; }); e.waitUntil(f.catch(() => {}));
  return Promise.race([f, late(2500)]).catch(() => new Response('', { headers: { 'content-type': 'text/css' } }));
}
// заставка: splash.js и её картинки, один раз с сайта, дальше с устройства. s0.webp — первый кадр, его кладёт сама заставка. Прежние версии стирает sweep
const ART = /\/(splash\.js|s-\w+\.webp|s0\.webp)$/;
async function art(e, u) {
  const c = await caches.open(C).catch(() => null), h = c && await c.match(u.href); if (h) return h; if (u.pathname.endsWith('/s0.webp')) return new Response('', { status: 404 });
  const r = await fetch(u.href); if (r.ok) e.waitUntil(save(u.href, r.clone()));
  return r;
}
addEventListener('install', e => { skipWaiting(); e.waitUntil(load(e).catch(() => {})); });
addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('koshelek-') && k !== C) await caches.delete(k); await clients.claim(); })()));
// перезагрузка (страница сама переходит на новую версию) — без заставки: прежние числа стоят на экране, пока сверяется версия
addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return;
  if (u.origin + u.pathname === HOME || u.origin + u.pathname === HOME + 'index.html') e.respondWith(r.mode === 'navigate' ? kept().then(old => !old ? load(e) : /^(no-cache|reload)$/.test(r.cache) ? home(e, old) : show(e, old)) : load(e));
  else if (u.origin === location.origin && u.search.startsWith('?s=') && ART.test(u.pathname)) e.respondWith(art(e, u));
  else if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) e.respondWith(font(e));
});
// установленному приложению Android иногда даёт обновиться в фоне; когда — решает он
addEventListener('periodicsync', e => e.waitUntil((async () => { const old = await kept(); await (old ? home(e, old) : load(e)); })()));
