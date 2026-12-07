"use client";

import { useMemo, useState } from "react";
import { ArrowLeftIcon, ArrowRightIcon, CalendarIcon, CheckIcon, CloseIcon, UsersIcon } from "../icons";
import { Card, CardTitle, EmptyState, SearchBox, StatTiles, matchesSearch } from "./ui";
import { dayLabel, istDay } from "@/data/dailyQuiz";
import { markAttendance, statusOf, useAttendanceRange, type AttendanceMark } from "@/lib/attendance";

export type AttendancePerson = { uid: string; name: string; role: string; memberId?: string; phone?: string; designation?: string; status?: string };

const DAY_MS = 86_400_000;
const roleGroups = [
  { id: "all", label: "Everyone" },
  { id: "student", label: "Students" },
  { id: "mentor", label: "Tutors" },
  { id: "employee", label: "Employees" },
  { id: "admin", label: "Admins" },
] as const;
type RoleFilter = (typeof roleGroups)[number]["id"];
const roleName: Record<string, string> = { student: "Student", mentor: "Tutor", employee: "Employee", admin: "Admin" };

const markStyle: Record<AttendanceMark, string> = {
  present: "bg-emerald-100 text-emerald-800",
  absent: "bg-red-100 text-red-700",
  leave: "bg-amber-100 text-amber-800",
};
const markLabel: Record<AttendanceMark, string> = { present: "Present", absent: "Absent", leave: "Leave" };
const letter: Record<AttendanceMark, string> = { present: "P", absent: "A", leave: "L" };
const time = (t?: { toDate: () => Date }) => (t ? t.toDate().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }) : "—");

/** First and last day of the India-time month `offset` months from now. */
function monthRange(offset: number) {
  const now = new Date(Date.now() + 19800000);
  const first = Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + offset, 1);
  const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + offset + 1, 1);
  return {
    from: Math.floor(first / DAY_MS),
    to: Math.floor(next / DAY_MS) - 1,
    label: new Date(first).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" }),
  };
}

function csvCell(v: unknown) {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
function downloadCsv(name: string, rows: unknown[][]) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["﻿" + rows.map((r) => r.map(csvCell).join(",")).join("\n")], { type: "text/csv;charset=utf-8" }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

/**
 * Daily attendance for students, tutors, employees and admins. Anyone who opens their dashboard is present
 * for that day (staff also check in / out); admins can mark present, absent or leave by hand.
 */
export default function AdminAttendance({ me, people }: { me: { uid: string; name: string }; people: AttendancePerson[] | null }) {
  const today = istDay();
  const [view, setView] = useState<"day" | "month">("day");
  const [day, setDay] = useState(today);
  const [monthOffset, setMonthOffset] = useState(0);
  const [role, setRole] = useState<RoleFilter>("all");
  const [only, setOnly] = useState<AttendanceMark | "all">("all");
  const [find, setFind] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const month = monthRange(monthOffset);
  const from = view === "day" ? day : month.from;
  const to = view === "day" ? day : Math.min(month.to, today);
  const { rows, error } = useAttendanceRange(from, to);

  const records = useMemo(() => new Map((rows ?? []).map((r) => [`${r.uid}_${r.day}`, r])), [rows]);
  const list = useMemo(
    () =>
      (people ?? [])
        .filter((p) => (p.status ?? "active") === "active" && (role === "all" || p.role === role) && matchesSearch(find, p.name, p.memberId, p.phone, p.designation))
        .sort((a, b) => a.role.localeCompare(b.role) || a.name.localeCompare(b.name)),
    [people, role, find],
  );

  const mark = async (p: AttendancePerson, d: number, m: AttendanceMark | null) => {
    setBusy(`${p.uid}_${d}`);
    setMsg("");
    try {
      await markAttendance(p, d, m, me, records.get(`${p.uid}_${d}`));
    } catch (err) {
      console.error("Could not mark attendance", err);
      setMsg("Couldn't save. Check your connection and the Firestore rules.");
    } finally {
      setBusy(null);
    }
  };

  const chip = (on: boolean) => `shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold transition ${on ? "bg-forest-700 text-white" : "bg-forest-50 text-forest-800 hover:bg-forest-100"}`;

  // ---- day view ----
  const dayRows = list.map((p) => {
    const r = records.get(`${p.uid}_${day}`);
    return { p, r, s: statusOf(r) };
  });
  const counts = { present: 0, absent: 0, leave: 0 } as Record<AttendanceMark, number>;
  dayRows.forEach((x) => counts[x.s]++);
  const shownDay = dayRows.filter((x) => only === "all" || x.s === only);

  // ---- month view ----
  const days = Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);
  const monthRows = list.map((p) => {
    const marks = days.map((d) => statusOf(records.get(`${p.uid}_${d}`)));
    const present = marks.filter((m) => m === "present").length;
    return { p, marks, present, leave: marks.filter((m) => m === "leave").length, pct: days.length ? Math.round((present / days.length) * 100) : 0 };
  });

  const exportDay = () =>
    downloadCsv(`attendance-${new Date(day * DAY_MS).toISOString().slice(0, 10)}.csv`, [
      ["Date", "Name", "ID", "Role", "Status", "First seen", "Last seen", "Check in", "Check out", "Marked by"],
      ...dayRows.map(({ p, r, s }) => [dayLabel(day), p.name, p.memberId, roleName[p.role] ?? p.role, markLabel[s], time(r?.firstSeen), time(r?.lastSeen), time(r?.checkIn), time(r?.checkOut), r?.markedByName ?? ""]),
    ]);
  const exportMonth = () =>
    downloadCsv(`attendance-${month.label.replace(/\s+/g, "-")}.csv`, [
      ["Name", "ID", "Role", ...days.map((d) => new Date(d * DAY_MS).getUTCDate()), "Present", "Leave", "Days", "Percent"],
      ...monthRows.map(({ p, marks, present, leave, pct }) => [p.name, p.memberId, roleName[p.role] ?? p.role, ...marks.map((m) => letter[m]), present, leave, days.length, `${pct}%`]),
    ]);

  return (
    <>
      {view === "day" && (
        <StatTiles
          stats={[
            { label: "People", value: dayRows.length, icon: UsersIcon },
            { label: "Present", value: counts.present, icon: CheckIcon },
            { label: "Absent", value: counts.absent, icon: CloseIcon },
            { label: "On leave", value: counts.leave, icon: CalendarIcon },
          ]}
        />
      )}
      <Card id="attendance-admin">
        <CardTitle
          title="Attendance"
          action={
            <button
              type="button"
              onClick={view === "day" ? exportDay : exportMonth}
              disabled={!list.length}
              className="rounded-full border border-forest-200 px-4 py-1.5 text-xs font-semibold text-forest-700 hover:bg-forest-50 disabled:opacity-50"
            >
              Download CSV
            </button>
          }
        />
        <p className="mt-1 text-sm text-slate-500">
          Opening their dashboard marks a student, tutor, employee or admin present for the day; staff also check in and out. Mark present, absent or leave by hand where needed.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <div className="flex rounded-full bg-forest-50 p-1">
            {(["day", "month"] as const).map((v) => (
              <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={`rounded-full px-4 py-1.5 text-sm font-semibold ${view === v ? "bg-white text-forest-900 shadow" : "text-forest-700"}`}>
                {v === "day" ? "Day" : "Month"}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => (view === "day" ? setDay((d) => d - 1) : setMonthOffset((m) => m - 1))}
            aria-label={view === "day" ? "Previous day" : "Previous month"}
            className="rounded-full border border-forest-200 p-2 text-forest-700 hover:bg-forest-50"
          >
            <ArrowLeftIcon className="h-4 w-4" />
          </button>
          <span className="min-w-[9rem] text-center text-sm font-bold text-forest-950">{view === "day" ? (day === today ? `Today · ${dayLabel(day)}` : dayLabel(day)) : month.label}</span>
          <button
            type="button"
            onClick={() => (view === "day" ? setDay((d) => Math.min(today, d + 1)) : setMonthOffset((m) => Math.min(0, m + 1)))}
            disabled={view === "day" ? day >= today : monthOffset >= 0}
            aria-label={view === "day" ? "Next day" : "Next month"}
            className="rounded-full border border-forest-200 p-2 text-forest-700 hover:bg-forest-50 disabled:opacity-40"
          >
            <ArrowRightIcon className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {roleGroups.map((g) => (
            <button key={g.id} type="button" aria-pressed={role === g.id} onClick={() => setRole(g.id)} className={chip(role === g.id)}>
              {g.label}
            </button>
          ))}
          {view === "day" && (
            <>
              <span className="mx-1 w-px shrink-0 bg-forest-100" />
              {(["all", "present", "absent", "leave"] as const).map((m) => (
                <button key={m} type="button" aria-pressed={only === m} onClick={() => setOnly(m)} className={chip(only === m)}>
                  {m === "all" ? "All" : `${markLabel[m]} (${counts[m]})`}
                </button>
              ))}
            </>
          )}
        </div>
        <SearchBox value={find} onChange={setFind} placeholder="Search name, ID, phone or designation" className="mt-3" />
        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
        {msg && <p className="mt-4 text-sm font-medium text-red-600">{msg}</p>}

        {people === null || rows === null ? (
          <p className="mt-6 text-sm text-slate-500">Loading…</p>
        ) : !list.length ? (
          <EmptyState icon={UsersIcon} title="Nobody matches" />
        ) : view === "day" ? (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="bg-forest-50/60 text-[11px] uppercase tracking-wider text-slate-500">
                <tr>
                  {["Name", "Role", "First seen", "Last seen", "Check in", "Check out", "Status", "Mark"].map((h) => (
                    <th key={h} className="px-3 py-2.5 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-forest-100">
                {shownDay.map(({ p, r, s }) => (
                  <tr key={p.uid}>
                    <td className="px-3 py-2.5">
                      <span className="block font-semibold text-forest-950">{p.name}</span>
                      <span className="font-mono text-xs text-slate-500">{p.memberId ?? "—"}</span>
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-600">
                      {roleName[p.role] ?? p.role}
                      {p.designation && ` · ${p.designation}`}
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">{time(r?.firstSeen)}</td>
                    <td className="px-3 py-2.5 text-slate-600">{time(r?.lastSeen)}</td>
                    <td className="px-3 py-2.5 text-slate-600">{time(r?.checkIn)}</td>
                    <td className="px-3 py-2.5 text-slate-600">{time(r?.checkOut)}</td>
                    <td className="px-3 py-2.5">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${markStyle[s]}`}>{markLabel[s]}</span>
                      {r?.mark && <span className="block text-[11px] text-slate-400">by {r.markedByName}</span>}
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="flex gap-1" role="group" aria-label={`Mark ${p.name}`}>
                        {(["present", "absent", "leave"] as const).map((m) => (
                          <button
                            key={m}
                            type="button"
                            disabled={busy === `${p.uid}_${day}`}
                            aria-pressed={r?.mark === m}
                            title={markLabel[m]}
                            onClick={() => mark(p, day, r?.mark === m ? null : m)}
                            className={`h-8 w-8 rounded-full text-xs font-bold transition disabled:opacity-50 ${r?.mark === m ? markStyle[m] + " ring-2 ring-offset-1 ring-forest-300" : "border border-forest-100 text-slate-500 hover:bg-forest-50"}`}
                          >
                            {letter[m]}
                          </button>
                        ))}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-max min-w-full text-left text-xs">
              <thead className="bg-forest-50/60 text-[10px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="sticky left-0 bg-forest-50 px-3 py-2 font-semibold">Name</th>
                  {days.map((d) => (
                    <th key={d} className="px-1 py-2 text-center font-semibold">
                      {new Date(d * DAY_MS).getUTCDate()}
                    </th>
                  ))}
                  <th className="px-3 py-2 font-semibold">Present</th>
                  <th className="px-3 py-2 font-semibold">%</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest-100">
                {monthRows.map(({ p, marks, present, pct }) => (
                  <tr key={p.uid}>
                    <td className="sticky left-0 bg-white px-3 py-1.5">
                      <span className="block font-semibold text-forest-950">{p.name}</span>
                      <span className="text-[10px] text-slate-500">{roleName[p.role] ?? p.role}</span>
                    </td>
                    {marks.map((m, i) => (
                      <td key={days[i]} className="px-0.5 py-1.5 text-center">
                        <span title={`${dayLabel(days[i])}: ${markLabel[m]}`} className={`inline-flex h-5 w-5 items-center justify-center rounded text-[10px] font-bold ${markStyle[m]}`}>
                          {letter[m]}
                        </span>
                      </td>
                    ))}
                    <td className="px-3 py-1.5 font-semibold">
                      {present} / {days.length}
                    </td>
                    <td className={`px-3 py-1.5 font-bold ${pct >= 75 ? "text-emerald-700" : pct >= 50 ? "text-amber-700" : "text-red-600"}`}>{pct}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}

