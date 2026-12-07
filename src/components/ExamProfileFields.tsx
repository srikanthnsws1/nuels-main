"use client";

import { ageOn, communities, genders, measurementStandards, postTypes, qualifications, type ExamProfile, type Gender } from "@/data/pet";

export type ExamDetails = { gender: Gender | ""; profile: ExamProfile };
export const emptyExamDetails: ExamDetails = { gender: "", profile: { post: "civil" } };

/** Registration asks only gender, date of birth and the post; the profile (before the first test) asks the rest. */
export type ExamFieldsMode = "register" | "profile";

/** Profile details still to fill in after registering (height, community, qualification). */
export const examProfileComplete = (p?: ExamProfile) => !!(p?.dob && p.heightCm && p.community && p.qualification);

/** What's missing or out of range; empty when the details can be saved. */
export function examProfileErrors(
  { gender, profile: p }: ExamDetails,
  mode: ExamFieldsMode = "profile",
): Partial<Record<"gender" | "dob" | "heightCm" | "chestCm" | "community" | "qualification" | "weightKg", string>> {
  const e: ReturnType<typeof examProfileErrors> = {};
  if (!gender) e.gender = "Please choose your gender.";
  const age = ageOn(p.dob);
  if (!p.dob) e.dob = "Please enter your date of birth.";
  else if (age === undefined || age < 16 || age > 45) e.dob = "Enter a valid date of birth (age 16 – 45).";
  if (mode === "register") return e;
  if (!p.heightCm) e.heightCm = "Please enter your height.";
  else if (p.heightCm < 120 || p.heightCm > 220) e.heightCm = "Height should be in centimetres, e.g. 168.";
  if (p.weightKg !== undefined && (p.weightKg < 30 || p.weightKg > 150)) e.weightKg = "Weight should be in kg, e.g. 62.";
  if (gender === "male" && p.chestCm !== undefined && (p.chestCm < 60 || p.chestCm > 140)) e.chestCm = "Chest should be in centimetres, e.g. 86.";
  if (!p.community) e.community = "Please choose your community.";
  if (!p.qualification) e.qualification = "Please choose your qualification.";
  return e;
}

/** Only the filled-in fields, ready to store. */
export function cleanExamProfile(p: ExamProfile, gender: Gender | ""): ExamProfile {
  const out: ExamProfile = {};
  for (const [k, v] of Object.entries(p) as [keyof ExamProfile, ExamProfile[keyof ExamProfile]][]) {
    if (v === undefined || v === "" || (typeof v === "number" && !Number.isFinite(v))) continue;
    if ((k === "chestCm" || k === "chestExpandedCm") && gender !== "male") continue;
    (out as Record<string, unknown>)[k] = v;
  }
  return out;
}

const num = (v: string) => (v.trim() === "" ? undefined : Number(v));

/** Gender and physical / personal details for AP Police SI and Constable aspirants. */
export default function ExamProfileFields({
  value,
  onChange,
  showErrors,
  field,
  mode = "profile",
}: {
  value: ExamDetails;
  onChange: (v: ExamDetails) => void;
  showErrors: boolean;
  /** Input class from the surrounding form. */
  field: string;
  mode?: ExamFieldsMode;
}) {
  const { gender, profile: p } = value;
  const full = mode === "profile";
  const errors = showErrors ? examProfileErrors(value, mode) : {};
  const set = (patch: Partial<ExamProfile>) => onChange({ gender, profile: { ...p, ...patch } });
  const border = (bad?: string) => (bad ? "border-red-300 focus:border-red-400" : "border-forest-100 focus:border-forest-300");
  const std = gender === "male" ? measurementStandards.male : gender ? measurementStandards.female : null;
  const label = "mb-1.5 block text-sm font-medium text-forest-900";
  const err = (k: keyof typeof errors) => errors[k] && <p className="mt-1.5 text-xs font-medium text-red-600">{errors[k]}</p>;

  return (
    <fieldset className="space-y-4 rounded-3xl border border-forest-100 bg-forest-50/50 p-4 sm:p-5">
      <legend className="px-1 text-sm font-bold text-forest-950">Police aspirant profile</legend>
      <p className="-mt-1 text-xs text-slate-500">
        {full
          ? "Used for your physical test (PET) targets and progress reports. Only Nuel Smart staff see it."
          : "Used for your physical test (PET) targets. You'll add height and other details in your profile before the first test."}
      </p>

      <div>
        <span className={label}>Gender</span>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Gender">
          {genders.map((g) => (
            <button
              key={g.id}
              type="button"
              role="radio"
              aria-checked={gender === g.id}
              onClick={() => onChange({ gender: g.id, profile: p })}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                gender === g.id ? "border-forest-700 bg-forest-700 text-white" : `bg-white text-slate-700 hover:border-forest-300 ${errors.gender ? "border-red-300" : "border-forest-100"}`
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
        {err("gender")}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="ex-dob" className={label}>
            Date of birth
          </label>
          <input id="ex-dob" type="date" value={p.dob ?? ""} onChange={(e) => set({ dob: e.target.value || undefined })} className={`${field} ${border(errors.dob)}`} />
          {err("dob") || (ageOn(p.dob) !== undefined && <p className="mt-1.5 text-xs text-slate-500">Age today: {ageOn(p.dob)} years</p>)}
        </div>
        <div>
          <label htmlFor="ex-post" className={label}>
            Preparing for
          </label>
          <select id="ex-post" value={p.post ?? "civil"} onChange={(e) => set({ post: e.target.value as ExamProfile["post"] })} className={`${field} border-forest-100`}>
            {postTypes.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
        {full && (
          <>
            <div>
              <label htmlFor="ex-height" className={label}>
                Height (cm)
              </label>
              <input id="ex-height" type="number" inputMode="decimal" step="0.1" placeholder="e.g. 168" value={p.heightCm ?? ""} onChange={(e) => set({ heightCm: num(e.target.value) })} className={`${field} ${border(errors.heightCm)}`} />
              {err("heightCm") || (std && <p className="mt-1.5 text-xs text-slate-500">Minimum: {std.heightCm} cm</p>)}
            </div>
            <div>
              <label htmlFor="ex-weight" className={label}>
                Weight (kg) <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <input id="ex-weight" type="number" inputMode="decimal" step="0.1" placeholder="e.g. 62" value={p.weightKg ?? ""} onChange={(e) => set({ weightKg: num(e.target.value) })} className={`${field} ${border(errors.weightKg)}`} />
              {err("weightKg")}
            </div>
            {gender === "male" && (
              <>
                <div>
                  <label htmlFor="ex-chest" className={label}>
                    Chest (cm) <span className="font-normal text-slate-400">(optional)</span>
                  </label>
                  <input id="ex-chest" type="number" inputMode="decimal" step="0.1" placeholder="e.g. 86.3" value={p.chestCm ?? ""} onChange={(e) => set({ chestCm: num(e.target.value) })} className={`${field} ${border(errors.chestCm)}`} />
                  {err("chestCm") || <p className="mt-1.5 text-xs text-slate-500">Minimum: {measurementStandards.male.chestCm} cm</p>}
                </div>
                <div>
                  <label htmlFor="ex-chest2" className={label}>
                    Chest expanded (cm) <span className="font-normal text-slate-400">(optional)</span>
                  </label>
                  <input id="ex-chest2" type="number" inputMode="decimal" step="0.1" placeholder="e.g. 91.3" value={p.chestExpandedCm ?? ""} onChange={(e) => set({ chestExpandedCm: num(e.target.value) })} className={`${field} border-forest-100`} />
                  <p className="mt-1.5 text-xs text-slate-500">Expansion of at least {measurementStandards.male.chestExpansionCm} cm needed</p>
                </div>
              </>
            )}
            <div>
              <label htmlFor="ex-community" className={label}>
                Community
              </label>
              <select id="ex-community" value={p.community ?? ""} onChange={(e) => set({ community: e.target.value || undefined })} className={`${field} ${border(errors.community)}`}>
                <option value="">Select</option>
                {communities.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              {err("community")}
            </div>
            <div>
              <label htmlFor="ex-qual" className={label}>
                Highest qualification
              </label>
              <select id="ex-qual" value={p.qualification ?? ""} onChange={(e) => set({ qualification: e.target.value || undefined })} className={`${field} ${border(errors.qualification)}`}>
                <option value="">Select</option>
                {qualifications.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              {err("qualification")}
            </div>
          </>
        )}
      </div>
      {full && (
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={!!p.ncc} onChange={(e) => set({ ncc: e.target.checked || undefined })} className="h-4 w-4 accent-forest-700" />
          I hold an NCC certificate
        </label>
      )}
    </fieldset>
  );
}
