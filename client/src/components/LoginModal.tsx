"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Apple, SquarePen, UserRound, X } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { ApiError } from "@/lib/api-client";
import { SITE } from "@/lib/data";
import { cloudinaryPublicImageUrl } from "@/lib/cloudinary-images";
import AuthForm, { type AuthMode } from "./forms/AuthForm";

function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" className="size-5" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.5 9.5 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.8 6.1-15Z" />
      <path fill="#FF3D00" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5.1c-1.8 1.2-4.1 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44Z" />
      <path fill="#4CAF50" d="M12.6 27.6a12 12 0 0 1 0-7.2v-5.3H5.8a20 20 0 0 0 0 17.8l6.8-5.3Z" />
      <path fill="#1976D2" d="M24 12c3 0 5.7 1 7.8 3.1l5.8-5.8A19.3 19.3 0 0 0 24 4 20 20 0 0 0 5.8 15.1l6.8 5.3C14.2 15.6 18.7 12 24 12Z" />
    </svg>
  );
}

function AppleMark() {
  return <Apple className="size-5 fill-current" aria-hidden="true" />;
}

export default function LoginModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [mode, setMode] = useState<AuthMode>("signin");
  const [logoutError, setLogoutError] = useState("");
  const [socialMessage, setSocialMessage] = useState("");
  const { user, isLoading, setUser, logout } = useAuth();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.body.classList.add("auth-modal-open");
    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.classList.remove("auth-modal-open");
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      setMode("signin");
      setLogoutError("");
      setSocialMessage("");
    }
  }, [open]);

  if (!open) return null;

  async function handleLogout() {
    try {
      await logout();
      setLogoutError("");
    } catch (reason) {
      setLogoutError(reason instanceof ApiError ? reason.message : "Could not sign out. Please try again.");
    }
  }

  function showSocialNotice(provider: "Google" | "Apple") {
    setSocialMessage(`${provider} sign-in is not configured yet. Please use your email and password.`);
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-3 backdrop-blur-[2px] sm:p-5 md:overflow-hidden"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Login or register"
    >
      <div
        className="relative w-full max-w-[1050px]"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close login window"
          className="absolute -right-2 -top-2 z-20 flex size-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-md transition hover:bg-slate-100 hover:text-slate-900 md:-right-3 md:-top-3"
        >
          <X className="size-6" />
        </button>

        <div className="relative grid w-full grid-cols-1 overflow-hidden rounded-[24px] bg-white shadow-2xl md:h-[min(92vh,760px)] md:grid-cols-[0.92fr_1.08fr]">
          <div className="relative hidden h-48 min-h-0 overflow-hidden bg-sky-100 md:block md:h-auto">
            <Image
              src={cloudinaryPublicImageUrl("/AirFareTravel%20Dream%20Journey%20Banner.png")}
              alt="AirFareTravel — Dream. Book. Travel."
              fill
              priority
              sizes="(max-width: 767px) 100vw, 45vw"
              className="object-cover object-left"
            />
          </div>

          <div className="relative min-h-0 overflow-visible px-5 py-5 sm:px-7 sm:py-6 md:overflow-hidden md:px-8 md:py-3 md:pt-8">
            <div className="mb-3 flex justify-center md:hidden">
              <Image src={SITE.footerLogo} alt={SITE.name} width={200} height={47} unoptimized className="h-8 w-auto" />
            </div>
            {user ? (
            <div className="mx-auto flex min-h-[430px] max-w-md flex-col justify-center">
              <h2 className="text-2xl font-bold text-slate-900">Welcome, {user.name}</h2>
              <p className="mt-2 text-sm text-slate-600">{user.email}</p>
              {logoutError && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{logoutError}</p>}
              <Link href="/my-account" onClick={onClose} className="btn-primary mt-6 w-full">My Account</Link>
              <button type="button" onClick={() => void handleLogout()} className="btn-outline mt-3 w-full">Sign out</button>
            </div>
          ) : isLoading ? (
            <p role="status" className="py-16 text-center text-sm text-slate-600">Checking your account…</p>
          ) : (
            <div className="mx-auto max-w-[460px]">
              <div className="mb-1 grid grid-cols-2 rounded-full border border-slate-200 p-1">
                <button
                  type="button"
                  onClick={() => { setMode("signin"); setSocialMessage(""); }}
                  aria-pressed={mode === "signin"}
                  className={`flex h-9 items-center justify-center gap-2 rounded-full text-sm font-semibold transition sm:text-base ${mode === "signin" ? "bg-blue-600 text-white shadow-sm" : "text-slate-700 hover:bg-slate-50"}`}
                >
                  <UserRound className="size-5" />
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => { setMode("signup"); setSocialMessage(""); }}
                  aria-pressed={mode === "signup"}
                  className={`flex h-9 items-center justify-center gap-2 rounded-full text-sm font-semibold transition sm:text-base ${mode === "signup" ? "bg-blue-600 text-white shadow-sm" : "text-slate-700 hover:bg-slate-50"}`}
                >
                  <SquarePen className="size-5" />
                  Register
                </button>
              </div>

              {mode === "signup" && (
                <div className="mb-1 text-center">
                  <h1 className="text-lg font-bold text-slate-900 sm:text-xl">Register with AirFareTravel</h1>
                  <p className="mt-1 text-xs text-slate-600">Get exclusive deals and manage your bookings</p>
                </div>
              )}
              {mode === "signin" && (
                <div className="mb-1 text-center">
                  <h1 className="text-lg font-bold text-slate-900 sm:text-xl">Login with AirFareTravel</h1>
                  <p className="mt-1 text-xs text-slate-600">Sign in to continue your journey</p>
                </div>
              )}

              {logoutError && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{logoutError}</p>}

              <AuthForm
                mode={mode}
                variant="portal"
                onLinkClick={onClose}
                onSuccess={(account) => {
                  if (account) {
                    setUser(account);
                    onClose();
                  }
                }}
              />

              <div className="my-2 flex items-center gap-4 text-sm text-slate-600">
                <span className="h-px flex-1 bg-slate-300" />
                <span>or continue with</span>
                <span className="h-px flex-1 bg-slate-300" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => showSocialNotice("Google")}
                  className="flex h-9 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white text-sm font-medium text-slate-800 transition hover:bg-slate-50"
                  aria-label="Continue with Google"
                >
                  <GoogleMark />
                  Google
                </button>
                <button
                  type="button"
                  onClick={() => showSocialNotice("Apple")}
                  className="flex h-9 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white text-sm font-medium text-slate-800 transition hover:bg-slate-50"
                  aria-label="Continue with Apple"
                >
                  <AppleMark />
                  Apple
                </button>
              </div>

              {socialMessage && <p role="status" className="mt-3 rounded-lg bg-amber-50 p-3 text-center text-xs text-amber-800">{socialMessage}</p>}

              <p className="mt-2 text-center text-sm text-slate-700">
                {mode === "signin" ? (
                  <>Don&apos;t have an account?{" "}
                    <button type="button" onClick={() => setMode("signup")} className="font-semibold text-blue-600 hover:underline">Register Now ›</button>
                  </>
                ) : (
                  <>Already have an account?{" "}
                    <button type="button" onClick={() => setMode("signin")} className="font-semibold text-blue-600 hover:underline">Login Now</button>
                  </>
                )}
              </p>

              {mode === "signin" && (
                <p className="mt-2 text-center text-xs leading-5 text-slate-500">
                  By continuing, you agree to our{" "}
                  <Link href="/term-condition" onClick={onClose} className="text-blue-600 hover:underline">Terms &amp; Conditions</Link>
                  {" "}and{" "}
                  <Link href="/privacy-policy" onClick={onClose} className="text-blue-600 hover:underline">Privacy Policy</Link>.
                </p>
              )}
            </div>
          )}
          </div>
        </div>
      </div>
    </div>
  );
}
