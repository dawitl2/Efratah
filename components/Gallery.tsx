"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { JourneyImage } from "@/data/site-content";

export function Gallery({ images, place }: { images: JourneyImage[]; place: string }) {
  const [active, setActive] = useState(0);
  const touchStart = useRef<number | null>(null);

  const move = useCallback((direction: number) => {
    setActive((current) => (current + direction + images.length) % images.length);
  }, [images.length]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") move(-1);
      if (event.key === "ArrowRight") move(1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [move]);

  return (
    <section className="gallery" aria-label={`${place} image gallery`}>
      <div
        className="gallery-stage"
        onTouchStart={(event) => { touchStart.current = event.touches[0]?.clientX ?? null; }}
        onTouchEnd={(event) => {
          if (touchStart.current === null) return;
          const distance = (event.changedTouches[0]?.clientX ?? touchStart.current) - touchStart.current;
          if (Math.abs(distance) > 45) move(distance > 0 ? -1 : 1);
          touchStart.current = null;
        }}
      >
        <Image src={images[active].src} alt={images[active].alt} fill sizes="(max-width: 800px) 100vw, 85vw" priority={active === 0} />
        <div className="gallery-counter" aria-live="polite">{String(active + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}</div>
        <button type="button" className="gallery-arrow previous" onClick={() => move(-1)} aria-label="Previous image">←</button>
        <button type="button" className="gallery-arrow next" onClick={() => move(1)} aria-label="Next image">→</button>
      </div>
      <div className="gallery-thumbnails" role="group" aria-label="Choose an image">
        {images.map((image, index) => (
          <button
            type="button"
            key={image.src}
            className={index === active ? "active" : ""}
            onClick={() => setActive(index)}
            aria-label={`Show image ${index + 1} of ${images.length}`}
            aria-current={index === active ? "true" : undefined}
          >
            <Image src={image.src} alt="" fill sizes="120px" />
          </button>
        ))}
      </div>
    </section>
  );
}
