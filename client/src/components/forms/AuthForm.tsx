"use client";

import Link from "next/link";
import { useState } from "react";
import { isEmail, isPhone, type Errors } from "@/lib/validation";
import { TextField } from "@/components/ui/FormFields";
import { ApiError } from "@/lib/api-client";
import { registerAccount, requestPasswordReset, resetPassword, signIn, type AccountUser } from "@/lib/auth-api";
import { LockKeyhole, Mail, Phone, UserRound } from "lucide-react";

export type AuthMode = "signin" | "signup" | "reset" | "new-password";

export default function AuthForm({
  mode,
  onModeChange,
  onValid,
  resetToken,
  onSuccess,
  variant = "default",
  onLinkClick,
}: {
  mode: AuthMode;
  onModeChange?: (m: AuthMode) => void;
  onValid?: (values: Record<string, string>) => void;
  resetToken?: string;
  onSuccess?: (user?: AccountUser) => void;
  variant?: "default" | "portal";
  onLinkClick?: () => void;
}) {
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  function changeMode(nextMode: AuthMode) {
    setErrors({});
    setStatus("idle");
    setMessage("");
    onModeChange?.(nextMode);
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("idle");
    setMessage("");
    const v: Record<string, string> = {};
    new FormData(e.currentTarget).forEach((val, k) => {
      v[k] = typeof val === "string" && k !== "password" && k !== "confirm" ? val.trim() : String(val);
    });
    const errs: Errors = {};
    if (mode !== "new-password") {
      if (!v.email) errs.email = "Email is required.";
      else if (!isEmail(v.email)) errs.email = "Enter a valid email address.";
    }
    if (mode === "signin" || mode === "signup" || mode === "new-password") {
      if (!v.password) errs.password = "Password is required.";
      else if (mode === "signup" && v.password.length < 8) errs.password = "Use at least 8 characters.";
      else if (mode === "new-password" && v.password.length < 8) errs.password = "Use at least 8 characters.";
    }
    if (mode === "signup") {
      if (!v.name) errs.name = "Name is required.";
      if (!v.phone) errs.phone = "Phone is required.";
      else if (!isPhone(v.phone)) errs.phone = "Enter a valid phone number.";
      if (!v.terms) errs.terms = "Please accept the Terms & Conditions.";
    }
    if ((mode === "new-password" || mode === "signup") && v.confirm !== v.password) {
      errs.confirm = "Passwords do not match.";
    }
    if (mode === "new-password" && !resetToken) {
      errs.resetToken = "The password reset link is invalid or missing.";
    }
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setStatus("loading");
    setMessage("");
    try {
      let authenticatedUser: AccountUser | undefined;
      if (mode === "signup") {
        authenticatedUser = await registerAccount({ name: v.name, email: v.email, phone: v.phone, password: v.password });
        setMessage("Your account has been created and you are signed in.");
      } else if (mode === "signin") {
        authenticatedUser = await signIn({ email: v.email, password: v.password });
        setMessage("You are signed in.");
      } else if (mode === "reset") {
        await requestPasswordReset(v.email);
        setMessage("If an account exists, password reset instructions have been sent.");
      } else {
        if (!resetToken) throw new ApiError("The password reset link is invalid or missing.", 400);
        await resetPassword(resetToken, v.password);
        setMessage("Your password has been reset. You can now sign in.");
      }

      onValid?.(v);
      setStatus("success");
      onSuccess?.(authenticatedUser);
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "The request could not be completed. Please try again.");
      setStatus("error");
    }
  }

  const isPortal = variant === "portal";
  const portalLabelClass = isPortal ? "sr-only" : undefined;
  const portalFieldClass = isPortal
    ? "h-10 rounded-xl border-slate-300 !pl-11 pr-4 text-sm shadow-none placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15"
    : undefined;

  return (
    <form onSubmit={submit} noValidate className={isPortal ? "space-y-1.5" : "space-y-3"}>
      {mode === "signup" && (
        <>
          <TextField
            label="Full Name"
            name="name"
            autoComplete="name"
            placeholder={isPortal ? "Full Name" : undefined}
            leadingIcon={isPortal ? <UserRound className="size-5" aria-hidden="true" /> : undefined}
            labelClassName={portalLabelClass}
            className={portalFieldClass}
            error={errors.name}
          />
        </>
      )}
      {mode !== "new-password" && (
        <TextField
          label={isPortal ? "Email Address" : "Email"}
          name="email"
          type="email"
          autoComplete="email"
          placeholder={isPortal ? "Enter your email address" : undefined}
          leadingIcon={isPortal ? <Mail className="size-5" aria-hidden="true" /> : undefined}
          labelClassName={portalLabelClass}
          className={portalFieldClass}
          error={errors.email}
        />
      )}
      {mode === "signup" && (
        <TextField
          label="Mobile Number"
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder={isPortal ? "Enter Mobile Number" : undefined}
          leadingIcon={isPortal ? <Phone className="size-5" aria-hidden="true" /> : undefined}
          labelClassName={portalLabelClass}
          className={portalFieldClass}
          error={errors.phone}
        />
      )}
      {(mode === "signin" || mode === "signup" || mode === "new-password") && (
        <TextField
          label={mode === "signup" ? "Create Password" : "Password"}
          name="password"
          type="password"
          autoComplete={mode === "signin" ? "current-password" : "new-password"}
          placeholder={isPortal ? (mode === "signup" ? "Create Password" : "Enter your password") : undefined}
          leadingIcon={isPortal ? <LockKeyhole className="size-5" aria-hidden="true" /> : undefined}
          labelClassName={portalLabelClass}
          className={portalFieldClass}
          error={errors.password}
        />
      )}
      {(mode === "signup" || mode === "new-password") && (
        <>
          <TextField
            label="Confirm Password"
            name="confirm"
            type="password"
            autoComplete="new-password"
            placeholder={isPortal ? "Confirm Password" : undefined}
            leadingIcon={isPortal ? <LockKeyhole className="size-5" aria-hidden="true" /> : undefined}
            labelClassName={portalLabelClass}
            className={portalFieldClass}
            error={errors.confirm}
          />
          {mode === "new-password" && errors.resetToken && <p role="alert" className="text-xs font-medium text-red-600">{errors.resetToken}</p>}
        </>
      )}
      {isPortal && mode === "signin" && (
        <div className="flex justify-end">
          <Link href="/my-account/lost-password" onClick={onLinkClick} className="text-sm font-medium text-blue-600 hover:underline">
            Forgot Password?
          </Link>
        </div>
      )}
      {mode === "signup" && (
        <>
          <label className={`flex items-start gap-2 text-xs ${isPortal ? "text-slate-600" : "text-slate-600"}`}>
            <input type="checkbox" name="terms" value="yes" className="mt-0.5 size-4 shrink-0 accent-brand" />
            <span>
              I agree to the{" "}
              <Link href="/term-condition" onClick={onLinkClick} className="text-blue-600 hover:underline">Terms &amp; Conditions</Link>
              {isPortal && <> and <Link href="/privacy-policy" onClick={onLinkClick} className="text-blue-600 hover:underline">Privacy Policy</Link></>}
            </span>
          </label>
          {errors.terms && <p role="alert" className="text-xs font-medium text-red-600">{errors.terms}</p>}
        </>
      )}

      {(status === "success" || status === "error") && (
        <div role={status === "error" ? "alert" : "status"} className={`rounded-xl border p-3 text-sm ${status === "error" ? "border-red-200 bg-red-50 text-red-700" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}>
          {message}
        </div>
      )}

      <button type="submit" disabled={status === "loading"} className={isPortal
        ? "flex h-11 w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-sky-500 to-blue-800 text-base font-semibold text-white shadow-sm transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
        : "btn-primary w-full disabled:opacity-60"}>
        {isPortal && mode !== "reset" && mode !== "new-password" && <span aria-hidden="true">✈</span>}
        {status === "loading" ? "Please wait…" : mode === "signup" ? (isPortal ? "Register Now" : "Sign Up") : mode === "reset" ? "Send Reset Link" : mode === "new-password" ? "Reset Password" : (isPortal ? "Login" : "Sign In")}
      </button>

      {onModeChange && (
        <div className="flex items-center justify-between text-sm">
          {mode === "signin" ? (
            <>
              <Link href="/my-account/lost-password" className="text-brand hover:underline">Lost your password?</Link>
              <button type="button" onClick={() => changeMode("signup")} className="font-medium text-brand hover:underline">Register</button>
            </>
          ) : mode === "signup" || mode === "reset" ? (
            <button type="button" onClick={() => changeMode("signin")} className="font-medium text-brand hover:underline">Back to sign in</button>
          ) : null}
        </div>
      )}
    </form>
  );
}
