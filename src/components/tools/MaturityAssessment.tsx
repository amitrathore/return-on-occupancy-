/**
 * ROO maturity assessment (brief §13.10). Nine steps of two questions; results
 * show the overall level, a score per dimension and three priorities.
 * Runs entirely in the browser; nothing is stored or sent.
 */
import { useId, useMemo, useRef, useState } from "react";
import { DIMENSIONS, LEVELS, scoreAssessment, TOTAL_QUESTIONS, type Answers } from "@/lib/assessment";
import { formatNumber } from "@/lib/formatting";
import { Panel, Toolbar } from "./shared";

export default function MaturityAssessment() {
  const [answers, setAnswers] = useState<Answers>({});
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const id = useId();

  const dim = DIMENSIONS[step]!;
  const answered = Object.keys(answers).length;
  const stepComplete = dim.questions.every((q) => answers[q.id] !== undefined);
  const result = useMemo(() => (done ? scoreAssessment(answers) : null), [done, answers]);

  const go = (next: number) => {
    setStep(next);
    requestAnimationFrame(() => headingRef.current?.focus());
  };

  if (result) {
    return (
      <Panel>
        <div className="grid gap-10 lg:grid-cols-[18rem_minmax(0,1fr)]">
          <div>
            <div className="rounded-lg bg-inverse p-6 text-on-inverse" aria-live="polite">
              <p className="text-sm opacity-80">Overall maturity</p>
              <p className="mt-1 font-serif text-4xl">{result.level.name}</p>
              <p className="num mt-2 text-sm opacity-80">
                Level {result.level.level} of 5 · score {formatNumber(result.overall, 1)}
              </p>
              <p className="mt-4 border-t border-current/20 pt-4 text-sm">{result.level.summary}</p>
            </div>
            <ol className="mt-6 space-y-1 text-sm">
              {LEVELS.map((l) => (
                <li key={l.level} className={l.level === result.level.level ? "font-semibold text-heading" : "text-muted"}>
                  {l.level}. {l.name}
                </li>
              ))}
            </ol>
          </div>

          <div className="space-y-10">
            <section>
              <h3 className="eyebrow">Score by dimension</h3>
              <ul className="mt-4 space-y-3">
                {result.dimensions.map((d) => (
                  <li key={d.id} className="grid grid-cols-[minmax(0,12rem)_minmax(0,1fr)_8.5rem] items-center gap-3 text-sm">
                    <span className="text-heading">{d.name}</span>
                    <span className="relative h-2.5 rounded-full bg-surface-muted" aria-hidden="true">
                      <span
                        className="absolute inset-y-0 left-0 rounded-full bg-[var(--link)]"
                        style={{ width: `${((d.score - 1) / 4) * 100}%`, minWidth: "0.625rem" }}
                      />
                    </span>
                    <span className="num text-right whitespace-nowrap">
                      {formatNumber(d.score, 1)} · {d.level.name}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-muted">Scale 1 (Reactive) to 5 (Outcome-driven).</p>
            </section>

            <section>
              <h3 className="eyebrow">Your three priorities</h3>
              <ol className="mt-4 space-y-4">
                {result.priorities.map((p, i) => (
                  <li key={p.id} className="rounded-lg border border-rule p-4">
                    <p className="font-semibold text-heading">
                      {i + 1}. {p.name}
                    </p>
                    <p className="mt-1 text-sm">{p.next}</p>
                    <p className="mt-2 text-sm">
                      Read <a href={`/book/${p.chapter.slug}`}>{p.chapter.title}</a>
                      {p.tool && (
                        <>
                          {" "}
                          · Use the <a href={`/tools/${p.tool.id}`}>{p.tool.title}</a>
                        </>
                      )}
                    </p>
                  </li>
                ))}
              </ol>
            </section>

            <Toolbar
              tool="ROO Maturity Assessment"
              fileName="roo-maturity-assessment"
              onReset={() => {
                setAnswers({});
                setDone(false);
                go(0);
              }}
              exportRows={[
                ["Overall level", `${result.level.name} (${formatNumber(result.overall, 2)})`],
                ...result.dimensions.map((d) => [d.name, `${formatNumber(d.score, 1)} (${d.level.name})`] as [string, string]),
                ...result.priorities.map((p, i) => [`Priority ${i + 1}`, `${p.name}: ${p.next}`] as [string, string]),
              ]}
            />
          </div>
        </div>
      </Panel>
    );
  }

  return (
    <Panel>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <p className="eyebrow">
          Step {step + 1} of {DIMENSIONS.length}
        </p>
        <p className="num text-sm text-muted">
          {answered} of {TOTAL_QUESTIONS} answered
        </p>
      </div>
      <div className="mt-2 h-1.5 rounded-full bg-surface-muted" aria-hidden="true">
        <div className="h-full rounded-full bg-[var(--link)]" style={{ width: `${(answered / TOTAL_QUESTIONS) * 100}%` }} />
      </div>

      <h3 ref={headingRef} tabIndex={-1} className="mt-8 font-serif text-2xl outline-none">
        {dim.name}
      </h3>

      <div className="mt-6 space-y-8">
        {dim.questions.map((q) => (
          <fieldset key={q.id}>
            <legend className="font-semibold text-heading">{q.prompt}</legend>
            <div className="mt-3 space-y-2">
              {q.options.map((text, i) => {
                const value = i + 1;
                const inputId = `${id}-${q.id}-${value}`;
                const checked = answers[q.id] === value;
                return (
                  <label
                    key={inputId}
                    htmlFor={inputId}
                    className={`flex cursor-pointer items-start gap-3 rounded-md border px-3 py-2.5 text-sm ${
                      checked ? "border-[var(--link)] bg-surface-muted" : "border-rule hover:border-control"
                    }`}
                  >
                    <input
                      id={inputId}
                      type="radio"
                      name={`${id}-${q.id}`}
                      className="mt-0.5"
                      checked={checked}
                      onChange={() => setAnswers((a) => ({ ...a, [q.id]: value }))}
                    />
                    <span>{text}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        {step > 0 && (
          <button type="button" onClick={() => go(step - 1)} className="rounded-md border border-control px-5 py-2.5 font-semibold text-heading hover:bg-surface-muted">
            Back
          </button>
        )}
        {step < DIMENSIONS.length - 1 ? (
          <button
            type="button"
            disabled={!stepComplete}
            onClick={() => go(step + 1)}
            className="rounded-md bg-inverse px-5 py-2.5 font-semibold text-on-inverse hover:opacity-90 disabled:opacity-50"
          >
            Next
          </button>
        ) : (
          <button
            type="button"
            disabled={!stepComplete}
            onClick={() => setDone(true)}
            className="rounded-md bg-inverse px-5 py-2.5 font-semibold text-on-inverse hover:opacity-90 disabled:opacity-50"
          >
            See my results
          </button>
        )}
        {!stepComplete && <span className="text-sm text-muted">Answer both questions to continue.</span>}
      </div>
    </Panel>
  );
}
