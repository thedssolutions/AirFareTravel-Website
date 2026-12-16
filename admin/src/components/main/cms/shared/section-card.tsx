import type { ReactNode } from "react";
import ComponentCard from "@/components/common/component-card";

/** Titled group of settings used across the header, footer and page editors. */
export default function SettingsCard({ title, desc, children }: { title: string; desc?: string; children: ReactNode }) {
  return (
    <ComponentCard title={title} desc={desc}>
      {children}
    </ComponentCard>
  );
}
