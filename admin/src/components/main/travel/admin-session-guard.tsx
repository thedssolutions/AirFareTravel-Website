"use client";

import { useEffect, useState } from "react";
import { ApiError, getAdminSession, type AdminUser } from "@/lib/api-client";
import { usePathname, useRouter } from "@/i18n/navigation";
import type { AdminPermission } from "@/lib/api-client";

function permissionForPath(pathname: string): AdminPermission | null {
  if (pathname === "/") return "dashboard";
  if (pathname.startsWith("/travel-catalog") || pathname.startsWith("/import-export")) return "inventory";
  if (pathname.startsWith("/accounts") || pathname.startsWith("/customers")) return "customerAccounts";
  if (pathname.startsWith("/enquiries")) return "enquiries";
  if (pathname.startsWith("/booking-requests")) return "bookingRequests";
  if (pathname.startsWith("/payments")) return "bookingRequests";
  if (
    pathname.startsWith("/blogs") ||
    pathname.startsWith("/homepage") ||
    pathname.startsWith("/header") ||
    pathname.startsWith("/footer") ||
    pathname.startsWith("/pages") ||
    pathname.startsWith("/media") ||
    pathname.startsWith("/seo")
  ) return "websiteCms";
  if (pathname.startsWith("/profile")) return "userProfile";
  if (pathname.startsWith("/subadmins")) return "subadmins";
  return null;
}

function firstAllowedPath(permissions: AdminPermission[]): string {
  if (permissions.includes("dashboard")) return "/";
  if (permissions.includes("inventory")) return "/travel-catalog";
  if (permissions.includes("customerAccounts")) return "/accounts";
  if (permissions.includes("enquiries")) return "/enquiries";
  if (permissions.includes("bookingRequests")) return "/booking-requests";
  if (permissions.includes("websiteCms")) return "/blogs";
  if (permissions.includes("userProfile")) return "/profile";
  return "/signin";
}

export default function AdminSessionGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    getAdminSession()
      .then((account) => {
        if (!active) return;
        if (account.role !== "admin" && account.role !== "subadmin") {
          router.replace("/signin");
          return;
        }
        if (account.role === "subadmin") {
          const required = permissionForPath(pathname);
          if (required && !account.permissions.includes(required)) {
            router.replace(firstAllowedPath(account.permissions));
            return;
          }
        }
        setUser(account);
      })
      .catch((reason: unknown) => {
        if (!active) return;
        if (reason instanceof ApiError && (reason.status === 401 || reason.status === 403)) {
          router.replace("/signin");
          return;
        }
        setError(reason instanceof Error ? reason.message : "Could not verify admin access.");
      });
    return () => {
      active = false;
    };
  }, [attempt, router, pathname]);

  if (error) {
    return (
      <main className="mx-auto max-w-lg p-8 text-center">
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>
        <button className="mt-4 rounded-lg bg-brand-500 px-4 py-2 text-sm text-white" onClick={() => { setError(""); setAttempt((value) => value + 1); }}>
          Try again
        </button>
      </main>
    );
  }
  if (!user) return <p className="p-8 text-sm text-gray-500">Checking admin session…</p>;
  return children;
}
