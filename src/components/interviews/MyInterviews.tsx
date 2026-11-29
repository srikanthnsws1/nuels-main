"use client";

import { useState } from "react";
import { BriefcaseIcon, PlayIcon } from "../icons";
import { Card, CardTitle, EmptyState } from "../dashboard/ui";
import { useNow } from "../learn/LiveSessions";
import { AnswersView, FeedbackDialog, FeedbackView, MeetTips, MockInterview, ModePill, StatusPill, StudentInterviewCard, whenOf } from "./InterviewParts";
import type { AppUser } from "@/lib/auth";
import { interviewPhase, useAssignedInterviews, useMyInterviews, type Interview } from "@/lib/interviews";

/** Upcoming first (soonest at the top), then past ones (newest first). */
function split(rows: Interview[], now: number) {
  const open = rows.filter((r) => r.status === "scheduled" || r.status === "submitted").filter((r) => r.status === "submitted" || r.mode === "auto" || interviewPhase(r, now) !== "ended");
  const done = rows.filter((r) => !open.includes(r) && r.status !== "cancelled").reverse();
  return { open, done };
}

/** Student: their interviews, with Join (Google Meet) or Start (mock interview), and feedback. */
export function MyInterviews({ user }: { user: AppUser }) {
  const { rows, error } = useMyInterviews(user.uid);
  const now = useNow();
  const [taking, setTaking] = useState<Interview | null>(null);
  const { open, done } = split(rows ?? [], now);
  return (
    <Card id="interviews">
      <CardTitle title="Interviews" />
      <p className="mt-1 text-sm text-slate-500">
        Interviews arranged by Nuel Smart: live ones on Google Meet with an interviewer, and mock interviews you take here on the website. Your marks and feedback appear below
        after each one.
      </p>
      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
      {rows === null ? (
        <p className="mt-6 text-sm text-slate-500">Loading…</p>
      ) : !open.length && !done.length ? (
        <EmptyState icon={BriefcaseIcon} title="No interviews yet">
          When Nuel Smart schedules an interview for you, it will appear here with the Google Meet link or a Start button.
        </EmptyState>
      ) : (
        <>
          {open.length > 0 && (
            <>
              <h3 className="mt-6 text-sm font-bold uppercase tracking-wider text-forest-600">Upcoming</h3>
              <ul className="mt-3 space-y-3">
                {open.map((iv) => (
                  <StudentInterviewCard key={iv.id} iv={iv} onStart={() => setTaking(iv)} />
                ))}
              </ul>
            </>
          )}
          {done.length > 0 && (
            <>
              <h3 className="mt-8 text-sm font-bold uppercase tracking-wider text-forest-600">Past interviews &amp; feedback</h3>
              <ul className="mt-3 space-y-3">
                {done.map((iv) => (
                  <StudentInterviewCard key={iv.id} iv={iv} onStart={() => undefined} />
                ))}
              </ul>
            </>
          )}
        </>
      )}
      {taking && <MockInterview iv={taking} onClose={() => setTaking(null)} />}
    </Card>
  );
}

/** How many of a student's interviews need them (live soon, or a mock interview to take). */
export function interviewsWaiting(rows: Interview[] | null, now: number) {
  return (rows ?? []).filter((r) => r.status === "scheduled" && (r.mode === "auto" ? now >= r.startsAt.toMillis() : interviewPhase(r, now) === "live")).length;
}

// ---------------- Interviewer (employee) ----------------

/** One interview in a staff list: who, when, Join, and Feedback. */
export function StaffInterviewRow({ iv, me, actions }: { iv: Interview; me: { uid: string; name: string }; actions?: React.ReactNode }) {
  const now = useNow();
  const [feedback, setFeedback] = useState(false);
  const [answers, setAnswers] = useState(false);
  const phase = interviewPhase(iv, now);
  return (
    <li className={`rounded-2xl border p-4 ${iv.status === "cancelled" ? "border-slate-100 opacity-60" : phase === "live" && iv.status === "scheduled" && iv.mode === "manual" ? "border-emerald-300 bg-emerald-50/40" : "border-forest-100"}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold text-forest-950">
            {iv.studentName}
            {iv.memberId && <span className="ml-2 font-mono text-xs font-semibold text-forest-700">{iv.memberId}</span>}
          </p>
          <p className="text-sm text-slate-600">
            {iv.topic} · {whenOf(iv, now)}
            {iv.interviewerName && <> · {iv.mode === "auto" ? "Reviewer" : "Interviewer"}: {iv.interviewerName}</>}
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            <ModePill iv={iv} />
            <StatusPill iv={iv} />
          </div>
          {iv.note && <p className="mt-1 text-sm text-slate-500">“{iv.note}”</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {iv.mode === "manual" && iv.link && iv.status === "scheduled" && (
            <a
              href={iv.link}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold ${phase === "live" ? "bg-emerald-600 text-white hover:bg-emerald-500" : "border border-forest-100 text-forest-800 hover:bg-forest-50"}`}
            >
              <PlayIcon className="h-4 w-4" /> Join Meet
            </a>
          )}
          {iv.mode === "auto" && iv.status !== "scheduled" && (
            <button type="button" onClick={() => setAnswers(!answers)} className="rounded-full border border-forest-100 px-4 py-2 text-sm font-semibold text-forest-800 hover:bg-forest-50">
              {answers ? "Hide answers" : "View answers"}
            </button>
          )}
          {iv.status !== "cancelled" && (
            <button type="button" onClick={() => setFeedback(true)} className="rounded-full bg-forest-700 px-4 py-2 text-sm font-semibold text-white hover:bg-forest-600">
              {iv.feedback ? "Edit feedback" : "Give feedback"}
            </button>
          )}
          {actions}
        </div>
      </div>
      {iv.mode === "manual" && iv.status === "scheduled" && phase !== "ended" && <MeetTips />}
      {answers && (
        <div className="mt-3">
          <AnswersView iv={iv} />
        </div>
      )}
      {iv.feedback && (
        <div className="mt-3">
          <FeedbackView f={iv.feedback} />
        </div>
      )}
      {feedback && <FeedbackDialog iv={iv} me={me} onClose={() => setFeedback(false)} />}
    </li>
  );
}

/** Employee: interviews they take (live) or review (mock), with Join and Feedback. */
export function AssignedInterviews({ user }: { user: AppUser }) {
  const { rows, error } = useAssignedInterviews(user.uid);
  const now = useNow();
  const { open, done } = split(rows ?? [], now);
  const me = { uid: user.uid, name: user.name };
  return (
    <Card id="my-interviews">
      <CardTitle title="My interviews" />
      <p className="mt-1 text-sm text-slate-500">Interviews you take on Google Meet or review on the website. After each one, give marks and feedback; the student sees them.</p>
      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
      {rows === null ? (
        <p className="mt-6 text-sm text-slate-500">Loading…</p>
      ) : !open.length && !done.length ? (
        <EmptyState icon={BriefcaseIcon} title="No interviews assigned to you" />
      ) : (
        <>
          {open.length > 0 && (
            <ul className="mt-5 space-y-3">
              {open.map((iv) => (
                <StaffInterviewRow key={iv.id} iv={iv} me={me} />
              ))}
            </ul>
          )}
          {done.length > 0 && (
            <>
              <h3 className="mt-8 text-sm font-bold uppercase tracking-wider text-forest-600">Past</h3>
              <ul className="mt-3 space-y-3">
                {done.map((iv) => (
                  <StaffInterviewRow key={iv.id} iv={iv} me={me} />
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </Card>
  );
}
