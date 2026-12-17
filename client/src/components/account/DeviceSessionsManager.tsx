"use client";

import { useEffect, useState } from "react";
import { Clock3, LogOut, Monitor, RefreshCw, ShieldCheck, Smartphone } from "lucide-react";
import {
  listAccountSessions,
  revokeAccountSession,
  revokeOtherAccountSessions,
  type AccountSession,
} from "@/lib/auth-api";

function formatActivity(date: string) {
  return new Date(date).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function deviceIcon(label: string) {
  return /android|ios|iphone|ipad/i.test(label) ? Smartphone : Monitor;
}

export default function DeviceSessionsManager() {
  const [sessions, setSessions] = useState<AccountSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pendingId, setPendingId] = useState("");
  const [isRevokingOthers, setIsRevokingOthers] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    listAccountSessions()
      .then((items) => {
        if (active) setSessions(items);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Could not load your device history.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function refreshSessions() {
    setIsRefreshing(true);
    setError("");
    setMessage("");
    try {
      setSessions(await listAccountSessions());
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not refresh your device history.");
    } finally {
      setIsRefreshing(false);
    }
  }

  async function signOutSession(session: AccountSession) {
    setPendingId(session.id);
    setError("");
    setMessage("");
    try {
      await revokeAccountSession(session.id);
      setSessions((current) => current.map((item) =>
        item.id === session.id ? { ...item, isActive: false, status: "revoked" } : item,
      ));
      setMessage(`${session.deviceLabel} has been signed out.`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not sign out this device.");
    } finally {
      setPendingId("");
    }
  }

  async function signOutOtherDevices() {
    setIsRevokingOthers(true);
    setError("");
    setMessage("");
    try {
      const count = await revokeOtherAccountSessions();
      setSessions((current) => current.map((session) =>
        session.isCurrent ? session : session.isActive ? { ...session, isActive: false, status: "revoked" } : session,
      ));
      setMessage(count === 0 ? "There are no other active devices." : `${count} other ${count === 1 ? "device was" : "devices were"} signed out.`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not sign out other devices.");
    } finally {
      setIsRevokingOthers(false);
    }
  }

  const otherActiveSessions = sessions.filter((session) => session.isActive && !session.isCurrent);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Your devices</h3>
          <p className="mt-1 text-sm text-slate-500">Review recent sign-ins and sign out devices you no longer use.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => void refreshSessions()} className="btn-outline" disabled={isRefreshing}>
            <RefreshCw className={`size-4 ${isRefreshing ? "animate-spin" : ""}`} /> Refresh
          </button>
          {otherActiveSessions.length > 0 && (
            <button type="button" onClick={() => void signOutOtherDevices()} className="btn-outline text-red-700 hover:bg-red-50" disabled={isRevokingOthers}>
              <LogOut className="size-4" /> {isRevokingOthers ? "Signing out…" : "Sign out other devices"}
            </button>
          )}
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden="true" />
        <p className="text-sm leading-6 text-slate-700">Only devices signed in to your account are listed. Recent device history is retained for up to 30 days.</p>
      </div>

      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {message && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p>}

      {isLoading ? (
        <p role="status" className="py-8 text-center text-sm text-slate-500">Loading device history…</p>
      ) : sessions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 px-5 py-10 text-center">
          <Monitor className="mx-auto size-9 text-slate-400" aria-hidden="true" />
          <p className="mt-3 font-medium text-slate-800">No recent device history</p>
          <p className="mt-1 text-sm text-slate-500">Your signed-in devices will appear here.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {sessions.map((session) => {
            const Icon = deviceIcon(session.deviceLabel);
            return (
              <li key={session.id} className="flex flex-col gap-4 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                    <Icon className="size-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-semibold text-slate-900">{session.deviceLabel}</h4>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        session.isCurrent ? "bg-blue-50 text-blue-700" : session.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
                      }`}>
                        {session.isCurrent ? "This device" : session.status === "active" ? "Active" : session.status === "revoked" ? "Signed out" : "Expired"}
                      </span>
                    </div>
                    <p className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-slate-500">
                      <Clock3 className="size-3.5" aria-hidden="true" />
                      Last active {formatActivity(session.lastSeenAt)}
                      <span aria-hidden="true">·</span>
                      Signed in {formatActivity(session.createdAt)}
                    </p>
                  </div>
                </div>
                {session.isActive && !session.isCurrent && (
                  <button
                    type="button"
                    onClick={() => void signOutSession(session)}
                    className="btn-outline self-start text-red-700 hover:bg-red-50 sm:self-auto"
                    disabled={pendingId === session.id}
                  >
                    <LogOut className="size-4" /> {pendingId === session.id ? "Signing out…" : "Sign out"}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
