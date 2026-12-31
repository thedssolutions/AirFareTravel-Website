"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { enquiryMailto, submitEnquiry } from "@/lib/api";
import { COUNTRIES } from "@/lib/countries";
import { VISA_CATEGORIES, VISA_DESTINATIONS } from "@/lib/content";
import { todayISO, type Errors } from "@/lib/validation";
import { FallbackContact, validateFields, type FieldDef } from "./EnquiryForm";
import { SelectField, TextAreaField, TextField } from "@/components/ui/FormFields";
import { decodeQueryValue } from "@/lib/url-query";

const buildSteps = (countries: string[]): { title: string; fields: FieldDef[] }[] => [
  {
    title: "Personal details",
    fields: [
      { name: "fullName", label: "Full name (as on passport)", required: true, full: true },
      { name: "nationality", label: "Nationality", type: "select", required: true, options: countries },
      { name: "travellers", label: "Number of travellers", type: "number", required: true, defaultValue: "1" },
    ],
  },
  {
    title: "Contact details",
    fields: [
      { name: "email", label: "Email", type: "email", required: true },
      { name: "phone", label: "Phone", type: "tel", required: true },
      { name: "residence", label: "Country of residence", type: "select", required: true, options: countries },
    ],
  },
  {
    title: "Travel information",
    fields: [
      { name: "destination", label: "Destination country", type: "select", required: true, options: VISA_DESTINATIONS },
      { name: "visaType", label: "Visa category", type: "select", required: true, options: VISA_CATEGORIES },
      { name: "travelDate", label: "Planned travel date", type: "date", required: true },
      { name: "notes", label: "Anything else we should know?", type: "textarea" },
    ],
  },
];

export default function VisaInquiryForm() {
  return (
    <Suspense fallback={null}>
      <VisaFormInner />
    </Suspense>
  );
}

function VisaFormInner() {
  const searchParams = useSearchParams();
  const [fragmentDestination, setFragmentDestination] = useState<string | null>(null);
  useEffect(() => {
    const readFragment = () => setFragmentDestination(new URLSearchParams(window.location.hash.slice(1)).get("destination"));
    readFragment();
    window.addEventListener("hashchange", readFragment);
    return () => window.removeEventListener("hashchange", readFragment);
  }, []);

  const wanted = decodeQueryValue(fragmentDestination ?? searchParams.get("destination"));
  const defaultDestination = VISA_DESTINATIONS.includes(wanted) ? wanted : undefined;
  // Country names come from Intl (ICU data differs between server and browser), so fill them in after mount to avoid hydration mismatch.
  const [countries, setCountries] = useState<string[]>([]);
  useEffect(() => setCountries(COUNTRIES), []);
  const STEPS = buildSteps(countries);
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<Record<string, string>>({ travellers: "1", destination: defaultDestination ?? "" });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "loading" | "sent" | "unconfigured" | "error">("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    setValues((current) => ({ ...current, destination: defaultDestination ?? "" }));
  }, [defaultDestination]);

  const set = (k: string, v: string) => setValues((p) => ({ ...p, [k]: v }));

  function check(i: number): boolean {
    const errs = validateFields(STEPS[i].fields, values);
    const t = Number(values.travellers);
    if (i === 0 && (!Number.isInteger(t) || t < 1 || t > 20)) errs.travellers = "Enter 1–20 travellers.";
    if (i === 2 && values.travelDate && values.travelDate < todayISO()) errs.travelDate = "Travel date cannot be in the past.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!check(2)) return;
    setStatus("loading");
    const res = await submitEnquiry({ type: "visa-enquiry", subject: "Visa enquiry", fields: values });
    if (res.status === "sent") setStatus("sent");
    else if (res.status === "unconfigured") setStatus("unconfigured");
    else {
      setStatus("error");
      setMessage(res.message);
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
        <p className="font-semibold text-emerald-800">Thank you, your visa enquiry has been sent.</p>
        <p className="mt-1 text-sm text-emerald-800/90">Our team will contact you. Please note that visa approval is decided only by the issuing authority.</p>
      </div>
    );
  }

  const cur = STEPS[step];
  return (
    <form onSubmit={submit} noValidate aria-label="Visa enquiry">
      <ol className="mb-5 flex gap-2" aria-label="Form progress">
        {STEPS.map((s, i) => (
          <li key={s.title} className={`flex-1 rounded-full px-2 py-1.5 text-center text-xs font-semibold ${i === step ? "bg-brand text-white" : i < step ? "bg-brand/15 text-brand" : "bg-slate-100 text-slate-500"}`} aria-current={i === step ? "step" : undefined}>
            <span className="hidden sm:inline">{i + 1}. </span>{s.title}
          </li>
        ))}
      </ol>

      <div className="grid gap-4 sm:grid-cols-2">
        {cur.fields.map((f) => {
          const common = { label: f.label, name: f.name, required: f.required, error: errors[f.name], value: values[f.name] ?? "", wrapperClassName: f.full || f.type === "textarea" ? "sm:col-span-2" : "" };
          if (f.type === "select") {
            return (
              <SelectField key={f.name} {...common} onChange={(e) => set(f.name, e.target.value)}>
                <option value="">Select…</option>
                {f.options?.map((o) => <option key={o}>{o}</option>)}
              </SelectField>
            );
          }
          if (f.type === "textarea") return <TextAreaField key={f.name} {...common} onChange={(e) => set(f.name, e.target.value)} />;
          return <TextField key={f.name} {...common} type={f.type ?? "text"} min={f.type === "date" ? todayISO() : f.type === "number" ? 1 : undefined} max={f.type === "number" ? 20 : undefined} onChange={(e) => set(f.name, e.target.value)} />;
        })}
      </div>

      {status === "error" && (
        <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p className="font-semibold">We could not send your enquiry.</p><p>{message}</p>
          <FallbackContact subject="Visa enquiry" fields={values} />
        </div>
      )}
      {status === "unconfigured" && (
        <div role="alert" className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <p className="font-semibold">Online submission is not enabled yet, so your enquiry has NOT been sent.</p>
          <p>Send it by email (pre-filled) or call us.</p>
          <a href={enquiryMailto("Visa enquiry", values)} className="btn-primary mt-3">Email this enquiry</a>
        </div>
      )}

      <div className="mt-6 flex justify-between gap-3">
        <button type="button" onClick={() => setStep((s) => s - 1)} disabled={step === 0} className="btn-outline">Back</button>
        {step < STEPS.length - 1 ? (
          <button type="button" onClick={() => check(step) && setStep(step + 1)} className="btn-primary">Next</button>
        ) : (
          <button type="submit" disabled={status === "loading"} className="btn-primary">{status === "loading" ? "Sending…" : "Submit Enquiry"}</button>
        )}
      </div>
    </form>
  );
}
