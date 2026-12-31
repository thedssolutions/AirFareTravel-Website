import { permanentRedirect } from "next/navigation";

export default async function LegacyHolidayPackagePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  permanentRedirect(`/cheap-holiday-deals/${encodeURIComponent(slug)}`);
}
