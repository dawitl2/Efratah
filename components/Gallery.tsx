"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { FaChevronLeft, FaChevronRight, FaXmark } from "react-icons/fa6";
import type { JourneyImage } from "@/data/site-content";

export function Gallery({ images, place }: { images: JourneyImage[]; place: string }) {
  const [active, setActive] = useState<number | null>(null);
  const [displayImages, setDisplayImages] = useState(images);
  const touchStart = useRef<number | null>(null);

  const close = useCallback(() => { setActive(null); }, []);
  const move = useCallback((direction: number) => {
    setActive((current) => current === null ? null : (current + direction + displayImages.length) % displayImages.length);
  }, [displayImages.length]);

  useEffect(() => {
    const path = window.location.pathname.replace(/\/+$/, "");
    const slug = path === "/journey/place"
      ? new URLSearchParams(window.location.search).get("slug")
      : path.split("/").filter(Boolean).pop();
    const apiUrl = window.location.hostname === "localhost" && window.location.port === "3000"
      ? "http://localhost:8080/api/content.php"
      : "/api/content.php";
    fetch(`${apiUrl}?_cms=${Date.now()}`, { headers: { Accept: "application/json" }, credentials: "same-origin", cache: "no-store" })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("CMS unavailable")))
      .then((content) => {
        const chapter = Array.isArray(content.journeys) ? content.journeys.find((item: { slug?: string }) => item.slug === slug) : null;
        if (chapter && Array.isArray(chapter.images) && chapter.images.length > 0) setDisplayImages(chapter.images.slice(0, 5));
      })
      .catch(() => undefined);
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
      <section className={`gallery-mosaic count-${displayImages.length}`} aria-label={`${place} image gallery`}>
        {displayImages.map((item, index) => (
          <button className={`mosaic-item item-${index + 1}`} key={`${index}-${item.src}`} type="button" onClick={() => setActive(index)} aria-label={`Open image ${index + 1} of ${displayImages.length}`}>
            <Image src={item.src} alt={item.alt} fill sizes="(max-width: 800px) 100vw, 65vw" priority={index === 0} />
            <span>{String(index + 1).padStart(2, "0")}</span>
            <i aria-hidden="true">View</i>
          </button>
        ))}
      </section>
      {active !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={`${place} image ${active + 1} of ${displayImages.length}`} onClick={close}>
          <button className="lightbox-close" type="button" onClick={close} aria-label="Close gallery"><FaXmark /></button>
          <button className="lightbox-arrow previous" type="button" onClick={(event) => { event.stopPropagation(); move(-1); }} aria-label="Previous image"><FaChevronLeft /></button>
          <div className="lightbox-stage" onClick={(event) => event.stopPropagation()} onTouchStart={(event) => { touchStart.current = event.touches[0]?.clientX ?? null; }} onTouchEnd={(event) => {
            if (touchStart.current === null) return;
            const distance = (event.changedTouches[0]?.clientX ?? touchStart.current) - touchStart.current;
            if (Math.abs(distance) > 45) move(distance > 0 ? -1 : 1);
            touchStart.current = null;
          }}>
            <Image src={displayImages[active].src} alt={displayImages[active].alt} fill sizes="100vw" priority />
            <div className="lightbox-caption"><span>{String(active + 1).padStart(2, "0")} / {String(displayImages.length).padStart(2, "0")}</span><p>{displayImages[active].alt}</p></div>
          </div>
          <button className="lightbox-arrow next" type="button" onClick={(event) => { event.stopPropagation(); move(1); }} aria-label="Next image"><FaChevronRight /></button>
          <div className="lightbox-dots" aria-hidden="true">{displayImages.map((item, index) => <span className={index === active ? "active" : ""} key={`${index}-${item.src}`} />)}</div>
        </div>
      )}
    </>
  );
}
