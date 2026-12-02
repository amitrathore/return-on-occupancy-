/**
 * Contact and updates-signup endpoint (Cloudflare Pages Function).
 *
 * POST /api/submit
 *   { kind: "contact", email, name, organization?, category, message, token, website? }
 *   { kind: "updates", email, name?, industry?, consent: true, source?, token, website? }
 *
 * Bindings (Cloudflare Pages project settings):
 *   DB                D1 database "roo-forms" (schema: db/schema.sql)
 *   TURNSTILE_SECRET  Turnstile secret key (secret)
 *
 * Stores only what the form asks for. No IP addresses are stored.
 */

interface D1Statement {
  bind(...values: unknown[]): D1Statement;
  run(): Promise<unknown>;
}
interface D1Database {
  prepare(sql: string): D1Statement;
}
interface Env {
  DB?: D1Database;
  TURNSTILE_SECRET?: string;
  /** Local testing only: override the Turnstile verification endpoint. Never set in production. */
  TURNSTILE_VERIFY_URL?: string;
}
interface Context {
  request: Request;
  env: Env;
}

export const CATEGORIES = [
  "General feedback",
  "Book inquiry",
  "Financial methodology",
  "Research collaboration",
  "Industry contribution",
  "Speaking and media",
  "Correction",
  "Technical issue",
] as const;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

async function verifyTurnstile(token: string, secret: string, ip: string | null, url?: string): Promise<boolean> {
  const form = new FormData();
  form.append("secret", secret);
  form.append("response", token);
  if (ip) form.append("remoteip", ip);
  try {
    const res = await fetch(url ?? "https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form });
    if (!res.ok) return false;
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}

export const onRequestPost = async ({ request, env }: Context): Promise<Response> => {
  if (!env.DB || !env.TURNSTILE_SECRET) return json({ ok: false, error: "This form is not available right now. Please try again later." }, 503);

  const origin = request.headers.get("Origin");
  if (origin && new URL(origin).host !== new URL(request.url).host) return json({ ok: false, error: "Invalid origin." }, 403);

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ ok: false, error: "Invalid request." }, 400);
  }

  // Honeypot: bots fill hidden fields; pretend success without storing anything.
  if (text(body["website"], 200)) return json({ ok: true });

  const kind = body["kind"];
  if (kind !== "contact" && kind !== "updates") return json({ ok: false, error: "Invalid request." }, 400);

  const email = text(body["email"], 254).toLowerCase();
  const errors: Record<string, string> = {};
  if (!EMAIL.test(email)) errors["email"] = "Please enter a valid email address.";

  const name = text(body["name"], 120);
  if (kind === "contact") {
    if (!name) errors["name"] = "Please enter your name.";
    if (!CATEGORIES.includes(body["category"] as (typeof CATEGORIES)[number])) errors["category"] = "Please choose a topic.";
    const message = text(body["message"], 5000);
    if (message.length < 10) errors["message"] = "Please write a message of at least 10 characters.";
  } else if (body["consent"] !== true) {
    errors["consent"] = "Please confirm you would like to receive updates.";
  }
  if (Object.keys(errors).length > 0) return json({ ok: false, error: "Please check the highlighted fields.", errors }, 422);

  const token = text(body["token"], 4096);
  if (!token || !(await verifyTurnstile(token, env.TURNSTILE_SECRET, request.headers.get("CF-Connecting-IP"), env.TURNSTILE_VERIFY_URL))) {
    return json({ ok: false, error: "We could not verify the submission. Please refresh the page and try again." }, 400);
  }

  try {
    if (kind === "contact") {
      await env.DB.prepare(
        "INSERT INTO submissions (kind, email, name, organization, category, message, source, consent) VALUES ('contact', ?, ?, ?, ?, ?, ?, 0)",
      )
        .bind(email, name, text(body["organization"], 160) || null, body["category"], text(body["message"], 5000), text(body["source"], 60) || "contact")
        .run();
    } else {
      await env.DB.prepare(
        "INSERT OR IGNORE INTO submissions (kind, email, name, industry, source, consent) VALUES ('updates', ?, ?, ?, ?, 1)",
      )
        .bind(email, name || null, text(body["industry"], 80) || null, text(body["source"], 60) || "site")
        .run();
    }
  } catch {
    console.error("submission insert failed");
    return json({ ok: false, error: "Something went wrong. Please try again later." }, 500);
  }
  return json({ ok: true });
};

export const onRequest = async (): Promise<Response> => json({ ok: false, error: "Method not allowed." }, 405);
