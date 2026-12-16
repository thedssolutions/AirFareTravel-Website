"use client";

import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import AuthForm, { type AuthMode } from "./forms/AuthForm";
import { changeAccountPassword, updateAccountProfile } from "@/lib/auth-api";
import { TextField } from "@/components/ui/FormFields";

export default function AccountPanel({ initial = "signin", resetToken }: { initial?: AuthMode; resetToken?: string }) {
  const [mode, setMode] = useState<AuthMode>(initial);
  const [error, setError] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [profile, setProfile] = useState({ name: "", email: "", phone: "" });
  const [passwordStatus, setPasswordStatus] = useState("");
  const { user, isLoading, error: authError, setUser, logout } = useAuth();
  const titles: Record<AuthMode, string> = {
    signin: "Sign in to your account",
    signup: "Create an account",
    reset: "Reset your password",
    "new-password": "Choose a new password",
  };

  async function handleSignOut() {
    try {
      await logout();
      setMode("signin");
      setError("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not sign out.");
    }
  }

  function beginEdit() {
    if (!user) return;
    setProfile({ name: user.name, email: user.email, phone: user.phone });
    setError("");
    setPasswordStatus("");
    setIsEditing(true);
  }

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setError("");
    try {
      const updated = await updateAccountProfile(profile);
      setUser(updated);
      setIsEditing(false);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not update your profile.");
    } finally {
      setIsSaving(false);
    }
  }

  async function changePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const currentPassword = String(form.get("currentPassword") ?? "");
    const newPassword = String(form.get("newPassword") ?? "");
    const confirmPassword = String(form.get("confirmPassword") ?? "");
    setPasswordStatus("");
    if (newPassword.length < 8) {
      setPasswordStatus("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordStatus("Passwords do not match.");
      return;
    }
    try {
      await changeAccountPassword(currentPassword, newPassword);
      event.currentTarget.reset();
      setPasswordStatus("Password changed successfully.");
    } catch (reason) {
      setPasswordStatus(reason instanceof Error ? reason.message : "Could not change password.");
    }
  }

  return (
    <div className="card mx-auto w-full max-w-md p-6 sm:p-8">
      {user ? (
        <>
          {!isEditing ? (
            <>
              <h2 className="text-xl font-bold">Welcome, {user.name}</h2>
              <p className="mt-2 text-sm text-slate-600">{user.email}</p>
              <p className="mt-1 text-sm text-slate-600">{user.phone}</p>
              <button type="button" className="btn-primary mt-5 w-full" onClick={beginEdit}>Edit profile</button>
              <button type="button" className="btn-outline mt-3 w-full" onClick={handleSignOut}>Sign out</button>
            </>
          ) : (
            <form onSubmit={saveProfile} className="space-y-3">
              <h2 className="text-xl font-bold">Edit profile</h2>
              <TextField label="Full name" name="name" value={profile.name} onChange={(event) => setProfile((current) => ({ ...current, name: event.target.value }))} required />
              <TextField label="Email" name="email" type="email" value={profile.email} onChange={(event) => setProfile((current) => ({ ...current, email: event.target.value }))} required />
              <TextField label="Phone" name="phone" type="tel" value={profile.phone} onChange={(event) => setProfile((current) => ({ ...current, phone: event.target.value }))} required />
              {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
              <button type="submit" className="btn-primary w-full" disabled={isSaving}>{isSaving ? "Saving…" : "Save profile"}</button>
              <button type="button" className="btn-outline w-full" onClick={() => setIsEditing(false)}>Cancel</button>
            </form>
          )}

          {isEditing && (
            <form onSubmit={changePassword} className="mt-6 space-y-3 border-t pt-5">
              <h3 className="font-semibold">Change password</h3>
              <TextField label="Current password" name="currentPassword" type="password" required />
              <TextField label="New password" name="newPassword" type="password" required />
              <TextField label="Confirm password" name="confirmPassword" type="password" required />
              {passwordStatus && <p role="status" className="text-sm text-slate-600">{passwordStatus}</p>}
              <button type="submit" className="btn-outline w-full">Change password</button>
            </form>
          )}
        </>
      ) : (
        <>
          <h2 className="text-xl font-bold">{titles[mode]}</h2>
          {isLoading && <p role="status" className="mt-3 text-sm text-slate-500">Checking your account…</p>}
          {(error || authError) && <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error || authError}</p>}
          <div className="mt-5">
            <AuthForm
              mode={mode}
              resetToken={resetToken}
              onModeChange={initial === "reset" || initial === "new-password" ? undefined : setMode}
              onSuccess={(account) => {
                if (account) {
                  setUser(account);
                  setError("");
                }
              }}
            />
          </div>
        </>
      )}
    </div>
  );
}
