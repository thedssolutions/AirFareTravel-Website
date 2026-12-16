import Image from "next/image";
import { WHY_CHOOSE } from "@/lib/data";

export default function WhyChooseUs() {
  return (
    <section className="py-16">
      <div className="mx-auto max-w-7xl px-4">
        <h2 className="text-center text-3xl font-bold">Why Choose Us ?</h2>
        <div className="mobile-card-slider mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_CHOOSE.map((item) => (
            <div key={item.title} className="rounded-2xl border border-slate-100 p-6 text-center shadow-sm">
              <Image src={item.icon} alt="" width={80} height={80} className="mx-auto h-20 w-20 object-contain" />
              <h3 className="mt-4 text-lg font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
