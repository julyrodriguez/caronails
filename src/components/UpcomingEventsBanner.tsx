// src/components/UpcomingEventsBanner.tsx
import React, { useMemo, useState, useEffect } from "react";
import { BookOpen, Sparkles } from "lucide-react";
import { ExamDay } from "../hooks/useFacultySchedule";

type Props = {
  items: ExamDay[];
  onSelectDate?: (date: Date) => void;
};

type UpcomingItem = {
  item: ExamDay;
  dateObj: Date;
  daysUntil: number;
};

function parseLocalDate(ymd: string): Date | null {
  const match = ymd.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const d = new Date(year, month - 1, day);
  d.setHours(0, 0, 0, 0);
  if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day) {
    return null;
  }
  return d;
}

function formatShortDate(d: Date) {
  return d.toLocaleDateString("es-AR", {
    day: "numeric",
    month: "short",
  });
}

function formatCountdown(daysUntil: number) {
  if (daysUntil === 0) return "¡Hoy!";
  if (daysUntil === 1) return "Falta 1 día";
  return `Faltan ${daysUntil} días`;
}

export default function UpcomingEventsBanner({ items, onSelectDate }: Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const upcoming = useMemo<UpcomingItem[]>(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    today.setHours(0, 0, 0, 0);

    const msPerDay = 1000 * 60 * 60 * 24;
    const result: UpcomingItem[] = [];

    for (const item of items) {
      const dateObj = parseLocalDate(item.date);
      if (!dateObj) continue;

      const daysUntil = Math.round((dateObj.getTime() - today.getTime()) / msPerDay);
      if (daysUntil >= 0 && daysUntil < 14) {
        result.push({ item, dateObj, daysUntil });
      }
    }

    result.sort((a, b) => {
      if (a.daysUntil !== b.daysUntil) return a.daysUntil - b.daysUntil;
      return (a.item.startTime || "99:99").localeCompare(b.item.startTime || "99:99");
    });

    return result;
  }, [items]);

  useEffect(() => {
    if (upcoming.length <= 1 || isPaused) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % upcoming.length);
    }, 4000);

    return () => window.clearInterval(timer);
  }, [upcoming.length, isPaused]);

  if (upcoming.length === 0) return null;

  const safeIndex = activeIndex % upcoming.length;
  const current = upcoming[safeIndex];
  const isEvent = current.item.type === "event";

  return (
    <div
      className="max-w-2xl mx-auto px-4 sm:px-6 pt-3"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div
        className={`relative overflow-hidden rounded-2xl border px-3.5 py-2.5 subtle-shadow transition-colors duration-300 ${
          isEvent
            ? "bg-[#EBF6F9] border-[#C5E2EB]"
            : "bg-[#FAF1EC] border-[#E8D2C5]"
        }`}
      >
        <button
          type="button"
          onClick={() => onSelectDate?.(current.dateObj)}
          className="w-full text-left flex items-center justify-between gap-3 active:scale-[0.99] transition-transform"
        >
          <div
            key={current.item.id}
            className="flex items-center gap-2.5 min-w-0 flex-1 animate-banner-slide"
          >
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-white shadow-xs ${
                isEvent ? "bg-[#2D8A9E]" : "bg-[#C57D5D]"
              }`}
            >
              {isEvent ? (
                <Sparkles className="w-4 h-4" />
              ) : (
                <BookOpen className="w-4 h-4" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider">
                <span className={isEvent ? "text-[#2D8A9E]" : "text-[#C57D5D]"}>
                  {isEvent ? "Evento" : "Parcial / Final"}
                </span>
                <span className="text-[#826F84]/60">•</span>
                <span className="text-[#826F84] capitalize">
                  {formatShortDate(current.dateObj)}
                  {current.item.startTime ? ` • ${current.item.startTime} hs` : ""}
                </span>
              </div>
              <p className="text-xs sm:text-sm font-black text-[#2E1E2F] truncate mt-0.5">
                {current.item.label}
              </p>
            </div>
          </div>

          <div className="shrink-0 flex flex-col items-end gap-1">
            <span
              className={`px-2.5 py-1 rounded-xl text-[11px] font-black text-white shadow-xs whitespace-nowrap ${
                isEvent ? "bg-[#2D8A9E]" : "bg-[#C57D5D]"
              }`}
            >
              {formatCountdown(current.daysUntil)}
            </span>
          </div>
        </button>

        {upcoming.length > 1 && (
          <div className="flex items-center justify-center gap-1.5 mt-2 pt-1.5 border-t border-black/5">
            {upcoming.map((u, idx) => {
              const dotIsEvent = u.item.type === "event";
              const isActive = idx === safeIndex;
              return (
                <button
                  key={u.item.id}
                  type="button"
                  aria-label={`Ver ${u.item.label}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    isActive
                      ? `w-4 ${dotIsEvent ? "bg-[#2D8A9E]" : "bg-[#C57D5D]"}`
                      : "w-1.5 bg-[#826F84]/30 hover:bg-[#826F84]/50"
                  }`}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
