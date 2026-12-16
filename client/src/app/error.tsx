"use client";

import { ErrorState } from "@/components/ui/states";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="section">
      <div className="container-x max-w-xl"><ErrorState text="An unexpected error occurred. Please try again." onRetry={reset} /></div>
    </section>
  );
}
