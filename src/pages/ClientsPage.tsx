// src/pages/ClientsPage.tsx
import React, { useMemo, useState } from "react";
import { useLocation } from "wouter";
import {
  Search,
  Plus,
  ChevronRight,
  ChevronLeft,
  Users,
  Trophy,
  RefreshCw,
  Crown,
} from "lucide-react";

import AppHeader from "../components/AppHeader";
import BottomNav from "../components/BottomNav";
import Modal from "../components/Modal";
import Toast, { ToastMessage } from "../components/Toast";
import { createClientDirect, Client } from "../hooks/useClients";
import {
  useClientsYearly,
  ClientYearMetrics,
} from "../hooks/useClientsYearly";
import { useAccount } from "../hooks/useAccount";
import { fmtMoney, normalizeText } from "../lib/normalize";

function ClientCard({
  client,
  metrics,
  year,
  onClick,
}: {
  client: Client;
  metrics?: ClientYearMetrics;
  year: number;
  onClick: () => void;
}) {
  const totalTurns = metrics?.totalTurns ?? 0;
  const pendingTurns = metrics?.pendingTurns ?? 0;
  const totalSpent = metrics?.totalSpent ?? 0;

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-3xl p-4 border border-[#EED7E2] subtle-shadow hover:border-[#D48C9E]/50 transition-all cursor-pointer flex items-center justify-between gap-3 active:scale-[0.99]"
    >
      <div className="flex-1 truncate">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-2xl bg-[#FBF0F4] text-[#D48C9E] flex items-center justify-center font-bold text-xs shrink-0 border border-[#EED7E2]">
            {client.name.slice(0, 2).toUpperCase()}
          </div>
          <div className="truncate">
            <h4 className="font-extrabold text-sm text-[#2E1E2F] truncate">
              {client.name}
            </h4>
            {client.phone && (
              <p className="text-[11px] text-[#826F84] font-medium leading-none mt-0.5">
                {client.phone}
              </p>
            )}
          </div>
        </div>

        {/* Badges del año seleccionado */}
        <div className="flex flex-wrap items-center gap-1.5 mt-2.5 pl-1">
          {totalTurns > 0 ? (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#FBF0F4] text-[#D48C9E] border border-[#EED7E2]">
              💅 {totalTurns} {totalTurns === 1 ? "Turno" : "Turnos"}
            </span>
          ) : (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FAF5F8] text-[#826F84] border border-[#EED7E2]/70">
              Sin turnos en {year}
            </span>
          )}

          {pendingTurns > 0 && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#FFFBEB] text-[#DFA559] border border-[#FDE68A]">
              ⏳ {pendingTurns} impago{pendingTurns === 1 ? "" : "s"}
            </span>
          )}

          {totalSpent > 0 && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#EBF8F2] text-[#4E9B78] border border-[#A7F3D0]">
              💵 ${fmtMoney(totalSpent)}
            </span>
          )}
        </div>
      </div>

      <div className="w-8 h-8 rounded-xl bg-[#FAF5F8] flex items-center justify-center text-[#826F84] shrink-0 border border-[#EED7E2]">
        <ChevronRight className="w-4 h-4" />
      </div>
    </div>
  );
}

function getRankBadgeClasses(index: number) {
  if (index === 0) {
    return "bg-[#FEF3C7] text-[#B45309] border-[#FCD34D]";
  }
  if (index === 1) {
    return "bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]";
  }
  if (index === 2) {
    return "bg-[#FFEDD5] text-[#C2410C] border-[#FDBA74]";
  }
  return "bg-[#FBF0F4] text-[#D48C9E] border-[#EED7E2]";
}

export default function ClientsPage() {
  const [, setLocation] = useLocation();
  const { accountId } = useAccount();

  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState<number>(currentYear);
  const [tab, setTab] = useState<"directory" | "top10">("directory");
  const [query, setQuery] = useState("");
  const [onlyWithTurns, setOnlyWithTurns] = useState(false);

  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newClientName, setNewClientName] = useState("");
  const [newClientPhone, setNewClientPhone] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const {
    clients,
    byClientId,
    yearTotalPaid,
    top10,
    loading,
    loadingYear,
    refresh,
  } = useClientsYearly(year);

  // Filtrado 100% en memoria (0 consultas extra a Firebase al escribir)
  const filteredClients = useMemo(() => {
    const q = normalizeText(query);
    return clients.filter((c) => {
      if (onlyWithTurns && !(byClientId[c.id]?.totalTurns > 0)) {
        return false;
      }
      if (!q) return true;
      const nameMatch = (c.nameLower || normalizeText(c.name)).includes(q);
      const phoneMatch = c.phone ? normalizeText(c.phone).includes(q) : false;
      return nameMatch || phoneMatch;
    });
  }, [clients, byClientId, query, onlyWithTurns]);

  const activeClientsCount = useMemo(
    () =>
      clients.reduce(
        (acc, c) => acc + (byClientId[c.id]?.totalTurns > 0 ? 1 : 0),
        0
      ),
    [clients, byClientId]
  );

  const top10Total = useMemo(
    () => top10.reduce((sum, item) => sum + item.totalSpent, 0),
    [top10]
  );

  const top10Share =
    yearTotalPaid > 0 ? Math.round((top10Total / yearTotalPaid) * 100) : 0;

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!newClientName.trim() || !accountId) return;

    try {
      setIsCreating(true);
      const newId = await createClientDirect(
        accountId,
        newClientName.trim(),
        newClientPhone.trim()
      );
      setIsModalOpen(false);
      setNewClientName("");
      setNewClientPhone("");
      setToast({
        type: "ok",
        title: "¡Clienta Creada!",
        message: `Se registró a ${newClientName} exitosamente.`,
      });
      setLocation(`/clients/${newId}`);
    } catch (err: any) {
      setToast({
        type: "err",
        title: "Error",
        message: err.message,
      });
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF5F8] pb-24">
      <AppHeader title="Clientas" subtitle={`Resumen y directorio · ${year}`} />
      <Toast flash={toast} onClose={() => setToast(null)} />

      <main className="max-w-xl mx-auto px-4 sm:px-6 pt-4 space-y-4">
        {/* Year Navigator (siempre inicia en el año actual) */}
        <div className="flex items-center justify-between glass-card p-3 rounded-2xl border border-[#EED7E2]">
          <button
            type="button"
            onClick={() => setYear((y) => y - 1)}
            aria-label="Año anterior"
            className="w-9 h-9 rounded-xl flex items-center justify-center bg-[#FAF5F8] border border-[#EED7E2] text-[#826F84] hover:text-[#2E1E2F] hover:bg-[#FBF0F4] transition-colors active:scale-95"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2">
            <span className="text-base font-black text-[#2E1E2F]">
              Año {year}
            </span>
            {year !== currentYear && (
              <button
                type="button"
                onClick={() => setYear(currentYear)}
                className="px-2.5 py-1 rounded-full bg-[#FBF0F4] border border-[#EED7E2] text-[10px] font-extrabold text-[#D48C9E] hover:bg-[#D48C9E] hover:text-white transition-colors"
              >
                Hoy ({currentYear})
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={refresh}
              title="Actualizar datos del año"
              aria-label="Actualizar datos del año"
              className="w-9 h-9 rounded-xl flex items-center justify-center bg-[#FAF5F8] border border-[#EED7E2] text-[#826F84] hover:text-[#D48C9E] hover:bg-[#FBF0F4] transition-colors active:scale-95"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
              />
            </button>
            <button
              type="button"
              onClick={() => setYear((y) => y + 1)}
              aria-label="Año siguiente"
              className="w-9 h-9 rounded-xl flex items-center justify-center bg-[#FAF5F8] border border-[#EED7E2] text-[#826F84] hover:text-[#2E1E2F] hover:bg-[#FBF0F4] transition-colors active:scale-95"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tab Selector: Directorio / Top 10 */}
        <div className="flex bg-[#FBF0F4] p-1 rounded-2xl border border-[#EED7E2] w-full">
          <button
            type="button"
            onClick={() => setTab("directory")}
            className={`flex-1 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center gap-1.5 ${
              tab === "directory"
                ? "bg-white text-[#D48C9E] shadow-xs"
                : "text-[#826F84] hover:text-[#2E1E2F]"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Directorio ({clients.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setTab("top10")}
            className={`flex-1 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center gap-1.5 ${
              tab === "top10"
                ? "bg-white text-[#D48C9E] shadow-xs"
                : "text-[#826F84] hover:text-[#2E1E2F]"
            }`}
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>Top 10 · {year}</span>
          </button>
        </div>

        {/* TAB 1: DIRECTORIO */}
        {tab === "directory" && (
          <div className="space-y-3">
            {/* Search and Add Top Bar */}
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#826F84]" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar clienta por nombre..."
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white border border-[#EED7E2] text-[#2E1E2F] placeholder-[#826F84] font-semibold text-sm focus:outline-none focus:border-[#D48C9E] focus:ring-2 focus:ring-[#D48C9E]/20"
                />
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="px-3.5 py-3 rounded-2xl bg-[#D48C9E] text-white font-extrabold text-xs flex items-center gap-1.5 hover:bg-[#B96B80] active:scale-95 transition-all shadow-md shadow-[#D48C9E]/25 shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Nueva Clienta</span>
              </button>
            </div>

            {/* Filtro rápido de actividad en el año */}
            <div className="flex items-center justify-between px-1">
              <span className="text-[11px] font-bold text-[#826F84]">
                {activeClientsCount}{" "}
                {activeClientsCount === 1
                  ? "clienta con turnos"
                  : "clientas con turnos"}{" "}
                en {year}
              </span>
              <button
                type="button"
                onClick={() => setOnlyWithTurns((v) => !v)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold border transition-all ${
                  onlyWithTurns
                    ? "bg-[#D48C9E] text-white border-[#D48C9E]"
                    : "bg-white text-[#826F84] border-[#EED7E2] hover:border-[#D48C9E]/60"
                }`}
              >
                {onlyWithTurns ? `Solo con turnos en ${year}` : `Filtrar con turnos ${year}`}
              </button>
            </div>

            {/* Clients List */}
            <div className="space-y-2.5">
              {loading && clients.length === 0 ? (
                <div className="bg-white rounded-3xl p-8 text-center border border-[#EED7E2] subtle-shadow">
                  <p className="text-xs font-bold text-[#826F84]">
                    Cargando clientas...
                  </p>
                </div>
              ) : filteredClients.length === 0 ? (
                <div className="bg-white rounded-3xl p-8 text-center border border-[#EED7E2] subtle-shadow space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#FBF0F4] text-[#D48C9E] flex items-center justify-center mx-auto">
                    <Users className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-sm font-extrabold text-[#2E1E2F]">
                      {query
                        ? "No se encontraron clientas"
                        : onlyWithTurns
                        ? `Ninguna clienta registró turnos en ${year}`
                        : "Aún no hay clientas registradas"}
                    </h4>
                    <p className="text-xs text-[#826F84] font-medium mt-1 max-w-xs mx-auto">
                      {query
                        ? "Podés crear una nueva clienta con ese nombre tocando el botón de arriba."
                        : onlyWithTurns
                        ? "Quitá el filtro para ver todo tu directorio de clientas."
                        : "Creá tu primera clienta para agendar turnos rápidamente."}
                    </p>
                  </div>
                  {onlyWithTurns ? (
                    <button
                      type="button"
                      onClick={() => setOnlyWithTurns(false)}
                      className="px-4 py-2 rounded-xl bg-[#FBF0F4] text-[#D48C9E] border border-[#EED7E2] text-xs font-extrabold hover:bg-[#D48C9E] hover:text-white transition-all"
                    >
                      Ver todas las clientas
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsModalOpen(true)}
                      className="px-4 py-2 rounded-xl bg-[#D48C9E] text-white text-xs font-extrabold hover:bg-[#B96B80] active:scale-95 transition-all shadow-md shadow-[#D48C9E]/20"
                    >
                      + Crear Clienta
                    </button>
                  )}
                </div>
              ) : (
                filteredClients.map((c) => (
                  <ClientCard
                    key={c.id}
                    client={c}
                    metrics={byClientId[c.id]}
                    year={year}
                    onClick={() => setLocation(`/clients/${c.id}`)}
                  />
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 2: TOP 10 CLIENTAS DEL AÑO */}
        {tab === "top10" && (
          <div className="space-y-4">
            {/* Summary Header Card */}
            <div className="glass-card rounded-3xl p-5 border border-[#EED7E2] subtle-shadow space-y-3 relative overflow-hidden">
              <div className="absolute -top-6 -right-6 w-28 h-28 bg-[#D48C9E]/10 rounded-full blur-2xl pointer-events-none" />
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#FEF3C7] text-[#B45309] border border-[#FCD34D] flex items-center justify-center shrink-0">
                  <Trophy className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-[#2E1E2F] leading-tight">
                    Top 10 Clientas · {year}
                  </h3>
                  <p className="text-xs text-[#826F84] font-medium mt-0.5">
                    Clientas que más abonaron en turnos cobrados del año
                  </p>
                </div>
              </div>

              {top10.length > 0 && (
                <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-[#EED7E2]/60">
                  <div className="p-3 rounded-2xl bg-[#EBF8F2] border border-[#A7F3D0] text-center">
                    <div className="text-base font-black text-[#4E9B78]">
                      ${fmtMoney(top10Total)}
                    </div>
                    <div className="text-[10px] font-bold text-[#4E9B78] uppercase mt-0.5">
                      Total Top 10
                    </div>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#FBF0F4] border border-[#EED7E2] text-center">
                    <div className="text-base font-black text-[#D48C9E]">
                      {top10Share}%
                    </div>
                    <div className="text-[10px] font-bold text-[#826F84] uppercase mt-0.5">
                      De lo cobrado en {year}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Ranking List */}
            {loadingYear && top10.length === 0 ? (
              <div className="bg-white rounded-3xl p-8 text-center border border-[#EED7E2] subtle-shadow">
                <p className="text-xs font-bold text-[#826F84]">
                  Calculando ranking de {year}...
                </p>
              </div>
            ) : top10.length === 0 ? (
              <div className="bg-white rounded-3xl p-8 text-center border border-[#EED7E2] subtle-shadow space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-[#FBF0F4] text-[#D48C9E] flex items-center justify-center mx-auto">
                  <Trophy className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-extrabold text-[#2E1E2F]">
                  Sin cobros registrados en {year}
                </h4>
                <p className="text-xs text-[#826F84] font-medium max-w-xs mx-auto">
                  Cuando registres turnos cobrados en {year}, acá vas a ver el
                  Top 10 de clientas que más abonaron.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {top10.map((item, idx) => {
                  const maxSpent = top10[0]?.totalSpent || 1;
                  const pct = Math.max(
                    Math.round((item.totalSpent / maxSpent) * 100),
                    6
                  );

                  return (
                    <div
                      key={item.clientId}
                      onClick={() => {
                        if (item.exists) {
                          setLocation(`/clients/${item.clientId}`);
                        }
                      }}
                      className={`bg-white rounded-3xl p-4 border border-[#EED7E2] subtle-shadow space-y-2.5 transition-all ${
                        item.exists
                          ? "cursor-pointer hover:border-[#D48C9E]/60 active:scale-[0.99]"
                          : "opacity-90"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-9 h-9 rounded-2xl border flex items-center justify-center font-black text-xs shrink-0 ${getRankBadgeClasses(
                              idx
                            )}`}
                          >
                            {idx === 0 ? (
                              <Crown className="w-4 h-4" />
                            ) : (
                              `#${idx + 1}`
                            )}
                          </div>

                          <div className="min-w-0">
                            <h4 className="font-extrabold text-sm text-[#2E1E2F] truncate">
                              {item.name}
                            </h4>
                            <p className="text-[11px] text-[#826F84] font-semibold mt-0.5">
                              {item.paidTurns}{" "}
                              {item.paidTurns === 1
                                ? "turno cobrado"
                                : "turnos cobrados"}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-sm font-black text-[#4E9B78]">
                            ${fmtMoney(item.totalSpent)}
                          </span>
                          {item.exists && (
                            <ChevronRight className="w-4 h-4 text-[#826F84]" />
                          )}
                        </div>
                      </div>

                      {/* Barra proporcional respecto al #1 */}
                      <div className="w-full h-1.5 rounded-full bg-[#FAF5F8] overflow-hidden border border-[#EED7E2]/50">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#D48C9E] to-[#4E9B78] transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* New Client Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Nueva Clienta"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#826F84] pl-1">
              Nombre Completo *
            </label>
            <input
              type="text"
              autoFocus
              required
              value={newClientName}
              onChange={(e) => setNewClientName(e.target.value)}
              placeholder="Ej: Carolina Herrera"
              className="w-full px-4 py-3 rounded-2xl bg-[#FAF5F8] border border-[#EED7E2] text-[#2E1E2F] font-bold text-sm focus:outline-none focus:border-[#D48C9E]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#826F84] pl-1">
              Teléfono / WhatsApp (Opcional)
            </label>
            <input
              type="tel"
              value={newClientPhone}
              onChange={(e) => setNewClientPhone(e.target.value)}
              placeholder="Ej: +54 9 11 1234-5678"
              className="w-full px-4 py-3 rounded-2xl bg-[#FAF5F8] border border-[#EED7E2] text-[#2E1E2F] font-medium text-sm focus:outline-none focus:border-[#D48C9E]"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isCreating || !newClientName.trim()}
              className="w-full py-3.5 px-4 rounded-2xl bg-[#D48C9E] text-white font-extrabold text-sm hover:bg-[#B96B80] active:scale-95 transition-all shadow-md shadow-[#D48C9E]/25 disabled:opacity-60"
            >
              {isCreating ? "Guardando..." : "Guardar Clienta ✨"}
            </button>
          </div>
        </form>
      </Modal>

      <BottomNav />
    </div>
  );
}
