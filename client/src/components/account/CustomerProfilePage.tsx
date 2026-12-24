"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  Mail,
  Pencil,
  Plane,
  Plus,
  ShieldCheck,
  Trash2,
  UserRound,
  UsersRound,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import AccountPortalShell from "@/components/account/AccountPortalShell";
import DeviceSessionsManager from "@/components/account/DeviceSessionsManager";
import { changeAccountPassword, deleteAccountAvatar, updateAccountProfile, uploadAccountAvatar } from "@/lib/auth-api";
import {
  createCoTraveller,
  listCoTravellers,
  removeCoTraveller,
  updateCoTraveller,
  type CoTraveller,
  type CoTravellerInput,
} from "@/lib/customer-api";
import { getUserInitials } from "@/lib/user-profile";

type ProfileTab = "personal" | "travellers" | "devices" | "security";
type CustomerGender = "female" | "male" | "non-binary" | "prefer-not-to-say";
type InsurancePreferenceKey = "domesticHotel" | "domesticFlight" | "internationalHotel" | "internationalFlight";
type ProfileDraft = {
  name: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: CustomerGender;
  nationality: string;
  passportNumber: string;
  passportExpiryDate: string;
  passportIssuingCountry: string;
  panCardNumber: string;
  preferredSeat: "no-preference" | "window" | "aisle";
  preferredMeal: "no-preference" | "vegetarian" | "vegan" | "jain" | "non-vegetarian";
  insurancePreferences: Record<InsurancePreferenceKey, boolean>;
  frequentFlyerDetails: Array<{ airline: string; membershipNumber: string }>;
};

const insuranceOptions: Array<{ key: InsurancePreferenceKey; booking: string; service: string }> = [
  { key: "domesticHotel", booking: "On booking a Domestic Hotel:", service: "Add Trip Secure (Hotels)" },
  { key: "domesticFlight", booking: "On booking a Domestic Flight:", service: "Add Trip Secure (Flights)" },
  { key: "internationalHotel", booking: "On booking an International Hotel:", service: "Add International Travel & Medical Insurance (Hotels)" },
  { key: "internationalFlight", booking: "On booking an International Flight:", service: "Add International Travel & Medical Insurance (Flights)" },
];

function profileDefaults(user: NonNullable<ReturnType<typeof useAuth>["user"]>): ProfileDraft {
  return {
    name: user.name,
    email: user.email,
    phone: user.phone,
    dateOfBirth: user.dateOfBirth ?? "",
    gender: user.gender ?? "prefer-not-to-say",
    nationality: user.nationality ?? "",
    passportNumber: user.passportNumber ?? "",
    passportExpiryDate: user.passportExpiryDate ?? "",
    passportIssuingCountry: user.passportIssuingCountry ?? "",
    panCardNumber: user.panCardNumber ?? "",
    preferredSeat: user.preferredSeat ?? "no-preference",
    preferredMeal: user.preferredMeal ?? "no-preference",
    insurancePreferences: user.insurancePreferences ?? {
      domesticHotel: false,
      domesticFlight: false,
      internationalHotel: false,
      internationalFlight: false,
    },
    frequentFlyerDetails: user.frequentFlyerDetails ?? [],
  };
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block min-w-0">
      <span className="label">{label}</span>
      {children}
    </label>
  );
}

const inputClass = "input h-11";

function CoTravellerManager() {
  const [items, setItems] = useState<CoTraveller[]>([]);
  const [draft, setDraft] = useState<CoTravellerInput>({
    fullName: "",
    dateOfBirth: null,
    gender: null,
    relationship: "other",
    nationality: null,
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    listCoTravellers()
      .then((travellers) => {
        if (active) setItems(travellers);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Could not load travellers.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function startCreate() {
    setDraft({ fullName: "", dateOfBirth: null, gender: null, relationship: "other", nationality: null });
    setEditingId(null);
    setError("");
    setFormOpen(true);
  }

  function startEdit(item: CoTraveller) {
    setDraft({
      fullName: item.fullName,
      dateOfBirth: item.dateOfBirth,
      gender: item.gender,
      relationship: item.relationship,
      nationality: item.nationality,
    });
    setEditingId(item.id);
    setError("");
    setFormOpen(true);
  }

  async function saveTraveller(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setError("");
    try {
      const saved = editingId
        ? await updateCoTraveller(editingId, draft)
        : await createCoTraveller(draft);
      setItems((current) => editingId
        ? current.map((item) => item.id === saved.id ? saved : item)
        : [saved, ...current]);
      setFormOpen(false);
      setEditingId(null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save this traveller.");
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteTraveller(id: string) {
    setError("");
    try {
      await removeCoTraveller(id);
      setItems((current) => current.filter((item) => item.id !== id));
      if (editingId === id) setFormOpen(false);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not remove this traveller.");
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Saved travellers</h3>
          <p className="mt-1 text-sm text-slate-500">Keep traveller details ready for future trip requests.</p>
        </div>
        {!formOpen && (
          <button type="button" onClick={startCreate} className="btn-primary">
            <Plus className="size-4" aria-hidden="true" /> Add traveller
          </button>
        )}
      </div>

      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {formOpen && (
        <form onSubmit={saveTraveller} className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2 sm:p-5">
          <Field label="Full name">
            <input className={inputClass} value={draft.fullName} onChange={(event) => setDraft((current) => ({ ...current, fullName: event.target.value }))} autoComplete="name" required maxLength={100} />
          </Field>
          <Field label="Relationship">
            <select className={inputClass} value={draft.relationship} onChange={(event) => setDraft((current) => ({ ...current, relationship: event.target.value as CoTravellerInput["relationship"] }))}>
              <option value="spouse">Spouse</option><option value="child">Child</option><option value="parent">Parent</option><option value="friend">Friend</option><option value="other">Other</option>
            </select>
          </Field>
          <Field label="Date of birth">
            <input className={inputClass} type="date" value={draft.dateOfBirth ?? ""} onChange={(event) => setDraft((current) => ({ ...current, dateOfBirth: event.target.value || null }))} />
          </Field>
          <Field label="Gender">
            <select className={inputClass} value={draft.gender ?? ""} onChange={(event) => setDraft((current) => ({ ...current, gender: (event.target.value || null) as CoTravellerInput["gender"] }))}>
              <option value="">Prefer not to say</option><option value="female">Female</option><option value="male">Male</option><option value="non-binary">Non-binary</option><option value="prefer-not-to-say">Prefer not to say</option>
            </select>
          </Field>
          <Field label="Nationality">
            <input className={inputClass} value={draft.nationality ?? ""} onChange={(event) => setDraft((current) => ({ ...current, nationality: event.target.value || null }))} maxLength={80} />
          </Field>
          <div className="flex items-end gap-2 sm:col-span-2">
            <button type="submit" className="btn-primary" disabled={isSaving}>{isSaving ? "Saving…" : editingId ? "Save changes" : "Save traveller"}</button>
            <button type="button" className="btn-outline" onClick={() => setFormOpen(false)}>Cancel</button>
          </div>
        </form>
      )}

      {isLoading ? (
        <p role="status" className="py-6 text-center text-sm text-slate-500">Loading travellers…</p>
      ) : items.length === 0 && !formOpen ? (
        <div className="rounded-xl border border-dashed border-slate-300 px-5 py-10 text-center">
          <UsersRound className="mx-auto size-9 text-slate-400" aria-hidden="true" />
          <p className="mt-3 font-medium text-slate-800">No saved travellers yet</p>
          <p className="mt-1 text-sm text-slate-500">Add family or friends you commonly travel with.</p>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {items.map((item) => (
            <li key={item.id} className="flex min-w-0 items-start justify-between gap-3 rounded-xl border border-slate-200 p-4">
              <div className="min-w-0">
                <p className="truncate font-semibold text-slate-900">{item.fullName}</p>
                <p className="mt-1 text-sm capitalize text-slate-500">{item.relationship.replace("-", " ")}</p>
                <p className="mt-1 text-xs text-slate-500">{item.dateOfBirth || "Date of birth not added"}{item.nationality ? ` · ${item.nationality}` : ""}</p>
              </div>
              <div className="flex shrink-0 gap-1">
                <button type="button" onClick={() => startEdit(item)} aria-label={`Edit ${item.fullName}`} className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-brand"><Pencil className="size-4" /></button>
                <button type="button" onClick={() => void deleteTraveller(item.id)} aria-label={`Remove ${item.fullName}`} className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"><Trash2 className="size-4" /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function SecuritySettings() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [visible, setVisible] = useState({ current: false, next: false, confirm: false });

  async function changePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");
    const form = new FormData(event.currentTarget);
    const currentPassword = String(form.get("currentPassword") ?? "");
    const newPassword = String(form.get("newPassword") ?? "");
    const confirmPassword = String(form.get("confirmPassword") ?? "");
    const formElement = event.currentTarget;
    if (newPassword.length < 8) {
      setError("Use at least 8 characters for your new password.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("The new passwords do not match.");
      return;
    }
    setSaving(true);
    try {
      await changeAccountPassword(currentPassword, newPassword);
      formElement.reset();
      setMessage("Your password has been updated.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not update your password.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-5 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden="true" />
        <p className="text-sm text-slate-700">Use a unique password and never share it with anyone.</p>
      </div>
      <form onSubmit={changePassword} className="space-y-4">
        <Field label="Current password">
          <div className="relative">
            <input className={`${inputClass} pr-12`} type={visible.current ? "text" : "password"} name="currentPassword" autoComplete="current-password" required />
            <button type="button" onClick={() => setVisible((current) => ({ ...current, current: !current.current }))} aria-label={`${visible.current ? "Hide" : "Show"} current password`} aria-pressed={visible.current} className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-slate-500 hover:text-slate-800">
              {visible.current ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
            </button>
          </div>
        </Field>
        <Field label="New password">
          <div className="relative">
            <input className={`${inputClass} pr-12`} type={visible.next ? "text" : "password"} name="newPassword" autoComplete="new-password" minLength={8} required />
            <button type="button" onClick={() => setVisible((current) => ({ ...current, next: !current.next }))} aria-label={`${visible.next ? "Hide" : "Show"} new password`} aria-pressed={visible.next} className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-slate-500 hover:text-slate-800">
              {visible.next ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
            </button>
          </div>
        </Field>
        <Field label="Confirm new password">
          <div className="relative">
            <input className={`${inputClass} pr-12`} type={visible.confirm ? "text" : "password"} name="confirmPassword" autoComplete="new-password" minLength={8} required />
            <button type="button" onClick={() => setVisible((current) => ({ ...current, confirm: !current.confirm }))} aria-label={`${visible.confirm ? "Hide" : "Show"} confirmation password`} aria-pressed={visible.confirm} className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-slate-500 hover:text-slate-800">
              {visible.confirm ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
            </button>
          </div>
        </Field>
        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {message && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p>}
        <button type="submit" className="btn-primary" disabled={saving}>{saving ? "Updating…" : "Update password"}</button>
      </form>
    </div>
  );
}

export default function CustomerProfilePage() {
  const { user, setUser } = useAuth();
  const [activeTab, setActiveTab] = useState<ProfileTab>("personal");
  const [draft, setDraft] = useState<ProfileDraft | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [avatarStatus, setAvatarStatus] = useState("");
  const [avatarError, setAvatarError] = useState("");
  const avatarInput = useRef<HTMLInputElement>(null);
  const dateOfBirthInput = useRef<HTMLInputElement>(null);
  const activeProfileSection =
    activeTab === "travellers" ? "travellers" :
    activeTab === "devices" ? "devices" :
    activeTab === "security" ? "reset-password" :
    "profile";

  function selectProfileSection(section: "profile" | "travellers" | "devices" | "reset-password") {
    setActiveTab(
      section === "travellers" ? "travellers" :
      section === "devices" ? "devices" :
      section === "reset-password" ? "security" :
      "personal",
    );
  }

  useEffect(() => {
    if (user) setDraft(profileDefaults(user));
  }, [user]);

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) return;
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const updated = await updateAccountProfile({
        ...draft,
        dateOfBirth: draft.dateOfBirth || null,
        nationality: draft.nationality || null,
        passportNumber: draft.passportNumber || null,
        passportExpiryDate: draft.passportExpiryDate || null,
        passportIssuingCountry: draft.passportIssuingCountry || null,
        panCardNumber: draft.panCardNumber || null,
      });
      setUser(updated);
      setDraft(profileDefaults(updated));
      setMessage("Your profile details have been saved.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  }

  async function changeAvatar(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setAvatarError("Choose a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setAvatarError("The profile photo must be 8 MB or smaller.");
      return;
    }
    setAvatarStatus("");
    setAvatarError("");
    try {
      const updated = await uploadAccountAvatar(file);
      setUser(updated);
      setAvatarStatus("Profile photo updated.");
    } catch (reason) {
      setAvatarError(reason instanceof Error ? reason.message : "Could not upload the profile photo.");
    }
  }

  async function removeAvatar() {
    setAvatarStatus("");
    setAvatarError("");
    try {
      const updated = await deleteAccountAvatar();
      setUser(updated);
      setAvatarStatus("Profile photo removed.");
    } catch (reason) {
      setAvatarError(reason instanceof Error ? reason.message : "Could not remove the profile photo.");
    }
  }

  function updateFlyer(index: number, field: "airline" | "membershipNumber", value: string) {
    setDraft((current) => {
      if (!current) return current;
      const details = current.frequentFlyerDetails.map((entry, entryIndex) =>
        entryIndex === index ? { ...entry, [field]: value } : entry,
      );
      return { ...current, frequentFlyerDetails: details };
    });
  }

  if (!user || !draft) {
    return <AccountPortalShell activePath="/my-account" title="My Profile" subtitle="Manage your personal travel details."><div role="status" className="py-10 text-center text-sm text-slate-500">Loading your profile…</div></AccountPortalShell>;
  }

  return (
    <AccountPortalShell
      activePath="/my-account"
      activeProfileSection={activeProfileSection}
      onProfileSectionChange={selectProfileSection}
      headerAction={activeTab === "personal" ? (
        <button type="submit" form="profile-details-form" className="btn-primary min-w-32 justify-center" disabled={saving}>
          {saving ? "Saving…" : "Save"}
        </button>
      ) : undefined}
      title={activeTab === "security" ? "Reset Password" : activeTab === "travellers" ? "Co-Travellers" : activeTab === "devices" ? "Logged In Devices" : "My Profile"}
      subtitle={
        activeTab === "devices" ? "Review devices connected to your account." :
        activeTab === "security" ? "Update your account password securely." :
        activeTab === "travellers" ? "Manage the travellers saved to your account." :
        "Keep your contact and travel preferences ready for your next journey."
      }
    >
      <div className="space-y-5">
        {activeTab === "personal" && (
          <form id="profile-details-form" onSubmit={saveProfile} className="space-y-5">
            <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex size-16 items-center justify-center overflow-hidden rounded-full bg-emerald-500 text-xl font-bold text-white">
                {user.avatarUrl ? (
                  <Image src={user.avatarUrl} alt={`${user.name} profile photo`} width={64} height={64} unoptimized className="size-full object-cover" />
                ) : getUserInitials(user.name)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-slate-900">Profile photo</p>
                <p className="mt-1 text-xs text-slate-500">JPG, PNG or WebP up to 8 MB.</p>
                {avatarError && <p role="alert" className="mt-1 text-xs text-red-700">{avatarError}</p>}
                {avatarStatus && <p role="status" className="mt-1 text-xs text-emerald-700">{avatarStatus}</p>}
              </div>
              <input ref={avatarInput} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(event) => void changeAvatar(event)} />
              <div className="flex gap-2">
                <button type="button" onClick={() => avatarInput.current?.click()} className="btn-outline"><Camera className="size-4" /> Upload photo</button>
                {user.avatarUrl && <button type="button" onClick={() => void removeAvatar()} className="rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50">Remove</button>}
              </div>
            </div>

            {!draft.dateOfBirth && (
              <div className="flex flex-col gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div>
                  <p className="font-semibold text-slate-900">Complete your traveller profile</p>
                  <p className="mt-1 text-sm text-slate-600">Add your date of birth so your travel details are ready when you need them.</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    dateOfBirthInput.current?.scrollIntoView({ behavior: "smooth", block: "center" });
                    dateOfBirthInput.current?.focus();
                  }}
                  className="btn-outline shrink-0"
                >
                  Add date of birth
                </button>
              </div>
            )}

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-brand"><UserRound className="size-5" aria-hidden="true" /></span>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">General information</h3>
                  <p className="mt-1 text-sm text-slate-500">Your personal details for a smoother travel experience.</p>
                </div>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field label="Full name"><input className={inputClass} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} autoComplete="name" maxLength={100} required /></Field>
                <Field label="Gender">
                  <select className={inputClass} value={draft.gender} onChange={(event) => setDraft({ ...draft, gender: event.target.value as ProfileDraft["gender"] })}>
                    <option value="prefer-not-to-say">Prefer not to say</option><option value="female">Female</option><option value="male">Male</option><option value="non-binary">Non-binary</option>
                  </select>
                </Field>
                <Field label="Date of birth"><input ref={dateOfBirthInput} className={inputClass} type="date" value={draft.dateOfBirth} onChange={(event) => setDraft({ ...draft, dateOfBirth: event.target.value })} /></Field>
                <Field label="Nationality"><input className={inputClass} value={draft.nationality} onChange={(event) => setDraft({ ...draft, nationality: event.target.value })} maxLength={80} autoComplete="country-name" /></Field>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-brand"><Mail className="size-5" aria-hidden="true" /></span>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">Contact details</h3>
                  <p className="mt-1 text-sm text-slate-500">Use contact information where you can receive travel updates.</p>
                </div>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field label="Email address"><input className={inputClass} type="email" value={draft.email} onChange={(event) => setDraft({ ...draft, email: event.target.value })} autoComplete="email" maxLength={254} required /></Field>
                <Field label="Mobile number"><input className={inputClass} type="tel" value={draft.phone} onChange={(event) => setDraft({ ...draft, phone: event.target.value })} autoComplete="tel" maxLength={30} required /></Field>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-brand"><Plane className="size-5" aria-hidden="true" /></span>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">Travel preferences</h3>
                  <p className="mt-1 text-sm text-slate-500">Save preferences for future trip requests. They do not add paid services.</p>
                </div>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field label="Preferred seat">
                  <select className={inputClass} value={draft.preferredSeat} onChange={(event) => setDraft({ ...draft, preferredSeat: event.target.value as ProfileDraft["preferredSeat"] })}>
                    <option value="no-preference">No preference</option><option value="window">Window</option><option value="aisle">Aisle</option>
                  </select>
                </Field>
                <Field label="Meal preference">
                  <select className={inputClass} value={draft.preferredMeal} onChange={(event) => setDraft({ ...draft, preferredMeal: event.target.value as ProfileDraft["preferredMeal"] })}>
                    <option value="no-preference">No preference</option><option value="vegetarian">Vegetarian</option><option value="vegan">Vegan</option><option value="jain">Jain</option><option value="non-vegetarian">Non-vegetarian</option>
                  </select>
                </Field>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">Documents Details</h3>
                <p className="mt-1 text-sm text-slate-500">Save your travel document details for future bookings.</p>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field label="Passport number"><input className={inputClass} value={draft.passportNumber} onChange={(event) => setDraft({ ...draft, passportNumber: event.target.value })} maxLength={30} autoComplete="off" /></Field>
                <Field label="Expiry date"><input className={inputClass} type="date" value={draft.passportExpiryDate} onChange={(event) => setDraft({ ...draft, passportExpiryDate: event.target.value })} /></Field>
                <Field label="Issuing country"><input className={inputClass} value={draft.passportIssuingCountry} onChange={(event) => setDraft({ ...draft, passportIssuingCountry: event.target.value })} maxLength={80} autoComplete="country-name" /></Field>
                <Field label="PAN card number"><input className={inputClass} value={draft.panCardNumber} onChange={(event) => setDraft({ ...draft, panCardNumber: event.target.value.toUpperCase() })} maxLength={10} autoComplete="off" /></Field>
              </div>
              <p className="mt-3 text-xs text-slate-500"><span className="font-semibold text-amber-600">Note:</span> PAN details may be requested where required for eligible bookings.</p>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-brand"><ShieldCheck className="size-5" aria-hidden="true" /></span>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">Auto-Add Travel Insurance/Trip Secure</h3>
                  <p className="mt-1 text-sm text-slate-500">Choose a saved preference for each booking type. You can review it during booking.</p>
                </div>
              </div>
              <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
                {insuranceOptions.map(({ key, booking, service }) => (
                  <label key={key} className="grid cursor-pointer gap-2 border-b border-slate-200 p-4 last:border-b-0 sm:grid-cols-[minmax(190px,0.8fr)_minmax(0,1.4fr)_auto] sm:items-center">
                    <span className="text-sm italic text-slate-600">{booking}</span>
                    <span className="font-medium text-slate-900">{service}</span>
                    <input
                      type="checkbox"
                      checked={draft.insurancePreferences[key]}
                      onChange={(event) => setDraft({
                        ...draft,
                        insurancePreferences: { ...draft.insurancePreferences, [key]: event.target.checked },
                      })}
                      aria-label={service}
                      className="size-5 accent-brand sm:justify-self-end"
                    />
                  </label>
                ))}
              </div>
              <p className="mt-3 text-xs text-slate-500">Saving preferences does not purchase insurance or add a paid service. Confirm your selection during booking.</p>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div><h3 className="text-lg font-semibold text-slate-900">Frequent flyer details</h3><p className="mt-1 text-sm text-slate-500">Add airline membership numbers you want saved to your account.</p></div>
                <button type="button" onClick={() => setDraft({ ...draft, frequentFlyerDetails: [...draft.frequentFlyerDetails, { airline: "", membershipNumber: "" }] })} className="btn-outline"><Plus className="size-4" /> Add airline</button>
              </div>
              {draft.frequentFlyerDetails.length === 0 ? (
                <p className="mt-4 rounded-lg bg-slate-50 p-4 text-sm text-slate-500">No frequent flyer details added.</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {draft.frequentFlyerDetails.map((detail, index) => (
                    <div key={index} className="grid gap-3 rounded-xl border border-slate-200 p-4 sm:grid-cols-[1fr_1fr_auto]">
                      <Field label="Airline"><input className={inputClass} value={detail.airline} onChange={(event) => updateFlyer(index, "airline", event.target.value)} maxLength={80} /></Field>
                      <Field label="Membership number"><input className={inputClass} value={detail.membershipNumber} onChange={(event) => updateFlyer(index, "membershipNumber", event.target.value)} maxLength={80} /></Field>
                      <button type="button" onClick={() => setDraft({ ...draft, frequentFlyerDetails: draft.frequentFlyerDetails.filter((_, itemIndex) => itemIndex !== index) })} aria-label="Remove frequent flyer detail" className="self-end rounded-lg p-3 text-slate-500 hover:bg-red-50 hover:text-red-600"><Trash2 className="size-4" /></button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            {message && <p role="status" className="flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700"><CheckCircle2 className="size-4" />{message}</p>}
            <div className="flex justify-end">
              <button type="submit" className="btn-primary min-w-32 justify-center" disabled={saving}>{saving ? "Saving…" : "Save changes"}</button>
            </div>
          </form>
        )}

        {activeTab === "travellers" && <CoTravellerManager />}

        {activeTab === "devices" && <DeviceSessionsManager />}

        {activeTab === "security" && <SecuritySettings />}
      </div>
    </AccountPortalShell>
  );
}
