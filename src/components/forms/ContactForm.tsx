/** Contact form (brief §37.2). Stored in the site's own database; no unnecessary personal data. */
import { useEffect, useId, useState, type FormEvent } from "react";
import { CONTACT_CATEGORIES } from "@/data/forms";
import { inputClass, submitForm } from "./submit";
import { useTurnstile } from "./useTurnstile";

export default function ContactForm() {
  const id = useId();
  const ts = useTurnstile();

  // Preselect a category from ?category=, e.g. links from the media page.
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("category");
    const select = document.getElementById(`${id}-cat`) as HTMLSelectElement | null;
    if (wanted && select && (CONTACT_CATEGORIES as readonly string[]).includes(wanted)) select.value = wanted;
  }, [id]);
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const [fe, setFe] = useState<Record<string, string>>({});

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("sending");
    const r = await submitForm({
      kind: "contact",
      name: f.get("name"),
      email: f.get("email"),
      organization: f.get("organization"),
      category: f.get("category"),
      message: f.get("message"),
      website: f.get("website"),
      source: "contact",
      token: ts.token,
    });
    if (r.ok) return setState("done");
    setState("error");
    setError(r.error ?? "");
    setFe(r.errors ?? {});
    ts.reset();
  }

  if (state === "done") {
    return (
      <div role="status" className="rounded-lg bg-surface-muted p-6">
        <p className="font-serif text-2xl text-heading">Thank you.</p>
        <p className="mt-2">Your message has been received. You will hear back at the email address you provided.</p>
      </div>
    );
  }

  const err = (k: string) => fe[k] && <p className="mt-1 text-xs font-semibold text-down">{fe[k]}</p>;
  return (
    <form onSubmit={onSubmit} className="grid gap-5 sm:grid-cols-2">
      <div>
        <label htmlFor={`${id}-name`} className="text-sm font-semibold text-heading">Name</label>
        <input id={`${id}-name`} name="name" required autoComplete="name" maxLength={120} className={inputClass} aria-invalid={fe["name"] ? true : undefined} />
        {err("name")}
      </div>
      <div>
        <label htmlFor={`${id}-email`} className="text-sm font-semibold text-heading">Email</label>
        <input id={`${id}-email`} name="email" type="email" required autoComplete="email" className={inputClass} aria-invalid={fe["email"] ? true : undefined} />
        {err("email")}
      </div>
      <div>
        <label htmlFor={`${id}-org`} className="text-sm font-semibold text-heading">Organization <span className="font-normal text-muted">(optional)</span></label>
        <input id={`${id}-org`} name="organization" autoComplete="organization" maxLength={160} className={inputClass} />
      </div>
      <div>
        <label htmlFor={`${id}-cat`} className="text-sm font-semibold text-heading">Topic</label>
        <select id={`${id}-cat`} name="category" required className={inputClass} defaultValue="">
          <option value="" disabled>Select a topic…</option>
          {CONTACT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        {err("category")}
      </div>
      <div className="sm:col-span-2">
        <label htmlFor={`${id}-msg`} className="text-sm font-semibold text-heading">Message</label>
        <textarea id={`${id}-msg`} name="message" required minLength={10} maxLength={5000} rows={7} className={inputClass} aria-invalid={fe["message"] ? true : undefined} />
        {err("message")}
      </div>
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>Website <input name="website" type="text" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <div ref={ts.ref} className="sm:col-span-2" />
      <div className="sm:col-span-2">
        <button type="submit" disabled={state === "sending" || (!ts.token && !ts.failed)} className="rounded-md bg-inverse px-5 py-3 font-semibold text-on-inverse hover:opacity-90 disabled:opacity-60">
          {state === "sending" ? "Sending…" : "Send message"}
        </button>
        {state === "error" && <p role="alert" className="mt-3 text-sm font-semibold text-down">{error}</p>}
      </div>
    </form>
  );
}
