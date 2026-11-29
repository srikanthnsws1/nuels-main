"use client";

import { useEffect, useId, useRef, useState } from "react";
import { matchesSearch } from "./ui";
import { studyClassById } from "@/data/dailyQuiz";

export type PickableStudent = { uid: string; name: string; memberId?: string; email?: string; studyClass?: string; institution?: string };

/**
 * A searchable student drop-down: type a name, ID, email or school, then pick from the list
 * (mouse or arrow keys + Enter). Opening it with an empty box lists everyone.
 */
export default function StudentPicker({
  students,
  value,
  onChange,
  label = "Student",
  placeholder = "Type a name or student ID",
}: {
  students: PickableStudent[] | null;
  value: string;
  onChange: (uid: string) => void;
  label?: string;
  placeholder?: string;
}) {
  const list = students ?? [];
  const selected = list.find((s) => s.uid === value);
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const listId = useId();

  // Show the chosen student's name in the box; clear it when the choice is cleared.
  useEffect(() => {
    setText(selected ? `${selected.name}${selected.memberId ? ` · ${selected.memberId}` : ""}` : "");
  }, [selected]);
  useEffect(() => {
    const close = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const typing = !selected || text !== `${selected.name}${selected.memberId ? ` · ${selected.memberId}` : ""}`;
  const matches = list.filter((s) => !typing || !text.trim() || matchesSearch(text, s.name, s.memberId, s.email, s.institution)).slice(0, 80);

  const pick = (s: PickableStudent) => {
    onChange(s.uid);
    setOpen(false);
  };

  return (
    <div ref={box} className="relative">
      <input
        role="combobox"
        aria-label={label}
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        value={text}
        placeholder={students === null ? "Loading students…" : placeholder}
        onFocus={(e) => (setOpen(true), e.target.select())}
        onChange={(e) => {
          setText(e.target.value);
          setOpen(true);
          setActive(0);
          if (value) onChange("");
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
            setActive((a) => Math.min(a + 1, matches.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((a) => Math.max(a - 1, 0));
          } else if (e.key === "Enter" && open && matches[active]) {
            e.preventDefault();
            pick(matches[active]);
          } else if (e.key === "Escape") setOpen(false);
        }}
        className={`w-full rounded-2xl border bg-white px-3.5 py-2.5 pr-9 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-forest-300 ${
          selected ? "border-forest-300 font-semibold text-forest-950" : "border-forest-100"
        }`}
      />
      <button
        type="button"
        tabIndex={-1}
        aria-label={open ? "Close student list" : "Show student list"}
        onClick={() => setOpen(!open)}
        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-forest-700"
      >
        <svg viewBox="0 0 20 20" className={`h-4 w-4 transition ${open ? "rotate-180" : ""}`} fill="currentColor" aria-hidden>
          <path d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4Z" />
        </svg>
      </button>
      {open && (
        <ul id={listId} role="listbox" className="absolute z-30 mt-1 max-h-72 w-full overflow-y-auto rounded-2xl border border-forest-100 bg-white py-1 shadow-xl shadow-forest-950/10">
          {matches.length === 0 ? (
            <li className="px-4 py-3 text-sm text-slate-500">{students === null ? "Loading…" : "No student matches"}</li>
          ) : (
            matches.map((s, i) => (
              <li
                key={s.uid}
                role="option"
                aria-selected={s.uid === value}
                onMouseDown={(e) => (e.preventDefault(), pick(s))}
                onMouseEnter={() => setActive(i)}
                className={`cursor-pointer px-4 py-2 text-sm ${i === active ? "bg-forest-50" : ""} ${s.uid === value ? "font-semibold" : ""}`}
              >
                <span className="text-forest-950">{s.name}</span>
                {s.memberId && <span className="ml-2 font-mono text-xs font-semibold text-forest-700">{s.memberId}</span>}
                <span className="block truncate text-xs text-slate-500">
                  {[studyClassById(s.studyClass)?.label, s.institution, s.email].filter(Boolean).join(" · ") || "—"}
                </span>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
