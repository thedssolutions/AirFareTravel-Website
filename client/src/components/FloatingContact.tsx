import { whatsappLink } from "@/lib/config";
import { SITE } from "@/lib/data";

export default function FloatingContact() {
  const wa = whatsappLink();
  return (
    <div className="fixed bottom-4 right-4 z-30 flex flex-col gap-2 print:hidden">
      {wa && (
        <a href={wa} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp" className="btn-accent h-12 w-12 !rounded-full !p-0 shadow-lg">💬</a>
      )}
      <a href={SITE.phoneIntlHref} aria-label={`Call ${SITE.phoneIntl}`} className="btn-primary h-12 w-12 !rounded-full !p-0 shadow-lg">📞</a>
    </div>
  );
}
