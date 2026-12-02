export interface SubmitResult {
  ok: boolean;
  error?: string;
  errors?: Record<string, string>;
}

export async function submitForm(payload: Record<string, unknown>): Promise<SubmitResult> {
  try {
    const res = await fetch("/api/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const body = (await res.json().catch(() => ({}))) as SubmitResult;
    if (res.ok && body.ok) return { ok: true };
    return { ok: false, error: body.error ?? "Something went wrong. Please try again.", ...(body.errors ? { errors: body.errors } : {}) };
  } catch {
    return { ok: false, error: "Network error. Please check your connection and try again." };
  }
}

export const inputClass = "mt-1.5 block w-full rounded-md border border-control bg-bg px-3 py-2 text-heading";
