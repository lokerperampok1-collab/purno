"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import type { CatalogImage } from "@/types/catalog";

export function ProductGallery({ images, title }: { images: CatalogImage[]; title: string }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = images[activeIndex] ?? images[0];

  if (!active) return null;

  return (
    <div className="grid gap-4 md:grid-cols-[88px_1fr]">
      <div className="order-2 grid grid-cols-4 gap-3 md:order-1 md:grid-cols-1">
        {images.map((image, index) => (
          <button
            key={`${image.src}-${index}`}
            type="button"
            onClick={() => setActiveIndex(index)}
            className={cn(
              "relative aspect-[4/5] overflow-hidden border bg-white",
              activeIndex === index ? "border-black" : "border-black/10",
            )}
          >
            <Image
              src={image.src}
              alt={image.alt || title}
              fill
              sizes="160px"
              className="object-cover"
            />
          </button>
        ))}
      </div>
      <div className="order-1 space-y-4 md:order-2">
        <div className="relative aspect-[4/5] overflow-hidden bg-[#f5f5f5]">
          <Image
            src={active.src}
            alt={active.alt || title}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
        {images.length > 1 ? (
          <div className="grid grid-cols-2 gap-4 md:hidden">
            {images.slice(0, 4).map((image, index) => (
              <div key={`${image.src}-mobile-${index}`} className="relative aspect-[4/5] overflow-hidden bg-[#f5f5f5]">
                <Image
                  src={image.src}
                  alt={image.alt || title}
                  fill
                  sizes="50vw"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
