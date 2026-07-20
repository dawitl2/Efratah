import Link from "next/link";
import { FaEnvelope, FaGithub, FaInstagram, FaTiktok, FaWhatsapp } from "react-icons/fa6";
import { siteContent } from "@/data/site-content";

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-brand"><p className="footer-wordmark">EFRATAH</p><p className="footer-tagline">Ethiopia, through my eyes.</p></div>
      <nav aria-label="Footer navigation">{siteContent.navigation.map((item) => <Link key={item.href} href={item.href}>{item.label}</Link>)}</nav>
      <nav className="footer-socials" aria-label="Social links">
        <a href={siteContent.contact.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><FaInstagram /></a>
        <a href={siteContent.contact.tiktok} target="_blank" rel="noreferrer" aria-label="TikTok"><FaTiktok /></a>
        <a href="https://wa.me/?text=Hello%20Efratah" target="_blank" rel="noreferrer" aria-label="WhatsApp"><FaWhatsapp /></a>
        <Link href="/collaborate#inquiry" aria-label="Inbox"><FaEnvelope /></Link>
      </nav>
      <div className="footer-bottom">
        <p>Addis Ababa · Ethiopia</p>
        <p>© {new Date().getFullYear()} EFRATAH</p>
        <p className="designer-credit">Designed &amp; developed by <a href="https://dawitenku.dev" target="_blank" rel="noreferrer">Dawit Enku ↗</a> <a className="developer-github" href="https://github.com/enkud" target="_blank" rel="noreferrer" aria-label="Dawit Enku on GitHub"><FaGithub /></a></p>
      </div>
    </footer>
  );
}
