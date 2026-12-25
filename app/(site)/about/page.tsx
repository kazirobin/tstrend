import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Our story",
  description: "TS Trend Collection makes modern womenswear in warm neutrals, in small runs.",
};

const VALUES = [
  {
    title: "Small runs",
    text: "We make each colour in a small number of pieces. This keeps waste low and makes what you wear feel a little more special.",
  },
  {
    title: "Soft by design",
    text: "Satin, brushed cotton, fine rib knit. We pick fabrics by how they feel and how they move, then cut shapes that let them do it.",
  },
  {
    title: "A quiet palette",
    text: "Cream, clay, olive, sand, and rose. Every piece works with the rest, so getting dressed takes less time.",
  },
];

export default function AboutPage() {
  return (
    <div>
      <section className="bg-cream">
        <div className="container-x grid items-center gap-10 py-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:py-20">
          <div>
            <p className="eyebrow">Our story</p>
            <h1 className="display-title mt-4 text-[2.8rem] leading-[1.04] sm:text-6xl">
              Modern womenswear in warm neutrals.
            </h1>
            <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-muted">
              TS Trend Collection is a small label with a simple idea: a wardrobe of warm, wearable
              pieces should be enough. We design each season around soft fabrics, calm
              colours, and shapes that work from morning to evening.
            </p>
            <Link href="/shop" className="btn btn-primary mt-8">
              Shop the collection
              <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="relative aspect-[4/4.4] overflow-hidden rounded-[1.8rem] bg-sand">
            <Image
              src="/images/story.jpg"
              alt="Woman in a beige cardigan standing near a clothing rack"
              fill
              unoptimized
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover object-[center_30%]"
            />
          </div>
        </div>
      </section>

      <section className="container-x py-16 sm:py-20">
        <div className="grid gap-10 sm:grid-cols-3 sm:gap-8">
          {VALUES.map((value, index) => (
            <div key={value.title}>
              <span className="display-title text-5xl text-clay/60">0{index + 1}</span>
              <h2 className="display-title mt-4 text-2xl">{value.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">{value.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-x pb-16 sm:pb-24">
        <div className="rounded-[1.8rem] bg-ink px-6 py-14 text-center text-paper sm:px-12">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-sand">
            Wear it often
          </p>
          <h2 className="display-title mx-auto mt-4 max-w-2xl text-4xl sm:text-5xl">
            We would love to see how you style TS Trend Collection.
          </h2>
          <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-paper/70">
            Start with a satin slip, a soft knit, or a tailored blazer. Build your
            wardrobe slowly, one piece at a time.
          </p>
          <Link href="/shop" className="btn mt-8 bg-paper text-ink hover:bg-sand">
            Browse all pieces
          </Link>
        </div>
      </section>
    </div>
  );
}
