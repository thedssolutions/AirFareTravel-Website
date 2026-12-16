import { notFound } from "next/navigation";
import PageBreadcrumb from "@/components/common/page-breadcrumb";
import PageEditor from "@/components/main/cms/pages/page-editor";
import { findPageDefinition } from "@/lib/domain/page-registry";
import type { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ key: string }> }): Promise<Metadata> {
  const { key } = await params;
  const definition = findPageDefinition(key);
  return { title: definition ? `${definition.title} | AirFare Travel Info Admin` : "Page not found" };
}

export default async function ManagedPageEditor({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const definition = findPageDefinition(key);
  if (!definition) notFound();

  return (
    <div>
      <PageBreadcrumb pageTitle={definition.title} />
      <PageEditor pageKey={key} />
    </div>
  );
}
