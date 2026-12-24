import Image from "next/image";
import { WHY_CHOOSE } from "@/lib/data";
import { cloudinaryPublicImageUrl } from "@/lib/cloudinary-images";
import SectionHeading from "./SectionHeading";

export default function BenefitGrid({ title = "Why Choose Airfare Travel" }: { title?: string }) {
  return (
    <section className="section">
      <div className="container-x">
        <SectionHeading title={title} />
        <div className="mobile-card-slider mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_CHOOSE.map((i) => (
            <div key={i.title} className="card p-6 text-center">
              <Image src={cloudinaryPublicImageUrl(i.icon)} alt={`${i.title} benefit`} width={64} height={64} className="mx-auto h-16 w-16 object-contain" />
              <h3 className="mt-4 text-lg font-semibold">{i.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{i.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
