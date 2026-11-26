export const ADMIN_SESSION_COOKIE = "sqv_admin_session";
export const ADMIN_SESSION_MAX_AGE = 60 * 60 * 8;

function encodeBase64Url(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function decodeBase64Url(value: string) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
  const binary = atob(normalized);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function sign(payload: string, secret: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
  return { key, signature: new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload))) };
}

export async function createAdminSession(email: string) {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) throw new Error("ADMIN_SESSION_SECRET não configurado");
  const issuedAt = Math.floor(Date.now() / 1000);
  const payload = `${email.toLowerCase()}.${issuedAt}`;
  const { signature } = await sign(payload, secret);
  return `${encodeBase64Url(new TextEncoder().encode(payload))}.${encodeBase64Url(signature)}`;
}

export async function verifyAdminSession(token: string | undefined) {
  const secret = process.env.ADMIN_SESSION_SECRET;
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!secret || !adminEmail || !token) return false;

  try {
    const [encodedPayload, encodedSignature] = token.split(".");
    if (!encodedPayload || !encodedSignature) return false;
    const payload = new TextDecoder().decode(decodeBase64Url(encodedPayload));
    const [email, issuedAtText] = payload.split(".");
    const issuedAt = Number(issuedAtText);
    if (email !== adminEmail || !Number.isFinite(issuedAt)) return false;
    if (Math.floor(Date.now() / 1000) - issuedAt > ADMIN_SESSION_MAX_AGE) return false;
    const { key } = await sign(payload, secret);
    return crypto.subtle.verify("HMAC", key, decodeBase64Url(encodedSignature), new TextEncoder().encode(payload));
  } catch {
    return false;
  }
}

