"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { SITE } from "@/lib/data";
import { ApiError } from "@/lib/api-client";
import AuthForm, { type AuthMode } from "./forms/AuthForm";

const PERKS = ["Easy booking", "Lowest price", "1 Million+ app downloads", "4.1 App rating"];

export default function LoginModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [mode, setMode] = useState<AuthMode>("signin");
  const [logoutError, setLogoutError] = useState("");
  const { user, isLoading, setUser, logout } = useAuth();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  async function handleLogout() {
    try {
      await logout();
      setLogoutError("");
    } catch (reason) {
      setLogoutError(reason instanceof ApiError ? reason.message : "Could not sign out. Please try again.");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4" onClick={onClose} role="dialog" aria-modal="true" aria-label="Login or register">
      <div className="relative grid w-full max-w-3xl overflow-hidden rounded-2xl bg-white md:grid-cols-2" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} aria-label="Close" className="absolute right-3 top-3 text-2xl leading-none text-slate-500 hover:text-ink">
          ×
        </button>

        <div className="hidden bg-gradient-to-br from-brand to-sky-400 p-8 text-white md:block">
          <Image src={SITE.popupLogo} alt="Airfare Travel" width={72} height={72} className="rounded-full bg-white p-1" />
          <h3 className="mt-4 text-xl font-bold">Take a chill and enjoy your travel with AirFareTravel</h3>
          <ul className="mt-5 space-y-2 text-sm">
            {PERKS.map((p) => (
              <li key={p}>✓ {p}</li>
            ))}
          </ul>
        </div>

        <div className="p-6 sm:p-8">
          {user ? (
            <>
              <h3 className="text-xl font-bold">Welcome, {user.name}</h3>
              <p className="mt-2 text-sm text-slate-600">{user.email}</p>
              {logoutError && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{logoutError}</p>}
              <Link href="/my-account" onClick={onClose} className="btn-primary mt-5 w-full">My Account</Link>
              <button type="button" onClick={() => void handleLogout()} className="btn-outline mt-3 w-full">Sign out</button>
            </>
          ) : isLoading ? (
            <p role="status" className="py-8 text-sm text-slate-600">Checking your account…</p>
          ) : (
            <>
              <h3 className="text-xl font-bold">Login/Register to AirFareTravel</h3>
              {logoutError && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{logoutError}</p>}
              <div className="mt-5">
                <AuthForm
                  mode={mode}
                  onModeChange={setMode}
                  onSuccess={(account) => {
                    if (account) {
                      setUser(account);
                      onClose();
                    }
                  }}
                />
              </div>
              <p className="mt-5 text-xs text-slate-500">
                By proceeding, you agree with our <Link href="/term-condition" onClick={onClose} className="text-brand">Terms &amp; Conditions</Link>,{" "}
                <Link href="/privacy-policy" onClick={onClose} className="text-brand">Privacy Policy</Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
