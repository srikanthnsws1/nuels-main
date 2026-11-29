"use client";

import { addDoc, collection, deleteDoc, deleteField, doc, onSnapshot, query, serverTimestamp, setDoc, Timestamp, updateDoc, where } from "firebase/firestore";
import { useEffect, useState } from "react";
import { db } from "./firebase";

/**
 * Interviews: `interviews/{id}`.
 * - manual: an employee (the interviewer) takes it live on Google Meet, then records marks and feedback.
 * - auto: a mock interview on the website; the questions are fixed when it's assigned, the student
 *   answers them (typed or spoken), and the reviewer gives marks and feedback afterwards.
 */
export const DEFAULT_MEET_LINK = "https://meet.google.com/kyc-aakr-cvq";

export type InterviewMode = "manual" | "auto";
export type InterviewStatus = "scheduled" | "submitted" | "completed" | "cancelled";
export const ratingKeys = ["communication", "confidence", "knowledge", "presentation"] as const;
export type RatingKey = (typeof ratingKeys)[number];
export const ratingLabels: Record<RatingKey, string> = {
  communication: "Communication",
  confidence: "Confidence",
  knowledge: "Subject knowledge",
  presentation: "Presentation & body language",
};
export const results = ["Excellent", "Good", "Average", "Needs practice"] as const;
export type Feedback = {
  ratings: Record<RatingKey, number>;
  result: (typeof results)[number];
  comments: string;
  by: string;
  byName: string;
  at?: Timestamp;
};

export type Interview = {
  id: string;
  uid: string;
  studentName: string;
  memberId?: string;
  studyClass?: string;
  mode: InterviewMode;
  topic: string;
  setId?: string;
  questions?: string[];
  interviewerUid?: string;
  interviewerName?: string;
  startsAt: Timestamp;
  minutes: number;
  link?: string;
  note?: string;
  status: InterviewStatus;
  answers?: string[];
  answerSeconds?: number[];
  submittedAt?: Timestamp;
  feedback?: Feedback;
  createdAt?: Timestamp;
};

export type InterviewInput = {
  student: { uid: string; name: string; memberId?: string; studyClass?: string };
  mode: InterviewMode;
  topic: string;
  setId?: string;
  questions?: string[];
  interviewer?: { uid: string; name: string };
  startsAt: Date;
  minutes: number;
  link?: string;
  note?: string;
};

/** Average of the four ratings, out of 5 (one decimal). */
export const ratingAverage = (f?: Feedback) => (f ? Math.round((ratingKeys.reduce((s, k) => s + (f.ratings[k] ?? 0), 0) / ratingKeys.length) * 10) / 10 : 0);

/** A Meet link (or any https link) the student can open. */
export const isMeetLink = (url: string) => /^https:\/\/meet\.google\.com\/[a-z0-9-]+(\?.*)?$/i.test(url.trim()) || /^https:\/\/\S+$/.test(url.trim());

/** "upcoming" until 15 minutes before, "live" until the end (plus 30 minutes), then "ended". */
export function interviewPhase(iv: Pick<Interview, "startsAt" | "minutes">, now: number) {
  const start = iv.startsAt.toMillis();
  if (now < start - 15 * 60_000) return "upcoming" as const;
  if (now <= start + (iv.minutes + 30) * 60_000) return "live" as const;
  return "ended" as const;
}

function useInterviewQuery(field: "all" | "uid" | "interviewerUid", value?: string, enabled = true) {
  const [state, setState] = useState<{ key: string; rows: Interview[] | null; error: string }>({ key: "", rows: null, error: "" });
  const key = `${field}:${value ?? ""}:${enabled}`;
  useEffect(() => {
    if (!enabled || (field !== "all" && !value)) return;
    const q = field === "all" ? collection(db, "interviews") : query(collection(db, "interviews"), where(field, "==", value));
    return onSnapshot(
      q,
      (snap) => {
        const rows = snap.docs.map((d) => ({ id: d.id, ...d.data({ serverTimestamps: "estimate" }) }) as Interview);
        rows.sort((a, b) => a.startsAt.toMillis() - b.startsAt.toMillis());
        setState({ key, rows, error: "" });
      },
      () => setState({ key, rows: [], error: "Couldn't load interviews. Make sure the Firestore rules are deployed." }),
    );
  }, [field, value, enabled, key]);
  return state.key === key ? state : { rows: null, error: "" };
}

/** Admin / interview managers: every interview, soonest first. */
export const useAllInterviews = (enabled = true) => useInterviewQuery("all", undefined, enabled);
/** A student's own interviews. */
export const useMyInterviews = (uid?: string) => useInterviewQuery("uid", uid);
/** Interviews an employee takes or reviews. */
export const useAssignedInterviews = (uid?: string) => useInterviewQuery("interviewerUid", uid);

const clean = (s?: string, max = 500) => (s?.trim() ? s.trim().slice(0, max) : undefined);

/** The stored fields; empty optional ones are left out (create) or removed (update). */
function fieldsOf(i: InterviewInput, update: boolean) {
  const gone = update ? deleteField() : undefined;
  const f = {
    uid: i.student.uid,
    studentName: i.student.name,
    memberId: clean(i.student.memberId, 20) ?? gone,
    studyClass: clean(i.student.studyClass, 20) ?? gone,
    mode: i.mode,
    topic: clean(i.topic, 120) ?? (i.mode === "auto" ? "Mock interview" : "Interview"),
    setId: i.mode === "auto" && i.setId ? i.setId : gone,
    questions: i.mode === "auto" ? (i.questions ?? []) : gone,
    interviewerUid: i.interviewer?.uid ?? gone,
    interviewerName: i.interviewer?.name ?? gone,
    startsAt: Timestamp.fromDate(i.startsAt),
    minutes: Math.max(5, Math.min(240, Math.round(i.minutes) || 30)),
    link: i.mode === "manual" ? (clean(i.link, 300) ?? DEFAULT_MEET_LINK) : gone,
    note: clean(i.note) ?? gone,
  };
  return Object.fromEntries(Object.entries(f).filter(([, v]) => v !== undefined));
}

/** Admin: schedules a new interview. */
export function scheduleInterview(i: InterviewInput, by: string) {
  return addDoc(collection(db, "interviews"), { ...fieldsOf(i, false), status: "scheduled", createdBy: by, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
}

/** Admin: changes an interview's details (keeps answers and feedback). */
export function updateInterview(id: string, i: InterviewInput) {
  return updateDoc(doc(db, "interviews", id), { ...fieldsOf(i, true), updatedAt: serverTimestamp() });
}

export const setInterviewStatus = (id: string, status: InterviewStatus) => updateDoc(doc(db, "interviews", id), { status, updatedAt: serverTimestamp() });
export const deleteInterview = (id: string) => deleteDoc(doc(db, "interviews", id));

/** Student: hands in a mock interview's answers. */
export function submitAnswers(id: string, answers: string[], seconds: number[]) {
  return updateDoc(doc(db, "interviews", id), {
    answers: answers.map((a) => a.slice(0, 3000)),
    answerSeconds: seconds.map((s) => Math.max(0, Math.round(s))),
    submittedAt: serverTimestamp(),
    status: "submitted",
    updatedAt: serverTimestamp(),
  });
}

/** Interviewer / admin: saves marks and feedback, which completes the interview. */
export function saveFeedback(id: string, f: Omit<Feedback, "at">) {
  return updateDoc(doc(db, "interviews", id), {
    feedback: { ...f, comments: f.comments.trim().slice(0, 3000), at: serverTimestamp() },
    status: "completed",
    updatedAt: serverTimestamp(),
  });
}

// ---------------- Default Meet link: `settings/interviews` ----------------

const settingsRef = doc(db, "settings", "interviews");

/** The default Google Meet link for new interviews. */
export function useDefaultMeetLink() {
  const [link, setLink] = useState<string | null>(null);
  useEffect(
    () =>
      onSnapshot(
        settingsRef,
        (snap) => setLink((snap.data()?.meetLink as string | undefined) || DEFAULT_MEET_LINK),
        () => setLink(DEFAULT_MEET_LINK),
      ),
    [],
  );
  return link;
}
export const saveDefaultMeetLink = (meetLink: string) => setDoc(settingsRef, { meetLink: meetLink.trim() }, { merge: true });

/** Google Calendar "add event" link for an interview. */
export function interviewCalendarLink(iv: Pick<Interview, "topic" | "startsAt" | "minutes" | "link">) {
  const fmt = (ms: number) => new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const start = iv.startsAt.toMillis();
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: `Nuel Smart interview: ${iv.topic}`,
    dates: `${fmt(start)}/${fmt(start + iv.minutes * 60_000)}`,
    details: iv.link ? `Join on Google Meet: ${iv.link}` : "Mock interview on nuelsmart.com",
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}
