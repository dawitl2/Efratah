import Link from "next/link";
import { FaEnvelope, FaInstagram, FaTiktok, FaWhatsapp } from "react-icons/fa6";
import { siteContent } from "@/data/site-content";

export function SocialCards({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`social-card-grid${compact ? " compact" : ""}`}>
      <a className="instagram" href={siteContent.contact.instagram} target="_blank" rel="noreferrer"><FaInstagram aria-hidden="true" /><span>Instagram</span><b>@_efratah ↗</b></a>
      <a className="tiktok" href={siteContent.contact.tiktok} target="_blank" rel="noreferrer"><FaTiktok aria-hidden="true" /><span>TikTok</span><b>@efraalop ↗</b></a>
      <a className="whatsapp" href="https://wa.me/?text=Hello%20Efratah" target="_blank" rel="noreferrer"><FaWhatsapp aria-hidden="true" /><span>WhatsApp</span><b>Say hello ↗</b></a>
      <Link className="inbox" href="/collaborate#inquiry"><FaEnvelope aria-hidden="true" /><span>Inbox</span><b>Send a brief →</b></Link>
    </div>
  );
}
