"use client";

import { useState } from "react";
import { enquiryMailto, submitEnquiry } from "@/lib/api";
import { whatsappLink } from "@/lib/config";
import { SITE } from "@/lib/data";
import { isEmail, isPhone, type Errors } from "@/lib/validation";
import { SelectField, TextAreaField, TextField } from "@/components/ui/FormFields";

export type FieldDef = {
  name: string;
  label: string;
  type?: "text" | "email" | "tel" | "date" | "number" | "select" | "textarea";
  required?: boolean;
  options?: string[];
  placeholder?: string;
  full?: boolean;
  defaultValue?: string;
};

type Status = "idle" | "loading" | "sent" | "unconfigured" | "error";

export function validateFields(defs: FieldDef[], values: Record<string, string>): Errors {
  const errors: Errors = {};
  for (const f of defs) {
    const v = (values[f.name] ?? "").trim();
    if (f.required && !v) errors[f.name] = `${f.label} is required.`;
    else if (v && f.type === "email" && !isEmail(v)) errors[f.name] = "Enter a valid email address.";
    else if (v && f.type === "tel" && !isPhone(v)) errors[f.name] = "Enter a valid phone number (7–15 digits).";
  }
  return errors;
}

export function FallbackContact({ subject, fields }: { subject: string; fields: Record<string, string> }) {
  const wa = whatsappLink(`${subject}\n` + Object.entries(fields).map(([k, v]) => `${k}: ${v}`).join("\n"));
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      <a href={enquiryMailto(subject, fields)} className="btn-primary">Email this enquiry</a>
      <a href={SITE.phoneIntlHref} className="btn-outline">Call {SITE.phoneIntl}</a>
      {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-outline">WhatsApp</a>}
    </div>
  );
}

export default function EnquiryForm({
  type,
  subject,
  fields,
  context = [],
  submitLabel = "Send Enquiry",
}: {
  type: string;
  subject: string;
  fields: FieldDef[];
  /** Read-only details attached to the enquiry (e.g. the search the user just ran). */
  context?: [string, string][];
  submitLabel?: string;
}) {
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [snapshot, setSnapshot] = useState<Record<string, string>>({});

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const values: Record<string, string> = {};
    new FormData(form).forEach((v, k) => {
      values[k] = typeof v === "string" ? v : "";
    });
    const errs = validateFields(fields, values);
    setErrors(errs);
    if (Object.keys(errs).length) {
      const first = Object.keys(errs)[0];
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    const all: Record<string, string> = { ...Object.fromEntries(context), ...values };
    setSnapshot(all);
    setStatus("loading");
    const res = await submitEnquiry({ type, subject, fields: all });
    if (res.status === "sent") {
      setStatus("sent");
      form.reset();
    } else if (res.status === "unconfigured") {
      setStatus("unconfigured");
    } else {
      setStatus("error");
      setMessage(res.message);
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
        <p className="font-semibold text-emerald-800">Thank you, your enquiry has been sent.</p>
        <p className="mt-1 text-sm text-emerald-800/90">Our team will contact you using the details you provided.</p>
        <button type="button" className="btn-outline mt-4" onClick={() => setStatus("idle")}>Send another enquiry</button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {context.length > 0 && (
        <dl className="grid grid-cols-2 gap-x-4 gap-y-1 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-3">
          {context.map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs text-slate-500">{k}</dt>
              <dd className="font-medium">{v}</dd>
            </div>
          ))}
        </dl>
      )}

      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Leave this empty<input type="text" name="company_website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((f) => {
          const common = {
            label: f.label,
            name: f.name,
            required: f.required,
            error: errors[f.name],
            placeholder: f.placeholder,
            wrapperClassName: f.full || f.type === "textarea" ? "sm:col-span-2" : "",
            defaultValue: f.defaultValue,
          };
          if (f.type === "select") {
            return (
              <SelectField key={f.name} {...common} defaultValue={f.defaultValue ?? ""}>
                <option value="">Select…</option>
                {f.options?.map((o) => <option key={o} value={o}>{o}</option>)}
              </SelectField>
            );
          }
          if (f.type === "textarea") return <TextAreaField key={f.name} {...common} />;
          return <TextField key={f.name} {...common} type={f.type ?? "text"} autoComplete={f.type === "email" ? "email" : f.type === "tel" ? "tel" : undefined} />;
        })}
      </div>

      {status === "error" && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p className="font-semibold">We could not send your enquiry.</p>
          <p>{message}</p>
          <FallbackContact subject={subject} fields={snapshot} />
        </div>
      )}
      {status === "unconfigured" && (
        <div role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <p className="font-semibold">Online submission is not enabled yet, so your enquiry has NOT been sent.</p>
          <p>Please send it by email or call us; your details are pre-filled below.</p>
          <FallbackContact subject={subject} fields={snapshot} />
        </div>
      )}

      <button type="submit" disabled={status === "loading"} className="btn-primary w-full sm:w-auto">
        {status === "loading" ? "Sending…" : submitLabel}
      </button>
    </form>
  );
}
