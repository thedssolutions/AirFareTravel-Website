"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CreditCard, Heart, KeyRound, Luggage, LogOut, Mail, Monitor, Phone, UserRound, UsersRound } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import LoginModal from "@/components/LoginModal";
import { getUserInitials } from "@/lib/user-profile";

const navigation = [
  { label: "My Profile", href: "/my-account", icon: UserRound },
  { label: "Wishlist", href: "/my-account/wishlist", icon: Heart },
  { label: "My Trips", href: "/my-account/trips", icon: Luggage },
  { label: "Make a payment", href: "/my-account/payments", icon: CreditCard },
];

export default function AccountPortalShell({
  activePath,
  title,
  subtitle,
  activeProfileSection,
  onProfileSectionChange,
  headerAction,
  hideSidebar = false,
  standalone = false,
  children,
}: {
  activePath: string;
  title: string;
  subtitle: string;
  activeProfileSection?: "profile" | "travellers" | "devices" | "reset-password";
  onProfileSectionChange?: (section: "profile" | "travellers" | "devices" | "reset-password") => void;
  headerAction?: React.ReactNode;
  hideSidebar?: boolean;
  standalone?: boolean;
  children: React.ReactNode;
}) {
  const { user, isLoading, error: authError, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [logoutError, setLogoutError] = useState("");
  const [loginOpen, setLoginOpen] = useState(false);
  const isProfileSidebar = activeProfileSection !== undefined && onProfileSectionChange !== undefined;

  useEffect(() => {
    if (!isLoading && !user && !authError) setLoginOpen(true);
  }, [authError, isLoading, user]);

  async function handleLogout() {
    try {
      await logout();
      router.replace("/");
    } catch (reason) {
      setLogoutError(reason instanceof Error ? reason.message : "Could not sign out. Please try again.");
    }
  }

  if (isLoading) {
    return <div className="container-x flex min-h-[65vh] items-center justify-center text-sm text-slate-600" role="status">Loading your account…</div>;
  }

  if (!user) {
    return (
      <>
        <section className="container-x flex min-h-[55vh] items-center justify-center py-12 sm:py-16">
          <div className="mx-auto w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8">
            {authError ? (
              <>
                <h1 className="text-2xl font-bold text-slate-900">We couldn&apos;t verify your account</h1>
                <p className="mt-2 text-sm text-slate-600">Your sign-in may still be active. Check your connection and try again.</p>
                <button type="button" onClick={() => window.location.reload()} className="btn-outline mt-5">Try again</button>
              </>
            ) : (
              <>
                <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-blue-50 text-brand">
                  <UserRound className="size-7" aria-hidden="true" />
                </div>
                <h1 className="mt-4 text-2xl font-bold text-slate-900">Login to continue</h1>
                <p className="mt-2 text-sm text-slate-600">Sign in or create an account to view your profile, trips and saved travel options.</p>
                <button type="button" onClick={() => setLoginOpen(true)} className="btn-primary mt-5">Login / Sign-up</button>
              </>
            )}
          </div>
        </section>
        <LoginModal open={loginOpen && !authError} onClose={() => setLoginOpen(false)} />
      </>
    );
  }

  return (
    <div className="min-h-[70vh] bg-slate-50 pb-10">
      {!standalone && !isProfileSidebar && <section className="relative overflow-hidden bg-gradient-to-r from-sky-800 via-blue-700 to-indigo-800 text-white">
        <div className="absolute inset-0 opacity-15" aria-hidden="true">
          <div className="absolute -right-10 -top-32 size-96 rounded-full border-[32px] border-white" />
          <div className="absolute -bottom-48 left-1/3 size-96 rounded-full border-[24px] border-white" />
        </div>
        <div className="container-x relative py-7 sm:py-9">
          <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-sm text-blue-100">
            <Link href="/" className="hover:text-white">Home</Link>
            <span aria-hidden="true">/</span>
            <span>My Account</span>
          </nav>
          <div className="flex items-center gap-4 sm:gap-5">
            <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white/80 bg-emerald-500 text-xl font-bold text-white shadow-lg sm:size-20">
              {user.avatarUrl ? (
                <Image src={user.avatarUrl} alt={`${user.name} profile photo`} width={80} height={80} unoptimized className="size-full object-cover" />
              ) : getUserInitials(user.name)}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-blue-100">Your AirFareTravel account</p>
              <h1 className="mt-1 truncate text-2xl font-bold sm:text-3xl">{user.name}</h1>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-blue-100">
                <span className="inline-flex min-w-0 items-center gap-1.5"><Mail className="size-4 shrink-0" aria-hidden="true" /><span className="truncate">{user.email}</span></span>
                {user.phone && <span className="inline-flex items-center gap-1.5"><Phone className="size-4 shrink-0" aria-hidden="true" />{user.phone}</span>}
              </div>
            </div>
          </div>
        </div>
      </section>}

      <section className={`container-x ${standalone ? "py-5 sm:py-7" : isProfileSidebar ? "pt-5 pb-10" : "py-6 sm:py-8"}`}>
        {standalone && (
          <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-2 text-sm text-slate-600">
            <Link href="/" className="font-medium text-slate-900 hover:text-brand">Home</Link>
            <span aria-hidden="true" className="text-brand">›</span>
            <Link href="/my-account" className="font-medium text-slate-900 hover:text-brand">My Account</Link>
            <span aria-hidden="true" className="text-brand">›</span>
            <span aria-current="page">{title}</span>
          </nav>
        )}
        <div className={hideSidebar ? "min-w-0" : isProfileSidebar ? "grid items-start gap-5 md:grid-cols-[250px_minmax(0,1fr)]" : "grid overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:grid-cols-[250px_minmax(0,1fr)]"}>
          {!hideSidebar && <aside className={`p-4 sm:p-5 ${isProfileSidebar ? "rounded-2xl border border-slate-200 bg-white shadow-sm px-4 pb-4 pt-3 sm:px-5 sm:pb-5 sm:pt-4 md:sticky md:top-[80px] md:z-20 md:flex md:min-h-[calc(100vh-5rem)] md:flex-col md:self-start lg:top-[80px]" : "border-b border-slate-200 lg:border-b-0 lg:border-r"}`}>
            <p className="px-3 pb-3 text-xs font-bold uppercase tracking-wider text-slate-500">My Account</p>
            {isProfileSidebar ? (
              <>
                <nav aria-label="Profile navigation" className="space-y-2">
                  {[
                    { id: "profile" as const, label: "My Profile", icon: UserRound },
                    { id: "travellers" as const, label: "Co-Travellers", icon: UsersRound },
                    { id: "devices" as const, label: "Logged In Devices", icon: Monitor },
                  ].map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      type="button"
                      aria-current={activeProfileSection === id ? "page" : undefined}
                      onClick={() => onProfileSectionChange(id)}
                      className={`flex min-h-14 w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${
                        activeProfileSection === id ? "bg-sky-50 font-medium text-slate-900" : "text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <Icon className="size-5 shrink-0 text-slate-500" aria-hidden="true" />
                      <span className="min-w-0 flex-1">{label}</span>
                      {activeProfileSection === id && <span className="size-2 shrink-0 rounded-full bg-red-500" aria-hidden="true" />}
                    </button>
                  ))}
                  {logoutError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-700">{logoutError}</p>}
                  <button type="button" onClick={() => void handleLogout()} className="flex min-h-14 w-full items-center gap-3 rounded-xl bg-slate-50 px-3 py-3 text-left text-sm text-slate-600 transition hover:bg-red-50 hover:text-red-700">
                    <LogOut className="size-5 shrink-0" aria-hidden="true" />
                    Logout
                  </button>
                </nav>
                <div className="mt-10 border-t border-slate-200 pt-4 md:mt-auto">
                  <button
                    type="button"
                    aria-current={activeProfileSection === "reset-password" ? "page" : undefined}
                    onClick={() => onProfileSectionChange("reset-password")}
                    className={`flex min-h-12 w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${
                      activeProfileSection === "reset-password" ? "bg-sky-50 font-medium text-slate-900" : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <KeyRound className="size-5 shrink-0 text-slate-500" aria-hidden="true" />
                    Reset Password
                  </button>
                </div>
              </>
            ) : (
              <>
                <nav aria-label="Account navigation" className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-1">
                  {navigation.map(({ label, href, icon: Icon }) => {
                    const active = pathname === href || activePath === href;
                    return (
                      <Link
                        key={href}
                        href={href}
                        aria-current={active ? "page" : undefined}
                        className={`flex min-h-11 items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition sm:gap-3 ${
                          active ? "bg-blue-50 text-brand" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                        }`}
                      >
                        <Icon className="size-5 shrink-0" aria-hidden="true" />
                        <span>{label}</span>
                      </Link>
                    );
                  })}
                </nav>
                <div className="mt-4 border-t border-slate-100 pt-4 sm:col-span-4 lg:mt-8">
                  {logoutError && <p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-xs text-red-700">{logoutError}</p>}
                  <button type="button" onClick={() => void handleLogout()} className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-red-50 hover:text-red-700">
                    <LogOut className="size-5" aria-hidden="true" />
                    Sign out
                  </button>
                </div>
              </>
            )}
          </aside>}

          <main className={`min-w-0 ${isProfileSidebar ? "overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm" : ""}`}>
            {!standalone && (
              <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-5 sm:px-7">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">{title}</h2>
                  <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
                </div>
                {headerAction}
              </header>
            )}
            <div className={standalone ? "min-w-0" : "min-w-0 p-4 sm:p-6 lg:p-7"}>{children}</div>
          </main>
        </div>
      </section>
    </div>
  );
}
