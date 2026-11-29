"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CalendarIcon, CameraIcon, CheckIcon, ClockIcon, PlayIcon } from "../icons";
import Dialog from "../dashboard/Dialog";
import { sessionWhen, useNow } from "../learn/LiveSessions";
import { setById } from "@/data/interviewQuestions";
import {
  interviewCalendarLink,
  interviewPhase,
  ratingAverage,
  ratingKeys,
  ratingLabels,
  results,
  saveFeedback,
  submitAnswers,
  type Feedback,
  type Interview,
} from "@/lib/interviews";

export const whenOf = (iv: Interview, now?: number) => sessionWhen({ startsAt: iv.startsAt.toMillis(), minutes: iv.minutes }, now);

const statusStyle: Record<Interview["status"], string> = {
  scheduled: "bg-blue-50 text-blue-700",
  submitted: "bg-amber-50 text-amber-700",
  completed: "bg-emerald-50 text-emerald-700",
  cancelled: "bg-slate-100 text-slate-500",
};
const statusText: Record<Interview["status"], string> = { scheduled: "Scheduled", submitted: "Answers in · awaiting review", completed: "Completed", cancelled: "Cancelled" };

export function StatusPill({ iv }: { iv: Interview }) {
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusStyle[iv.status]}`}>{statusText[iv.status]}</span>;
}
export function ModePill({ iv }: { iv: Interview }) {
  return iv.mode === "manual" ? (
    <span className="rounded-full bg-forest-50 px-2.5 py-0.5 text-xs font-semibold text-forest-800">Live · Google Meet</span>
  ) : (
    <span className="rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-semibold text-violet-700">Mock interview · on the website</span>
  );
}

/** What the student should have ready in Google Meet. */
export function MeetTips() {
  return (
    <ul className="mt-2 grid gap-1 text-xs text-slate-600 sm:grid-cols-3">
      <li>📷 Allow your <strong>camera</strong> and <strong>microphone</strong> when Meet asks.</li>
      <li>🖥️ To show your screen, click <strong>Present now / Share screen</strong> in Meet.</li>
      <li>💬 Use the <strong>chat</strong> icon in Meet to send messages or links.</li>
    </ul>
  );
}

// ---------------- Feedback ----------------

export function FeedbackView({ f }: { f: Feedback }) {
  return (
    <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-bold text-forest-950">Result: {f.result}</span>
        <span className="rounded-full bg-forest-700 px-2.5 py-0.5 text-xs font-bold text-white">{ratingAverage(f)} / 5</span>
        <span className="text-xs text-slate-500">by {f.byName}</span>
      </div>
      <dl className="mt-3 grid gap-2 sm:grid-cols-2">
        {ratingKeys.map((k) => (
          <div key={k} className="flex items-center justify-between gap-3 text-sm">
            <dt className="text-slate-600">{ratingLabels[k]}</dt>
            <dd aria-label={`${f.ratings[k]} out of 5`} className="font-semibold tracking-widest text-amber-500">
              {"★".repeat(f.ratings[k])}
              <span className="text-slate-200">{"★".repeat(5 - f.ratings[k])}</span>
            </dd>
          </div>
        ))}
      </dl>
      {f.comments && <p className="mt-3 whitespace-pre-line text-sm text-slate-700">{f.comments}</p>}
    </div>
  );
}

/** Questions and the student's answers, for a mock interview. */
export function AnswersView({ iv }: { iv: Interview }) {
  if (iv.mode !== "auto" || !iv.questions?.length) return null;
  return (
    <ol className="space-y-3">
      {iv.questions.map((q, i) => (
        <li key={i} className="rounded-2xl border border-forest-100 p-3">
          <p className="text-sm font-semibold text-forest-950">
            {i + 1}. {q}
          </p>
          <p className="mt-1.5 whitespace-pre-line text-sm text-slate-700">{iv.answers?.[i]?.trim() || <span className="italic text-slate-400">No answer</span>}</p>
          {iv.answerSeconds?.[i] !== undefined && <p className="mt-1 text-xs text-slate-400">{Math.round(iv.answerSeconds[i])} s on this question</p>}
        </li>
      ))}
    </ol>
  );
}

/** Interviewer / admin: marks (1–5 on four areas), an overall result and comments. */
export function FeedbackDialog({ iv, me, onClose }: { iv: Interview; me: { uid: string; name: string }; onClose: () => void }) {
  const [ratings, setRatings] = useState<Feedback["ratings"]>(iv.feedback?.ratings ?? { communication: 3, confidence: 3, knowledge: 3, presentation: 3 });
  const [result, setResult] = useState<Feedback["result"]>(iv.feedback?.result ?? "Good");
  const [comments, setComments] = useState(iv.feedback?.comments ?? "");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    try {
      await saveFeedback(iv.id, { ratings, result, comments, by: me.uid, byName: me.name });
      onClose();
    } catch {
      setMsg("Couldn't save the feedback. Check your connection and try again.");
      setBusy(false);
    }
  };
  return (
    <Dialog title={`Feedback: ${iv.studentName}`} onClose={onClose} wide>
      <p className="text-sm text-slate-500">
        {iv.topic} · {whenOf(iv)}
      </p>
      {iv.mode === "auto" && (
        <div className="mt-4">
          {iv.status === "scheduled" ? <p className="rounded-2xl bg-amber-50 p-3 text-sm text-amber-800">The student hasn&apos;t submitted answers yet.</p> : <AnswersView iv={iv} />}
        </div>
      )}
      <form onSubmit={submit} className="mt-5 space-y-4">
        {ratingKeys.map((k) => (
          <fieldset key={k} className="flex flex-wrap items-center justify-between gap-2">
            <legend className="sr-only">{ratingLabels[k]}</legend>
            <span className="text-sm font-medium text-forest-900">{ratingLabels[k]}</span>
            <span className="flex gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-pressed={ratings[k] === n}
                  aria-label={`${ratingLabels[k]}: ${n} out of 5`}
                  onClick={() => setRatings({ ...ratings, [k]: n })}
                  className={`h-9 w-9 rounded-full text-sm font-bold transition ${ratings[k] >= n ? "bg-amber-400 text-white" : "bg-slate-100 text-slate-400 hover:bg-slate-200"}`}
                >
                  {n}
                </button>
              ))}
            </span>
          </fieldset>
        ))}
        <label className="block text-sm font-medium text-forest-900">
          Overall result
          <select value={result} onChange={(e) => setResult(e.target.value as Feedback["result"])} className="mt-1 w-full rounded-2xl border border-forest-100 bg-white px-3.5 py-2.5 text-sm">
            {results.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium text-forest-900">
          Comments for the student
          <textarea
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            rows={4}
            maxLength={3000}
            placeholder="What went well, and what to practise next."
            className="mt-1 w-full rounded-2xl border border-forest-100 bg-white px-3.5 py-2.5 text-sm"
          />
        </label>
        {msg && <p className="text-sm font-medium text-red-600">{msg}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-full px-4 py-2.5 text-sm font-semibold text-slate-500">
            Cancel
          </button>
          <button type="submit" disabled={busy} className="rounded-full bg-forest-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-600 disabled:opacity-60">
            {busy ? "Saving…" : "Save feedback"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}

// ---------------- Mock interview (student) ----------------

type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
};
const speechApi = () =>
  typeof window === "undefined" ? undefined : ((window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition }).SpeechRecognition ??
    (window as unknown as { webkitSpeechRecognition?: new () => Recognition }).webkitSpeechRecognition);

const draftKey = (id: string) => `nuels.interview.${id}`;

/**
 * The student's mock interview: one question at a time with a timer, the camera as a mirror
 * (nothing is recorded or uploaded), and answers typed or spoken (speech-to-text in the browser).
 */
export function MockInterview({ iv, onClose }: { iv: Interview; onClose: () => void }) {
  const questions = iv.questions ?? [];
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(draftKey(iv.id)) ?? "null");
      if (Array.isArray(saved?.answers) && saved.answers.length === questions.length) return saved.answers;
    } catch {
      /* no draft */
    }
    return questions.map(() => "");
  });
  const [seconds, setSeconds] = useState<number[]>(() => questions.map(() => 0));
  const [camera, setCamera] = useState<"off" | "on" | "blocked">("off");
  const [listening, setListening] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const recog = useRef<Recognition | null>(null);
  const canSpeak = !!speechApi();

  // Time on the current question.
  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => s.map((v, i) => (i === index ? v + 1 : v))), 1000);
    return () => clearInterval(t);
  }, [index]);
  useEffect(() => {
    try {
      localStorage.setItem(draftKey(iv.id), JSON.stringify({ answers }));
    } catch {
      /* private mode */
    }
  }, [answers, iv.id]);
  useEffect(
    () => () => {
      stream.current?.getTracks().forEach((t) => t.stop());
      recog.current?.stop();
    },
    [],
  );

  const startCamera = async () => {
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
      if (video.current) video.current.srcObject = stream.current;
      setCamera("on");
    } catch {
      setCamera("blocked");
    }
  };
  const stopCamera = () => {
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    setCamera("off");
  };

  const toggleSpeech = () => {
    if (listening) {
      recog.current?.stop();
      return;
    }
    const Api = speechApi();
    if (!Api) return;
    const r = new Api();
    r.lang = "en-IN";
    r.continuous = true;
    r.interimResults = false;
    const at = index;
    r.onresult = (e) => {
      let text = "";
      for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) text += e.results[i][0].transcript;
      if (text.trim()) setAnswers((a) => a.map((v, i) => (i === at ? `${v}${v && !v.endsWith(" ") ? " " : ""}${text.trim()}` : v)));
    };
    r.onend = () => setListening(false);
    r.onerror = () => {
      setListening(false);
      setMsg("Couldn't use the microphone. Allow it in the browser, or type your answer.");
    };
    recog.current = r;
    setMsg("");
    r.start();
    setListening(true);
  };

  const go = (to: number) => {
    recog.current?.stop();
    setIndex(to);
  };

  const submit = async () => {
    recog.current?.stop();
    const empty = answers.filter((a) => !a.trim()).length;
    if (!window.confirm(empty ? `${empty} question${empty === 1 ? " is" : "s are"} unanswered. Submit anyway?` : "Submit your answers? You can't change them afterwards.")) return;
    setBusy(true);
    try {
      await submitAnswers(iv.id, answers, seconds);
      try {
        localStorage.removeItem(draftKey(iv.id));
      } catch {
        /* ignore */
      }
      stopCamera();
      onClose();
    } catch {
      setMsg("Couldn't submit. Check your connection and try again; your answers are saved on this device.");
      setBusy(false);
    }
  };

  const q = questions[index];
  const sec = seconds[index] ?? 0;
  return (
    <div className="fixed inset-0 z-[80] overflow-y-auto bg-forest-950/90 p-3 sm:p-6" role="dialog" aria-modal="true" aria-label="Mock interview">
      <div className="mx-auto max-w-4xl rounded-3xl bg-white p-5 shadow-2xl sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wider text-violet-700">
            Mock interview · {setById(iv.setId)?.label ?? iv.topic}
          </p>
          <button type="button" onClick={() => (stopCamera(), onClose())} className="text-sm font-semibold text-slate-500 hover:text-slate-800">
            Save &amp; close
          </button>
        </div>
        <div className="mt-4 grid gap-5 md:grid-cols-[1fr_260px]">
          <div>
            <div className="flex items-center justify-between text-sm text-slate-500">
              <span>
                Question {index + 1} of {questions.length}
              </span>
              <span className={`inline-flex items-center gap-1 font-mono ${sec > 120 ? "text-red-600" : ""}`}>
                <ClockIcon className="h-4 w-4" /> {Math.floor(sec / 60)}:{String(sec % 60).padStart(2, "0")}
              </span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-violet-500 transition-all" style={{ width: `${((index + 1) / questions.length) * 100}%` }} />
            </div>
            <h2 className="mt-4 text-xl font-bold text-forest-950">{q}</h2>
            <p className="mt-1 text-xs text-slate-500">Aim for 1–2 minutes. Speak or type as you would answer an interviewer.</p>
            <textarea
              value={answers[index] ?? ""}
              onChange={(e) => setAnswers(answers.map((v, i) => (i === index ? e.target.value : v)))}
              rows={7}
              maxLength={3000}
              aria-label={`Your answer to question ${index + 1}`}
              placeholder={canSpeak ? "Type your answer, or press “Speak” and talk." : "Type your answer."}
              className="mt-3 w-full rounded-2xl border border-forest-100 px-4 py-3 text-sm outline-none focus:border-violet-300"
            />
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {canSpeak && (
                <button
                  type="button"
                  onClick={toggleSpeech}
                  aria-pressed={listening}
                  className={`rounded-full px-4 py-2 text-sm font-semibold ${listening ? "animate-pulse bg-red-600 text-white" : "border border-forest-100 text-forest-800 hover:bg-forest-50"}`}
                >
                  {listening ? "● Listening… tap to stop" : "🎤 Speak"}
                </button>
              )}
              <span className="ml-auto flex gap-2">
                <button type="button" disabled={index === 0} onClick={() => go(index - 1)} className="rounded-full px-4 py-2 text-sm font-semibold text-slate-600 disabled:opacity-40">
                  Back
                </button>
                {index < questions.length - 1 ? (
                  <button type="button" onClick={() => go(index + 1)} className="rounded-full bg-forest-700 px-5 py-2 text-sm font-semibold text-white hover:bg-forest-600">
                    Next question
                  </button>
                ) : (
                  <button type="button" onClick={submit} disabled={busy} className="rounded-full bg-violet-600 px-5 py-2 text-sm font-semibold text-white hover:bg-violet-500 disabled:opacity-60">
                    {busy ? "Submitting…" : "Submit answers"}
                  </button>
                )}
              </span>
            </div>
            {msg && <p className="mt-3 text-sm font-medium text-red-600">{msg}</p>}
            <div className="mt-4 flex flex-wrap gap-1.5" aria-label="Questions">
              {questions.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => go(i)}
                  aria-current={i === index}
                  aria-label={`Question ${i + 1}${answers[i]?.trim() ? ", answered" : ""}`}
                  className={`h-8 w-8 rounded-full text-xs font-bold ${i === index ? "bg-violet-600 text-white" : answers[i]?.trim() ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-500"}`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </div>
          <aside className="rounded-2xl bg-slate-50 p-3">
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-slate-900">
              <video ref={video} autoPlay playsInline muted className={`h-full w-full -scale-x-100 object-cover ${camera === "on" ? "" : "hidden"}`} />
              {camera !== "on" && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-3 text-center text-xs text-slate-300">
                  <CameraIcon className="h-8 w-8" />
                  {camera === "blocked" ? "Camera blocked. Allow it in the browser's address bar, then try again." : "Practise eye contact and posture with your camera."}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={camera === "on" ? stopCamera : startCamera}
              className="mt-2 w-full rounded-full border border-forest-100 bg-white px-3 py-2 text-sm font-semibold text-forest-800 hover:bg-forest-50"
            >
              {camera === "on" ? "Turn camera off" : "Turn camera on"}
            </button>
            <p className="mt-2 text-[11px] leading-snug text-slate-500">Your video stays on this device; it isn&apos;t recorded or uploaded. Only your written answers are sent.</p>
          </aside>
        </div>
      </div>
    </div>
  );
}

// ---------------- One interview, as the student sees it ----------------

export function StudentInterviewCard({ iv, onStart }: { iv: Interview; onStart: () => void }) {
  const now = useNow();
  const phase = interviewPhase(iv, now);
  const canTake = iv.mode === "auto" && iv.status === "scheduled" && now >= iv.startsAt.toMillis();
  return (
    <li className={`rounded-2xl border p-4 ${phase === "live" && iv.status === "scheduled" ? "border-emerald-300 bg-emerald-50/50" : "border-forest-100"}`}>
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="font-semibold text-forest-950">{iv.topic}</h3>
        <ModePill iv={iv} />
        <StatusPill iv={iv} />
      </div>
      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600">
        <span className="inline-flex items-center gap-1">
          <CalendarIcon className="h-4 w-4" /> {iv.mode === "auto" ? `Open from ${whenOf(iv, now).split(" – ")[0]}` : whenOf(iv, now)}
        </span>
        {iv.interviewerName && <span>{iv.mode === "auto" ? "Reviewer" : "Interviewer"}: {iv.interviewerName}</span>}
        {iv.mode === "auto" && <span>{iv.questions?.length ?? 0} questions</span>}
      </p>
      {iv.note && <p className="mt-1 text-sm text-slate-500">“{iv.note}”</p>}

      {iv.status === "scheduled" && iv.mode === "manual" && iv.link && (
        <div className="mt-3">
          <div className="flex flex-wrap gap-2">
            <a
              href={iv.link}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold ${
                phase === "live" ? "bg-emerald-600 text-white hover:bg-emerald-500" : "border border-forest-100 text-forest-800 hover:bg-forest-50"
              }`}
            >
              <PlayIcon className="h-4 w-4" /> {phase === "live" ? "Join interview on Google Meet" : "Open Google Meet link"}
            </a>
            {phase === "upcoming" && (
              <a href={interviewCalendarLink(iv)} target="_blank" rel="noopener noreferrer" className="rounded-full px-4 py-2 text-sm font-semibold text-forest-700 hover:bg-forest-50">
                Add to calendar
              </a>
            )}
          </div>
          <MeetTips />
        </div>
      )}
      {iv.status === "scheduled" && iv.mode === "auto" && (
        <div className="mt-3">
          <button
            type="button"
            disabled={!canTake}
            onClick={onStart}
            className="inline-flex items-center gap-1.5 rounded-full bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500 disabled:opacity-50"
          >
            <PlayIcon className="h-4 w-4" /> {canTake ? "Start mock interview" : "Opens at the scheduled time"}
          </button>
          <p className="mt-2 text-xs text-slate-500">Questions come one at a time. Type or speak your answers; you can turn your camera on to practise.</p>
        </div>
      )}
      {iv.status === "submitted" && (
        <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-amber-700">
          <CheckIcon className="h-4 w-4" /> Answers submitted. Your reviewer will add marks and feedback.
        </p>
      )}
      {iv.status === "completed" && iv.feedback && (
        <div className="mt-3">
          <FeedbackView f={iv.feedback} />
        </div>
      )}
    </li>
  );
}
