/**
 * AP Police Physical Efficiency Test (SI & Constable): qualifying standards.
 * Civil posts: the 1600 m run is compulsory, plus either the 100 m run or the long jump.
 * AR (Armed Reserve) posts: all three events.
 */
import type { PetEntry } from "@/lib/dailyQuiz";

export type Gender = "male" | "female" | "other";
export const genders: { id: Gender; label: string }[] = [
  { id: "male", label: "Male" },
  { id: "female", label: "Female" },
  { id: "other", label: "Other" },
];
export const genderLabel = (g?: string) => genders.find((x) => x.id === g)?.label ?? "—";

/** Standards: running times are the most allowed (seconds), the jump the least needed (metres). */
export const petStandards = {
  male: { run1600: 8 * 60, run100: 15, jump: 3.8 },
  female: { run1600: 10 * 60 + 30, run100: 18, jump: 2.75 },
} as const;
/** Transgender candidates follow the women's standards unless the notification says otherwise. */
export const standardFor = (gender?: string) => (gender === "male" ? petStandards.male : petStandards.female);

export type PostType = "civil" | "ar";
export const postTypes: { id: PostType; label: string }[] = [
  { id: "civil", label: "Civil (1600 m + 100 m or long jump)" },
  { id: "ar", label: "AR – Armed Reserve (all three events)" },
];

export const petEvents = [
  { id: "run1600", label: "1600 m run", te: "1600 మీ. పరుగు", unit: "min:sec" },
  { id: "run100", label: "100 m run", te: "100 మీ. పరుగు", unit: "seconds" },
  { id: "jump", label: "Long jump", te: "లాంగ్ జంప్", unit: "metres" },
] as const;
export type PetEvent = (typeof petEvents)[number]["id"];

/** The two practice questions on every police paper, answered once a day (not marked). */
export type Practice = "yes" | "no" | "skip" | "na";
export const practiceOptions: { id: Practice; label: string; te: string; short: string }[] = [
  { id: "yes", label: "Yes, completed", te: "అవును, పూర్తి చేశాను", short: "Completed" },
  { id: "no", label: "No (need to complete)", te: "లేదు (పూర్తి చేయాలి)", short: "Not completed" },
  { id: "skip", label: "Skip today", te: "ఈరోజు వదిలేస్తున్నాను", short: "Skipped" },
  { id: "na", label: "Not for this month", te: "ఈ నెలకు కాదు", short: "Not this month" },
];
export const practiceQuestions = [
  { id: "runStatus", label: "Running", q: "Did you complete your running practice today?", te: "ఈరోజు మీ పరుగు సాధన పూర్తి చేశారా?" },
  { id: "jumpStatus", label: "Long jump", q: "Did you complete your long jump practice today?", te: "ఈరోజు మీ లాంగ్ జంప్ సాధన పూర్తి చేశారా?" },
] as const;
export type PracticeKey = (typeof practiceQuestions)[number]["id"];
export const practiceLabel = (v?: string) => practiceOptions.find((o) => o.id === v)?.short ?? "No answer";

/** Did this entry meet the standard for the event? (undefined when not entered) */
export function eventPassed(event: PetEvent, value: number | undefined, gender?: string) {
  if (value === undefined) return undefined;
  const s = standardFor(gender);
  return event === "jump" ? value >= s.jump : value <= s[event];
}

/** Qualifies under the post's rule, from the events entered (undefined until enough are entered to say). */
export function petQualifies(p: PetEntry | undefined, gender?: string, post: PostType = "civil") {
  if (!p) return undefined;
  const r1600 = eventPassed("run1600", p.run1600, gender);
  const r100 = eventPassed("run100", p.run100, gender);
  const jump = eventPassed("jump", p.jump, gender);
  if (post === "ar") return r1600 === undefined || r100 === undefined || jump === undefined ? (r1600 === false || r100 === false || jump === false ? false : undefined) : r1600 && r100 && jump;
  if (r1600 === undefined) return undefined;
  if (!r1600) return false;
  if (r100 === undefined && jump === undefined) return undefined;
  return !!(r100 || jump);
}

/** 492 → "8:12". */
export const mmss = (s?: number) => (s === undefined ? "—" : `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`);
/** "8:12" or "8.12" or "492" → seconds; undefined if it can't be read. */
export function parseMmss(text: string): number | undefined {
  const t = text.trim();
  if (!t) return undefined;
  const m = t.match(/^(\d{1,2})[:.](\d{1,2})$/);
  if (m) return Number(m[2]) < 60 ? Number(m[1]) * 60 + Number(m[2]) : undefined;
  return /^\d+$/.test(t) ? Number(t) : undefined;
}
export const formatPet = (event: PetEvent, v?: number) => (v === undefined ? "—" : event === "run1600" ? mmss(v) : event === "run100" ? `${v} s` : `${v} m`);

// ---------------- Detailed profile for SI / Constable aspirants ----------------

export type ExamProfile = {
  dob?: string;
  heightCm?: number;
  weightKg?: number;
  /** Men only: chest without / with expansion (cm). */
  chestCm?: number;
  chestExpandedCm?: number;
  community?: string;
  qualification?: string;
  post?: PostType;
  /** Holds an NCC certificate (bonus marks in police recruitment). */
  ncc?: boolean;
};

export const communities = ["OC", "EWS", "BC-A", "BC-B", "BC-C", "BC-D", "BC-E", "SC", "ST"];
export const qualifications = ["10th / SSC", "Intermediate", "Diploma / ITI", "Degree", "Post-graduation"];

/** AP Police physical measurement minimums (local candidates; check the notification for relaxations). */
export const measurementStandards = {
  male: { heightCm: 167.6, chestCm: 86.3, chestExpansionCm: 5 },
  female: { heightCm: 152.5 },
} as const;

export function ageOn(dob?: string, at = new Date()) {
  if (!dob) return undefined;
  const d = new Date(dob);
  if (Number.isNaN(d.getTime())) return undefined;
  let age = at.getFullYear() - d.getFullYear();
  if (at.getMonth() < d.getMonth() || (at.getMonth() === d.getMonth() && at.getDate() < d.getDate())) age--;
  return age;
}
