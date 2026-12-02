/**
 * Newsletter signup (brief §20, §37.1). Email required; name and industry optional.
 * Posts to the /api/subscribe Pages Function, which forwards to Beehiiv.
 */
import { useId, useState, type FormEvent } from "react";

const INDUSTRIES = [
  "",
  "Multifamily / residential",
  "Hospitality",
  "Commercial real estate",
  "Self-storage",
  "Senior living",
  "Student housing",
  "Coworking / flexible space",
  "Parking",
  "Data centers / infrastructure",
  "Investment / private equity",
  "Technology",
  "Research / education",
  "Other",
];

export default function NewsletterForm({ source = "site" }: { source?: string }) {
  const id = useId();
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: data.get("email"),
          name: data.get("name"),
          industry: data.get("industry"),
          consent: data.get("consent") === "on",
          website: data.get("website"),
          source,
        }),
      });
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (res.ok && body.ok) setState("done");
      else {
        setState("error");
        setError(body.error ?? "Something went wrong. Please try again.");
      }
    } catch {
      setState("error");
      setError("Network error. Please try again.");
    }
  }

  if (state === "done") {
    return (
      <p role="status" className="rounded-lg bg-surface-muted p-5 font-semibold text-heading">
        Thank you. Please check your inbox to confirm your subscription.
      </p>
    );
  }

  const input = "mt-1.5 block w-full rounded-md border border-control bg-bg px-3 py-2 text-heading";
  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate={false}>
      <div className="sm:col-span-2">
        <label htmlFor={`${id}-email`} className="text-sm font-semibold text-heading">
          Email <span className="font-normal text-muted">(required)</span>
        </label>
        <input id={`${id}-email`} name="email" type="email" required autoComplete="email" className={input} />
      </div>
      <div>
        <label htmlFor={`${id}-name`} className="text-sm font-semibold text-heading">
          Name <span className="font-normal text-muted">(optional)</span>
        </label>
        <input id={`${id}-name`} name="name" type="text" autoComplete="name" maxLength={120} className={input} />
      </div>
      <div>
        <label htmlFor={`${id}-industry`} className="text-sm font-semibold text-heading">
          Industry <span className="font-normal text-muted">(optional)</span>
        </label>
        <select id={`${id}-industry`} name="industry" className={input}>
          {INDUSTRIES.map((i) => (
            <option key={i} value={i}>
              {i || "Select…"}
            </option>
          ))}
        </select>
      </div>
      {/* Honeypot for bots; hidden from people and assistive technology. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <label className="flex items-start gap-2 text-sm sm:col-span-2">
        <input name="consent" type="checkbox" required className="mt-1" />
        <span>
          Send me new chapters, research and frameworks from The Occupancy Economy. Unsubscribe any time. See the{" "}
          <a href="/privacy">privacy policy</a>.
        </span>
      </label>
      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={state === "sending"}
          className="rounded-md bg-inverse px-5 py-3 font-semibold text-on-inverse hover:opacity-90 disabled:opacity-60"
        >
          {state === "sending" ? "Subscribing…" : "Subscribe"}
        </button>
        {state === "error" && (
          <p role="alert" className="mt-3 text-sm font-semibold text-down">
            {error}
          </p>
        )}
      </div>
    </form>
  );
}
