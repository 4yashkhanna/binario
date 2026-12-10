/**
 * Form submissions. The brief's backend is .NET; this front end posts to `apiBase` when it is set,
 * and otherwise keeps the submission in localStorage so the demo works without a server.
 */
const apiBase = '';

export async function submit(path: string, body: unknown): Promise<{ ok: boolean; ref: string }> {
  const ref = 'BIN-' + Math.floor(10000 + Math.random() * 89999);
  if (apiBase) {
    try {
      const r = await fetch(apiBase + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      return { ok: r.ok, ref };
    } catch { return { ok: false, ref }; }
  }
  await new Promise(r => setTimeout(r, 700));
  const key = 'binario:' + path;
  const list = JSON.parse(localStorage.getItem(key) || '[]');
  list.push({ ...(body as object), ref, createdAt: new Date().toISOString() });
  localStorage.setItem(key, JSON.stringify(list));
  return { ok: true, ref };
}
