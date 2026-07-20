"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { FaEnvelope, FaInstagram, FaTiktok, FaWhatsapp } from "react-icons/fa6";
import { siteContent } from "@/data/site-content";

const whatsappGreeting = "https://wa.me/?text=Hello%20Efratah";

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header">
      <Link href="/" className="wordmark" aria-label="EFRATAH home" onClick={() => setOpen(false)}>EFRATAH</Link>
      <nav className="desktop-nav" aria-label="Primary navigation">
        {siteContent.navigation.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return <Link key={item.href} href={item.href} className={active ? "active" : ""}>{item.label}</Link>;
        })}
      </nav>
      <nav className="header-socials" aria-label="Social links">
        <a className="instagram-link" href={siteContent.contact.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><FaInstagram /></a>
        <a className="tiktok-link" href={siteContent.contact.tiktok} target="_blank" rel="noreferrer" aria-label="TikTok"><FaTiktok /></a>
        <a className="whatsapp-link" href={whatsappGreeting} target="_blank" rel="noreferrer" aria-label="WhatsApp"><FaWhatsapp /></a>
        <Link className="inquiry-link" href="/collaborate#inquiry" aria-label="Send an inquiry"><FaEnvelope /></Link>
      </nav>
      <button className="menu-button" type="button" aria-expanded={open} aria-controls="mobile-navigation" aria-label={open ? "Close navigation" : "Open navigation"} onClick={() => setOpen((value) => !value)}>
        <span /><span /><span />
      </button>
      <div id="mobile-navigation" className={`mobile-nav ${open ? "open" : ""}`} aria-hidden={!open} inert={open ? undefined : true}>
        <nav aria-label="Mobile navigation">
          {siteContent.navigation.map((item, index) => <Link key={item.href} href={item.href} onClick={() => setOpen(false)}><span>0{index + 1}</span>{item.label}</Link>)}
        </nav>
        <div className="mobile-socials">
          <a href={siteContent.contact.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><FaInstagram /></a>
          <a href={siteContent.contact.tiktok} target="_blank" rel="noreferrer" aria-label="TikTok"><FaTiktok /></a>
          <a href={whatsappGreeting} target="_blank" rel="noreferrer" aria-label="WhatsApp"><FaWhatsapp /></a>
          <Link href="/collaborate#inquiry" aria-label="Send an inquiry" onClick={() => setOpen(false)}><FaEnvelope /></Link>
        </div>
      </div>
    </header>
  );
}
