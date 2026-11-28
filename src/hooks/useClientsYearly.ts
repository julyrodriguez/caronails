// src/hooks/useClientsYearly.ts
import { useState, useEffect, useCallback, useMemo } from "react";
import {
  collection,
  getDocs,
  orderBy,
  query,
  where,
  Timestamp,
} from "firebase/firestore";
import { db } from "../lib/firebase";
import { useAccount } from "./useAccount";
import type { Client } from "./useClients";

export type ClientYearMetrics = {
  totalTurns: number;
  paidTurns: number;
  pendingTurns: number;
  totalSpent: number;
  pendingDebt: number;
  clientNameSnapshot?: string;
};

export type TopClientEntry = {
  clientId: string;
  name: string;
  phone?: string;
  totalSpent: number;
  paidTurns: number;
  totalTurns: number;
  exists: boolean;
};

type YearlyAppointmentsSummary = {
  byClientId: Record<string, ClientYearMetrics>;
  yearTotalPaid: number;
  yearPaidTurns: number;
};

// In-memory session caches to minimize Firestore reads (daily quota protection).
// Invalidated automatically on client/appointment writes or via manual refresh.
const clientsCache = new Map<string, Client[]>();
const yearlySummaryCache = new Map<string, YearlyAppointmentsSummary>();

export function invalidateClientsCache(accountId?: string) {
  if (accountId) {
    clientsCache.delete(accountId);
  } else {
    clientsCache.clear();
  }
}

export function appendClientToCache(accountId: string, client: Client) {
  const existing = clientsCache.get(accountId);
  if (!existing) return;
  const next = [...existing.filter((c) => c.id !== client.id), client].sort((a, b) =>
    (a.nameLower || "").localeCompare(b.nameLower || "")
  );
  clientsCache.set(accountId, next);
}

export function invalidateYearlyClientsCache(accountId?: string, year?: number) {
  if (accountId && typeof year === "number") {
    yearlySummaryCache.delete(`${accountId}:${year}`);
    return;
  }
  if (accountId) {
    for (const key of Array.from(yearlySummaryCache.keys())) {
      if (key.startsWith(`${accountId}:`)) {
        yearlySummaryCache.delete(key);
      }
    }
    return;
  }
  yearlySummaryCache.clear();
}

export function useClientsYearly(year: number) {
  const { accountId } = useAccount();

  const [clients, setClients] = useState<Client[]>(() =>
    accountId ? clientsCache.get(accountId) ?? [] : []
  );
  const [summary, setSummary] = useState<YearlyAppointmentsSummary>(() => {
    const cached = accountId ? yearlySummaryCache.get(`${accountId}:${year}`) : undefined;
    return cached ?? { byClientId: {}, yearTotalPaid: 0, yearPaidTurns: 0 };
  });
  const [loadingClients, setLoadingClients] = useState<boolean>(
    () => !(accountId && clientsCache.has(accountId))
  );
  const [loadingYear, setLoadingYear] = useState<boolean>(
    () => !(accountId && yearlySummaryCache.has(`${accountId}:${year}`))
  );
  const [refreshTick, setRefreshTick] = useState(0);

  // 1) Fetch clients ONCE per account (cached in memory; search is done client-side = 0 reads)
  useEffect(() => {
    if (!accountId) {
      setClients([]);
      setLoadingClients(false);
      return;
    }

    const cached = clientsCache.get(accountId);
    if (cached) {
      setClients(cached);
      setLoadingClients(false);
      return;
    }

    let cancelled = false;
    setLoadingClients(true);

    (async () => {
      try {
        const ref = collection(db, "accounts", accountId, "clients");
        const qy = query(ref, orderBy("nameLower", "asc"));
        const snap = await getDocs(qy);
        if (cancelled) return;

        const arr: Client[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Client, "id">),
        }));
        clientsCache.set(accountId, arr);
        setClients(arr);
      } catch (err) {
        console.error("Error cargando clientas:", err);
      } finally {
        if (!cancelled) setLoadingClients(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [accountId, refreshTick]);

  // 2) Fetch appointments for the selected year in ONE single getDocs query (cached per year)
  useEffect(() => {
    if (!accountId) {
      setSummary({ byClientId: {}, yearTotalPaid: 0, yearPaidTurns: 0 });
      setLoadingYear(false);
      return;
    }

    const cacheKey = `${accountId}:${year}`;
    const cached = yearlySummaryCache.get(cacheKey);
    if (cached) {
      setSummary(cached);
      setLoadingYear(false);
      return;
    }

    let cancelled = false;
    setLoadingYear(true);

    (async () => {
      try {
        const start = new Date(year, 0, 1);
        const end = new Date(year + 1, 0, 1);

        const apRef = collection(db, "accounts", accountId, "appointments");
        const qy = query(
          apRef,
          where("startAt", ">=", Timestamp.fromDate(start)),
          where("startAt", "<", Timestamp.fromDate(end)),
          orderBy("startAt", "asc")
        );

        const snap = await getDocs(qy);
        if (cancelled) return;

        const byClientId: Record<string, ClientYearMetrics> = {};
        let yearTotalPaid = 0;
        let yearPaidTurns = 0;

        snap.docs.forEach((d) => {
          const a = d.data() as any;
          const clientId = String(a.clientId || "");
          if (!clientId) return;

          if (!byClientId[clientId]) {
            byClientId[clientId] = {
              totalTurns: 0,
              paidTurns: 0,
              pendingTurns: 0,
              totalSpent: 0,
              pendingDebt: 0,
              clientNameSnapshot: a.clientNameSnapshot || undefined,
            };
          } else if (!byClientId[clientId].clientNameSnapshot && a.clientNameSnapshot) {
            byClientId[clientId].clientNameSnapshot = a.clientNameSnapshot;
          }

          const entry = byClientId[clientId];
          entry.totalTurns += 1;

          if (a.canceled) return;

          const amt = Number(a.amount) || 0;
          if (a.paid) {
            entry.paidTurns += 1;
            entry.totalSpent += amt;
            yearTotalPaid += amt;
            yearPaidTurns += 1;
          } else {
            entry.pendingTurns += 1;
            entry.pendingDebt += amt;
          }
        });

        const nextSummary: YearlyAppointmentsSummary = {
          byClientId,
          yearTotalPaid,
          yearPaidTurns,
        };

        yearlySummaryCache.set(cacheKey, nextSummary);
        setSummary(nextSummary);
      } catch (err) {
        console.error("Error cargando turnos del año:", err);
      } finally {
        if (!cancelled) setLoadingYear(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [accountId, year, refreshTick]);

  // Compute Top 10 clients who paid the most in the selected year (100% in memory = 0 extra reads)
  const top10 = useMemo<TopClientEntry[]>(() => {
    const clientMap = new Map<string, Client>();
    clients.forEach((c) => clientMap.set(c.id, c));

    return Object.entries(summary.byClientId)
      .filter(([, m]) => m.totalSpent > 0)
      .map(([clientId, m]) => {
        const client = clientMap.get(clientId);
        return {
          clientId,
          name: client?.name || m.clientNameSnapshot || "Clienta",
          phone: client?.phone,
          totalSpent: m.totalSpent,
          paidTurns: m.paidTurns,
          totalTurns: m.totalTurns,
          exists: Boolean(client),
        };
      })
      .sort((a, b) => {
        if (b.totalSpent !== a.totalSpent) return b.totalSpent - a.totalSpent;
        if (b.paidTurns !== a.paidTurns) return b.paidTurns - a.paidTurns;
        return a.name.localeCompare(b.name);
      })
      .slice(0, 10);
  }, [clients, summary.byClientId]);

  const refresh = useCallback(() => {
    if (!accountId) return;
    invalidateClientsCache(accountId);
    invalidateYearlyClientsCache(accountId, year);
    setRefreshTick((t) => t + 1);
  }, [accountId, year]);

  return {
    clients,
    byClientId: summary.byClientId,
    yearTotalPaid: summary.yearTotalPaid,
    yearPaidTurns: summary.yearPaidTurns,
    top10,
    loading: loadingClients || loadingYear,
    loadingClients,
    loadingYear,
    refresh,
  };
}
