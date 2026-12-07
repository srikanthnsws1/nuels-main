"use client";

import { useState } from "react";
import { CheckIcon, ClockIcon } from "../icons";
import { Card, CardTitle } from "./ui";
import type { AppUser } from "@/lib/auth";
import { checkIn, checkOut, statusOf, useMyAttendance, useMyAttendanceToday } from "@/lib/attendance";
import { istDay } from "@/data/dailyQuiz";

const time = (t?: { toDate: () => Date }) => (t ? t.toDate().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }) : "—");

/** Employees and tutors: today's check in / check out, and this month's days present. */
export default function AttendanceCard({ user }: { user: AppUser }) {
  const today = useMyAttendanceToday(user.uid);
  const day = istDay();
  const monthStart = day - (new Date(Date.now() + 19800000).getUTCDate() - 1);
  const month = useMyAttendance(user.uid, monthStart, day);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const present = month?.filter((r) => statusOf(r) === "present").length;

  const run = async (job: () => Promise<unknown>) => {
    setBusy(true);
    setError("");
    try {
      await job();
    } catch (err) {
      console.error("Attendance", err);
      setError("Couldn't save. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card id="attendance">
      <CardTitle title="Today's attendance" />
      <div className="mt-4 grid gap-3 sm:grid-cols-4">
        {[
          ["First seen", time(today?.firstSeen)],
          ["Checked in", time(today?.checkIn)],
          ["Checked out", time(today?.checkOut)],
          ["Present this month", present === undefined ? "—" : `${present} day${present === 1 ? "" : "s"}`],
        ].map(([k, v]) => (
          <div key={k} className="rounded-2xl bg-forest-50/70 px-4 py-3">
            <p className="text-xs text-slate-500">{k}</p>
            <p className="mt-0.5 font-bold text-forest-950">{v}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {!today?.checkIn ? (
          <button
            type="button"
            disabled={busy || !today}
            onClick={() => run(() => checkIn(user.uid))}
            className="inline-flex items-center gap-2 rounded-full bg-forest-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-forest-600 disabled:opacity-60"
          >
            <ClockIcon className="h-4 w-4" /> Check in
          </button>
        ) : !today.checkOut ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => run(() => checkOut(user.uid))}
            className="inline-flex items-center gap-2 rounded-full border-2 border-forest-700 px-6 py-2 text-sm font-semibold text-forest-700 hover:bg-forest-50 disabled:opacity-60"
          >
            <ClockIcon className="h-4 w-4" /> Check out
          </button>
        ) : (
          <p className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700">
            <CheckIcon className="h-4 w-4" /> Done for today
          </p>
        )}
        {today?.mark && <span className="text-xs text-slate-500">Marked {today.mark} by {today.markedByName ?? "admin"}</span>}
        {error && <p className="text-sm font-medium text-red-600">{error}</p>}
      </div>
    </Card>
  );
}
