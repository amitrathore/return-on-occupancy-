/**
 * Newsletter subscription endpoint (Cloudflare Pages Function).
 *
 * POST /api/subscribe  { email, name?, industry?, role?, source?, website? }
 *
 * Forwards to Beehiiv server-side so the API key never reaches the browser.
 * Required Cloudflare Pages environment variables:
 *   BEEHIIV_API_KEY         (secret)
 *   BEEHIIV_PUBLICATION_ID  (e.g. pub_xxxxxxxx)
 */

interface Env {
  BEEHIIV_API_KEY?: string;
  BEEHIIV_PUBLICATION_ID?: string;
}

interface Context {
  request: Request;
  env: Env;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_FIELD = 120;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

const clean = (v: unknown) => (typeof v === "string" ? v.trim().slice(0, MAX_FIELD) : "");

export const onRequestPost = async ({ request, env }: Context): Promise<Response> => {
  if (!env.BEEHIIV_API_KEY || !env.BEEHIIV_PUBLICATION_ID) {
    return json({ ok: false, error: "Newsletter signup is not available right now." }, 503);
  }

  // Same-origin only.
  const origin = request.headers.get("Origin");
  if (origin && new URL(origin).host !== new URL(request.url).host) {
    return json({ ok: false, error: "Invalid origin." }, 403);
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ ok: false, error: "Invalid request." }, 400);
  }

  // Honeypot: bots fill hidden fields; pretend success.
  if (clean(body["website"])) return json({ ok: true });

  const email = clean(body["email"]).toLowerCase();
  if (!EMAIL.test(email)) return json({ ok: false, error: "Please enter a valid email address." }, 422);
  if (body["consent"] !== true) return json({ ok: false, error: "Please confirm you would like to receive the newsletter." }, 422);

  const customFields = [
    ["Name", clean(body["name"])],
    ["Industry", clean(body["industry"])],
    ["Role", clean(body["role"])],
  ]
    .filter(([, v]) => v)
    .map(([name, value]) => ({ name, value }));

  const res = await fetch(`https://api.beehiiv.com/v2/publications/${env.BEEHIIV_PUBLICATION_ID}/subscriptions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${env.BEEHIIV_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      email,
      reactivate_existing: false,
      send_welcome_email: true,
      utm_source: "returnonoccupancy.com",
      utm_medium: "website",
      utm_campaign: clean(body["source"]) || "signup",
      referring_site: "https://returnonoccupancy.com",
      ...(customFields.length > 0 ? { custom_fields: customFields } : {}),
    }),
  });

  if (!res.ok) {
    // Do not leak provider details or the email address into logs.
    console.error("beehiiv subscription failed", res.status);
    return json({ ok: false, error: "We could not complete your subscription. Please try again later." }, 502);
  }
  return json({ ok: true });
};

export const onRequest = async (): Promise<Response> => json({ ok: false, error: "Method not allowed." }, 405);
