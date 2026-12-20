"use client";

import { collection, doc, getDoc, onSnapshot, query, serverTimestamp, setDoc, updateDoc, where, type Timestamp } from "firebase/firestore";
import { useEffect, useState } from "react";
import { db } from "./firebase";
import type { Practice } from "@/data/pet";
import { bankIdsFor, bankTitle, groupForClass, paperSections, penaltyFor, perSectionFor, quizCode } from "@/data/dailyQuiz";

/**
 * Daily Quiz on stored question banks (no server code needed):
 *  - quizBanks/{bankId}:              questions without answers, readable by any signed-in user
 *  - quizKeys/{bankId}:               the answer key, never readable by learners
 *  - quizPaperKeys/{group}:           every answer key a group's paper uses, in one doc (rules check scores with it)
 *  - quizKeys/{bankId}/items/{n}:     one answer, readable only for a question on the learner's submitted paper
 *  - dailyQuiz/{uid}_{day}:           one paper per learner per India-time day
 * Bank questions are only ever appended, so the indexes stored on old papers stay valid.
 */
/** A question: text, options (text or "<svg …>" drawings), an optional figure drawing, and Telugu text (qt / ot) on bilingual papers. */
export type QuizQuestion = { q: string; o: string[]; f?: string; qt?: string; ot?: string[] };
/**
 * Police papers: the two daily practice answers (running, long jump) and, optionally,
 * today's 1600 m and 100 m times (seconds) and long jump (metres), as entered by the learner.
 */
export type PetEntry = { run1600?: number; run100?: number; jump?: number; runStatus?: Practice; jumpStatus?: Practice };
/** Why the right answer is right (English / Telugu): released with the answer after submitting. */
export type Explanation = { e?: string; et?: string };
/** levels: where each difficulty level starts (question indexes, ascending, from 0); questions are appended level by level. */
export type QuizBank = { id: string; title?: string; questions: QuizQuestion[]; levels?: number[] };
export type Answers = Record<string, (number | null)[]>;

export type DailyAttempt = {
  id: string;
  uid: string;
  name: string;
  memberId?: string;
  institution?: string;
  day: number;
  group: string;
  code: string;
  picks: Record<string, number[]>;
  startedAt?: Timestamp;
  answers?: Answers;
  submittedAt?: Timestamp;
  /** Seconds from start to submit. */
  timeTaken?: number;
  correct?: Record<string, number[]>;
  /** Points of 5 sections, a scoring step on papers over 30 questions. */
  subtotal?: Record<string, number>;
  /** Correct answers (checked by the rules); marks after negative marking come from tally(). */
  score?: number;
  pet?: PetEntry;
  /** Local copy with writes the server hasn't confirmed yet (e.g. the submit still in flight). */
  pending?: boolean;
};

export const attemptId = (uid: string, day: number) => `${uid}_${day}`;
/** Questions on a paper: 10, 25 or 30 depending on the class. */
export const paperTotal = (a: Pick<DailyAttempt, "picks">) => Object.values(a.picks).reduce((s, p) => s + p.length, 0);

/** The learner's papers, newest first; null while loading. */
export function useMyQuizzes(uid: string | undefined): DailyAttempt[] | null {
  const [rows, setRows] = useState<DailyAttempt[] | null>(null);
  useEffect(() => {
    if (!uid) return;
    return onSnapshot(
      query(collection(db, "dailyQuiz"), where("uid", "==", uid)),
      { includeMetadataChanges: true },
      (snap) =>
        setRows(
          snap.docs
            .map((d) => ({ id: d.id, ...d.data({ serverTimestamps: "estimate" }), pending: d.metadata.hasPendingWrites }) as DailyAttempt)
            .sort((a, b) => b.day - a.day),
        ),
      (err) => {
        console.warn("Couldn't load quiz history", err);
        setRows([]);
      },
    );
  }, [uid]);
  return rows;
}

const bankCache = new Map<string, Promise<QuizBank | null>>();
/** One question bank (cached for the session); null if it hasn't been uploaded. */
export function loadBank(id: string) {
  if (!bankCache.has(id)) {
    const job = getDoc(doc(db, "quizBanks", id)).then((s) => (s.exists() ? ({ id, ...s.data() } as QuizBank) : null));
    job.catch(() => bankCache.delete(id));
    bankCache.set(id, job);
  }
  return bankCache.get(id)!;
}

/** Every bank a paper needs (a group's, or the ones on a stored paper), or null if any is missing. */
export async function loadBanks(group: string, ids = bankIdsFor(group)): Promise<Record<string, QuizBank> | null> {
  const banks = await Promise.all(ids.map(loadBank));
  if (!ids.length || banks.some((b) => !b || b.questions.length < perSectionFor(group))) return null;
  return Object.fromEntries(banks.map((b) => [b!.id, b!]));
}

/** Small seeded random generator, so a paper is reproducible from (learner, day). */
function seeded(text: string) {
  let h = 1779033703 ^ text.length;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 3432918353);
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/** Wrong or skipped questions that come back each day per section, at most (the rest are new). */
export const REVIEW_PER_SECTION = 2;
/** A wrong answer comes back no sooner than this many days later (unless there's nothing else to ask). */
export const REVIEW_AFTER_DAYS = 2;

/** Difficulty level (0 = first) of question n in a bank. */
export const levelOf = (bank: Pick<QuizBank, "levels">, n: number) => (bank.levels ?? [0]).filter((start) => n >= start).length - 1;

/**
 * The day's questions for each section, so a question answered correctly isn't asked again while there are others:
 *  1. up to REVIEW_PER_SECTION questions answered wrongly or skipped (at least REVIEW_AFTER_DAYS ago, oldest first);
 *  2. never-seen questions, easier levels first (shuffled within a level by a seed unique to this learner and day,
 *     so no two learners share a paper); a learner moves to the next level once a level has been seen;
 *  3. if those run out: the other wrong / skipped ones, then the questions answered correctly longest ago.
 */
export function choosePicks(uid: string, day: number, group: string, banks: Record<string, QuizBank>, history: DailyAttempt[]) {
  const rand = seeded(`${uid}:${day}`);
  const per = perSectionFor(group);
  const picks: Record<string, number[]> = {};
  const past = [...history].filter((a) => a.day !== day).sort((a, b) => a.day - b.day);
  for (const [id, bank] of Object.entries(banks)) {
    // The latest result for each question asked before: right, or not (wrong, skipped or not yet checked).
    const last = new Map<number, { day: number; right: boolean }>();
    for (const a of past)
      (a.picks[id] ?? []).forEach((n, i) => {
        const yours = a.answers?.[id]?.[i];
        const right = yours !== null && yours !== undefined && a.correct?.[id]?.[i] === yours;
        last.set(n, { day: a.day, right });
      });
    const all = bank.questions.map((_, n) => ({ n, r: rand(), level: levelOf(bank, n), seen: last.get(n) }));
    const fresh = all.filter((q) => !q.seen).sort((a, b) => a.level - b.level || a.r - b.r);
    const wrong = all.filter((q) => q.seen && !q.seen.right).sort((a, b) => a.seen!.day - b.seen!.day || a.r - b.r);
    const right = all.filter((q) => q.seen?.right).sort((a, b) => a.seen!.day - b.seen!.day || a.r - b.r);
    const due = wrong.filter((q) => day - q.seen!.day >= REVIEW_AFTER_DAYS).slice(0, REVIEW_PER_SECTION);
    const chosen = [...due, ...fresh, ...wrong.filter((q) => !due.includes(q)), ...right].slice(0, per);
    picks[id] = chosen.map((x) => x.n).sort((a, b) => a - b);
  }
  return picks;
}

type Learner = { uid: string; name: string; memberId?: string; institution?: string };

/** Starts today's paper; the server clock stamps the start, so the 15 minutes run from here. */
export async function startQuiz(user: Learner, group: string, day: number, banks: Record<string, QuizBank>, history: DailyAttempt[]) {
  const id = attemptId(user.uid, day);
  await setDoc(doc(db, "dailyQuiz", id), {
    uid: user.uid,
    name: user.name,
    ...(user.memberId ? { memberId: user.memberId } : {}),
    ...(user.institution ? { institution: user.institution } : {}),
    day,
    group,
    code: quizCode(day, user.memberId, user.uid),
    picks: choosePicks(user.uid, day, group, banks, history),
    startedAt: serverTimestamp(),
  });
  return id;
}

export function submitQuiz(attempt: DailyAttempt, answers: Answers, timeTaken: number, pet?: PetEntry) {
  const clean: Answers = Object.fromEntries(
    Object.entries(attempt.picks).map(([b, p]) => [b, p.map((_, i) => answers[b]?.[i] ?? null)]),
  );
  const petClean =
    pet && Object.fromEntries(Object.entries(pet).filter(([k, v]) => (k.endsWith("Status") ? ["yes", "no", "skip", "na"].includes(v as string) : typeof v === "number" && Number.isFinite(v))));
  return updateDoc(doc(db, "dailyQuiz", attempt.id), {
    answers: clean,
    submittedAt: serverTimestamp(),
    timeTaken: Math.max(0, Math.round(timeTaken)),
    ...(petClean && Object.keys(petClean).length ? { pet: petClean } : {}),
  });
}

/**
 * After submitting: fetch the answers for this paper's questions (the rules only release them now),
 * then save them with the score; the rules check both against the hidden answer key.
 */
export async function scoreQuiz(attempt: DailyAttempt) {
  const correct: Record<string, number[]> = {};
  await Promise.all(
    Object.entries(attempt.picks).map(async ([bank, picks]) => {
      correct[bank] = await Promise.all(
        picks.map(async (n) => {
          const snap = await getDoc(doc(db, "quizKeys", bank, "items", String(n)));
          return snap.data()?.a as number;
        }),
      );
    }),
  );
  const points = (b: string) => correct[b].filter((c, i) => attempt.answers?.[b]?.[i] === c).length;
  const banks = Object.keys(correct).sort();
  const score = banks.reduce((s, b) => s + points(b), 0);
  const questions = banks.reduce((n, b) => n + correct[b].length, 0);
  // Writes checked one by one by the rules (skipped if a previous try saved them): the correct options, then the score.
  // Papers over 30 questions add a step between: the points of 5 sections, as one rule check can't count all 50.
  if (!attempt.correct) await updateDoc(doc(db, "dailyQuiz", attempt.id), { correct });
  if (questions > 30 && !attempt.subtotal) await updateDoc(doc(db, "dailyQuiz", attempt.id), { subtotal: Object.fromEntries(banks.slice(0, 5).map((b) => [b, points(b)])) });
  await updateDoc(doc(db, "dailyQuiz", attempt.id), { score });
  return { correct, score };
}

const explainKey = (id: string) => `nsq:ex:${id}`;
/** "bank:n" for every question answered wrongly on a scored paper. */
export function wrongKeys(a: DailyAttempt) {
  if (!a.correct) return [];
  return Object.entries(a.picks).flatMap(([b, picks]) =>
    picks
      .filter((_, i) => {
        const yours = a.answers?.[b]?.[i];
        return yours !== null && yours !== undefined && yours !== a.correct?.[b]?.[i];
      })
      .map((n) => `${b}:${n}`),
  );
}

/**
 * Explanations for the questions answered wrongly, keyed "bank:n". They're stored with the answer key, which the
 * rules release for today's and yesterday's papers; once fetched they're kept on this device for older reviews.
 */
export function useExplanations(attempt: DailyAttempt | undefined) {
  const [notes, setNotes] = useState<Record<string, Explanation>>({});
  const id = attempt?.id ?? "";
  const wanted = attempt ? wrongKeys(attempt).join(",") : "";
  useEffect(() => {
    if (!id || !wanted) return;
    let live = true;
    let cached: Record<string, Explanation> = {};
    try {
      cached = JSON.parse(localStorage.getItem(explainKey(id)) ?? "{}") as Record<string, Explanation>;
    } catch {
      /* ignore */
    }
    setNotes(cached);
    const missing = wanted.split(",").filter((k) => !(k in cached));
    if (!missing.length) return;
    Promise.all(
      missing.map(async (k) => {
        const [bank, n] = k.split(":");
        try {
          const d = (await getDoc(doc(db, "quizKeys", bank, "items", n))).data();
          return [k, { ...(typeof d?.e === "string" ? { e: d.e } : {}), ...(typeof d?.et === "string" ? { et: d.et } : {}) }] as const;
        } catch {
          return null; // no longer released (an older paper): leave it out
        }
      }),
    ).then((rows) => {
      if (!live) return;
      const next = { ...cached, ...Object.fromEntries(rows.filter((r) => r !== null)) };
      try {
        localStorage.setItem(explainKey(id), JSON.stringify(next));
      } catch {
        /* ignore */
      }
      setNotes(next);
    });
    return () => {
      live = false;
    };
  }, [id, wanted]);
  return notes;
}

/** Learners who registered before classes were asked choose theirs once; after that only an admin can change it. */
export function setStudyClass(uid: string, studyClass: string) {
  const quizGroup = groupForClass(studyClass);
  if (!quizGroup) throw new Error(`Unknown class ${studyClass}`);
  return updateDoc(doc(db, "users", uid), { studyClass, quizGroup });
}

/** SI / Constable learners: gender and physical details (PET targets). */
export function saveExamProfile(uid: string, gender: string, examProfile: object) {
  return updateDoc(doc(db, "users", uid), { gender, examProfile });
}

/** "Correct", "wrong" and "skipped" counts for a scored paper. */
export function tally(a: DailyAttempt) {
  let correct = 0;
  let wrong = 0;
  let attempted = 0;
  for (const b of Object.keys(a.picks)) {
    a.picks[b].forEach((_, i) => {
      const ans = a.answers?.[b]?.[i];
      if (ans === null || ans === undefined) return;
      attempted++;
      if (a.correct && ans === a.correct[b][i]) correct++;
      else if (a.correct) wrong++;
    });
  }
  const total = paperTotal(a);
  const score = a.score ?? correct;
  const penalty = penaltyFor(a.group);
  // Negative marking (RRB, SI, Constable): +1 right, −penalty wrong, 0 skipped.
  const marks = round2(score - wrong * penalty);
  return { attempted, correct, wrong, total, score, marks, negative: round2(wrong * penalty), pct: total ? Math.max(0, Math.round((marks / total) * 100)) : 0 };
}

export const round2 = (n: number) => Math.round(n * 100) / 100;
/** "37.25", "40". */
export const marksText = (n: number) => String(round2(n));

/** One section of a scored paper: right, wrong, skipped and marks. */
export function sectionStats(a: DailyAttempt) {
  const penalty = penaltyFor(a.group);
  return paperSections(a.group, Object.keys(a.picks)).map(({ bankId, title }) => {
    const picks = a.picks[bankId];
    let right = 0;
    let wrong = 0;
    picks.forEach((_, i) => {
      const ans = a.answers?.[bankId]?.[i];
      if (ans === null || ans === undefined || !a.correct?.[bankId]) return;
      if (ans === a.correct[bankId][i]) right++;
      else wrong++;
    });
    return { bankId, title, total: picks.length, right, wrong, skipped: picks.length - right - wrong, marks: round2(right - wrong * penalty) };
  });
}

/**
 * Subject-wise performance over many scored papers, weakest first: marks as a % of the questions asked.
 * The first entry is the subject to focus on.
 */
export function subjectSummary(attempts: DailyAttempt[]) {
  const by = new Map<string, { bankId: string; title: string; asked: number; right: number; wrong: number; marks: number }>();
  for (const a of attempts) {
    if (!a.correct) continue;
    for (const s of sectionStats(a)) {
      const row = by.get(s.bankId) ?? { bankId: s.bankId, title: bankTitle(s.bankId), asked: 0, right: 0, wrong: 0, marks: 0 };
      row.asked += s.total;
      row.right += s.right;
      row.wrong += s.wrong;
      row.marks = round2(row.marks + s.marks);
      by.set(s.bankId, row);
    }
  }
  return [...by.values()].map((r) => ({ ...r, pct: r.asked ? Math.round((r.marks / r.asked) * 100) : 0 })).sort((x, y) => x.pct - y.pct || y.asked - x.asked);
}

/** Score per section bank, e.g. { "ALL-A": 4, "C-E": 3, ... }. */
export function sectionScores(a: DailyAttempt) {
  return Object.fromEntries(
    Object.keys(a.picks).map((b) => [b, a.correct?.[b] ? a.correct[b].filter((c, i) => a.answers?.[b]?.[i] === c).length : 0]),
  ) as Record<string, number>;
}

export const formatDuration = (s?: number) => (s === undefined ? "—" : `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s`);

// ---- admin ----

/** Every paper between two quiz days (inclusive); null while loading. */
export function useQuizAttempts(fromDay: number, toDay: number): { rows: DailyAttempt[] | null; error: string } {
  const [state, setState] = useState<{ key: string; rows: DailyAttempt[] | null; error: string }>({ key: "", rows: null, error: "" });
  const key = `${fromDay}-${toDay}`;
  useEffect(
    () =>
      onSnapshot(
        query(collection(db, "dailyQuiz"), where("day", ">=", fromDay), where("day", "<=", toDay)),
        (snap) => setState({ key, rows: snap.docs.map((d) => ({ id: d.id, ...d.data({ serverTimestamps: "estimate" }) }) as DailyAttempt), error: "" }),
        () => setState({ key, rows: [], error: "Couldn't load quiz results. Make sure the Firestore rules are deployed." }),
      ),
    [fromDay, toDay, key],
  );
  return state.key === key ? state : { rows: null, error: "" };
}

export type QuizReward = { month: string; uid: string; name: string; memberId?: string; points: number; quizzes: number; avgPct: number; note?: string; rewardedAt?: Timestamp };

export function useQuizRewards(): QuizReward[] | null {
  const [rows, setRows] = useState<QuizReward[] | null>(null);
  useEffect(
    () =>
      onSnapshot(
        collection(db, "quizRewards"),
        (snap) => setRows(snap.docs.map((d) => ({ month: d.id, ...d.data() }) as QuizReward).sort((a, b) => b.month.localeCompare(a.month))),
        () => setRows([]),
      ),
    [],
  );
  return rows;
}

/** Admin: records the month's best performer as rewarded. */
export function saveReward(reward: Omit<QuizReward, "rewardedAt">, adminUid: string) {
  const { month, ...rest } = reward;
  return setDoc(doc(db, "quizRewards", month), { ...rest, rewardedBy: adminUid, rewardedAt: serverTimestamp() });
}

/** Question numbers (as shown on the paper) left unanswered when the paper was handed in. */
export function unansweredNumbers(a: DailyAttempt) {
  const out: number[] = [];
  let no = 0;
  for (const { bankId } of paperSections(a.group, Object.keys(a.picks))) {
    a.picks[bankId].forEach((_, i) => {
      no++;
      const ans = a.answers?.[bankId]?.[i];
      if (ans === null || ans === undefined) out.push(no);
    });
  }
  return out;
}
