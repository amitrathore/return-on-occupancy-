/** "Get updates" signup: email required, name and industry optional. Stored in the site's own database. */
import { useId, useState, type FormEvent } from "react";
import { INDUSTRIES } from "@/data/forms";
import { inputClass, submitForm } from "./submit";
import { useTurnstile } from "./useTurnstile";

export default function UpdatesForm({ source = "site", compact = false }: { source?: string; compact?: boolean }) {
  const id = useId();
  const ts = useTurnstile();
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("sending");
    const r = await submitForm({
      kind: "updates",
      email: f.get("email"),
      name: f.get("name"),
      industry: f.get("industry"),
      consent: f.get("consent") === "on",
      website: f.get("website"),
      source,
      token: ts.token,
    });
    if (r.ok) return setState("done");
    setState("error");
    setError(r.error ?? "");
    setFieldErrors(r.errors ?? {});
    ts.reset();
  }

  if (state === "done") {
    return (
      <p role="status" className="rounded-lg bg-surface-muted p-5 font-semibold text-heading">
        You're on the list. New chapters, tools and research will come to your inbox.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className={compact ? "grid gap-4" : "grid gap-4 sm:grid-cols-2"}>
      <div className="sm:col-span-2">
        <label htmlFor={`${id}-email`} className="text-sm font-semibold text-heading">Email</label>
        <input id={`${id}-email`} name="email" type="email" required autoComplete="email" className={inputClass} aria-invalid={fieldErrors["email"] ? true : undefined} />
        {fieldErrors["email"] && <p className="mt-1 text-xs font-semibold text-down">{fieldErrors["email"]}</p>}
      </div>
      {!compact && (
        <>
          <div>
            <label htmlFor={`${id}-name`} className="text-sm font-semibold text-heading">Name <span className="font-normal text-muted">(optional)</span></label>
            <input id={`${id}-name`} name="name" type="text" autoComplete="name" maxLength={120} className={inputClass} />
          </div>
          <div>
            <label htmlFor={`${id}-industry`} className="text-sm font-semibold text-heading">Industry <span className="font-normal text-muted">(optional)</span></label>
            <select id={`${id}-industry`} name="industry" className={inputClass} defaultValue="">
              <option value="">Select…</option>
              {INDUSTRIES.map((i) => <option key={i} value={i}>{i}</option>)}
            </select>
          </div>
        </>
      )}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>Website <input name="website" type="text" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <label className="flex items-start gap-2 text-sm sm:col-span-2">
        <input name="consent" type="checkbox" required className="mt-1" />
        <span>Send me new chapters, tools and research from Return on Occupancy. I can ask to be removed at any time. <a href="/privacy">Privacy</a>.</span>
      </label>
      <div ref={ts.ref} className="sm:col-span-2" />
      <div className="sm:col-span-2">
        <button type="submit" disabled={state === "sending" || (!ts.token && !ts.failed)} className="rounded-md bg-inverse px-5 py-3 font-semibold text-on-inverse hover:opacity-90 disabled:opacity-60">
          {state === "sending" ? "Signing up…" : "Get updates"}
        </button>
        {state === "error" && <p role="alert" className="mt-3 text-sm font-semibold text-down">{error}</p>}
      </div>
    </form>
  );
}
