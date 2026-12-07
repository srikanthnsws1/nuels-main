"use client";

import {
  ageOn,
  eventPassed,
  formatPet,
  genderLabel,
  measurementStandards,
  petEvents,
  petQualifies,
  practiceOptions,
  practiceQuestions,
  standardFor,
  type ExamProfile,
  type PetEvent,
  type Practice,
  type PracticeKey,
} from "@/data/pet";
import { dayLabel } from "@/data/dailyQuiz";
import type { DailyAttempt } from "@/lib/dailyQuiz";

/** Best value for an event across papers (fastest run, longest jump). */
export function bestOf(papers: DailyAttempt[], event: PetEvent) {
  const vals = papers.map((p) => p.pet?.[event]).filter((v): v is number => typeof v === "number");
  if (!vals.length) return undefined;
  return event === "jump" ? Math.max(...vals) : Math.min(...vals);
}
/** Most recent value for an event (papers in any order). */
export function latestOf(papers: DailyAttempt[], event: PetEvent) {
  return [...papers].sort((a, b) => b.day - a.day).find((p) => typeof p.pet?.[event] === "number")?.pet?.[event];
}

/** Daily practice answers for one question over the days from–to (one paper a day at most). */
export function practiceStats(papers: DailyAttempt[], key: PracticeKey, from: number, to: number) {
  const byDay = new Map(papers.filter((p) => p.day >= from && p.day <= to && p.pet?.[key]).map((p) => [p.day, p.pet![key] as Practice]));
  const count = (s: Practice) => [...byDay.values()].filter((v) => v === s).length;
  const days = Math.max(0, to - from + 1);
  const counts = { yes: count("yes"), no: count("no"), skip: count("skip"), na: count("na") };
  const due = days - counts.na;
  return { byDay, days, counts, none: days - byDay.size, rate: due > 0 ? Math.round((counts.yes / due) * 100) : null };
}

const cellTone: Record<Practice, string> = {
  yes: "bg-emerald-500 text-white",
  no: "bg-red-500 text-white",
  skip: "bg-amber-400 text-amber-950",
  na: "bg-slate-300 text-slate-700",
};

/** Running and long jump practice: counts, practice rate and (for a month or less) a day-by-day strip. */
export function PracticeMonitor({ papers, from, to }: { papers: DailyAttempt[]; from: number; to: number }) {
  if (to < from) return null;
  const rows = practiceQuestions.map((q) => ({ ...q, ...practiceStats(papers, q.id, from, to) }));
  const strip = to - from < 31;
  const dayNums = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  return (
    <div className="space-y-3">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[400px] text-left text-sm">
          <thead className="text-xs text-slate-500">
            <tr>
              <th className="py-1.5 font-semibold">Daily practice</th>
              {practiceOptions.map((o) => (
                <th key={o.id} className="px-1 py-1.5 text-center font-semibold leading-tight">
                  {o.short}
                </th>
              ))}
              <th className="px-1 py-1.5 text-center font-semibold leading-tight">No answer</th>
              <th className="px-1 py-1.5 text-center font-semibold leading-tight">Practice rate</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-forest-100">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="py-1.5 font-semibold text-forest-950">{r.label}</td>
                <td className="py-1.5 text-center font-semibold text-emerald-700">{r.counts.yes}</td>
                <td className="py-1.5 text-center font-semibold text-red-600">{r.counts.no}</td>
                <td className="py-1.5 text-center text-amber-700">{r.counts.skip}</td>
                <td className="py-1.5 text-center text-slate-600">{r.counts.na}</td>
                <td className="py-1.5 text-center text-slate-400">{r.none}</td>
                <td className="py-1.5 text-center">
                  {r.rate === null ? (
                    <span className="text-slate-400">—</span>
                  ) : (
                    <strong className={r.rate >= 75 ? "text-emerald-700" : r.rate >= 50 ? "text-amber-700" : "text-red-600"}>{r.rate}%</strong>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-slate-500">
        Practice rate = days completed out of {rows[0].days} day{rows[0].days === 1 ? "" : "s"} in the period, leaving out days marked &ldquo;Not this month&rdquo;. &ldquo;No answer&rdquo; days had no daily test.
      </p>
      {strip && (
        <div className="space-y-1.5">
          {rows.map((r) => (
            <div key={r.id} className="flex items-center gap-2">
              <span className="w-20 shrink-0 text-xs font-semibold text-slate-600">{r.label}</span>
              <div className="flex flex-wrap gap-0.5">
                {dayNums.map((d) => {
                  const v = r.byDay.get(d);
                  const date = dayLabel(d);
                  return (
                    <span
                      key={d}
                      title={`${date}: ${v ? practiceOptions.find((o) => o.id === v)?.short : "No answer"}`}
                      className={`flex h-5 w-5 items-center justify-center rounded text-[9px] font-semibold print:[-webkit-print-color-adjust:exact] ${v ? cellTone[v] : "border border-slate-200 text-slate-400"}`}
                    >
                      {date.split(" ")[0]}
                    </span>
                  );
                })}
              </div>
            </div>
          ))}
          <p className="flex flex-wrap gap-x-3 gap-y-1 pt-1 text-[11px] text-slate-500">
            {practiceOptions.map((o) => (
              <span key={o.id} className="inline-flex items-center gap-1">
                <span className={`h-2.5 w-2.5 rounded-sm ${cellTone[o.id]}`} /> {o.short}
              </span>
            ))}
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-sm border border-slate-300" /> No answer
            </span>
          </p>
        </div>
      )}
    </div>
  );
}

const Mark = ({ ok }: { ok: boolean | undefined }) =>
  ok === undefined ? <span className="text-slate-400">—</span> : ok ? <span className="font-semibold text-emerald-700">✓ Meets</span> : <span className="font-semibold text-red-600">✗ Below</span>;

/** Physical test (PET) progress and body measurements for a police aspirant, for reports and the batch monitor. */
export default function PetProgress({ papers, gender, profile }: { papers: DailyAttempt[]; gender?: string; profile?: ExamProfile }) {
  const withPet = papers.filter((p) => petEvents.some((e) => typeof p.pet?.[e.id] === "number")).sort((a, b) => a.day - b.day);
  const best = Object.fromEntries(petEvents.map((e) => [e.id, bestOf(withPet, e.id)])) as Record<PetEvent, number | undefined>;
  const qualifies = petQualifies(best, gender, profile?.post);
  const std = standardFor(gender);
  const m = gender === "male" ? measurementStandards.male : measurementStandards.female;
  const age = ageOn(profile?.dob);
  return (
    <div className="space-y-4">
      <div className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
        <p>
          <span className="text-slate-500">Gender: </span>
          {genderLabel(gender)}
          {age !== undefined && <span className="text-slate-500"> · Age {age}</span>}
          {profile?.community && <span className="text-slate-500"> · {profile.community}</span>}
          {profile?.qualification && <span className="text-slate-500"> · {profile.qualification}</span>}
          {profile?.ncc && <span className="text-slate-500"> · NCC certificate</span>}
        </p>
        <p>
          <span className="text-slate-500">Height: </span>
          {profile?.heightCm ? `${profile.heightCm} cm ` : "— "}
          {profile?.heightCm !== undefined && <Mark ok={profile.heightCm >= m.heightCm} />}
          {gender === "male" && (
            <>
              <span className="text-slate-500"> · Chest: </span>
              {profile?.chestCm ? `${profile.chestCm}${profile.chestExpandedCm ? `/${profile.chestExpandedCm}` : ""} cm ` : "— "}
              {profile?.chestCm !== undefined && <Mark ok={profile.chestCm >= measurementStandards.male.chestCm} />}
            </>
          )}
          {profile?.weightKg !== undefined && <span className="text-slate-500"> · Weight: {profile.weightKg} kg</span>}
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[480px] text-left text-sm">
          <thead className="text-xs text-slate-500">
            <tr>
              <th className="py-1.5 font-semibold">Event</th>
              <th className="py-1.5 font-semibold">Standard</th>
              <th className="py-1.5 font-semibold">Best</th>
              <th className="py-1.5 font-semibold">Latest</th>
              <th className="py-1.5 font-semibold">Result</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-forest-100">
            {petEvents.map((e) => (
              <tr key={e.id}>
                <td className="py-1.5 font-semibold text-forest-950">{e.label}</td>
                <td className="py-1.5 text-slate-600">{e.id === "jump" ? `≥ ${std.jump} m` : `≤ ${formatPet(e.id, std[e.id])}`}</td>
                <td className="py-1.5">{formatPet(e.id, best[e.id])}</td>
                <td className="py-1.5">{formatPet(e.id, latestOf(withPet, e.id))}</td>
                <td className="py-1.5">
                  <Mark ok={eventPassed(e.id, best[e.id], gender)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-sm">
        <span className="text-slate-500">Timings entered on {withPet.length} day{withPet.length === 1 ? "" : "s"}</span>
        {withPet.length > 0 && <span className="text-slate-500"> (last {dayLabel(withPet[withPet.length - 1].day)})</span>}
        <span className="text-slate-500"> · PET ({profile?.post === "ar" ? "AR: all three events" : "Civil: 1600 m + 100 m or long jump"}): </span>
        {qualifies === undefined ? <span className="font-semibold text-slate-500">not enough entries yet</span> : qualifies ? <strong className="text-emerald-700">on track to qualify</strong> : <strong className="text-red-600">not yet qualifying</strong>}
      </p>
    </div>
  );
}
