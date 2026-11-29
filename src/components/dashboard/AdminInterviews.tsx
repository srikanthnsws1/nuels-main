"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { BriefcaseIcon } from "../icons";
import { StaffInterviewRow } from "../interviews/MyInterviews";
import { Card, CardTitle, EmptyState, SearchBox, matchesSearch } from "./ui";
import { useNow } from "../learn/LiveSessions";
import { defaultSetFor, interviewSets, pickQuestions, setById } from "@/data/interviewQuestions";
import { studyClassById } from "@/data/dailyQuiz";
import type { AppUser } from "@/lib/auth";
import {
  DEFAULT_MEET_LINK,
  deleteInterview,
  interviewPhase,
  isMeetLink,
  saveDefaultMeetLink,
  scheduleInterview,
  setInterviewStatus,
  updateInterview,
  useAllInterviews,
  useDefaultMeetLink,
  type Interview,
  type InterviewMode,
} from "@/lib/interviews";

export type Person = { uid: string; name: string; role: string; memberId?: string; email?: string; studyClass?: string; designation?: string; status?: string };

const input = "w-full rounded-2xl border border-forest-100 bg-white px-3.5 py-2.5 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-forest-300";
const label = "block text-xs font-semibold text-slate-600";
const pad = (n: number) => String(n).padStart(2, "0");
const dateISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const timeISO = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

/** Default Google Meet link for new interviews, changeable by the admin. */
function MeetLinkSetting() {
  const link = useDefaultMeetLink();
  const [value, setValue] = useState("");
  const [msg, setMsg] = useState("");
  useEffect(() => {
    if (link) setValue(link);
  }, [link]);
  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!isMeetLink(value)) return setMsg("Enter a full link starting with https://meet.google.com/");
    try {
      await saveDefaultMeetLink(value);
      setMsg("Default Meet link saved. New interviews use it; existing ones keep their own link.");
    } catch {
      setMsg("Couldn't save. Check your connection and that the Firestore rules are deployed.");
    }
  };
  return (
    <form onSubmit={save} className="mt-4 rounded-2xl bg-forest-50/60 p-4">
      <p className="text-sm font-semibold text-forest-950">Default Google Meet link</p>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
        <input value={value} onChange={(e) => setValue(e.target.value)} placeholder={DEFAULT_MEET_LINK} aria-label="Default Google Meet link" className={`${input} font-mono`} />
        <button type="submit" disabled={!link || value.trim() === link} className="shrink-0 rounded-full bg-forest-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-600 disabled:opacity-50">
          Save link
        </button>
        <a href={value || DEFAULT_MEET_LINK} target="_blank" rel="noopener noreferrer" className="shrink-0 rounded-full px-4 py-2.5 text-center text-sm font-semibold text-forest-700 hover:bg-forest-100">
          Test link
        </a>
      </div>
      {msg && <p className="mt-2 text-sm text-forest-700">{msg}</p>}
    </form>
  );
}

/** Schedule a new interview, or edit one. */
function ScheduleForm({ me, people, editing, onDone }: { me: AppUser; people: Person[]; editing: Interview | null; onDone: () => void }) {
  const defaultLink = useDefaultMeetLink();
  const students = people.filter((p) => p.role === "student" && p.status !== "removed");
  const staff = people.filter((p) => (p.role === "employee" || p.role === "admin") && p.status !== "removed" && p.status !== "inactive");
  const tomorrow = new Date(Date.now() + 86_400_000);
  tomorrow.setHours(10, 0, 0, 0);

  const [find, setFind] = useState("");
  const [studentUid, setStudentUid] = useState("");
  const [mode, setMode] = useState<InterviewMode>("manual");
  const [topic, setTopic] = useState("");
  const [setId, setSetId] = useState("hr");
  const [count, setCount] = useState(8);
  const [interviewerUid, setInterviewerUid] = useState("");
  const [date, setDate] = useState(dateISO(tomorrow));
  const [time, setTime] = useState("10:00");
  const [minutes, setMinutes] = useState(30);
  const [link, setLink] = useState("");
  // Follows the default Meet link until the admin types a different one.
  const [linkEdited, setLinkEdited] = useState(false);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!editing) {
      setLinkEdited(false);
      return;
    }
    const at = editing.startsAt.toDate();
    setStudentUid(editing.uid);
    setMode(editing.mode);
    setTopic(editing.topic);
    setSetId(editing.setId ?? "hr");
    setCount(editing.questions?.length ?? 8);
    setInterviewerUid(editing.interviewerUid ?? "");
    setDate(dateISO(at));
    setTime(timeISO(at));
    setMinutes(editing.minutes);
    setLink(editing.link ?? "");
    setLinkEdited(true);
    setNote(editing.note ?? "");
    setMsg("");
  }, [editing]);
  useEffect(() => {
    if (defaultLink && !editing && !linkEdited) setLink(defaultLink);
  }, [defaultLink, editing, linkEdited]);

  const student = students.find((s) => s.uid === studentUid) ?? (editing ? { uid: editing.uid, name: editing.studentName, memberId: editing.memberId, studyClass: editing.studyClass, role: "student" } : undefined);
  const matches = students.filter((s) => matchesSearch(find, s.name, s.memberId, s.email)).slice(0, 50);
  const pickStudent = (uid: string) => {
    setStudentUid(uid);
    const s = students.find((x) => x.uid === uid);
    if (s && !editing) setSetId(defaultSetFor(s.studyClass));
  };
  const setSize = setById(setId)?.questions.length ?? 10;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setMsg("");
    if (!student) return setMsg("Choose the student.");
    const startsAt = new Date(`${date}T${time}`);
    if (Number.isNaN(startsAt.getTime())) return setMsg("Choose a valid date and time.");
    if (mode === "manual" && !isMeetLink(link)) return setMsg("Enter the Google Meet link (https://meet.google.com/...).");
    if (mode === "manual" && !interviewerUid) return setMsg("Choose who takes the interview.");
    const interviewer = staff.find((s) => s.uid === interviewerUid);
    // Keep a mock interview's questions when editing, unless the question set or count changed.
    const keep = editing?.mode === "auto" && editing.setId === setId && editing.questions?.length === count;
    const questions = mode === "auto" ? (keep ? editing!.questions : pickQuestions(setId, count)) : undefined;
    const data = {
      student: { uid: student.uid, name: student.name, memberId: student.memberId, studyClass: student.studyClass },
      mode,
      topic: topic.trim() || (mode === "auto" ? `Mock interview: ${setById(setId)?.label}` : "Interview"),
      setId,
      questions,
      interviewer: interviewer ? { uid: interviewer.uid, name: interviewer.name } : undefined,
      startsAt,
      minutes,
      link,
      note,
    };
    setBusy(true);
    try {
      if (editing) await updateInterview(editing.id, data);
      else await scheduleInterview(data, me.uid);
      setMsg(editing ? "Interview updated." : `Interview scheduled for ${student.name}. They'll see it in their dashboard under Interviews.`);
      if (!editing) {
        setStudentUid("");
        setFind("");
        setTopic("");
        setNote("");
        setLinkEdited(false);
        if (defaultLink) setLink(defaultLink);
      }
      onDone();
    } catch {
      setMsg("Couldn't save the interview. Check your connection and that the Firestore rules are deployed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="mt-5 rounded-2xl border border-forest-100 p-4">
      <p className="font-semibold text-forest-950">{editing ? `Edit interview: ${editing.studentName}` : "Schedule an interview"}</p>
      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        <div>
          <span className={label}>Student *</span>
          {editing ? (
            <p className="mt-1 rounded-2xl bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-forest-950">
              {editing.studentName} {editing.memberId && <span className="font-mono text-xs text-forest-700">{editing.memberId}</span>}
            </p>
          ) : (
            <div className="mt-1 flex gap-2">
              <input value={find} onChange={(e) => setFind(e.target.value)} placeholder="Search name or ID" aria-label="Search students" className={`${input} w-40 shrink-0`} />
              <select value={studentUid} onChange={(e) => pickStudent(e.target.value)} aria-label="Student" className={input}>
                <option value="">{matches.length ? `Choose (${matches.length}${matches.length === 50 ? "+" : ""})` : "No match"}</option>
                {matches.map((s) => (
                  <option key={s.uid} value={s.uid}>
                    {s.name} {s.memberId ? `· ${s.memberId}` : ""} {studyClassById(s.studyClass) ? `· ${studyClassById(s.studyClass)!.label}` : ""}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
        <div>
          <span className={label}>Type *</span>
          <div className="mt-1 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Interview type">
            {(
              [
                ["manual", "Live on Google Meet", "An employee interviews the student"],
                ["auto", "Mock interview", "Auto questions on the website"],
              ] as const
            ).map(([id, title, sub]) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={mode === id}
                onClick={() => setMode(id)}
                className={`rounded-2xl border px-3 py-2 text-left text-sm ${mode === id ? "border-forest-600 bg-forest-50 ring-1 ring-forest-600" : "border-forest-100 hover:bg-slate-50"}`}
              >
                <span className="block font-semibold text-forest-950">{title}</span>
                <span className="block text-xs text-slate-500">{sub}</span>
              </button>
            ))}
          </div>
        </div>
        {mode === "auto" && (
          <div className="grid grid-cols-[1fr_120px] gap-2">
            <label className={label}>
              Question set
              <select value={setId} onChange={(e) => setSetId(e.target.value)} className={`${input} mt-1`}>
                {interviewSets.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label} ({s.questions.length})
                  </option>
                ))}
              </select>
            </label>
            <label className={label}>
              Questions
              <input type="number" min={1} max={setSize} value={count} onChange={(e) => setCount(Math.max(1, Math.min(setSize, Number(e.target.value) || 1)))} className={`${input} mt-1`} />
            </label>
          </div>
        )}
        <label className={label}>
          Topic / role
          <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder={mode === "auto" ? "e.g. Class 10 practice interview" : "e.g. Python developer, Navodaya admission"} className={`${input} mt-1`} />
        </label>
        <label className={label}>
          {mode === "auto" ? "Reviewer (gives marks & feedback)" : "Interviewer *"}
          <select value={interviewerUid} onChange={(e) => setInterviewerUid(e.target.value)} className={`${input} mt-1`}>
            <option value="">{mode === "auto" ? "Admin reviews it" : "Choose employee"}</option>
            {staff.map((s) => (
              <option key={s.uid} value={s.uid}>
                {s.name} · {s.role === "admin" ? "Admin" : s.designation || "Employee"}
              </option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-3 gap-2">
          <label className={label}>
            {mode === "auto" ? "Opens on" : "Date"}
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={`${input} mt-1`} />
          </label>
          <label className={label}>
            Time
            <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className={`${input} mt-1`} />
          </label>
          <label className={label}>
            Minutes
            <input type="number" min={5} max={240} step={5} value={minutes} onChange={(e) => setMinutes(Number(e.target.value) || 30)} className={`${input} mt-1`} />
          </label>
        </div>
        {mode === "manual" && (
          <label className={label}>
            Google Meet link *
            <input value={link} onChange={(e) => (setLink(e.target.value), setLinkEdited(true))} placeholder={DEFAULT_MEET_LINK} className={`${input} mt-1 font-mono`} />
          </label>
        )}
        <label className={`${label} lg:col-span-2`}>
          Note for the student (optional)
          <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} placeholder="e.g. Keep your resume ready. Wear formal clothes." className={`${input} mt-1`} />
        </label>
      </div>
      {msg && <p className="mt-3 text-sm font-medium text-forest-700">{msg}</p>}
      <div className="mt-4 flex justify-end gap-2">
        {editing && (
          <button type="button" onClick={onDone} className="rounded-full px-4 py-2.5 text-sm font-semibold text-slate-500">
            Cancel
          </button>
        )}
        <button type="submit" disabled={busy} className="rounded-full bg-forest-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-600 disabled:opacity-60">
          {busy ? "Saving…" : editing ? "Save changes" : "Schedule interview"}
        </button>
      </div>
    </form>
  );
}

type Filter = "upcoming" | "review" | "completed" | "cancelled" | "all";

/** Admin (or employees with "Interviews" access): schedule, track and give feedback on interviews. */
export default function AdminInterviews({ me, people }: { me: AppUser; people: Person[] | null }) {
  const { rows, error } = useAllInterviews();
  const now = useNow();
  const [editing, setEditing] = useState<Interview | null>(null);
  const [filter, setFilter] = useState<Filter>("upcoming");
  const [search, setSearch] = useState("");
  const all = useMemo(() => rows ?? [], [rows]);

  const needsReview = (r: Interview) => r.status === "submitted" || (r.status === "scheduled" && r.mode === "manual" && interviewPhase(r, now) === "ended");
  const buckets: Record<Filter, Interview[]> = {
    upcoming: all.filter((r) => r.status === "scheduled" && !needsReview(r)),
    review: all.filter(needsReview),
    completed: [...all.filter((r) => r.status === "completed")].reverse(),
    cancelled: all.filter((r) => r.status === "cancelled"),
    all: [...all].reverse(),
  };
  const shown = buckets[filter].filter((r) => matchesSearch(search, r.studentName, r.memberId, r.topic, r.interviewerName));
  const chips: [Filter, string][] = [
    ["upcoming", "Upcoming"],
    ["review", "Needs feedback"],
    ["completed", "Completed"],
    ["cancelled", "Cancelled"],
    ["all", "All"],
  ];

  return (
    <Card id="interviews-admin">
      <CardTitle title="Interviews" />
      <p className="mt-1 text-sm text-slate-500">
        Schedule live interviews on Google Meet (an employee interviews the student; camera, screen sharing and chat happen in Meet) or mock interviews the student takes on the
        website. Afterwards, the interviewer gives marks and feedback.
      </p>
      <MeetLinkSetting />
      <ScheduleForm me={me} people={people ?? []} editing={editing} onDone={() => setEditing(null)} />

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {chips.map(([id, text]) => (
            <button
              key={id}
              type="button"
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${
                filter === id ? (id === "review" ? "bg-amber-500 text-white" : "bg-forest-700 text-white") : "border border-forest-100 text-slate-600 hover:bg-forest-50"
              }`}
            >
              {text} ({buckets[id].length})
            </button>
          ))}
        </div>
        <SearchBox value={search} onChange={setSearch} placeholder="Search student, topic, interviewer" className="sm:w-64" />
      </div>
      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
      {rows === null ? (
        <p className="mt-6 text-sm text-slate-500">Loading…</p>
      ) : shown.length === 0 ? (
        <EmptyState icon={BriefcaseIcon} title={all.length ? "No interviews here" : "No interviews yet"} />
      ) : (
        <ul className="mt-5 space-y-3">
          {shown.map((iv) => (
            <StaffInterviewRow
              key={iv.id}
              iv={iv}
              me={{ uid: me.uid, name: me.name }}
              actions={
                <>
                  {iv.status !== "completed" && iv.status !== "cancelled" && (
                    <button
                      type="button"
                      onClick={() => (setEditing(iv), document.getElementById("interviews-admin")?.scrollIntoView({ behavior: "smooth" }))}
                      className="rounded-full px-3 py-2 text-sm font-semibold text-forest-700 hover:bg-forest-50"
                    >
                      Edit
                    </button>
                  )}
                  {iv.status === "cancelled" ? (
                    <button type="button" onClick={() => setInterviewStatus(iv.id, "scheduled")} className="rounded-full px-3 py-2 text-sm font-semibold text-forest-700 hover:bg-forest-50">
                      Restore
                    </button>
                  ) : (
                    iv.status === "scheduled" && (
                      <button
                        type="button"
                        onClick={() => window.confirm(`Cancel ${iv.studentName}'s interview?`) && setInterviewStatus(iv.id, "cancelled")}
                        className="rounded-full px-3 py-2 text-sm font-semibold text-amber-700 hover:bg-amber-50"
                      >
                        Cancel
                      </button>
                    )
                  )}
                  <button
                    type="button"
                    onClick={() => window.confirm(`Delete ${iv.studentName}'s interview "${iv.topic}" for good?`) && deleteInterview(iv.id)}
                    className="rounded-full px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                  >
                    Delete
                  </button>
                </>
              }
            />
          ))}
        </ul>
      )}
    </Card>
  );
}
