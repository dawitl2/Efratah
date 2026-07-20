"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { siteContent } from "@/data/site-content";

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header">
      <Link href="/" className="wordmark" aria-label="EFRATAH home" onClick={() => setOpen(false)}>
        EFRATAH
      </Link>
      <nav className="desktop-nav" aria-label="Primary navigation">
        {siteContent.navigation.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href} className={active ? "active" : ""}>
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="header-mark" aria-hidden="true">EN · አማ</div>
      <button
        className="menu-button"
        type="button"
        aria-expanded={open}
        aria-controls="mobile-navigation"
        aria-label={open ? "Close navigation" : "Open navigation"}
        onClick={() => setOpen((value) => !value)}
      >
        <span />
        <span />
        <span />
      </button>
      <div id="mobile-navigation" className={`mobile-nav ${open ? "open" : ""}`} aria-hidden={!open} inert={open ? undefined : true}>
        <nav aria-label="Mobile navigation">
          {siteContent.navigation.map((item, index) => (
            <Link key={item.href} href={item.href} onClick={() => setOpen(false)}>
              <span>0{index + 1}</span>{item.label}
            </Link>
          ))}
        </nav>
        <p>Culture. People. Places.</p>
      </div>
    </header>
  );
}
