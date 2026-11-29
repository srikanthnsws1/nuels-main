"use client";

import { useState } from "react";
import { Card, CardTitle, SearchBox, matchesSearch } from "./ui";
import { studyClassById, studyClassGroups, studyClasses } from "@/data/dailyQuiz";
import { moveStudents, setClassOn, useClassesOff } from "@/lib/classes";
import { setStudyClass } from "@/lib/dailyQuiz";

export type ClassStudent = { uid: string; name: string; memberId?: string; email?: string; studyClass?: string; institution?: string };

const pill = "rounded-full border border-forest-100 bg-white px-3 py-1.5 text-sm text-forest-900 outline-none focus:border-forest-300 disabled:opacity-60";

/** A class drop-down; stopped classes stay selectable for admins but are marked. */
export function ClassSelect({ value, onChange, off, label, disabled, placeholder }: { value: string; onChange: (id: string) => void; off: Set<string> | null; label: string; disabled?: boolean; placeholder?: string }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={label} disabled={disabled} className={pill}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {studyClassGroups.map((g) => (
        <optgroup key={g.label} label={g.label}>
          {g.options.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
              {off?.has(o.id) ? " (stopped)" : ""}
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  );
}

/** Admin: start / stop each class, see who is in it, and move students between classes. */
export default function AdminClasses({ students }: { students: ClassStudent[] | null }) {
  const off = useClassesOff();
  const [openId, setOpenId] = useState<string | null>(null);
  const [moveTo, setMoveTo] = useState("");
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState("");
  const [search, setSearch] = useState("");

  const list = students ?? [];
  const inClass = (id: string) => list.filter((s) => (id === "none" ? !studyClassById(s.studyClass) : s.studyClass === id));
  const stoppedCount = off ? studyClasses.filter((c) => off.has(c.id)).length : 0;

  const toggle = async (id: string, on: boolean) => {
    const c = studyClassById(id)!;
    const n = inClass(id).length;
    if (!on && !window.confirm(`Stop ${c.label}?\n\nNew students can't choose it when registering or changing class, and its Daily Quiz pauses for the ${n} student${n === 1 ? "" : "s"} in it. You can start it again any time.`)) return;
    setBusy(id);
    setMsg("");
    try {
      await setClassOn(id, on);
      setMsg(`${c.label} ${on ? "started" : "stopped"}.`);
    } catch {
      setMsg("Couldn't save. Check your connection and that the Firestore rules are deployed.");
    } finally {
      setBusy("");
    }
  };

  const moveAll = async (fromId: string) => {
    const to = studyClassById(moveTo);
    const who = inClass(fromId);
    if (!to || !who.length) return;
    const fromLabel = fromId === "none" ? "Class not set" : studyClassById(fromId)?.label;
    if (!window.confirm(`Move all ${who.length} student${who.length === 1 ? "" : "s"} from ${fromLabel} to ${to.label}?\n\nTheir Daily Quiz switches to the ${to.label} pattern from their next quiz.`)) return;
    setBusy(`move-${fromId}`);
    setMsg("");
    try {
      await moveStudents(who.map((s) => s.uid), to.id);
      setMsg(`Moved ${who.length} student${who.length === 1 ? "" : "s"} to ${to.label}.`);
      setMoveTo("");
    } catch {
      setMsg("Couldn't move the students. Check your connection and try again.");
    } finally {
      setBusy("");
    }
  };

  const changeOne = async (s: ClassStudent, to: string) => {
    const c = studyClassById(to);
    if (!c || to === s.studyClass) return;
    if (!window.confirm(`Change ${s.name}'s class to ${c.label}?`)) return;
    setBusy(s.uid);
    try {
      await setStudyClass(s.uid, to);
      setMsg(`${s.name} is now in ${c.label}.`);
    } catch {
      setMsg(`Couldn't change ${s.name}'s class.`);
    } finally {
      setBusy("");
    }
  };

  const rows = [...studyClassGroups.flatMap((g) => g.options.map((o) => ({ id: o.id, label: o.label, group: g.label }))), { id: "none", label: "Class not set", group: "" }];

  return (
    <Card id="classes">
      <CardTitle title="Classes" />
      <p className="mt-1 text-sm text-slate-500">
        Start or stop a class, see who is in it, and move students to another class. A stopped class is hidden when students register or change class, and its Daily Quiz
        pauses until you start it again.
      </p>
      <div className="mt-4 flex flex-wrap gap-2 text-sm">
        <span className="rounded-full bg-forest-50 px-3 py-1 font-semibold text-forest-800">{studyClasses.length - stoppedCount} running</span>
        <span className="rounded-full bg-red-50 px-3 py-1 font-semibold text-red-700">{stoppedCount} stopped</span>
        <span className="rounded-full bg-slate-100 px-3 py-1 font-semibold text-slate-700">{list.length} students</span>
      </div>
      {msg && <p className="mt-3 text-sm font-medium text-forest-700">{msg}</p>}

      {students === null || off === null ? (
        <p className="mt-6 text-sm text-slate-500">Loading…</p>
      ) : (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead className="text-xs uppercase tracking-wider text-slate-400">
              <tr>
                <th className="pb-3 font-semibold">Class</th>
                <th className="pb-3 font-semibold">Students</th>
                <th className="pb-3 font-semibold">Status</th>
                <th className="pb-3 text-right font-semibold">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest-100">
              {rows.map((r, i) => {
                const who = inClass(r.id);
                if (r.id === "none" && !who.length) return null;
                const stopped = off.has(r.id);
                const isOpen = openId === r.id;
                const shown = who.filter((s) => matchesSearch(search, s.name, s.memberId, s.email, s.institution));
                return [
                  r.group !== rows[i - 1]?.group && r.group && (
                    <tr key={`g-${r.group}`}>
                      <td colSpan={4} className="pb-1 pt-4 text-xs font-bold uppercase tracking-wider text-forest-600">
                        {r.group}
                      </td>
                    </tr>
                  ),
                  <tr key={r.id} className={stopped ? "bg-red-50/40" : ""}>
                    <td className="py-3 pr-4 font-semibold text-forest-950">{r.label}</td>
                    <td className="py-3 pr-4 text-slate-600">{who.length}</td>
                    <td className="py-3 pr-4">
                      {r.id !== "none" && (
                        <button
                          type="button"
                          role="switch"
                          aria-checked={!stopped}
                          aria-label={`${r.label}: ${stopped ? "stopped" : "running"}`}
                          disabled={busy === r.id}
                          onClick={() => toggle(r.id, stopped)}
                          className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold transition disabled:opacity-60 ${
                            stopped ? "bg-red-100 text-red-700 hover:bg-red-200" : "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                          }`}
                        >
                          <span className={`h-2 w-2 rounded-full ${stopped ? "bg-red-500" : "bg-emerald-500"}`} />
                          {stopped ? "Stopped · Start" : "Running · Stop"}
                        </button>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        disabled={!who.length}
                        onClick={() => (setOpenId(isOpen ? null : r.id), setMoveTo(""), setSearch(""))}
                        aria-expanded={isOpen}
                        className="text-sm font-semibold text-forest-700 hover:text-forest-900 disabled:text-slate-300"
                      >
                        {isOpen ? "Close" : "Students & move"}
                      </button>
                    </td>
                  </tr>,
                  isOpen && (
                    <tr key={`${r.id}-open`}>
                      <td colSpan={4} className="pb-4">
                        <div className="rounded-2xl bg-forest-50/60 p-4">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-forest-900">Move all {who.length} to</span>
                            <ClassSelect value={moveTo} onChange={setMoveTo} off={off} label={`Move everyone in ${r.label} to`} placeholder="Choose class" />
                            <button
                              type="button"
                              disabled={!moveTo || moveTo === r.id || busy === `move-${r.id}`}
                              onClick={() => moveAll(r.id)}
                              className="rounded-full bg-forest-700 px-4 py-1.5 text-sm font-semibold text-white hover:bg-forest-600 disabled:opacity-50"
                            >
                              {busy === `move-${r.id}` ? "Moving…" : "Move"}
                            </button>
                            <SearchBox value={search} onChange={setSearch} placeholder="Search students" className="ml-auto sm:w-56" />
                          </div>
                          <ul className="mt-3 divide-y divide-forest-100">
                            {shown.map((s) => (
                              <li key={s.uid} className="flex flex-wrap items-center justify-between gap-2 py-2">
                                <span className="min-w-0">
                                  <span className="font-medium text-forest-950">{s.name}</span>
                                  {s.memberId && <span className="ml-2 font-mono text-xs font-semibold text-forest-700">{s.memberId}</span>}
                                  {s.institution && <span className="block truncate text-xs text-slate-500">{s.institution}</span>}
                                </span>
                                <ClassSelect value={s.studyClass ?? ""} onChange={(id) => changeOne(s, id)} off={off} label={`Class for ${s.name}`} disabled={busy === s.uid} placeholder="Class not set" />
                              </li>
                            ))}
                          </ul>
                        </div>
                      </td>
                    </tr>
                  ),
                ];
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
