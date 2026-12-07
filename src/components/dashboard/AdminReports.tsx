"use client";

import { collection, onSnapshot, query, where } from "firebase/firestore";
import { useEffect, useState } from "react";
import Logo from "../Logo";
import { ArrowLeftIcon, ArrowRightIcon, ClipboardIcon } from "../icons";
import { rangeFor, type Period } from "./AdminQuizReports";
import StudentPicker from "./StudentPicker";
import { Card, CardTitle, EmptyState } from "./ui";
import { modulesFor } from "@/data/learning";
import { bankTitle, dayLabel, isPoliceClass, istDay, penaltyFor, studyClassById } from "@/data/dailyQuiz";
import { practiceQuestions, type ExamProfile } from "@/data/pet";
import PetProgress, { PracticeMonitor, practiceStats } from "./PetProgress";
import { courseTitle, syllabusFor, useCatalog } from "@/lib/catalog";
import { marksText, round2, sectionStats, tally, type DailyAttempt } from "@/lib/dailyQuiz";
import { db } from "@/lib/firebase";
import { ratingAverage, useMyInterviews, type Interview } from "@/lib/interviews";
import type { CourseProgress } from "@/lib/learning";

export type ReportStudent = { uid: string; name: string; memberId?: string; email?: string; studyClass?: string; institution?: string; city?: string; state?: string; enrolledCourses?: string[]; gender?: string; examProfile?: ExamProfile };

const reportPeriods: { id: Period; label: string }[] = [
  { id: "week", label: "Weekly" },
  { id: "month", label: "Monthly" },
  { id: "quarter", label: "Quarterly" },
  { id: "half", label: "Half-yearly" },
  { id: "year", label: "Annual" },
];

const DAY_MS = 86_400_000;
/** "2026-11-15" -> quiz day number. */
const dayOfISO = (s: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  return m ? Math.floor(Date.UTC(+m[1], +m[2] - 1, +m[3]) / DAY_MS) : NaN;
};
/** Percentage after negative marking (where the class has it). */
const pctOf = (p: DailyAttempt) => tally(p).pct;
const avg = (xs: number[]) => (xs.length ? Math.round(xs.reduce((s, x) => s + x, 0) / xs.length) : 0);

export function gradeFor(pct: number) {
  if (pct >= 90) return { grade: "A+", text: "Outstanding" };
  if (pct >= 80) return { grade: "A", text: "Excellent" };
  if (pct >= 65) return { grade: "B", text: "Good" };
  if (pct >= 50) return { grade: "C", text: "Satisfactory" };
  return { grade: "D", text: "Needs improvement" };
}

type ProgressRow = CourseProgress & { id: string; uid: string; slug: string };

/** One student's quiz papers and course records, live. */
function useStudentRecords(uid: string) {
  const [papers, setPapers] = useState<{ uid: string; rows: DailyAttempt[] | null }>({ uid: "", rows: null });
  const [progress, setProgress] = useState<{ uid: string; rows: ProgressRow[] | null }>({ uid: "", rows: null });
  useEffect(
    () =>
      onSnapshot(
        query(collection(db, "dailyQuiz"), where("uid", "==", uid)),
        (snap) => setPapers({ uid, rows: snap.docs.map((d) => ({ id: d.id, ...d.data() }) as DailyAttempt) }),
        () => setPapers({ uid, rows: [] }),
      ),
    [uid],
  );
  useEffect(
    () =>
      onSnapshot(
        query(collection(db, "progress"), where("uid", "==", uid)),
        (snap) =>
          setProgress({
            uid,
            rows: snap.docs.map((d) => {
              const x = d.data();
              return { completed: [], assignments: {}, docs: [], attendance: [], interviews: [], grades: {}, ...x, id: d.id } as unknown as ProgressRow;
            }),
          }),
        () => setProgress({ uid, rows: [] }),
      ),
    [uid],
  );
  return { papers: papers.uid === uid ? papers.rows : null, progress: progress.uid === uid ? progress.rows : null };
}

/** Buckets for the trend chart: days in a week, weeks in a month, months otherwise. */
function trendBuckets(period: Period, from: number, to: number) {
  if (period === "week") return Array.from({ length: 7 }, (_, i) => ({ from: from + i, to: from + i, label: new Date((from + i) * DAY_MS).toLocaleDateString("en-IN", { weekday: "short", timeZone: "UTC" }) }));
  if (period === "month") {
    const out: { from: number; to: number; label: string }[] = [];
    for (let d = from, w = 1; d <= to; d += 7, w++) out.push({ from: d, to: Math.min(to, d + 6), label: `Week ${w}` });
    return out;
  }
  const out: { from: number; to: number; label: string }[] = [];
  let d = from;
  while (d <= to) {
    const date = new Date(d * DAY_MS);
    const next = Math.floor(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1) / DAY_MS);
    out.push({ from: d, to: Math.min(to, next - 1), label: date.toLocaleDateString("en-IN", { month: "short", timeZone: "UTC" }) });
    d = next;
  }
  return out;
}

function Tile({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-2xl border border-forest-100 p-3 text-center print:break-inside-avoid">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-forest-950">{value}</p>
      {sub && <p className="text-xs text-slate-500">{sub}</p>}
    </div>
  );
}

function Bar({ label, pct, note }: { label: string; pct: number | null; note?: string }) {
  return (
    <div className="grid grid-cols-[minmax(0,9rem)_1fr_4.5rem] items-center gap-2 text-sm">
      <span className="truncate text-slate-600">{label}</span>
      <span className="h-3 overflow-hidden rounded-full bg-slate-100">
        {pct !== null && <span className={`block h-full rounded-full ${pct >= 75 ? "bg-emerald-500" : pct >= 50 ? "bg-amber-400" : "bg-red-400"}`} style={{ width: `${Math.max(pct, 2)}%` }} />}
      </span>
      <span className="text-right font-semibold text-forest-950">{pct === null ? "—" : `${pct}%`}{note && <span className="block text-[10px] font-normal text-slate-400">{note}</span>}</span>
    </div>
  );
}

/** The printable report for one student and one period. */
function Report({ student, period, offset }: { student: ReportStudent; period: Period; offset: number }) {
  const { papers, progress } = useStudentRecords(student.uid);
  const { rows: interviews } = useMyInterviews(student.uid);
  const catalog = useCatalog(true);
  const [remarks, setRemarks] = useState("");
  const range = rangeFor(period, offset);
  const today = istDay();
  const lastDay = Math.min(range.to, today);
  const daysSoFar = Math.max(0, lastDay - range.from + 1);

  if (papers === null || progress === null || interviews === null) return <p className="mt-6 text-sm text-slate-500">Loading {student.name}&apos;s records…</p>;

  // Daily quiz
  const inRange = papers.filter((p) => p.day >= range.from && p.day <= range.to && p.submittedAt && p.score !== undefined).sort((a, b) => a.day - b.day);
  const pcts = inRange.map(pctOf);
  const avgPct = avg(pcts);
  const best = pcts.length ? Math.max(...pcts) : 0;
  const points = round2(inRange.reduce((s, p) => s + tally(p).marks, 0));
  const negative = inRange.some((p) => penaltyFor(p.group) > 0);
  const lost = round2(inRange.reduce((s, p) => s + tally(p).negative, 0));
  const participation = daysSoFar ? Math.round((inRange.length / daysSoFar) * 100) : 0;
  const sections = new Map<string, { got: number; of: number }>();
  for (const p of inRange) {
    for (const st of sectionStats(p)) {
      const s = sections.get(st.bankId) ?? { got: 0, of: 0 };
      s.got += st.marks;
      s.of += st.total;
      sections.set(st.bankId, s);
    }
  }
  // Sorted by the true marks (negative marking can take a subject below zero), shown from 0%.
  const sectionRows = [...sections.entries()]
    .map(([bank, s]) => ({ bank, raw: s.of ? s.got / s.of : 0, pct: s.of ? Math.max(0, Math.round((s.got / s.of) * 100)) : 0 }))
    .sort((a, b) => b.raw - a.raw);
  const focus = sectionRows.length > 1 ? sectionRows[sectionRows.length - 1] : undefined;
  const police = isPoliceClass(student.studyClass) || inRange.some((p) => p.pet);
  const trend = trendBuckets(period, range.from, range.to).map((b) => {
    const ps = inRange.filter((p) => p.day >= b.from && p.day <= b.to);
    return { ...b, pct: ps.length ? avg(ps.map(pctOf)) : null, n: ps.length };
  });

  // Courses
  const courses = progress.map((r) => {
    const course = catalog.find((c) => c.slug === r.slug);
    const total = modulesFor(syllabusFor(course)).flatMap((m) => m.lessons).length;
    const att = (r.attendance ?? []).filter((a) => {
      const d = dayOfISO(a.date);
      return d >= range.from && d <= range.to;
    });
    const grades = Object.values(r.grades ?? {}).map((g) => g.score);
    const ivs = (r.interviews ?? []).filter((i) => {
      const d = dayOfISO(i.date);
      return d >= range.from && d <= range.to;
    });
    return {
      slug: r.slug,
      title: course ? courseTitle(course) : r.slug,
      done: r.completed?.length ?? 0,
      total,
      pct: total ? Math.round(((r.completed?.length ?? 0) / total) * 100) : 0,
      present: att.filter((a) => a.present).length,
      classes: att.length,
      assignments: Object.keys(r.assignments ?? {}).length,
      grade: grades.length ? avg(grades) : null,
      mockScores: ivs.map((i) => i.score),
    };
  });

  // Interviews in the period
  const ivs = (interviews as Interview[]).filter((iv) => iv.status !== "cancelled" && istDay(iv.startsAt.toMillis()) >= range.from && istDay(iv.startsAt.toMillis()) <= range.to);
  const rated = ivs.filter((iv) => iv.feedback);
  const ivAvg = rated.length ? Math.round((rated.reduce((s, iv) => s + ratingAverage(iv.feedback), 0) / rated.length) * 10) / 10 : null;

  const g = gradeFor(avgPct);
  const cls = studyClassById(student.studyClass)?.label;
  const auto: string[] = [];
  if (!inRange.length) auto.push("No Daily Quiz taken in this period; regular practice is strongly encouraged.");
  else {
    auto.push(`Took ${inRange.length} Daily ${inRange.length === 1 ? "Quiz" : "Quizzes"} (${participation}% of days) with an average score of ${avgPct}% (grade ${g.grade}, ${g.text.toLowerCase()}).`);
    if (sectionRows.length > 1) auto.push(`Strongest area: ${bankTitle(sectionRows[0].bank)} (${sectionRows[0].pct}%). Needs more practice: ${bankTitle(sectionRows[sectionRows.length - 1].bank)} (${sectionRows[sectionRows.length - 1].pct}%).`);
    if (negative && lost > 0) auto.push(`Lost ${marksText(lost)} marks to negative marking; answer only when reasonably sure.`);
    if (participation < 50) auto.push("Participation is below half of the days; aim to take the quiz every day.");
  }
  if (police) {
    for (const q of practiceQuestions) {
      const st = practiceStats(inRange, q.id, range.from, range.from + daysSoFar - 1);
      if (st.rate !== null)
        auto.push(`${q.label} practice completed on ${st.counts.yes} of ${st.days - st.counts.na} days (${st.rate}%)${st.counts.no ? `; not completed on ${st.counts.no}` : ""}${st.counts.skip ? `; skipped ${st.counts.skip}` : ""}.`);
    }
  }
  if (rated.length) auto.push(`Interview rating ${ivAvg}/5 across ${rated.length} interview${rated.length === 1 ? "" : "s"}.`);

  return (
    <>
      <div className="mt-5 flex flex-wrap items-center gap-2 print:hidden">
        <button type="button" onClick={() => window.print()} className="rounded-full bg-spark-500 px-5 py-2.5 text-sm font-bold text-forest-900 hover:bg-spark-400">
          Print / Save as PDF
        </button>
        <span className="text-xs text-slate-500">In the print window, choose “Save as PDF” to download or share the report.</span>
      </div>
      <article className="print-report mt-4 rounded-3xl border border-forest-100 bg-white p-5 sm:p-8">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b-4 border-double border-forest-700 pb-4">
          <Logo />
          <div className="text-right">
            <p className="text-xl font-bold text-forest-950">Progress Report</p>
            <p className="text-sm font-semibold text-forest-700">
              {reportPeriods.find((p) => p.id === period)?.label} · {range.label}
            </p>
            <p className="text-xs text-slate-500">Issued {new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p>
          </div>
        </header>

        <section className="mt-4 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
          <p>
            <span className="text-slate-500">Student: </span>
            <strong className="text-forest-950">{student.name}</strong>
          </p>
          <p>
            <span className="text-slate-500">Student ID: </span>
            <strong className="font-mono">{student.memberId ?? "—"}</strong>
          </p>
          <p>
            <span className="text-slate-500">Class / course: </span>
            {cls ?? "—"}
          </p>
          <p>
            <span className="text-slate-500">School / college: </span>
            {[student.institution, student.city, student.state].filter(Boolean).join(", ") || "—"}
          </p>
          <p>
            <span className="text-slate-500">Period: </span>
            {dayLabel(range.from)} – {dayLabel(range.to)}
          </p>
        </section>

        <section className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
          <div className="col-span-2 flex items-center gap-3 rounded-2xl bg-forest-700 p-3 text-white sm:col-span-1 sm:flex-col sm:justify-center sm:text-center">
            <span className="text-4xl font-black">{inRange.length ? g.grade : "—"}</span>
            <span className="text-xs font-semibold">{inRange.length ? g.text : "No quizzes"}</span>
          </div>
          <Tile label="Average score" value={inRange.length ? `${avgPct}%` : "—"} sub={inRange.length ? `Best ${best}%` : undefined} />
          <Tile label="Quizzes taken" value={`${inRange.length}`} sub={`${participation}% of ${daysSoFar} days`} />
          <Tile label={negative ? "Marks (after negative)" : "Quiz points"} value={marksText(points)} sub={negative && lost > 0 ? `−${marksText(lost)} negative` : undefined} />
          <Tile label="Interviews" value={`${ivs.length}`} sub={ivAvg !== null ? `Rated ${ivAvg} / 5` : undefined} />
        </section>

        <section className="mt-6 grid gap-6 md:grid-cols-2 print:grid-cols-2">
          <div className="print:break-inside-avoid">
            <h3 className="text-sm font-bold uppercase tracking-wider text-forest-700">Daily Quiz trend</h3>
            <div className="mt-3 space-y-1.5">
              {trend.map((b) => (
                <Bar key={b.from} label={b.label} pct={b.pct} note={b.n ? `${b.n} quiz${b.n === 1 ? "" : "zes"}` : undefined} />
              ))}
            </div>
          </div>
          <div className="print:break-inside-avoid">
            <h3 className="text-sm font-bold uppercase tracking-wider text-forest-700">Subject-wise performance</h3>
            {sectionRows.length ? (
              <div className="mt-3 space-y-1.5">
                {sectionRows.map((s) => (
                  <Bar key={s.bank} label={bankTitle(s.bank)} pct={s.pct} />
                ))}
                {focus && (
                  <p className="mt-2 rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-800">
                    Focus subject: {bankTitle(focus.bank)} ({focus.pct}%)
                  </p>
                )}
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-500">No quiz results in this period.</p>
            )}
          </div>
        </section>

        {courses.length > 0 && (
          <section className="mt-6 print:break-inside-avoid">
            <h3 className="text-sm font-bold uppercase tracking-wider text-forest-700">Courses</h3>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead className="text-xs text-slate-500">
                  <tr>
                    <th className="py-1.5 font-semibold">Course</th>
                    <th className="py-1.5 font-semibold">Lessons done</th>
                    <th className="py-1.5 font-semibold">Attendance (period)</th>
                    <th className="py-1.5 font-semibold">Assignments</th>
                    <th className="py-1.5 font-semibold">Grade avg</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-forest-100">
                  {courses.map((c) => (
                    <tr key={c.slug}>
                      <td className="py-1.5 pr-3 font-medium text-forest-950">{c.title}</td>
                      <td className="py-1.5 pr-3">
                        {c.done}/{c.total || "—"} {c.total ? `(${c.pct}%)` : ""}
                      </td>
                      <td className="py-1.5 pr-3">{c.classes ? `${c.present}/${c.classes}` : "—"}</td>
                      <td className="py-1.5 pr-3">{c.assignments}</td>
                      <td className="py-1.5">{c.grade ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {police && (
          <section className="mt-6 print:break-inside-avoid">
            <h3 className="text-sm font-bold uppercase tracking-wider text-forest-700">Physical test (PET) & measurements</h3>
            <div className="mt-2">
              <PetProgress papers={inRange} gender={student.gender} profile={student.examProfile} />
            </div>
            <h3 className="mt-5 text-sm font-bold uppercase tracking-wider text-forest-700">Daily practice: running & long jump</h3>
            <div className="mt-2">
              <PracticeMonitor papers={inRange} from={range.from} to={range.from + daysSoFar - 1} />
            </div>
          </section>
        )}

        {ivs.length > 0 && (
          <section className="mt-6 print:break-inside-avoid">
            <h3 className="text-sm font-bold uppercase tracking-wider text-forest-700">Interviews</h3>
            <ul className="mt-2 divide-y divide-forest-100 text-sm">
              {ivs.map((iv) => (
                <li key={iv.id} className="flex flex-wrap justify-between gap-2 py-1.5">
                  <span>
                    <strong className="text-forest-950">{iv.topic}</strong> · {dayLabel(istDay(iv.startsAt.toMillis()))} · {iv.mode === "manual" ? "Live (Google Meet)" : "Mock interview"}
                  </span>
                  <span className="font-semibold">{iv.feedback ? `${iv.feedback.result} · ${ratingAverage(iv.feedback)}/5` : "Awaiting feedback"}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-6 print:break-inside-avoid">
          <h3 className="text-sm font-bold uppercase tracking-wider text-forest-700">Summary</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
            {auto.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
          <label className="mt-4 block text-sm font-semibold text-forest-900">
            Teacher&apos;s remarks
            <textarea
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              rows={3}
              placeholder="Type remarks to include in the printed report (optional)."
              className="mt-1 w-full rounded-2xl border border-forest-100 px-3.5 py-2.5 text-sm font-normal print:hidden"
            />
            <span className="hidden min-h-[3rem] whitespace-pre-line rounded-xl border border-forest-100 p-3 text-sm font-normal print:block">{remarks || " "}</span>
          </label>
        </section>

        <footer className="mt-10 flex items-end justify-between gap-6 text-xs text-slate-500">
          <span>nuelsmart.com · info@nuelsmart.com</span>
          <span className="w-48 border-t border-slate-400 pt-1 text-center">Authorised signatory</span>
        </footer>
      </article>
    </>
  );
}

/** Admin: pick a student and a period, and get a printable progress report. */
export default function AdminReports({ students }: { students: ReportStudent[] | null }) {
  const [uid, setUid] = useState("");
  const [period, setPeriod] = useState<Period>("month");
  const [offset, setOffset] = useState(0);
  const list = students ?? [];
  const student = list.find((s) => s.uid === uid);
  const range = rangeFor(period, offset);

  return (
    <Card id="reports">
      <CardTitle title="Progress reports" />
      <p className="mt-1 text-sm text-slate-500">
        Choose a student and a period to see their Daily Quiz results, subject-wise performance, course progress and interview feedback, then print it or save it as a PDF.
      </p>
      <div className="mt-5 grid gap-3 rounded-2xl bg-forest-50/60 p-4 print:hidden lg:grid-cols-[1fr_auto]">
        <div>
          <StudentPicker students={students} value={uid} onChange={setUid} placeholder="Type a student's name, ID or school" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
            {reportPeriods.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={period === p.id}
                onClick={() => (setPeriod(p.id), setOffset(0))}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-semibold ${period === p.id ? "bg-forest-700 text-white" : "border border-forest-100 bg-white text-slate-600 hover:bg-forest-50"}`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2 lg:col-span-2">
          <button type="button" onClick={() => setOffset(offset + 1)} aria-label="Previous period" className="rounded-full border border-forest-100 bg-white p-2 hover:bg-forest-50">
            <ArrowLeftIcon className="h-4 w-4" />
          </button>
          <span className="min-w-0 flex-1 text-center text-sm font-semibold text-forest-950">{range.label}</span>
          <button type="button" onClick={() => setOffset(offset - 1)} disabled={offset === 0} aria-label="Next period" className="rounded-full border border-forest-100 bg-white p-2 hover:bg-forest-50 disabled:opacity-40">
            <ArrowRightIcon className="h-4 w-4" />
          </button>
        </div>
      </div>
      {student ? <Report key={student.uid} student={student} period={period} offset={offset} /> : <EmptyState icon={ClipboardIcon} title="Choose a student to see their report" />}
    </Card>
  );
}
