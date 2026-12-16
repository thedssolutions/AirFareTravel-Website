"use client";

import EnquiryForm, { type FieldDef } from "./EnquiryForm";

const CONTACT_FIELDS: FieldDef[] = [
  { name: "name", label: "Your name", required: true },
  { name: "phone", label: "Phone", type: "tel", required: true },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "notes", label: "Notes (optional)", type: "textarea" },
];

/** Shown after a valid search. This site has no live inventory, so the search becomes a quote request. */
export default function HandoffPanel({ type, subject, summary, onEdit }: { type: string; subject: string; summary: [string, string][]; onEdit: () => void }) {
  return (
    <div className="mt-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-bold">Request a quote for this search</h3>
          <p className="text-sm text-slate-600">We don&apos;t show live availability here. Leave your contact details and our team will reply with options.</p>
        </div>
        <button type="button" onClick={onEdit} className="btn-outline">Edit search</button>
      </div>
      <div className="mt-4">
        <EnquiryForm type={type} subject={subject} fields={CONTACT_FIELDS} context={summary} submitLabel="Request Quote" />
      </div>
    </div>
  );
}
