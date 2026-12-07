"use client";

import { useState } from "react";
import { CheckIcon, CloseIcon } from "../icons";
import { eventPassed, formatPet, mmss, parseMmss, petEvents, practiceLabel, practiceOptions, practiceQuestions, standardFor, type PetEvent, type PracticeKey } from "@/data/pet";
import type { PetEntry } from "@/lib/dailyQuiz";

const input = "w-full rounded-xl border border-forest-100 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-forest-300";
const letters = ["a", "b", "c", "d"];
/** The timings that belong to each practice question. */
const eventsFor: Record<PracticeKey, PetEvent[]> = { runStatus: ["run1600", "run100"], jumpStatus: ["jump"] };

function Verdict({ ok }: { ok: boolean | undefined }) {
  if (ok === undefined) return null;
  return ok ? (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
      <CheckIcon className="h-3.5 w-3.5" /> Meets the standard
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-600">
      <CloseIcon className="h-3.5 w-3.5" /> Below the standard
    </span>
  );
}

const target = (event: PetEvent, gender?: string) => {
  const s = standardFor(gender);
  return event === "run1600" ? `${mmss(s.run1600)} or less` : event === "run100" ? `${s.run100} s or less` : `${s.jump} m or more`;
};

/** Both practice questions answered? (Needed to submit, unless time runs out.) */
export const practiceAnswered = (p: PetEntry) => practiceQuestions.every((q) => !!p[q.id]);

/**
 * Police papers: "Today's physical practice". Two questions every day (running, long jump: completed / not completed /
 * skip today / not for this month), and for a completed one, optionally today's timing. Not marked; kept with the paper
 * so the daily practice can be followed in reports.
 */
export function PetCard({
  value,
  onChange,
  gender,
  disabled,
  showMissing,
}: {
  value: PetEntry;
  onChange: (p: PetEntry) => void;
  gender?: string;
  disabled?: boolean;
  /** Highlight unanswered practice questions (after trying to submit). */
  showMissing?: boolean;
}) {
  const [runText, setRunText] = useState(value.run1600 !== undefined ? mmss(value.run1600) : "");
  const [runError, setRunError] = useState("");
  const num = (v: string) => (v.trim() === "" || Number.isNaN(Number(v)) ? undefined : Number(v));

  const choose = (key: PracticeKey, status: (typeof practiceOptions)[number]["id"]) => {
    const next: PetEntry = { ...value, [key]: status };
    // Timings only go with a completed practice.
    if (status !== "yes") {
      for (const ev of eventsFor[key]) delete next[ev];
      if (key === "runStatus") {
        setRunText("");
        setRunError("");
      }
    }
    onChange(next);
  };

  const timing = (ev: (typeof petEvents)[number]) => (
    <label key={ev.id} className="block">
      <span className="mb-1 block text-sm font-semibold text-forest-950">
        {ev.label} <span className="font-normal text-slate-500">· {ev.te}</span>
      </span>
      {ev.id === "run1600" ? (
        <input
          value={runText}
          disabled={disabled}
          inputMode="decimal"
          placeholder="min:sec, e.g. 7:45"
          aria-label="1600 m run time (minutes:seconds)"
          onChange={(e) => {
            setRunText(e.target.value);
            const sec = parseMmss(e.target.value);
            const bad = e.target.value.trim() !== "" && (sec === undefined || sec < 120 || sec > 3600);
            setRunError(bad ? "Write it as minutes:seconds, e.g. 7:45" : "");
            onChange({ ...value, run1600: bad ? undefined : sec });
          }}
          className={input}
        />
      ) : (
        <input
          type="number"
          inputMode="decimal"
          step={ev.id === "run100" ? "0.1" : "0.01"}
          min={ev.id === "run100" ? 8 : 0.5}
          max={ev.id === "run100" ? 60 : 9}
          disabled={disabled}
          placeholder={ev.id === "run100" ? "seconds, e.g. 14.5" : "metres, e.g. 3.9"}
          aria-label={ev.id === "run100" ? "100 m run time (seconds)" : "Long jump (metres)"}
          value={value[ev.id] ?? ""}
          onChange={(e) => {
            const v = num(e.target.value);
            const ok = v === undefined || (ev.id === "run100" ? v >= 8 && v <= 60 : v >= 0.5 && v <= 9);
            onChange({ ...value, [ev.id]: ok ? v : undefined });
          }}
          className={input}
        />
      )}
      <span className="mt-1 block text-xs text-slate-500">Target: {target(ev.id, gender)}</span>
      {ev.id === "run1600" && runError ? <span className="mt-0.5 block text-xs font-medium text-red-600">{runError}</span> : <Verdict ok={eventPassed(ev.id, value[ev.id], gender)} />}
    </label>
  );

  return (
    <section aria-label="Today's physical practice" className="overflow-hidden rounded-3xl border border-forest-100 bg-white">
      <h3 className="bg-forest-800 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white">
        Today&apos;s physical practice · నేటి శారీరక సాధన <span className="font-normal normal-case text-forest-200">(not marked)</span>
      </h3>
      <div className="space-y-5 p-4">
        <p className="text-sm text-slate-600">
          Answer both questions every day; they track your daily practice. If you completed it, you can also enter today&apos;s timing.
          <span lang="te" className="block text-slate-500">
            ప్రతిరోజూ రెండు ప్రశ్నలకు సమాధానం ఇవ్వండి. పూర్తి చేసి ఉంటే ఈరోజు సమయం కూడా నమోదు చేయవచ్చు.
          </span>
        </p>
        {practiceQuestions.map((pq, qi) => {
          const chosen = value[pq.id];
          const missing = showMissing && !chosen;
          return (
            <fieldset key={pq.id} className={`rounded-2xl border p-3 sm:p-4 ${missing ? "border-red-300 bg-red-50/50" : "border-forest-100"}`}>
              <legend className="px-1 text-sm font-semibold text-forest-950">
                P{qi + 1}. {pq.q}
                <span lang="te" className="block font-medium text-slate-600">
                  {pq.te}
                </span>
              </legend>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4" role="radiogroup" aria-label={pq.q}>
                {practiceOptions.map((o, i) => {
                  const on = chosen === o.id;
                  return (
                    <button
                      key={o.id}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      disabled={disabled}
                      onClick={() => choose(pq.id, o.id)}
                      className={`flex min-h-11 items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-sm transition ${
                        on ? "border-blue-500 bg-blue-50 text-blue-900" : "border-slate-200 bg-white text-slate-700 hover:border-blue-400 hover:bg-blue-50/60"
                      }`}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${on ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300 text-slate-500"}`}
                      >
                        {letters[i]}
                      </span>
                      <span className="min-w-0">
                        {o.label}
                        <span lang="te" className="block text-xs opacity-75">
                          {o.te}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
              {missing && <p className="mt-2 text-xs font-medium text-red-600">Please answer this question to submit.</p>}
              {chosen === "yes" && (
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 sm:col-span-2">Today&apos;s timing (optional)</p>
                  {petEvents.filter((ev) => eventsFor[pq.id].includes(ev.id)).map(timing)}
                </div>
              )}
            </fieldset>
          );
        })}
      </div>
    </section>
  );
}

/** A paper's physical practice entry, read-only (results and reports). */
export function PetSummary({ pet, gender }: { pet?: PetEntry; gender?: string }) {
  if (!pet || !Object.keys(pet).length) return null;
  const timed = petEvents.filter((ev) => pet[ev.id] !== undefined);
  return (
    <div className="rounded-2xl border border-forest-100 bg-white px-4 py-3 text-sm">
      <p className="text-xs font-bold uppercase tracking-wider text-forest-600">Physical practice</p>
      <ul className="mt-2 grid gap-2 sm:grid-cols-2">
        {practiceQuestions.map((pq) => (
          <li key={pq.id}>
            <span className="block text-xs text-slate-500">{pq.label}</span>
            <span className={`font-semibold ${pet[pq.id] === "yes" ? "text-emerald-700" : pet[pq.id] === "no" ? "text-red-600" : "text-forest-950"}`}>{practiceLabel(pet[pq.id])}</span>
          </li>
        ))}
      </ul>
      {timed.length > 0 && (
        <ul className="mt-2 grid gap-2 border-t border-forest-100 pt-2 sm:grid-cols-3">
          {timed.map((ev) => (
            <li key={ev.id}>
              <span className="block text-xs text-slate-500">{ev.label}</span>
              <span className="font-semibold text-forest-950">{formatPet(ev.id, pet[ev.id])}</span> <Verdict ok={eventPassed(ev.id, pet[ev.id], gender)} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
