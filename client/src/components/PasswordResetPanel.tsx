"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import AccountPanel from "./AccountPanel";

function ResetPanelInner() {
  const token = useSearchParams().get("token") ?? undefined;
  return <AccountPanel initial="new-password" resetToken={token} />;
}

export default function PasswordResetPanel() {
  return (
    <Suspense fallback={<div className="card mx-auto w-full max-w-md p-6">Loading password reset…</div>}>
      <ResetPanelInner />
    </Suspense>
  );
}
