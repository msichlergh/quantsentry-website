const TURNSTILE_TIMEOUT_MS = 3_000;
const TURNSTILE_VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export function turnstileEnabled(): boolean {
  return Boolean(process.env.TURNSTILE_SECRET_KEY && process.env.TURNSTILE_SITE_KEY);
}

export async function verifyTurnstile(body: Record<string, unknown>, request: Request): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;

  // Cloudflare's widget names the field `cf-turnstile-response`; accept the
  // camelCase spelling too so a JSON client is not forced into a hyphenated key.
  const raw = body["cf-turnstile-response"] ?? body.turnstileToken;
  const token = typeof raw === "string" ? raw.trim() : "";
  // Tokens are short. A long one is someone probing the verify endpoint through us.
  if (!token || token.length > 2048) return false;

  try {
    const form = new URLSearchParams({ secret, response: token });
    // Binds the token to the address that solved the challenge. Optional in
    // Cloudflare's API and skipped when we cannot identify the caller.
    const ip = request.headers.get("x-vercel-forwarded-for") || request.headers.get("x-real-ip");
    if (ip) form.set("remoteip", ip);

    const res = await fetch(TURNSTILE_VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form,
      signal: AbortSignal.timeout(TURNSTILE_TIMEOUT_MS),
    });
    if (!res.ok) {
      // Cloudflare is down, not the visitor's fault. Fail OPEN: losing a real
      // lead costs more than admitting the bots that the honeypot, the
      // timestamp check and the rate limiter still have to get past.
      console.error("[lead] turnstile verify unavailable:", res.status);
      return true;
    }
    const data = (await res.json()) as { success?: boolean; "error-codes"?: string[] };
    if (!data?.success) {
      // Error codes only. Never the token — it is a bearer credential.
      console.log("[lead] turnstile rejected:", (data?.["error-codes"] || []).join(",") || "unknown");
      return false;
    }
    return true;
  } catch (err) {
    console.error("[lead] turnstile verify failed:", err instanceof Error ? err.message : err);
    return true; // fail open, see above
  }
}
