// دالة الخادم push — ترسل إشعارات المنصة إلى أجهزة الطلاب (Web Push: RFC 8291 + RFC 8292).
// Supabase ← Edge Functions ← Deploy a new function ← الاسم: push ← الصق هذا الملف ← Deploy.
// لا مفاتيح في هذا الملف: Supabase يمرر مفتاح الخادم تلقائيًا، ومفتاحا الإرسال يُنشآن أول مرة ويبقيان في قاعدة البيانات.
const env = (k: string) => Deno.env.get(k) || "";
const pick = (dict: string, old: string) => { try { const d = JSON.parse(env(dict)); return d.default || Object.values(d)[0] || env(old); } catch { return env(old); } };
const URL_ = env("SUPABASE_URL");
const SECRET = String(env("SUPABASE_SERVICE_ROLE_KEY") || pick("SUPABASE_SECRET_KEYS", ""));
const SITE = "https://middleeast.stream";
const CORS = { "Access-Control-Allow-Origin": SITE, "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin" };
const out = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const enc = new TextEncoder();
const b64 = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const cat = (...a: Uint8Array[]) => { const r = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { r.set(x, i); i += x.length; } return r; };

async function db(path: string, init: RequestInit = {}) {
  const h: Record<string, string> = { apikey: SECRET, "Content-Type": "application/json", ...(init.headers as Record<string, string> || {}) };
  if (SECRET.startsWith("eyJ")) h.Authorization = "Bearer " + SECRET;   // المفتاح القديم JWT، والجديد sb_secret_ يكفيه apikey
  const r = await fetch(URL_ + "/rest/v1/" + path, { ...init, headers: h });
  const t = await r.text();
  if (!r.ok) throw new Error("db " + r.status + " " + t.slice(0, 200));
  return t ? JSON.parse(t) : null;
}
const rpc = (fn: string, body: unknown) => db("rpc/" + fn, { method: "POST", body: JSON.stringify(body) });

// هل المرسل مشرف؟ قاعدة البيانات هي التي تجيب، بهوية المستخدم نفسه
async function isAdmin(req: Request) {
  const auth = req.headers.get("authorization") || "", key = req.headers.get("apikey") || "";
  if (!/^Bearer eyJ/.test(auth) || !key) return false;
  const r = await fetch(URL_ + "/rest/v1/rpc/is_admin", { method: "POST", headers: { apikey: key, Authorization: auth, "Content-Type": "application/json" }, body: "{}" });
  return r.ok && (await r.json()) === true;
}

async function keys() {
  const read = async () => (await db("push_keys?select=public_key,private_jwk"))[0];
  let k = await read();
  if (!k) {
    const p = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
    const row = { public_key: b64(await crypto.subtle.exportKey("raw", p.publicKey)), private_jwk: await crypto.subtle.exportKey("jwk", p.privateKey) };
    await db("push_keys", { method: "POST", headers: { Prefer: "resolution=ignore-duplicates" }, body: JSON.stringify(row) });
    k = await read();
  }
  const { kty, crv, x, y, d } = k.private_jwk;
  return { pub: k.public_key as string, sign: await crypto.subtle.importKey("jwk", { kty, crv, x, y, d }, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]) };
}

async function vapid(aud: string, k: { pub: string; sign: CryptoKey }) {
  const h = b64(enc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" }))) + "." + b64(enc.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: SITE })));
  return `vapid t=${h}.${b64(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, k.sign, enc.encode(h)))}, k=${k.pub}`;
}

async function hkdf(salt: BufferSource, ikm: BufferSource, info: BufferSource, len: number) {
  const k = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, k, len * 8));
}

// تشفير النص لجهاز واحد (aes128gcm)
export async function seal(text: string, p256dh: string, authKey: string) {
  const ua = unb(p256dh), me = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const mine = new Uint8Array(await crypto.subtle.exportKey("raw", me.publicKey));
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: await crypto.subtle.importKey("raw", ua, { name: "ECDH", namedCurve: "P-256" }, false, []) }, me.privateKey, 256));
  const ikm = await hkdf(unb(authKey), shared, cat(enc.encode("WebPush: info\0"), ua, mine), 32), salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc.encode("Content-Encoding: aes128gcm\0"), 16), nonce = await hkdf(salt, ikm, enc.encode("Content-Encoding: nonce\0"), 12);
  const body = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]), cat(enc.encode(text), new Uint8Array([2]))));
  return cat(salt, new Uint8Array([0, 0, 16, 0, mine.length]), mine, body);
}

type Sub = { id: number; e: string; p: string; a: string; l: string };
async function send(id: number) {
  const n = (await db(`student_notifications?id=eq.${id}&user_id=is.null&select=id,kind,priority,title,body,url`))[0];
  if (!n) return out({ error: "not found" }, 404);
  const k = await keys(), auths = new Map<string, Promise<string>>(), gone: number[] = [];
  const b = await rpc("push_claim", { p_ntf: id, p_n: 200 }) as { subs: Sub[]; more: boolean };
  let sent = 0, failed = 0;
  const one = async (s: Sub) => {
    try {
      const o = new URL(s.e).origin; if (!auths.has(o)) auths.set(o, vapid(o, k));
      const t = (v: Record<string, string> | null) => String((v && (v[s.l] || (s.l !== "ar" && v.en) || v.ar)) || "");
      const r = await fetch(s.e, { method: "POST", body: await seal(JSON.stringify({ id: n.id, t: t(n.title).slice(0, 160), b: t(n.body).slice(0, 400), u: n.url || "", l: s.l }), s.p, s.a), signal: AbortSignal.timeout(10000),
        headers: { Authorization: await auths.get(o)!, "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: "259200", Urgency: n.priority === "high" ? "high" : "normal" } });
      await r.body?.cancel();
      if (r.ok) sent++; else { failed++; if (r.status === 404 || r.status === 410) gone.push(s.id); else console.error("push service", r.status, o); }
    } catch (e) { failed++; console.error("push", (e as Error).name); }
  };
  const q = [...b.subs]; await Promise.all(Array.from({ length: 20 }, async () => { for (let s; (s = q.shift());) await one(s); }));
  const c = await rpc("push_count", { p_ntf: id, p_sent: sent, p_failed: failed, p_gone: gone });
  return out({ ...c, more: b.more });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  try {
    if (req.method !== "POST" || !(await isAdmin(req))) return out({ error: "not allowed" }, 403);
    const b = await req.json().catch(() => ({}));
    if (b.action === "setup") { await keys(); return out({ ready: true }); }
    if (b.action === "send" && Number.isSafeInteger(b.id)) return await send(b.id);
    return out({ error: "bad request" }, 400);
  } catch (e) { console.error(e); return out({ error: "server" }, 500); }
});
