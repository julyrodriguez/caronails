// src/pages/CalendarPage.tsx
import React, { useState, useMemo } from "react";
import { useLocation } from "wouter";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Clock,
  DollarSign,
  GraduationCap,
  Sparkles,
  Calendar as CalendarIcon,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Edit2,
  BookOpen,
} from "lucide-react";
import confetti from "canvas-confetti";
import { Timestamp } from "firebase/firestore";

import AppHeader from "../components/AppHeader";
import BottomNav from "../components/BottomNav";
import Modal from "../components/Modal";
import Toast, { ToastMessage } from "../components/Toast";
import UpcomingEventsBanner from "../components/UpcomingEventsBanner";
import { triggerSantaSleigh } from "../components/SantaSleighOverlay";
import { useAccount } from "../hooks/useAccount";
import {
  useAppointmentsByRange,
  updateAppointment,
  deleteAppointment,
  Appointment,
} from "../hooks/useAppointments";
import {
  useFacultySchedule,
  useExamDays,
  weekdayName,
} from "../hooks/useFacultySchedule";
import {
  dayKeyFromDate,
  monthKeyFromDate,
  startOfWeekMon,
  weekDaysMonToSat,
  startOfDay,
  startOfNextDay,
} from "../lib/keys";
import { fmtMoney, fmtTime, fmtDate } from "../lib/normalize";

function startOfMonth(d: Date) {
  const x = new Date(d.getFullYear(), d.getMonth(), 1);
  x.setHours(0, 0, 0, 0);
  return x;
}

function startOfNextMonth(d: Date) {
  const x = new Date(d.getFullYear(), d.getMonth() + 1, 1);
  x.setHours(0, 0, 0, 0);
  return x;
}

function sameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isChristmasDay(d: Date) {
  return d.getMonth() === 11 && d.getDate() === 25;
}

function isNewYearDay(d: Date) {
  return d.getMonth() === 0 && d.getDate() === 1;
}

function isBeachDay(d: Date) {
  return d.getMonth() === 2 && d.getDate() >= 3 && d.getDate() <= 9;
}

function celebratePayment() {
  if (new Date().getMonth() === 11) {
    triggerSantaSleigh();
  } else {
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.8 },
      colors: ["#D48C9E", "#4E9B78", "#EED7E2", "#FFD700"],
    });
  }
}

function ChristmasGarland() {
  const bulbs = [
    { x: 26, y: 11.5, color: "#F4C44E", delay: "0s" },
    { x: 64, y: 14.5, color: "#D48C9E", delay: "0.4s" },
    { x: 102, y: 11.5, color: "#4E9B78", delay: "0.9s" },
    { x: 140, y: 14.5, color: "#D9535F", delay: "1.3s" },
    { x: 180, y: 11.5, color: "#F4C44E", delay: "0.2s" },
    { x: 220, y: 14.5, color: "#D48C9E", delay: "0.7s" },
    { x: 258, y: 11.5, color: "#4E9B78", delay: "1.1s" },
    { x: 296, y: 14.5, color: "#D9535F", delay: "1.6s" },
    { x: 334, y: 11.5, color: "#F4C44E", delay: "0.5s" },
  ];

  return (
    <div
      className="pointer-events-none absolute top-0 left-0 right-0 h-5 overflow-hidden select-none"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 360 22"
        preserveAspectRatio="none"
        className="w-full h-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Cable delicado */}
        <path
          d="M0 3 Q 45 14, 90 6 T 180 6 T 270 6 T 360 3"
          stroke="#C8B2BF"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        {bulbs.map((b, i) => (
          <g key={i} style={{ color: b.color }}>
            <line
              x1={b.x}
              y1={b.y - 4.2}
              x2={b.x}
              y2={b.y - 2}
              stroke="#B59EAD"
              strokeWidth="1"
            />
            <ellipse
              cx={b.x}
              cy={b.y}
              rx="2.3"
              ry="3.1"
              fill={b.color}
              className="christmas-bulb"
              style={{ animationDelay: b.delay }}
            />
          </g>
        ))}
      </svg>
    </div>
  );
}

function ChristmasTreeIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Estrella dorada */}
      <path
        d="M12 1.8L13.05 3.95L15.4 4.3L13.7 5.95L14.1 8.3L12 7.2L9.9 8.3L10.3 5.95L8.6 4.3L10.95 3.95L12 1.8Z"
        fill="#F4C44E"
        stroke="#D49B27"
        strokeWidth="0.6"
        strokeLinejoin="round"
      />
      {/* Capa inferior */}
      <path
        d="M12 10.5L4.5 19.2H19.5L12 10.5Z"
        fill="#2F7D57"
      />
      {/* Capa media */}
      <path
        d="M12 8.2L5.8 15.6H18.2L12 8.2Z"
        fill="#3B9368"
      />
      {/* Capa superior */}
      <path
        d="M12 6.2L7.5 11.8H16.5L12 6.2Z"
        fill="#4E9B78"
      />
      {/* Tronco */}
      <rect x="10.4" y="19.2" width="3.2" height="3" rx="0.8" fill="#8C5A3C" />
      {/* Esferas decorativas */}
      <circle cx="10.6" cy="11.2" r="0.9" fill="#F9DDE5" />
      <circle cx="13.8" cy="13.8" r="0.95" fill="#F4C44E" />
      <circle cx="9.2" cy="15.8" r="0.95" fill="#E87A90" />
      <circle cx="14.9" cy="17.4" r="0.95" fill="#F9DDE5" />
      <circle cx="11.7" cy="17.7" r="0.85" fill="#F4C44E" />
    </svg>
  );
}

function FireworksIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Fuegos artificiales principales (dorado y rose gold) */}
      <g strokeLinecap="round" strokeWidth="1.5">
        <line x1="12" y1="11" x2="12" y2="3.5" stroke="#E5A92B" />
        <line x1="12" y1="11" x2="17.5" y2="5.8" stroke="#D48C9E" />
        <line x1="12" y1="11" x2="19.5" y2="11" stroke="#E5A92B" />
        <line x1="12" y1="11" x2="17" y2="16.2" stroke="#E86A7D" />
        <line x1="12" y1="11" x2="12" y2="18.2" stroke="#D48C9E" />
        <line x1="12" y1="11" x2="6.8" y2="16" stroke="#E5A92B" />
        <line x1="12" y1="11" x2="4.5" y2="11" stroke="#E86A7D" />
        <line x1="12" y1="11" x2="6.8" y2="5.8" stroke="#2D8A9E" />
      </g>
      {/* Centro brillante */}
      <circle cx="12" cy="11" r="2.2" fill="#F4C44E" />
      <circle cx="12" cy="11" r="1" fill="#FFFFFF" />
      {/* Chispas exteriores */}
      <circle cx="12" cy="2.2" r="1" fill="#F4C44E" />
      <circle cx="19" cy="4.8" r="1" fill="#E86A7D" />
      <circle cx="20.8" cy="11" r="0.95" fill="#F4C44E" />
      <circle cx="18.4" cy="17.6" r="0.95" fill="#D48C9E" />
      <circle cx="5.2" cy="17.4" r="0.95" fill="#2D8A9E" />
      <circle cx="3.2" cy="11" r="0.95" fill="#E86A7D" />
      <circle cx="5.5" cy="4.6" r="1" fill="#F4C44E" />
      {/* Mini destello secundario */}
      <circle cx="19.5" cy="20.2" r="0.9" fill="#E5A92B" />
      <circle cx="17.5" cy="21" r="0.6" fill="#D48C9E" />
    </svg>
  );
}

function BeachIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Sol */}
      <circle cx="17.5" cy="6.2" r="2.8" fill="#F4C44E" />
      <circle cx="17.5" cy="6.2" r="4" fill="#F4C44E" opacity="0.22" />
      {/* Tronco de palmera */}
      <path
        d="M9.8 18C9.2 14.2 8.4 11.4 7.5 8.8"
        stroke="#9A6845"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Hojas de palmera */}
      <path
        d="M7.5 8.8C5.2 7.2 3.2 7.7 2.4 9.2"
        stroke="#3B9368"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M7.5 8.8C6 6.2 7.2 4.2 9 3.8"
        stroke="#4E9B78"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M7.5 8.8C10 6.8 12.2 7.3 13 8.8"
        stroke="#3B9368"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M7.5 8.8C9.5 9.2 11.2 10.4 11.6 11.8"
        stroke="#4E9B78"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Arena */}
      <path
        d="M2.5 18.8C5.5 16.5 10.5 16.5 14 18.8H2.5Z"
        fill="#E8C27A"
      />
      {/* Mar / Olas */}
      <path
        d="M2.5 19.6C5 18.3 7.5 18.3 10 19.6C12.5 20.9 15 20.9 17.5 19.6C19.2 18.7 20.6 18.7 21.8 19.4"
        stroke="#2D8A9E"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M4.5 21.6C7 20.6 9.5 20.6 12 21.6C14.5 22.5 17 22.5 19.8 21.5"
        stroke="#5BB4C7"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function CalendarPage() {
  const [, setLocation] = useLocation();
  const { accountId } = useAccount();

  const [mode, setMode] = useState<"calendar" | "week">("calendar");
  const [currentMonthDate, setCurrentMonthDate] = useState<Date>(() => new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });

  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [selectedAppt, setSelectedAppt] = useState<Appointment | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editDate, setEditDate] = useState("");
  const [editTime, setEditTime] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editPaid, setEditPaid] = useState(false);
  const [editCanceled, setEditCanceled] = useState(false);

  // Month range query for appointments
  const rangeStart = useMemo(() => {
    const d = new Date(currentMonthDate.getFullYear(), currentMonthDate.getMonth() - 1, 1);
    return startOfDay(d);
  }, [currentMonthDate]);

  const rangeEnd = useMemo(() => {
    const d = new Date(currentMonthDate.getFullYear(), currentMonthDate.getMonth() + 2, 1);
    return startOfDay(d);
  }, [currentMonthDate]);

  const { items: allMonthAppointments, loading: apptsLoading } =
    useAppointmentsByRange(rangeStart, rangeEnd);

  // Faculty, exam and event hooks
  const { getBlocksForDay, hasFacultyOnDate } = useFacultySchedule();
  const {
    allItems: allAcademicItems,
    getExamsForDay,
    getEventsForDay,
    examDayKeys,
    eventDayKeys,
  } = useExamDays();

  // Selected Day appointments
  const selectedDayKey = useMemo(() => dayKeyFromDate(selectedDate), [selectedDate]);

  const dayAppointments = useMemo(() => {
    return allMonthAppointments.filter((a) => {
      if (a.dayKey) return a.dayKey === selectedDayKey;
      if (!a.startAt) return false;
      const d = a.startAt.toDate ? a.startAt.toDate() : new Date(a.startAt.seconds * 1000);
      return sameDay(d, selectedDate);
    });
  }, [allMonthAppointments, selectedDayKey, selectedDate]);

  // Selected Day Faculty blocks & Exams
  const dayFacultyBlocks = useMemo(() => {
    return getBlocksForDay(selectedDate.getDay(), selectedDate);
  }, [getBlocksForDay, selectedDate]);

  const dayExams = useMemo(() => {
    return getExamsForDay(selectedDayKey);
  }, [getExamsForDay, selectedDayKey]);

  const dayEvents = useMemo(() => {
    return getEventsForDay(selectedDayKey);
  }, [getEventsForDay, selectedDayKey]);

  // Daily metrics
  const dailyPaidTotal = dayAppointments
    .filter((a) => a.paid && !a.canceled)
    .reduce((sum, a) => sum + (Number(a.amount) || 0), 0);

  const dailyPendingTotal = dayAppointments
    .filter((a) => !a.paid && !a.canceled)
    .reduce((sum, a) => sum + (Number(a.amount) || 0), 0);

  const dailyTotal = dailyPaidTotal + dailyPendingTotal;

  // Month Grid Calculation
  const monthGrid = useMemo(() => {
    const monthStart = startOfMonth(currentMonthDate);
    const monthEnd = startOfNextMonth(currentMonthDate);
    const gridStart = startOfWeekMon(monthStart);

    const cells: Date[] = [];
    for (let w = 0; w < 6; w++) {
      const weekStart = new Date(gridStart);
      weekStart.setDate(gridStart.getDate() + w * 7);

      if (w > 0 && weekStart >= monthEnd) break;

      for (let i = 0; i < 6; i++) {
        // Mon-Sat
        const d = new Date(weekStart);
        d.setDate(weekStart.getDate() + i);
        cells.push(d);
      }
    }
    return cells;
  }, [currentMonthDate]);

  // Week Days (Mon-Sat around selectedDate)
  const currentWeekDays = useMemo(() => {
    return weekDaysMonToSat(selectedDate);
  }, [selectedDate]);

  // Toggle paid status
  async function handleTogglePaid(appt: Appointment, e?: React.MouseEvent) {
    if (e) e.stopPropagation();
    if (!accountId) return;

    const newPaidStatus = !appt.paid;
    try {
      await updateAppointment(accountId, appt.id, { paid: newPaidStatus });
      if (newPaidStatus) {
        celebratePayment();
        setToast({
          type: "ok",
          title: "¡Turno Cobrado!",
          message: `Se marcó como pagado el turno de ${appt.clientNameSnapshot}`,
        });
      }
    } catch (err: any) {
      setToast({
        type: "err",
        title: "Error",
        message: "No se pudo actualizar el estado de pago",
      });
    }
  }

  // Handle Edit appointment
  function openEditModal(appt: Appointment) {
    setSelectedAppt(appt);
    const d = appt.startAt?.toDate
      ? appt.startAt.toDate()
      : new Date(appt.startAt?.seconds * 1000 || 0);

    setEditDate(dayKeyFromDate(d));
    setEditTime(
      `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`
    );
    setEditAmount(String(appt.amount || ""));
    setEditDescription(appt.description || "");
    setEditPaid(Boolean(appt.paid));
    setEditCanceled(Boolean(appt.canceled));
    setIsEditing(true);
  }

  async function handleSaveEdit() {
    if (!selectedAppt || !accountId) return;

    try {
      const [year, month, day] = editDate.split("-").map(Number);
      const [hours, minutes] = editTime.split(":").map(Number);

      if (!year || !month || !day || isNaN(hours) || isNaN(minutes)) {
        setToast({
          type: "warn",
          title: "Fecha u hora inválida",
          message: "Por favor verificá la fecha y el horario ingresados.",
        });
        return;
      }

      const newDate = new Date(year, month - 1, day, hours, minutes, 0, 0);

      if (newDate.getDay() === 0) {
        setToast({
          type: "warn",
          title: "Domingo cerrado",
          message: "No se pueden agendar turnos los domingos. Por favor elegí otro día.",
        });
        return;
      }

      const dayKey = dayKeyFromDate(newDate);
      const monthKey = monthKeyFromDate(newDate);

      await updateAppointment(accountId, selectedAppt.id, {
        amount: Number(editAmount) || 0,
        description: editDescription.trim(),
        paid: editPaid,
        canceled: editCanceled,
        startAt: Timestamp.fromDate(newDate),
        dayKey,
        monthKey,
      });

      if (editPaid && !selectedAppt.paid && !editCanceled) {
        celebratePayment();
      }

      setIsEditing(false);
      setSelectedAppt(null);
      setToast({
        type: "ok",
        title: "Turno Actualizado",
        message: "Día, horario y detalles actualizados exitosamente 💅",
      });
    } catch (err: any) {
      setToast({
        type: "err",
        title: "Error al actualizar",
        message: err.message,
      });
    }
  }

  // Handle Delete appointment
  async function handleDeleteAppointment(apptId: string) {
    if (!accountId) return;
    if (!window.confirm("¿Seguro que deseas eliminar este turno?")) return;

    try {
      await deleteAppointment(accountId, apptId);
      setIsEditing(false);
      setSelectedAppt(null);
      setToast({
        type: "ok",
        title: "Turno Eliminado",
        message: "El turno fue eliminado del calendario.",
      });
    } catch (err: any) {
      setToast({
        type: "err",
        title: "Error",
        message: "No se pudo eliminar el turno",
      });
    }
  }

  function changeMonth(delta: number) {
    const next = new Date(currentMonthDate);
    next.setMonth(next.getMonth() + delta);
    setCurrentMonthDate(next);
  }

  return (
    <div className="min-h-screen bg-[#FAF5F8] pb-24">
      <AppHeader subtitle="Agenda y Planificación" />
      <Toast flash={toast} onClose={() => setToast(null)} />

      <UpcomingEventsBanner
        items={allAcademicItems}
        onSelectDate={(date) => {
          setSelectedDate(date);
          setCurrentMonthDate(new Date(date.getFullYear(), date.getMonth(), 1));
        }}
      />

      <main className="max-w-2xl mx-auto px-4 sm:px-6 pt-4 space-y-4">
        {/* Mode Selector Capsule */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex bg-[#FBF0F4] p-1 rounded-2xl border border-[#EED7E2] w-fit">
            <button
              onClick={() => setMode("calendar")}
              className={`px-4 py-1.5 rounded-xl text-xs font-extrabold transition-all ${
                mode === "calendar"
                  ? "bg-white text-[#D48C9E] shadow-xs"
                  : "text-[#826F84] hover:text-[#2E1E2F]"
              }`}
            >
              Mes Completo
            </button>
            <button
              onClick={() => setMode("week")}
              className={`px-4 py-1.5 rounded-xl text-xs font-extrabold transition-all ${
                mode === "week"
                  ? "bg-white text-[#D48C9E] shadow-xs"
                  : "text-[#826F84] hover:text-[#2E1E2F]"
              }`}
            >
              Semanal
            </button>
          </div>

          <button
            onClick={() => setLocation(`/appointments?date=${selectedDayKey}`)}
            className="px-3.5 py-1.5 rounded-2xl bg-[#D48C9E] text-white font-extrabold text-xs flex items-center gap-1.5 hover:bg-[#B96B80] active:scale-95 transition-all shadow-md shadow-[#D48C9E]/25"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nuevo Turno</span>
          </button>
        </div>

        {/* View 1: Month Calendar Grid */}
        {mode === "calendar" && (
          <div
            className={`relative overflow-hidden glass-card rounded-3xl p-4 sm:p-5 ${
              currentMonthDate.getMonth() === 11 ? "pt-6 sm:pt-6" : ""
            } subtle-shadow border border-[#EED7E2]`}
          >
            {currentMonthDate.getMonth() === 11 && <ChristmasGarland />}
            {/* Month Header Navigation */}
            <div className="flex items-center justify-between mb-3 px-1">
              <h2 className="text-base font-extrabold text-[#2E1E2F] capitalize">
                {currentMonthDate.toLocaleDateString("es-AR", {
                  month: "long",
                  year: "numeric",
                })}
              </h2>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => changeMonth(-1)}
                  className="w-8 h-8 rounded-xl flex items-center justify-center bg-[#FAF5F8] border border-[#EED7E2] text-[#826F84] hover:text-[#2E1E2F] hover:bg-[#FBF0F4] transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setCurrentMonthDate(new Date())}
                  className="px-2.5 h-8 rounded-xl flex items-center justify-center bg-[#FBF0F4] border border-[#EED7E2] text-[#D48C9E] text-xs font-bold hover:bg-white transition-colors"
                >
                  Hoy
                </button>
                <button
                  onClick={() => changeMonth(1)}
                  className="w-8 h-8 rounded-xl flex items-center justify-center bg-[#FAF5F8] border border-[#EED7E2] text-[#826F84] hover:text-[#2E1E2F] hover:bg-[#FBF0F4] transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Days of week header (Lun - Sáb) */}
            <div className="grid grid-cols-6 gap-1 text-center mb-1">
              {["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"].map((d) => (
                <div key={d} className="text-[11px] font-extrabold text-[#826F84] py-1">
                  {d}
                </div>
              ))}
            </div>

            {/* Month Cells Grid */}
            <div className="grid grid-cols-6 gap-1">
              {monthGrid.map((date, idx) => {
                const dayKey = dayKeyFromDate(date);
                const isSelected = sameDay(date, selectedDate);
                const isCurrentMonth = date.getMonth() === currentMonthDate.getMonth();
                const isToday = sameDay(date, new Date());
                const isChristmas = isChristmasDay(date);
                const isNewYear = isNewYearDay(date);
                const isBeach = isBeachDay(date);

                // Turnos del día
                const countAppts = allMonthAppointments.filter(
                  (a) => a.dayKey === dayKey && !a.canceled
                ).length;

                // Eventos del día
                const hasFaculty = hasFacultyOnDate(date);
                const hasExam = examDayKeys.has(dayKey);
                const hasEvent = eventDayKeys.has(dayKey);

                const hasAppts = countAppts > 0;

                const specialTitle = isChristmas
                  ? "Navidad 🎄"
                  : isNewYear
                  ? "Año Nuevo 🎆"
                  : isBeach
                  ? "Playa 🏖️"
                  : undefined;

                return (
                  <button
                    key={idx}
                    onClick={() => setSelectedDate(date)}
                    title={specialTitle}
                    className={`relative min-h-[58px] p-1 rounded-2xl flex flex-col items-center justify-between transition-all duration-150 active:scale-95 ${
                      isSelected
                        ? "bg-[#D48C9E] text-white shadow-md shadow-[#D48C9E]/35 border-2 border-[#D48C9E]"
                        : isToday
                        ? `bg-[#FCD8E3] text-[#2E1E2F] font-black ${hasAppts ? "border-2 border-[#D48C9E]" : "border border-[#F3BCCB]"} shadow-xs`
                        : isChristmas
                        ? `bg-[#EBF8F2] text-[#2E1E2F] font-bold shadow-xs hover:bg-[#DFF3E9] ${hasAppts ? "border-2 border-[#D48C9E]" : "border border-[#B7DFC8]"}`
                        : isNewYear
                        ? `bg-[#FFF9EB] text-[#2E1E2F] font-bold shadow-xs hover:bg-[#FEF2D6] ${hasAppts ? "border-2 border-[#D48C9E]" : "border border-[#F0D999]"}`
                        : isBeach
                        ? `bg-[#EBF6F9] text-[#2E1E2F] font-bold shadow-xs hover:bg-[#DDF0F6] ${hasAppts ? "border-2 border-[#D48C9E]" : "border border-[#B9DCE7]"}`
                        : hasAppts
                        ? "bg-white text-[#2E1E2F] border-2 border-[#D48C9E] font-bold shadow-xs hover:bg-[#FBF0F4]"
                        : isCurrentMonth
                        ? "bg-[#FAF5F8]/70 hover:bg-white text-[#2E1E2F] border border-[#EED7E2]/50"
                        : "bg-transparent text-[#826F84]/35 border border-transparent"
                    }`}
                  >
                    <span
                      className={`text-xs font-black leading-none ${
                        isSelected ? "text-white" : isToday ? "text-[#2E1E2F]" : ""
                      }`}
                    >
                      {date.getDate()}
                    </span>

                    {isChristmas && (
                      <ChristmasTreeIcon
                        className={`w-5 h-5 my-0.5 transition-transform ${
                          isSelected ? "drop-shadow-[0_1px_2px_rgba(255,255,255,0.65)] scale-105" : ""
                        }`}
                      />
                    )}
                    {isNewYear && (
                      <FireworksIcon
                        className={`w-5 h-5 my-0.5 transition-transform ${
                          isSelected ? "drop-shadow-[0_1px_2px_rgba(255,255,255,0.65)] scale-105" : ""
                        }`}
                      />
                    )}
                    {isBeach && (
                      <BeachIcon
                        className={`w-5 h-5 my-0.5 transition-transform ${
                          isSelected ? "drop-shadow-[0_1px_2px_rgba(255,255,255,0.65)] scale-105" : ""
                        }`}
                      />
                    )}

                    {/* Indicator Dots / Badges */}
                    <div className="flex items-center gap-0.5 mt-auto mb-0.5">
                      {countAppts > 0 && (
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isSelected ? "bg-white" : "bg-[#D48C9E]"
                          }`}
                          title={`${countAppts} turnos`}
                        />
                      )}
                      {hasFaculty && (
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isSelected ? "bg-white/80" : "bg-[#7D6B90]"
                          }`}
                          title="Facultad"
                        />
                      )}
                      {hasExam && (
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isSelected ? "bg-amber-300" : "bg-[#C57D5D]"
                          }`}
                          title="Parcial / Final"
                        />
                      )}
                      {hasEvent && (
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isSelected ? "bg-cyan-200" : "bg-[#2D8A9E]"
                          }`}
                          title="Evento"
                        />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Subtle color legend */}
            <div className="flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1 mt-3 pt-2.5 border-t border-[#EED7E2]/50 text-[10px] font-bold text-[#826F84]">
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#D48C9E]" />
                Turnos
              </span>
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#7D6B90]" />
                Facultad
              </span>
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C57D5D]" />
                Parciales
              </span>
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2D8A9E]" />
                Eventos
              </span>
            </div>
          </div>
        )}

        {/* View 2: Week Strip Carousel */}
        {mode === "week" && (
          <div
            className={`relative overflow-hidden glass-card rounded-3xl p-4 ${
              currentWeekDays.some((d) => d.getMonth() === 11) ? "pt-6" : ""
            } subtle-shadow border border-[#EED7E2]`}
          >
            {currentWeekDays.some((d) => d.getMonth() === 11) && <ChristmasGarland />}
            <div className="flex items-center justify-between gap-1">
              {currentWeekDays.map((date) => {
                const isSelected = sameDay(date, selectedDate);
                const isToday = sameDay(date, new Date());
                const isChristmas = isChristmasDay(date);
                const isNewYear = isNewYearDay(date);
                const isBeach = isBeachDay(date);
                const dk = dayKeyFromDate(date);
                const count = allMonthAppointments.filter(
                  (a) => a.dayKey === dk && !a.canceled
                ).length;
                const hasAppts = count > 0;
                const hasFaculty = hasFacultyOnDate(date);
                const hasExam = examDayKeys.has(dk);
                const hasEvent = eventDayKeys.has(dk);

                const specialTitle = isChristmas
                  ? "Navidad 🎄"
                  : isNewYear
                  ? "Año Nuevo 🎆"
                  : isBeach
                  ? "Playa 🏖️"
                  : undefined;

                return (
                  <button
                    key={dk}
                    onClick={() => setSelectedDate(date)}
                    title={specialTitle}
                    className={`flex-1 py-3 px-1 rounded-2xl flex flex-col items-center gap-1 transition-all ${
                      isSelected
                        ? "bg-[#D48C9E] text-white shadow-md shadow-[#D48C9E]/35 border-2 border-[#D48C9E] scale-105"
                        : isToday
                        ? `bg-[#FCD8E3] text-[#2E1E2F] font-black ${hasAppts ? "border-2 border-[#D48C9E]" : "border border-[#F3BCCB]"}`
                        : isChristmas
                        ? `bg-[#EBF8F2] text-[#2E1E2F] font-bold hover:bg-[#DFF3E9] ${hasAppts ? "border-2 border-[#D48C9E]" : "border border-[#B7DFC8]"}`
                        : isNewYear
                        ? `bg-[#FFF9EB] text-[#2E1E2F] font-bold hover:bg-[#FEF2D6] ${hasAppts ? "border-2 border-[#D48C9E]" : "border border-[#F0D999]"}`
                        : isBeach
                        ? `bg-[#EBF6F9] text-[#2E1E2F] font-bold hover:bg-[#DDF0F6] ${hasAppts ? "border-2 border-[#D48C9E]" : "border border-[#B9DCE7]"}`
                        : hasAppts
                        ? "bg-white text-[#2E1E2F] border-2 border-[#D48C9E] shadow-xs font-bold hover:bg-[#FBF0F4]"
                        : "bg-[#FAF5F8] text-[#2E1E2F] hover:bg-white border border-[#EED7E2]"
                    }`}
                  >
                    <span className="text-[10px] uppercase font-extrabold opacity-80">
                      {weekdayName(date.getDay()).slice(0, 3)}
                    </span>
                    <span className="text-sm font-black flex items-center gap-0.5">
                      {date.getDate()}
                      {isChristmas && <ChristmasTreeIcon className="w-3.5 h-3.5" />}
                      {isNewYear && <FireworksIcon className="w-3.5 h-3.5" />}
                      {isBeach && <BeachIcon className="w-3.5 h-3.5" />}
                    </span>
                    <div className="flex gap-0.5">
                      {count > 0 && (
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isSelected ? "bg-white" : "bg-[#D48C9E]"
                          }`}
                        />
                      )}
                      {hasFaculty && (
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isSelected ? "bg-white/80" : "bg-[#7D6B90]"
                          }`}
                        />
                      )}
                      {hasExam && (
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isSelected ? "bg-amber-300" : "bg-[#C57D5D]"
                          }`}
                        />
                      )}
                      {hasEvent && (
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isSelected ? "bg-cyan-200" : "bg-[#2D8A9E]"
                          }`}
                        />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Selected Day Agenda Header */}
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-[#EED7E2] subtle-shadow space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-black text-[#2E1E2F] capitalize truncate">
                  {selectedDate.toLocaleDateString("es-AR", {
                    weekday: "long",
                    day: "numeric",
                    month: "short",
                  })}
                </h3>
                {sameDay(selectedDate, new Date()) && (
                  <span className="px-2 py-0.5 rounded-full bg-[#FBF0F4] text-[#D48C9E] text-[10px] font-extrabold border border-[#EED7E2] shrink-0">
                    Hoy
                  </span>
                )}
                {isChristmasDay(selectedDate) && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#EBF8F2] text-[#2F7D57] text-[10px] font-extrabold border border-[#B7DFC8] shrink-0">
                    <ChristmasTreeIcon className="w-3 h-3" />
                    Navidad
                  </span>
                )}
                {isNewYearDay(selectedDate) && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FFF9EB] text-[#B37E18] text-[10px] font-extrabold border border-[#F0D999] shrink-0">
                    <FireworksIcon className="w-3 h-3" />
                    Año Nuevo
                  </span>
                )}
                {isBeachDay(selectedDate) && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#EBF6F9] text-[#2D8A9E] text-[10px] font-extrabold border border-[#B9DCE7] shrink-0">
                    <BeachIcon className="w-3 h-3" />
                    Playa
                  </span>
                )}
              </div>
              <p className="text-xs text-[#826F84] font-semibold mt-0.5">
                {dayAppointments.length === 0
                  ? "Sin turnos agendados"
                  : `${dayAppointments.length} ${dayAppointments.length === 1 ? "turno agendado" : "turnos agendados"}`}
              </p>
            </div>

            {/* Daily revenue metrics */}
            {dailyTotal > 0 ? (
              <div className="text-right shrink-0">
                <div className="text-sm sm:text-base font-black text-[#2E1E2F]">
                  ${fmtMoney(dailyTotal)}
                </div>
                <div className="flex items-center justify-end gap-1.5 text-[10px] font-bold mt-0.5">
                  {dailyPaidTotal > 0 && (
                    <span className="text-[#4E9B78]">${fmtMoney(dailyPaidTotal)} cobrado</span>
                  )}
                  {dailyPendingTotal > 0 && (
                    <span className="text-[#DFA559]">
                      {dailyPaidTotal > 0 ? "• " : ""}${fmtMoney(dailyPendingTotal)} pendiente
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-right shrink-0">
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold text-[#826F84] bg-[#FAF5F8] border border-[#EED7E2]">
                  Día libre ✨
                </span>
              </div>
            )}
          </div>

          {/* Banner of Faculty, Exam or Event if any today */}
          {(dayFacultyBlocks.length > 0 || dayExams.length > 0 || dayEvents.length > 0) && (
            <div className="pt-2.5 border-t border-[#EED7E2]/50 space-y-2">
              {dayFacultyBlocks.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center gap-2 p-2.5 rounded-2xl bg-[#F3EEF7] border border-[#D8CFE0] text-[#7D6B90]"
                >
                  <GraduationCap className="w-4 h-4 shrink-0" />
                  <div className="text-xs font-bold truncate">
                    <span>{b.label || "Facultad"}:</span>{" "}
                    <span className="font-semibold text-[#2E1E2F]">
                      {b.startTime} a {b.endTime} hs
                    </span>
                  </div>
                </div>
              ))}

              {dayExams.map((e) => (
                <div
                  key={e.id}
                  className="flex items-center gap-2 p-2.5 rounded-2xl bg-[#FAF1EC] border border-[#E8D2C5] text-[#C57D5D]"
                >
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <div className="text-xs font-bold truncate">
                    <span>Parcial / Examen:</span>{" "}
                    <span className="font-semibold text-[#2E1E2F]">
                      {e.label} {e.startTime ? `(${e.startTime} hs)` : ""}
                    </span>
                  </div>
                </div>
              ))}

              {dayEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center gap-2 p-2.5 rounded-2xl bg-[#EBF6F9] border border-[#C5E2EB] text-[#2D8A9E]"
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <div className="text-xs font-bold truncate">
                    <span>Evento:</span>{" "}
                    <span className="font-semibold text-[#2E1E2F]">
                      {ev.label} {ev.startTime ? `(${ev.startTime} hs)` : ""}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Selected Day Appointments List */}
        <div className="space-y-2.5">
          {dayAppointments.length === 0 ? (
            <div className="bg-white/80 rounded-3xl p-8 text-center border border-[#EED7E2] subtle-shadow space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#FBF0F4] text-[#D48C9E] flex items-center justify-center mx-auto">
                <CalendarIcon className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-extrabold text-[#2E1E2F]">
                  No hay turnos para este día
                </h4>
                <p className="text-xs text-[#826F84] font-medium mt-1 max-w-xs mx-auto">
                  Aprovechá para estudiar o agregá un nuevo turno para esta fecha.
                </p>
              </div>
              <button
                onClick={() => setLocation(`/appointments?date=${selectedDayKey}`)}
                className="px-4 py-2 rounded-xl bg-[#D48C9E] text-white text-xs font-extrabold hover:bg-[#B96B80] active:scale-95 transition-all shadow-md shadow-[#D48C9E]/20"
              >
                + Agendar Turno
              </button>
            </div>
          ) : (
            dayAppointments.map((appt) => {
              const apptDate = appt.startAt?.toDate
                ? appt.startAt.toDate()
                : new Date(appt.startAt?.seconds * 1000 || 0);

              return (
                <div
                  key={appt.id}
                  onClick={() => openEditModal(appt)}
                  className={`group bg-white rounded-3xl p-3.5 sm:p-4 border ${
                    appt.canceled
                      ? "border-red-200 bg-red-50/30 opacity-75"
                      : "border-[#EED7E2] hover:border-[#D48C9E]/50"
                  } subtle-shadow transition-all cursor-pointer flex items-center justify-between gap-3.5 active:scale-[0.99]`}
                >
                  {/* Left: 24hs Time Block */}
                  <div
                    className={`w-16 h-14 rounded-2xl border flex flex-col items-center justify-center shrink-0 shadow-xs ${
                      appt.canceled
                        ? "bg-red-50 border-red-200"
                        : "bg-[#FBF0F4] border-[#EED7E2]"
                    }`}
                  >
                    <span
                      className={`text-sm font-black tracking-tight leading-none ${
                        appt.canceled ? "text-red-700 line-through" : "text-[#2E1E2F]"
                      }`}
                    >
                      {fmtTime(apptDate)}
                    </span>
                    <span
                      className={`text-[10px] font-extrabold uppercase tracking-wider mt-1 leading-none ${
                        appt.canceled ? "text-red-500" : "text-[#D48C9E]"
                      }`}
                    >
                      hs
                    </span>
                  </div>

                  {/* Middle: Client and Service Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4
                        className={`font-black text-sm sm:text-base truncate ${
                          appt.canceled ? "text-gray-500 line-through" : "text-[#2E1E2F]"
                        }`}
                      >
                        {appt.clientNameSnapshot}
                      </h4>
                      {appt.canceled && (
                        <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px] font-black border border-red-200 shrink-0">
                          Cancelado
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#826F84] font-medium truncate mt-0.5">
                      {appt.description || "Servicio de Manicuría"}
                    </p>
                    <div
                      className={`text-xs font-black mt-1 ${
                        appt.canceled ? "text-gray-400 line-through" : "text-[#D48C9E]"
                      }`}
                    >
                      ${fmtMoney(appt.amount)}
                    </div>
                  </div>

                  {/* Right: Payment status button */}
                  <div className="shrink-0">
                    <button
                      type="button"
                      onClick={(e) => handleTogglePaid(appt, e)}
                      className={`px-3 py-2 rounded-2xl text-xs font-extrabold flex items-center gap-1.5 transition-all active:scale-95 shadow-xs ${
                        appt.canceled
                          ? "bg-gray-100 text-gray-500 border border-gray-200"
                          : appt.paid
                          ? "bg-[#EBF8F2] text-[#4E9B78] border border-[#A7F3D0]"
                          : "bg-[#FFFBEB] text-[#DFA559] border border-[#FDE68A]"
                      }`}
                    >
                      {appt.canceled ? (
                        <span>Cancelado</span>
                      ) : appt.paid ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Pagó</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-3.5 h-3.5" />
                          <span>Pendiente</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </main>

      {/* Appointment Details & Edit Modal */}
      <Modal
        isOpen={isEditing}
        onClose={() => {
          setIsEditing(false);
          setSelectedAppt(null);
        }}
        title="Detalles y Edición del Turno"
      >
        {selectedAppt && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-[#FBF0F4] border border-[#EED7E2]">
              <div className="text-xs font-bold text-[#826F84] uppercase tracking-wider">
                Clienta
              </div>
              <div className="text-base font-black text-[#2E1E2F] mt-0.5">
                {selectedAppt.clientNameSnapshot}
              </div>
            </div>

            {/* Fecha y Hora del Turno */}
            <div className="p-4 rounded-2xl bg-white border border-[#EED7E2] space-y-2.5 shadow-xs">
              <div className="text-xs font-extrabold text-[#2E1E2F] uppercase tracking-wider flex items-center gap-1.5">
                <CalendarIcon className="w-4 h-4 text-[#D48C9E]" />
                <span>Fecha y Horario del Turno</span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#826F84] pl-1">
                    Día
                  </label>
                  <input
                    type="date"
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FAF5F8] border border-[#EED7E2] text-[#2E1E2F] font-bold text-xs focus:outline-none focus:border-[#D48C9E]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#826F84] pl-1">
                    Horario
                  </label>
                  <input
                    type="time"
                    value={editTime}
                    onChange={(e) => setEditTime(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FAF5F8] border border-[#EED7E2] text-[#2E1E2F] font-bold text-xs focus:outline-none focus:border-[#D48C9E]"
                  />
                </div>
              </div>
            </div>

            {/* Monto */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#826F84] pl-1">
                Monto ($)
              </label>
              <input
                type="number"
                value={editAmount}
                onChange={(e) => setEditAmount(e.target.value)}
                placeholder="Ej: 15000"
                className="w-full px-4 py-3 rounded-2xl bg-[#FAF5F8] border border-[#EED7E2] text-[#2E1E2F] font-bold text-sm focus:outline-none focus:border-[#D48C9E]"
              />
            </div>

            {/* Estado del Turno y Cobro */}
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#826F84] pl-1">
                  Estado Cobro
                </label>
                <button
                  type="button"
                  onClick={() => setEditPaid(!editPaid)}
                  className={`w-full py-2.5 px-3 rounded-2xl border flex flex-col items-center justify-center text-xs font-extrabold transition-all active:scale-[0.99] ${
                    editPaid
                      ? "bg-[#EBF8F2] border-[#A7F3D0] text-[#4E9B78]"
                      : "bg-[#FFFBEB] border-[#FDE68A] text-[#DFA559]"
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    {editPaid ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                    <span>{editPaid ? "Cobrado ✅" : "Pendiente ⏳"}</span>
                  </span>
                </button>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#826F84] pl-1">
                  Estado Turno
                </label>
                <button
                  type="button"
                  onClick={() => setEditCanceled(!editCanceled)}
                  className={`w-full py-2.5 px-3 rounded-2xl border flex flex-col items-center justify-center text-xs font-extrabold transition-all active:scale-[0.99] ${
                    editCanceled
                      ? "bg-[#FEF2F2] border-[#FCA5A5] text-[#DC2626]"
                      : "bg-[#FAF5F8] border-[#EED7E2] text-[#2E1E2F]"
                  }`}
                >
                  <span>{editCanceled ? "Cancelado ❌" : "Activo ✨"}</span>
                </button>
              </div>
            </div>

            {/* Descripción */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#826F84] pl-1">
                Descripción / Servicio
              </label>
              <textarea
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                rows={2}
                placeholder="Ej: Semipermanente con soft gel y diseño nail art..."
                className="w-full px-4 py-3 rounded-2xl bg-[#FAF5F8] border border-[#EED7E2] text-[#2E1E2F] font-medium text-sm focus:outline-none focus:border-[#D48C9E] resize-none"
              />
            </div>

            {/* Botones de acción */}
            <div className="pt-2 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => handleDeleteAppointment(selectedAppt.id)}
                className="px-4 py-3 rounded-2xl bg-[#FEF2F2] text-[#DC2626] border border-[#FCA5A5] text-xs font-extrabold hover:bg-red-100 flex items-center gap-1.5 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Eliminar
              </button>

              <button
                type="button"
                onClick={handleSaveEdit}
                className="flex-1 py-3 px-4 rounded-2xl bg-[#D48C9E] text-white text-xs font-extrabold hover:bg-[#B96B80] active:scale-95 transition-all shadow-md shadow-[#D48C9E]/20"
              >
                Guardar Cambios
              </button>
            </div>
          </div>
        )}
      </Modal>

      <BottomNav />
    </div>
  );
}
