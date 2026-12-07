"use client";

import { Fragment, useMemo, useState } from "react";
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, ClipboardIcon, ShieldIcon, UsersIcon } from "../icons";
import PetProgress, { PracticeMonitor } from "./PetProgress";
import { Card, CardTitle, EmptyState, SearchBox, StatTiles, matchesSearch } from "./ui";
import { dayLabel, hasPet, isExamClass, istDay, studyClassById } from "@/data/dailyQuiz";
import { eventPassed, formatPet, genderLabel, practiceLabel, type ExamProfile, type PetEvent } from "@/data/pet";
import { marksText, subjectSummary, tally, useQuizAttempts, type DailyAttempt } from "@/lib/dailyQuiz";

export type BatchStudent = {
  uid: string;
  name: string;
  memberId?: string;
  phone?: string;
  email?: string;
  studyClass?: string;
  quizGroup?: string;
  gender?: string;
  examProfile?: ExamProfile;
  institution?: string;
  district?: string;
};

const batches = [
  { id: "all", label: "All batches" },
  { id: "RRB", label: "RRB" },
  { id: "AP-SI", label: "Police SI" },
  { id: "AP-PC", label: "Police Constable" },
] as const;
type Batch = (typeof batches)[number]["id"];
type Show = "all" | "missing" | "done";

const LOOKBACK = 30;
const pctTone = (p: number) => (p >= 60 ? "bg-emerald-500" : p >= 40 ? "bg-amber-400" : "bg-red-400");

/** Last seven days as dots: taken (coloured by %) or missed. */
function WeekStrip({ papers, day }: { papers: Map<number, DailyAttempt>; day: number }) {
  return (
    <span className="flex gap-1" aria-label="Last 7 days">
      {Array.from({ length: 7 }, (_, i) => day - 6 + i).map((d) => {
        const p = papers.get(d);
        const t = p?.score !== undefined ? tally(p) : null;
        return (
          <span
            key={d}
            title={`${dayLabel(d)}: ${t ? `${marksText(t.marks)}/${t.total} (${t.pct}%)` : p ? "started, not scored" : "not taken"}`}
            className={`h-3.5 w-3.5 rounded-full ${t ? pctTone(t.pct) : p ? "bg-slate-300" : "border border-slate-300 bg-white"}`}
          />
        );
      })}
    </span>
  );
}

function csvCell(v: unknown) {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/**
 * RRB, Police SI and Constable batches: who took the day's test, their marks after negative marking,
 * their weakest subject, and (police) the day's running times and long jump. Opens on today.
 */
export default function AdminExamBatches({ students }: { students: BatchStudent[] | null }) {
  const today = istDay();
  const [day, setDay] = useState(today);
  const [batch, setBatch] = useState<Batch>("all");
  const [show, setShow] = useState<Show>("all");
  const [find, setFind] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const { rows, error } = useQuizAttempts(day - LOOKBACK + 1, day);

  const inBatch = useMemo(
    () => (students ?? []).filter((s) => isExamClass(s.studyClass) && (batch === "all" || s.studyClass === batch)).sort((a, b) => a.name.localeCompare(b.name)),
    [students, batch],
  );
  const byStudent = useMemo(() => {
    const m = new Map<string, Map<number, DailyAttempt>>();
    for (const a of rows ?? []) {
      if (!m.has(a.uid)) m.set(a.uid, new Map());
      m.get(a.uid)!.set(a.day, a);
    }
    return m;
  }, [rows]);

  const line = (s: BatchStudent) => {
    const papers = byStudent.get(s.uid) ?? new Map<number, DailyAttempt>();
    const todays = papers.get(day);
    const scored = [...papers.values()].filter((p) => p.score !== undefined);
    const t = todays?.score !== undefined ? tally(todays) : null;
    const subjects = subjectSummary(scored);
    return { s, papers, todays, t, scored, focus: subjects.length > 1 ? subjects[0] : undefined, subjects };
  };
  const lines = inBatch.map(line);
  const done = lines.filter((l) => l.todays?.submittedAt);
  const shown = lines.filter(
    (l) =>
      (show === "all" || (show === "done" ? !!l.todays?.submittedAt : !l.todays?.submittedAt)) &&
      matchesSearch(find, l.s.name, l.s.memberId, l.s.phone, l.s.email, l.s.district),
  );
  const scoredToday = done.filter((l) => l.t);
  const avgPct = scoredToday.length ? Math.round(scoredToday.reduce((x, l) => x + l.t!.pct, 0) / scoredToday.length) : null;
  const petToday = lines.filter((l) => l.todays?.pet?.runStatus === "yes" || l.todays?.pet?.jumpStatus === "yes").length;

  const download = () => {
    const head = ["Name", "Student ID", "Phone", "Batch", "Gender", "Date", "Test", "Correct", "Wrong", "Skipped", "Marks", "Out of", "Percent", "Focus subject", "Running practice", "Long jump practice", "1600 m", "100 m", "Long jump"];
    const body = lines.map(({ s, todays, t, focus }) => [
      s.name,
      s.memberId,
      s.phone,
      studyClassById(s.studyClass)?.label,
      genderLabel(s.gender),
      dayLabel(day),
      todays?.submittedAt ? "Taken" : todays ? "Started" : "Not taken",
      t?.correct,
      t?.wrong,
      t ? t.total - t.attempted : "",
      t ? marksText(t.marks) : "",
      t?.total,
      t ? `${t.pct}%` : "",
      focus ? `${focus.title} (${focus.pct}%)` : "",
      hasPet(s.quizGroup) && todays?.submittedAt ? practiceLabel(todays.pet?.runStatus) : "",
      hasPet(s.quizGroup) && todays?.submittedAt ? practiceLabel(todays.pet?.jumpStatus) : "",
      formatPet("run1600", todays?.pet?.run1600),
      formatPet("run100", todays?.pet?.run100),
      formatPet("jump", todays?.pet?.jump),
    ]);
    const csv = [head, ...body].map((r) => r.map(csvCell).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
    a.download = `exam-batches-${new Date(day * 86_400_000).toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const chip = (on: boolean) => `shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold transition ${on ? "bg-forest-700 text-white" : "bg-forest-50 text-forest-800 hover:bg-forest-100"}`;

  return (
    <>
      <StatTiles
        stats={[
          { label: "Students in batch", value: inBatch.length, icon: UsersIcon },
          { label: day === today ? "Took today's test" : "Took the test", value: `${done.length} / ${inBatch.length}`, icon: CheckIcon },
          { label: "Average marks", value: avgPct === null ? "—" : `${avgPct}%`, icon: ClipboardIcon },
          { label: "Physical practice completed", value: petToday, icon: ShieldIcon },
        ]}
      />
      <Card id="exam-batches">
        <CardTitle
          title="RRB & Police daily monitoring"
          action={
            <button type="button" onClick={download} disabled={!lines.length} className="rounded-full border border-forest-200 px-4 py-1.5 text-xs font-semibold text-forest-700 hover:bg-forest-50 disabled:opacity-50">
              Download CSV
            </button>
          }
        />
        <p className="mt-1 text-sm text-slate-500">
          Every day&apos;s 50-question test (after negative marking), each student&apos;s weakest subject over the last {LOOKBACK} days, and the police batches&apos; running and long jump entries.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setDay((d) => d - 1)} aria-label="Previous day" className="rounded-full border border-forest-200 p-2 text-forest-700 hover:bg-forest-50">
            <ArrowLeftIcon className="h-4 w-4" />
          </button>
          <span className="min-w-[9rem] text-center text-sm font-bold text-forest-950">{day === today ? `Today · ${dayLabel(day)}` : dayLabel(day)}</span>
          <button type="button" onClick={() => setDay((d) => Math.min(today, d + 1))} disabled={day >= today} aria-label="Next day" className="rounded-full border border-forest-200 p-2 text-forest-700 hover:bg-forest-50 disabled:opacity-40">
            <ArrowRightIcon className="h-4 w-4" />
          </button>
          {day !== today && (
            <button type="button" onClick={() => setDay(today)} className="text-xs font-semibold text-forest-700 hover:text-forest-500">
              Back to today
            </button>
          )}
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {batches.map((b) => (
            <button key={b.id} type="button" aria-pressed={batch === b.id} onClick={() => setBatch(b.id)} className={chip(batch === b.id)}>
              {b.label}
            </button>
          ))}
          <span className="mx-1 w-px shrink-0 bg-forest-100" />
          {(
            [
              ["all", "Everyone"],
              ["missing", `Not taken (${lines.length - done.length})`],
              ["done", `Taken (${done.length})`],
            ] as [Show, string][]
          ).map(([id, label]) => (
            <button key={id} type="button" aria-pressed={show === id} onClick={() => setShow(id)} className={chip(show === id)}>
              {label}
            </button>
          ))}
        </div>
        <SearchBox value={find} onChange={setFind} placeholder="Search name, ID, phone or district" className="mt-3" />

        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
        {students === null || rows === null ? (
          <p className="mt-6 text-sm text-slate-500">Loading…</p>
        ) : !inBatch.length ? (
          <EmptyState icon={ShieldIcon} title="No students in these batches yet">
            Students who choose RRB, AP Police SI or AP Police Constable as their class appear here.
          </EmptyState>
        ) : !shown.length ? (
          <EmptyState icon={UsersIcon} title="Nobody matches" />
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[960px] text-left text-sm">
              <thead className="bg-forest-50/60 text-[11px] uppercase tracking-wider text-slate-500">
                <tr>
                  {["Student", "Batch", day === today ? "Today's test" : "Test", "Focus subject", "Last 7 days", "Running", "Long jump", ""].map((h) => (
                    <th key={h} className="px-3 py-2.5 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-forest-100">
                {shown.map(({ s, papers, todays, t, focus, scored }) => {
                  const isOpen = open === s.uid;
                  const police = hasPet(s.quizGroup);
                  return (
                    <Fragment key={s.uid}>
                      <tr className={!todays?.submittedAt ? "bg-amber-50/40" : ""}>
                        <td className="px-3 py-2.5">
                          <span className="block font-semibold text-forest-950">{s.name}</span>
                          <span className="text-xs text-slate-500">
                            <span className="font-mono">{s.memberId ?? "—"}</span>
                            {s.phone && ` · ${s.phone}`}
                            {police && s.gender && ` · ${genderLabel(s.gender)}`}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-xs text-slate-600">{studyClassById(s.studyClass)?.label.replace(/\s*\(.*\)$/, "")}</td>
                        <td className="px-3 py-2.5">
                          {t ? (
                            <span>
                              <strong className="text-forest-950">
                                {marksText(t.marks)} / {t.total}
                              </strong>{" "}
                              <span className="text-xs text-slate-500">
                                ({t.pct}%) · ✓{t.correct} ✗{t.wrong}
                              </span>
                            </span>
                          ) : todays?.submittedAt ? (
                            <span className="text-xs text-slate-500">Checking…</span>
                          ) : todays ? (
                            <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-800">In progress</span>
                          ) : (
                            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">Not taken</span>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-xs">{focus ? <span className="font-semibold text-red-700">{focus.title} ({focus.pct}%)</span> : <span className="text-slate-400">—</span>}</td>
                        <td className="px-3 py-2.5">
                          <WeekStrip papers={papers} day={day} />
                        </td>
                        {(
                          [
                            ["runStatus", ["run1600", "run100"]],
                            ["jumpStatus", ["jump"]],
                          ] as const
                        ).map(([key, events]) => {
                          const status = todays?.pet?.[key];
                          return (
                            <td key={key} className="px-3 py-2.5 text-xs">
                              {police && todays?.submittedAt ? (
                                <>
                                  <span className={`block font-semibold ${status === "yes" ? "text-emerald-700" : status === "no" ? "text-red-600" : "text-slate-500"}`}>{practiceLabel(status)}</span>
                                  {events
                                    .filter((e: PetEvent) => todays.pet?.[e] !== undefined)
                                    .map((e: PetEvent) => {
                                      const ok = eventPassed(e, todays.pet?.[e], s.gender);
                                      return (
                                        <span key={e} className={`mr-2 ${ok ? "text-emerald-700" : "text-red-600"}`}>
                                          {formatPet(e, todays.pet?.[e])}
                                        </span>
                                      );
                                    })}
                                </>
                              ) : (
                                <span className="text-slate-400">{police ? "—" : ""}</span>
                              )}
                            </td>
                          );
                        })}
                        <td className="px-3 py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => setOpen(isOpen ? null : s.uid)}
                            aria-expanded={isOpen}
                            className="rounded-full border border-forest-200 px-3 py-1.5 text-xs font-semibold text-forest-700 hover:bg-forest-50"
                          >
                            {isOpen ? "Hide" : "Details"}
                          </button>
                        </td>
                      </tr>
                      {isOpen && (
                        <tr>
                          <td colSpan={8} className="bg-forest-50/40 px-4 py-4">
                            <StudentDetail student={s} scored={scored} police={police} />
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}

function StudentDetail({ student, scored, police }: { student: BatchStudent; scored: DailyAttempt[]; police: boolean }) {
  const subjects = subjectSummary(scored);
  const avg = scored.length ? Math.round(scored.reduce((x, p) => x + tally(p).pct, 0) / scored.length) : null;
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-forest-600">
          Subject-wise, last {LOOKBACK} days · {scored.length} test{scored.length === 1 ? "" : "s"}
          {avg !== null && ` · average ${avg}%`}
        </p>
        {subjects.length ? (
          <ul className="mt-3 space-y-1.5">
            {subjects.map((x, i) => (
              <li key={x.bankId} className="grid grid-cols-[minmax(0,12rem)_1fr_4rem] items-center gap-2 text-sm">
                <span className={`truncate ${i === 0 ? "font-bold text-red-700" : "text-slate-700"}`}>{x.title}</span>
                <span className="h-2.5 overflow-hidden rounded-full bg-white">
                  <span className={`block h-full rounded-full ${pctTone(x.pct)}`} style={{ width: `${Math.max(2, Math.min(100, x.pct))}%` }} />
                </span>
                <span className="text-right font-semibold">{x.pct}%</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-slate-500">No scored tests in this period.</p>
        )}
      </div>
      {police && (
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-forest-600">Physical test (PET) progress</p>
          <div className="mt-3">
            <PetProgress papers={scored} gender={student.gender} profile={student.examProfile} />
          </div>
          <p className="mt-5 text-xs font-bold uppercase tracking-wider text-forest-600">Daily practice, last {LOOKBACK} days</p>
          <div className="mt-3">
            <PracticeMonitor papers={scored} from={istDay() - LOOKBACK + 1} to={istDay()} />
          </div>
        </div>
      )}
    </div>
  );
}
