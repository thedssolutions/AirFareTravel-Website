import Image from "next/image";
import Link from "next/link";
import { SITE } from "@/lib/data";

export default function About() {
  return (
    <section className="py-16">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 md:grid-cols-2">
        <Image src={SITE.aboutImage} alt="About Airfare Travel" width={640} height={480} className="h-auto w-full rounded-2xl object-contain" />
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-brand">About</p>
          <h2 className="mt-1 text-3xl font-bold">About Airfare Travel</h2>
          <p className="mt-4 leading-relaxed text-slate-600">
            Welcome to Airfare Travel, where the journey begins and memories last a lifetime! At{" "}
            <strong>Airfare Travel</strong>, we don&apos;t just book flights and plan trips; we craft experiences that
            fuel your wanderlust. With a passion for exploration and a commitment to personalized service, we take pride
            in being your trusted travel partner.
          </p>
          <Link href="/about-us" className="mt-6 inline-block rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark">
            Read More
          </Link>
        </div>
      </div>
    </section>
  );
}
