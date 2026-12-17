"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CAPACITY, SLOT_LABEL, addDays, firstBookable, inWindow, lastBookable, parseYmd, remaining, slotsFor, ymd,
  type Booked, type Slot,
} from "@/lib/schedule";

export type Choice = { date: string; slot: Slot } | null;

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

export function Scheduler({ minutes, value, onChange }: { minutes: number; value: Choice; onChange: (c: Choice) => void }) {
  const [booked, setBooked] = useState<Booked | null>(null);
  const [error, setError] = useState("");
  const start = firstBookable();
  const [month, setMonth] = useState(() => new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), 1)));
  const [picked, setPicked] = useState<string | null>(value?.date ?? null);

  useEffect(() => {
    let off = false;
    fetch("/api/availability").then((r) => r.json()).then((j) => { if (!off) { if (j.booked) setBooked(j.booked); else setError("Could not load availability."); } }).catch(() => !off && setError("Could not load availability."));
    return () => { off = true; };
  }, []);

  // Drop an invalid choice if the job length changes
  useEffect(() => {
    if (value && !slotsFor(value.date, minutes).includes(value.slot)) onChange(null);
  }, [minutes]); // eslint-disable-line react-hooks/exhaustive-deps

  const days = useMemo(() => {
    const first = month;
    const offset = (first.getUTCDay() + 6) % 7; // Monday first
    const dim = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
    const cells: (string | null)[] = Array(offset).fill(null);
    for (let i = 1; i <= dim; i++) cells.push(ymd(new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), i))));
    return cells;
  }, [month]);

  const status = (d: string): "open" | "few" | "full" | "off" => {
    if (!inWindow(d)) return "off";
    const slots = slotsFor(d, minutes);
    if (slots.length === 0) return "off";
    if (!booked) return "open";
    const rem = slots.map((s) => remaining(booked, d, s));
    if (rem.every((r) => r <= 0)) return "full";
    if (rem.some((r) => r === 1) || rem.filter((r) => r > 0).length === 1) return "few";
    return "open";
  };

  const canPrev = ymd(month) > ymd(new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), 1)));
  const last = lastBookable();
  const canNext = ymd(new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 1))) <= ymd(last);
  const shift = (n: number) => setMonth(new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + n, 1)));

  const slots = picked ? slotsFor(picked, minutes) : [];
  const nice = (d: string) => parseYmd(d).toLocaleDateString("en-IE", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

  // Suggest earliest available day
  const earliest = useMemo(() => {
    if (!booked) return null;
    for (let i = 0; i < 75; i++) {
      const d = ymd(addDays(start, i));
      const s = status(d);
      if (s === "open" || s === "few") return d;
    }
    return null;
  }, [booked, minutes]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="border border-line">
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <button type="button" disabled={!canPrev} onClick={() => shift(-1)} className="px-2 text-xl disabled:opacity-25" aria-label="Previous month">‹</button>
        <div className="font-serif text-2xl">{MONTHS[month.getUTCMonth()]} {month.getUTCFullYear()}</div>
        <button type="button" disabled={!canNext} onClick={() => shift(1)} className="px-2 text-xl disabled:opacity-25" aria-label="Next month">›</button>
      </div>
      <div className="p-5">
        {error && <p className="mb-3 text-sm text-red-700">{error}</p>}
        <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] uppercase tracking-[0.16em] text-muted">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (<div key={d} className="pb-2">{d}</div>))}
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {days.map((d, i) => {
            if (!d) return <div key={`e${i}`} />;
            const s = status(d);
            const disabled = s === "off" || s === "full";
            const sel = picked === d;
            return (
              <button key={d} type="button" disabled={disabled} onClick={() => { setPicked(d); onChange(null); }}
                className={`relative aspect-square text-[14px] transition ${sel ? "bg-ink text-white" : disabled ? "text-muted/40" : "hover:bg-stone"} ${s === "full" ? "line-through" : ""}`}>
                {Number(d.slice(8))}
                {!disabled && !sel && <i className={`absolute bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full ${s === "few" ? "bg-amber-500" : "bg-emerald-600"}`} />}
              </button>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[11px] text-muted">
          <span className="flex items-center gap-1.5"><i className="h-1.5 w-1.5 rounded-full bg-emerald-600" />Available</span>
          <span className="flex items-center gap-1.5"><i className="h-1.5 w-1.5 rounded-full bg-amber-500" />Limited</span>
          <span>Mon–Sat · closed Sundays & bank holidays</span>
        </div>
        {!booked && !error && <p className="mt-4 text-sm text-muted">Loading live availability…</p>}
        {earliest && !picked && (
          <button type="button" onClick={() => { setPicked(earliest); setMonth(new Date(Date.UTC(parseYmd(earliest).getUTCFullYear(), parseYmd(earliest).getUTCMonth(), 1))); }} className="eyebrow link-u mt-4">Earliest available: {nice(earliest)}</button>
        )}
      </div>
      {picked && (
        <div className="border-t border-line bg-stone p-5">
          <div className="eyebrow mb-3">{nice(picked)}</div>
          {slots.length === 0 ? (
            <p className="text-sm text-muted">No appointments offered on this day for your selection{minutes > 240 ? " (your job needs a full day — Saturdays are not available)" : ""}.</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {slots.map((s) => {
                const rem = booked ? remaining(booked, picked, s) : CAPACITY;
                const sel = value?.date === picked && value.slot === s;
                return (
                  <button key={s} type="button" disabled={rem <= 0} onClick={() => onChange({ date: picked, slot: s })}
                    className={`border px-4 py-3.5 text-left text-sm transition ${sel ? "border-ink bg-ink text-white" : rem <= 0 ? "border-line text-muted/50 line-through" : "border-line bg-white hover:border-ink"}`}>
                    <div>{SLOT_LABEL[s]}</div>
                    <div className={`mt-0.5 text-xs ${sel ? "text-white/70" : rem === 1 ? "text-amber-700" : "text-muted"}`}>{rem <= 0 ? "Fully booked" : rem === 1 ? "Only 1 slot left" : "Available"}</div>
                  </button>
                );
              })}
            </div>
          )}
          {minutes > 240 && <p className="mt-3 text-xs text-muted">Your selection needs about {Math.round(minutes / 60 * 10) / 10} hours, so we&apos;ll reserve a full day.</p>}
        </div>
      )}
    </div>
  );
}
