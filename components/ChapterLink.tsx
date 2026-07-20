"use client";

import Link from "next/link";
import { MouseEvent, useState } from "react";
import { TbRosette } from "react-icons/tb";

export function ChapterLink() {
  const [cursor, setCursor] = useState({ x: 0, y: 0, visible: false });
  function follow(event: MouseEvent<HTMLAnchorElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    setCursor({ x: event.clientX - bounds.left, y: event.clientY - bounds.top, visible: true });
  }
  return (
    <Link className="hero-chapter" href="/story#face-of-ethiopia" onMouseMove={follow} onMouseEnter={follow} onMouseLeave={() => setCursor((value) => ({ ...value, visible: false }))}>
      <span className="rosette" aria-hidden="true"><span className="rosette-desktop">✣</span><TbRosette className="rosette-mobile" /></span>
      <span><small><span>Current chapter</span><strong> · Top 100</strong></small><b>Face of Ethiopia</b><em>Aiming higher, one story at a time.</em></span>
      <i className={cursor.visible ? "visible" : ""} style={{ left: cursor.x, top: cursor.y }}>Read more ↗</i>
    </Link>
  );
}
