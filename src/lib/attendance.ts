"use client";

import { collection, deleteField, doc, getDoc, onSnapshot, query, serverTimestamp, setDoc, updateDoc, where, type Timestamp } from "firebase/firestore";
import { useEffect, useState } from "react";
import { db } from "./firebase";
import type { AppUser } from "./auth";
import { istDay } from "@/data/dailyQuiz";

/**
 * Daily attendance for everyone: attendance/{uid}_{day} (India-time day).
 *  - Opening any dashboard marks the person present (first and last time seen that day).
 *  - Employees and tutors also check in and check out.
 *  - Admins (and employees with "attendance.manage") see the sheet and can mark present / absent / leave by hand.
 */
export type AttendanceMark = "present" | "absent" | "leave";
export type Attendance = {
  id: string;
  uid: string;
  name: string;
  role: string;
  memberId?: string;
  day: number;
  firstSeen?: Timestamp;
  lastSeen?: Timestamp;
  checkIn?: Timestamp;
  checkOut?: Timestamp;
  /** Set by hand by an admin; overrides what the visits say. */
  mark?: AttendanceMark;
  markedByName?: string;
  note?: string;
};

export const attendanceId = (uid: string, day: number) => `${uid}_${day}`;

/** Present / absent / leave for a person on a day, from their record (or none). */
export function statusOf(r?: Attendance): AttendanceMark {
  if (r?.mark) return r.mark;
  return r?.firstSeen || r?.checkIn ? "present" : "absent";
}

const seenThisVisit = new Set<string>();
const SEEN_EVERY_MS = 10 * 60_000;

/** Called by every dashboard: today's record is created on the first visit, then "last seen" kept fresh. */
export function useMarkSeen(user: AppUser | null | undefined) {
  useEffect(() => {
    if (!user) return;
    const mark = async () => {
      const day = istDay();
      const id = attendanceId(user.uid, day);
      const ref = doc(db, "attendance", id);
      try {
        if (!seenThisVisit.has(id)) {
          const snap = await getDoc(ref);
          seenThisVisit.add(id);
          if (!snap.exists()) {
            await setDoc(ref, {
              uid: user.uid,
              name: user.name,
              role: user.role,
              ...(user.memberId ? { memberId: user.memberId } : {}),
              day,
              firstSeen: serverTimestamp(),
              lastSeen: serverTimestamp(),
            });
            return;
          }
        }
        await updateDoc(ref, { lastSeen: serverTimestamp() });
      } catch (err) {
        seenThisVisit.delete(id);
        console.warn("Couldn't record attendance", err);
      }
    };
    void mark();
    const t = setInterval(mark, SEEN_EVERY_MS);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per person, not on every profile change
  }, [user?.uid, user?.role]);
}

/** Today's record for the signed-in person (staff check-in card). */
export function useMyAttendanceToday(uid: string) {
  const [row, setRow] = useState<Attendance | null | undefined>(undefined);
  const id = attendanceId(uid, istDay());
  useEffect(
    () =>
      onSnapshot(
        doc(db, "attendance", id),
        (s) => setRow(s.exists() ? ({ id: s.id, ...s.data({ serverTimestamps: "estimate" }) } as Attendance) : null),
        () => setRow(null),
      ),
    [id],
  );
  return row;
}

export const checkIn = (uid: string) => updateDoc(doc(db, "attendance", attendanceId(uid, istDay())), { checkIn: serverTimestamp(), lastSeen: serverTimestamp() });
export const checkOut = (uid: string) => updateDoc(doc(db, "attendance", attendanceId(uid, istDay())), { checkOut: serverTimestamp(), lastSeen: serverTimestamp() });

/** Every record between two days (inclusive); null while loading. */
export function useAttendanceRange(fromDay: number, toDay: number, enabled = true) {
  const [state, setState] = useState<{ key: string; rows: Attendance[] | null; error: string }>({ key: "", rows: null, error: "" });
  const key = `${fromDay}-${toDay}`;
  useEffect(() => {
    if (!enabled) return;
    return onSnapshot(
      query(collection(db, "attendance"), where("day", ">=", fromDay), where("day", "<=", toDay)),
      (snap) => setState({ key, rows: snap.docs.map((d) => ({ id: d.id, ...d.data({ serverTimestamps: "estimate" }) }) as Attendance), error: "" }),
      () => setState({ key, rows: [], error: "Couldn't load attendance. Make sure the Firestore rules are deployed." }),
    );
  }, [fromDay, toDay, key, enabled]);
  return state.key === key ? state : { rows: null, error: "" };
}

/** A person's own records between two days (their attendance history). */
export function useMyAttendance(uid: string, fromDay: number, toDay: number) {
  const [rows, setRows] = useState<Attendance[] | null>(null);
  useEffect(
    () =>
      onSnapshot(
        query(collection(db, "attendance"), where("uid", "==", uid)),
        (snap) => setRows(snap.docs.map((d) => ({ id: d.id, ...d.data({ serverTimestamps: "estimate" }) }) as Attendance).filter((r) => r.day >= fromDay && r.day <= toDay)),
        () => setRows([]),
      ),
    [uid, fromDay, toDay],
  );
  return rows;
}

type Person = { uid: string; name: string; role: string; memberId?: string };

/** Admin: marks someone present / absent / on leave for a day (creates the record if they never visited). */
export async function markAttendance(person: Person, day: number, mark: AttendanceMark | null, me: { uid: string; name: string }, existing?: Attendance) {
  const ref = doc(db, "attendance", attendanceId(person.uid, day));
  const by = { markedBy: me.uid, markedByName: me.name, markedAt: serverTimestamp() };
  if (existing) {
    return updateDoc(ref, mark ? { mark, ...by } : { mark: deleteField(), ...by });
  }
  if (!mark) return;
  return setDoc(ref, {
    uid: person.uid,
    name: person.name,
    role: person.role,
    ...(person.memberId ? { memberId: person.memberId } : {}),
    day,
    mark,
    ...by,
  });
}
