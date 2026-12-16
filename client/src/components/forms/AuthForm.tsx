"use client";

import Link from "next/link";
import { useState } from "react";
import { isEmail, isPhone, type Errors } from "@/lib/validation";
import { TextField } from "@/components/ui/FormFields";
import { ApiError } from "@/lib/api-client";
import { registerAccount, requestPasswordReset, resetPassword, signIn, type AccountUser } from "@/lib/auth-api";

export type AuthMode = "signin" | "signup" | "reset" | "new-password";

export default function AuthForm({
  mode,
  onModeChange,
  onValid,
  resetToken,
  onSuccess,
}: {
  mode: AuthMode;
  onModeChange?: (m: AuthMode) => void;
  onValid?: (values: Record<string, string>) => void;
  resetToken?: string;
  onSuccess?: (user?: AccountUser) => void;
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

  return (
    <form onSubmit={submit} noValidate className="space-y-3">
      {mode === "signup" && (
        <>
          <TextField label="Full name" name="name" autoComplete="name" error={errors.name} />
          <TextField label="Phone" name="phone" type="tel" autoComplete="tel" error={errors.phone} />
        </>
      )}
      {mode !== "new-password" && <TextField label="Email" name="email" type="email" autoComplete="email" error={errors.email} />}
      {(mode === "signin" || mode === "signup" || mode === "new-password") && <TextField label="Password" name="password" type="password" autoComplete={mode === "signin" ? "current-password" : "new-password"} error={errors.password} />}
      {(mode === "signup" || mode === "new-password") && (
        <>
          <TextField label="Confirm password" name="confirm" type="password" autoComplete="new-password" error={errors.confirm} />
          {mode === "new-password" && errors.resetToken && <p role="alert" className="text-xs font-medium text-red-600">{errors.resetToken}</p>}
        </>
      )}
      {mode === "signup" && (
        <>
          <label className="flex items-center gap-2 text-xs text-slate-600">
            <input type="checkbox" name="terms" value="yes" className="accent-brand" /> I agree to the <Link href="/term-condition" className="text-brand underline">Terms &amp; Conditions</Link>
          </label>
          {errors.terms && <p role="alert" className="text-xs font-medium text-red-600">{errors.terms}</p>}
        </>
      )}

      {(status === "success" || status === "error") && (
        <div role={status === "error" ? "alert" : "status"} className={`rounded-xl border p-3 text-sm ${status === "error" ? "border-red-200 bg-red-50 text-red-700" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}>
          {message}
        </div>
      )}

      <button type="submit" disabled={status === "loading"} className="btn-primary w-full disabled:opacity-60">
        {status === "loading" ? "Please wait…" : mode === "signup" ? "Sign Up" : mode === "reset" ? "Send Reset Link" : mode === "new-password" ? "Reset Password" : "Sign In"}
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
