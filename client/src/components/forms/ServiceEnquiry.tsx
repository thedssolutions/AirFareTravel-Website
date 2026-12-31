"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { SERVICES } from "@/lib/data";
import EnquiryForm from "./EnquiryForm";
import { decodeQueryValue } from "@/lib/url-query";

const SERVICE_OPTIONS = ["Flights", "Hotels", "Visa", "Holidays", "Cruise", "Bus", "Cabs", ...SERVICES.map((s) => s.label), "Other"];

function Inner() {
  const sp = useSearchParams();
  const [fragmentParams, setFragmentParams] = useState<URLSearchParams | null>(null);

  useEffect(() => {
    const readFragment = () => setFragmentParams(new URLSearchParams(window.location.hash.slice(1)));
    readFragment();
    window.addEventListener("hashchange", readFragment);
    return () => window.removeEventListener("hashchange", readFragment);
  }, []);

  const service = decodeQueryValue(fragmentParams?.get("service") ?? sp.get("service"));
  const selected = SERVICE_OPTIONS.includes(service) ? service : undefined;
  const destination = decodeQueryValue(fragmentParams?.get("destination") ?? sp.get("destination")) || undefined;
  return (
    <EnquiryForm
      key={`${selected}-${destination}`}
      type="service-enquiry"
      subject={`${selected ?? "Service"} enquiry`}
      fields={[
        { name: "service", label: "Service", type: "select", required: true, options: SERVICE_OPTIONS, defaultValue: selected, full: true },
        { name: "name", label: "Name", required: true },
        { name: "phone", label: "Phone", type: "tel", required: true },
        { name: "email", label: "Email", type: "email", required: true, full: true },
        { name: "details", label: "Destination / route / details", defaultValue: destination, full: true },
        { name: "message", label: "Message", type: "textarea" },
      ]}
    />
  );
}

export default function ServiceEnquiry() {
  return (
    <Suspense fallback={null}>
      <Inner />
    </Suspense>
  );
}
