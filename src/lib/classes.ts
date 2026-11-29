"use client";

import { arrayRemove, arrayUnion, doc, onSnapshot, setDoc, writeBatch } from "firebase/firestore";
import { useEffect, useState } from "react";
import { db } from "./firebase";
import { groupForClass, studyClassGroups } from "@/data/dailyQuiz";

/**
 * Study classes an admin has stopped: `settings/classes` = { off: ["NAV", "C6", ...] }.
 * A stopped class is hidden from registration and the class pickers, and its Daily Quiz pauses.
 * Students already in it keep their class.
 */
const ref = doc(db, "settings", "classes");

let cache: Set<string> | null = null;
const listeners = new Set<(s: Set<string>) => void>();
let unsub: (() => void) | null = null;

function subscribe(fn: (s: Set<string>) => void) {
  listeners.add(fn);
  if (!unsub)
    unsub = onSnapshot(
      ref,
      (snap) => {
        const off = snap.data()?.off;
        cache = new Set(Array.isArray(off) ? off.filter((x): x is string => typeof x === "string") : []);
        listeners.forEach((l) => l(cache!));
      },
      () => {
        // Rules not deployed yet, or offline: treat every class as open.
        cache = new Set();
        listeners.forEach((l) => l(cache!));
      },
    );
  return () => {
    listeners.delete(fn);
    if (!listeners.size && unsub) {
      unsub();
      unsub = null;
      cache = null;
    }
  };
}

/** The stopped class ids; null while loading. */
export function useClassesOff(): Set<string> | null {
  const [off, setOff] = useState<Set<string> | null>(cache);
  useEffect(() => subscribe(setOff), []);
  return off;
}

/** The registration / class-picker groups without stopped classes (and without empty groups). */
export const openClassGroups = (off: Set<string> | null) =>
  studyClassGroups.map((g) => ({ ...g, options: g.options.filter((o) => !off?.has(o.id)) })).filter((g) => g.options.length);

/** Admin: start (on) or stop (off) a class. */
export const setClassOn = (id: string, on: boolean) => setDoc(ref, { off: on ? arrayRemove(id) : arrayUnion(id) }, { merge: true });

/** Admin: moves students to another class (and its quiz pattern), up to 400 per write. */
export async function moveStudents(uids: string[], toClass: string) {
  const quizGroup = groupForClass(toClass);
  if (!quizGroup) throw new Error(`Unknown class ${toClass}`);
  for (let i = 0; i < uids.length; i += 400) {
    const batch = writeBatch(db);
    for (const uid of uids.slice(i, i + 400)) batch.update(doc(db, "users", uid), { studyClass: toClass, quizGroup });
    await batch.commit();
  }
}
