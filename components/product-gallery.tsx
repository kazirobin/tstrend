"use client";

import Image from "next/image";
import { useState } from "react";

interface ProductGalleryProps {
  images: string[];
  name: string;
  label?: string | null;
}

export function ProductGallery({ images, name, label }: ProductGalleryProps) {
  const [active, setActive] = useState(0);
  const current = images[Math.min(active, Math.max(images.length - 1, 0))];

  return (
    <div>
      <div className="relative aspect-[4/5] overflow-hidden rounded-[1.4rem] bg-cream">
        {current ? (
          <Image
            src={current}
            alt={name}
            fill
            unoptimized
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover object-[center_35%]"
          />
        ) : null}
        {label ? (
          <span className="status-pill absolute left-4 top-4 bg-paper/95 text-ink">
            {label}
          </span>
        ) : null}
      </div>

      {images.length > 1 ? (
        <div className="no-scrollbar mt-4 flex gap-3 overflow-x-auto pb-1">
          {images.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Show photo ${index + 1} of ${name}`}
              aria-pressed={index === active}
              className={`relative aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-xl border-2 bg-cream transition-colors sm:w-24 ${
                index === active ? "border-clay" : "border-transparent hover:border-line"
              }`}
            >
              <Image
                src={image}
                alt=""
                fill
                unoptimized
                sizes="96px"
                className="object-cover object-[center_35%]"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
