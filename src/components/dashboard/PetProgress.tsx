"use client";

import { ageOn, eventPassed, formatPet, genderLabel, measurementStandards, petEvents, petQualifies, standardFor, type ExamProfile, type PetEvent } from "@/data/pet";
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

const Mark = ({ ok }: { ok: boolean | undefined }) =>
  ok === undefined ? <span className="text-slate-400">—</span> : ok ? <span className="font-semibold text-emerald-700">✓ Meets</span> : <span className="font-semibold text-red-600">✗ Below</span>;

/** Physical test (PET) progress and body measurements for a police aspirant, for reports and the batch monitor. */
export default function PetProgress({ papers, gender, profile }: { papers: DailyAttempt[]; gender?: string; profile?: ExamProfile }) {
  const withPet = papers.filter((p) => p.pet && Object.keys(p.pet).length).sort((a, b) => a.day - b.day);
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
        <span className="text-slate-500">Practice entered on {withPet.length} day{withPet.length === 1 ? "" : "s"}</span>
        {withPet.length > 0 && <span className="text-slate-500"> (last {dayLabel(withPet[withPet.length - 1].day)})</span>}
        <span className="text-slate-500"> · PET ({profile?.post === "ar" ? "AR: all three events" : "Civil: 1600 m + 100 m or long jump"}): </span>
        {qualifies === undefined ? <span className="font-semibold text-slate-500">not enough entries yet</span> : qualifies ? <strong className="text-emerald-700">on track to qualify</strong> : <strong className="text-red-600">not yet qualifying</strong>}
      </p>
    </div>
  );
}
