import Link from "next/link";
import { siteContent } from "@/data/site-content";

export function Footer() {
  return (
    <footer className="footer">
      <div>
        <p className="footer-wordmark">EFRATAH</p>
        <p className="footer-tagline">Ethiopia, through her eyes.</p>
      </div>
      <nav aria-label="Footer navigation">
        {siteContent.navigation.map((item) => <Link key={item.href} href={item.href}>{item.label}</Link>)}
      </nav>
      <div className="footer-meta">
        <p>Addis Ababa · Ethiopia</p>
        <p>© {new Date().getFullYear()} EFRATAH</p>
      </div>
    </footer>
  );
}
