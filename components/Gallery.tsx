"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { FaChevronLeft, FaChevronRight, FaXmark } from "react-icons/fa6";
import type { JourneyImage } from "@/data/site-content";

export function Gallery({ images, place }: { images: JourneyImage[]; place: string }) {
  const [active, setActive] = useState<number | null>(null);
  const touchStart = useRef<number | null>(null);

  const close = useCallback(() => { setActive(null); }, []);
  const move = useCallback((direction: number) => {
    setActive((current) => current === null ? null : (current + direction + images.length) % images.length);
  }, [images.length]);

  useEffect(() => {
    if (active === null) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowLeft") move(-1);
      if (event.key === "ArrowRight") move(1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [active, close, move]);

  return (
    <>
      <section className={`gallery-mosaic count-${images.length}`} aria-label={`${place} image gallery`}>
        {images.map((item, index) => (
          <button className={`mosaic-item item-${index + 1}`} key={item.src} type="button" onClick={() => setActive(index)} aria-label={`Open image ${index + 1} of ${images.length}`}>
            <Image src={item.src} alt={item.alt} fill sizes="(max-width: 800px) 100vw, 65vw" priority={index === 0} />
            <span>{String(index + 1).padStart(2, "0")}</span>
            <i aria-hidden="true">View</i>
          </button>
        ))}
      </section>
      {active !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={`${place} image ${active + 1} of ${images.length}`} onClick={close}>
          <button className="lightbox-close" type="button" onClick={close} aria-label="Close gallery"><FaXmark /></button>
          <button className="lightbox-arrow previous" type="button" onClick={(event) => { event.stopPropagation(); move(-1); }} aria-label="Previous image"><FaChevronLeft /></button>
          <div className="lightbox-stage" onClick={(event) => event.stopPropagation()} onTouchStart={(event) => { touchStart.current = event.touches[0]?.clientX ?? null; }} onTouchEnd={(event) => {
            if (touchStart.current === null) return;
            const distance = (event.changedTouches[0]?.clientX ?? touchStart.current) - touchStart.current;
            if (Math.abs(distance) > 45) move(distance > 0 ? -1 : 1);
            touchStart.current = null;
          }}>
            <Image src={images[active].src} alt={images[active].alt} fill sizes="100vw" priority />
            <div className="lightbox-caption"><span>{String(active + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}</span><p>{images[active].alt}</p></div>
          </div>
          <button className="lightbox-arrow next" type="button" onClick={(event) => { event.stopPropagation(); move(1); }} aria-label="Next image"><FaChevronRight /></button>
          <div className="lightbox-dots" aria-hidden="true">{images.map((item, index) => <span className={index === active ? "active" : ""} key={item.src} />)}</div>
        </div>
      )}
    </>
  );
}
