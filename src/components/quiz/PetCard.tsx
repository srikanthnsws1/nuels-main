"use client";

import { useState } from "react";
import { CheckIcon, CloseIcon } from "../icons";
import { eventPassed, formatPet, mmss, parseMmss, petEvents, standardFor, type PetEvent } from "@/data/pet";
import type { PetEntry } from "@/lib/dailyQuiz";

const input = "w-full rounded-xl border border-forest-100 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-forest-300";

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

/**
 * Police papers: "Today's physical practice" with the learner's own 1600 m time, 100 m time and long jump.
 * Not marked; kept with the paper so progress can be followed day by day.
 */
export function PetCard({ value, onChange, gender, disabled }: { value: PetEntry; onChange: (p: PetEntry) => void; gender?: string; disabled?: boolean }) {
  const [runText, setRunText] = useState(value.run1600 !== undefined ? mmss(value.run1600) : "");
  const [runError, setRunError] = useState("");
  const num = (v: string) => (v.trim() === "" || Number.isNaN(Number(v)) ? undefined : Number(v));
  return (
    <section aria-label="Today's physical practice" className="overflow-hidden rounded-3xl border border-forest-100 bg-white">
      <h3 className="bg-forest-800 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white">
        Today&apos;s physical practice · నేటి శారీరక సాధన <span className="font-normal normal-case text-forest-200">(not marked)</span>
      </h3>
      <div className="p-4">
        <p className="text-sm text-slate-600">
          Enter your timings from today&apos;s practice. Leave an event blank if you didn&apos;t do it.
          <span className="block text-slate-500">ఈరోజు మీ పరుగు సమయం మరియు లాంగ్ జంప్ దూరం నమోదు చేయండి.</span>
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {petEvents.map((ev) => (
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
          ))}
        </div>
      </div>
    </section>
  );
}

/** A paper's physical practice entry, read-only (results and reports). */
export function PetSummary({ pet, gender }: { pet?: PetEntry; gender?: string }) {
  if (!pet || !Object.keys(pet).length) return null;
  return (
    <div className="rounded-2xl border border-forest-100 bg-white px-4 py-3 text-sm">
      <p className="text-xs font-bold uppercase tracking-wider text-forest-600">Physical practice</p>
      <ul className="mt-2 grid gap-2 sm:grid-cols-3">
        {petEvents.map((ev) => (
          <li key={ev.id}>
            <span className="block text-xs text-slate-500">{ev.label}</span>
            <span className="font-semibold text-forest-950">{formatPet(ev.id, pet[ev.id])}</span> <Verdict ok={eventPassed(ev.id, pet[ev.id], gender)} />
          </li>
        ))}
      </ul>
    </div>
  );
}
