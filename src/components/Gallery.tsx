"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { imageUrl } from "@/lib/format";
import { CategoryIcon } from "./CategoryIcon";

export function Gallery({ images, title, category }: { images: string[]; title: string; category: string }) {
  const [i, setI] = useState(0);

  if (!images.length) {
    return (
      <div className="grid aspect-[16/10] place-items-center rounded-3xl bg-gradient-to-br from-ink-3 via-ink-2 to-ink">
        <CategoryIcon category={category} className="size-24 text-gold/60" strokeWidth={1} />
      </div>
    );
  }

  const go = (d: number) => setI((p) => (p + d + images.length) % images.length);

  return (
    <div className="space-y-3">
      <div className="group relative aspect-[16/10] overflow-hidden rounded-3xl bg-ink">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imageUrl(images[i]!)} alt={`${title} photo ${i + 1}`} className="size-full object-cover" />
        {images.length > 1 && (
          <>
            <button onClick={() => go(-1)} aria-label="Previous photo" className="absolute top-1/2 left-4 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink opacity-0 shadow-lg transition group-hover:opacity-100">
              <ChevronLeft className="size-5" />
            </button>
            <button onClick={() => go(1)} aria-label="Next photo" className="absolute top-1/2 right-4 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink opacity-0 shadow-lg transition group-hover:opacity-100">
              <ChevronRight className="size-5" />
            </button>
            <span className="absolute right-4 bottom-4 rounded-full bg-ink/75 px-3 py-1 text-xs font-semibold text-cream">
              {i + 1} / {images.length}
            </span>
          </>
        )}
      </div>
      {images.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-1">
          {images.map((img, idx) => (
            <button
              key={img}
              onClick={() => setI(idx)}
              className={`h-20 w-28 shrink-0 overflow-hidden rounded-xl border-2 transition ${idx === i ? "border-gold" : "border-transparent opacity-70 hover:opacity-100"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imageUrl(img)} alt="" className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
