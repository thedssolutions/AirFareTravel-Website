"use client";

import PageBreadcrumb from "@/components/common/page-breadcrumb";
import PersonalInformationSection from "@/components/main/profile/personal-information";
import SecuritySection from "@/components/main/profile/security/index";
import type { PersonalInfo } from "@/components/main/profile/personal-information/types";
import { changeAdminPassword, getAdminSession, updateAdminProfile } from "@/lib/api-client";
import { useEffect, useState } from "react";
import type { ChangePasswordFormData } from "@/components/main/profile/security/types";

export default function Profile() {
  const [profile, setProfile] = useState<PersonalInfo | null>(null);
  const [profileError, setProfileError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  useEffect(() => {
    getAdminSession().then((user) => {
      const [firstName, ...rest] = user.name.trim().split(/\s+/);
      setProfile({
        avatarUrl: "",
        fullName: user.name,
        role: user.role === "subadmin" ? "Sub-Admin" : "Administrator",
        location: "",
        firstName: firstName || "",
        lastName: rest.join(" "),
        email: user.email,
        phone: user.phone,
        bio: "",
        socialLinks: { facebook: "", x: "", linkedin: "", instagram: "" },
      });
      setProfileError("");
    }).catch((reason: unknown) => {
      setProfileError(reason instanceof Error ? reason.message : "Could not load your profile.");
    });
  }, []);

  async function saveProfile(next: PersonalInfo) {
    const updated = await updateAdminProfile({
      name: `${next.firstName.trim()} ${next.lastName.trim()}`.trim(),
      email: next.email,
      phone: next.phone,
    });
    setProfile((current) => current ? {
      ...current,
      ...next,
      fullName: updated.name,
      email: updated.email,
      phone: updated.phone,
    } : next);
    window.dispatchEvent(new CustomEvent("admin-account-updated", {
      detail: { name: updated.name, email: updated.email, role: updated.role },
    }));
  }

  async function handlePasswordChange(data: ChangePasswordFormData) {
    setPasswordError("");
    setPasswordSuccess("");
    try {
      await changeAdminPassword(data.currentPassword, data.newPassword);
      setPasswordSuccess("Password changed successfully.");
    } catch (reason) {
      setPasswordError(reason instanceof Error ? reason.message : "Could not change password.");
    }
  }

  return (
    <div>
      <PageBreadcrumb pageTitle="Profile" />
      <div className="rounded-2xl border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/3">
        <h3 className="mb-5 text-lg font-semibold text-gray-800 lg:mb-7 dark:text-white/90">
          Profile
        </h3>
        <div className="space-y-6">
          {profile ? (
            <PersonalInformationSection data={profile} onSave={saveProfile} />
          ) : profileError ? (
            <p role="alert" className="text-sm text-red-600">{profileError}</p>
          ) : (
            <p className="text-sm text-gray-500">Loading profile…</p>
          )}
          <div id="security">
            <SecuritySection onPasswordChange={handlePasswordChange} />
            {(passwordError || passwordSuccess) && (
              <p role="status" className={`mt-2 text-sm ${passwordError ? "text-red-600" : "text-green-600"}`}>
                {passwordError || passwordSuccess}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
