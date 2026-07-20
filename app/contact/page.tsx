import type { Metadata } from "next";
import Link from "next/link";
import { siteContent } from "@/data/site-content";

export const metadata: Metadata = { title: "Contact", description: "Contact Efratah about partnerships, media, events and creative collaborations.", alternates: { canonical: "/contact" } };

export default function ContactPage() {
  return (
    <main id="main" className="inner-page contact-page">
      <header className="contact-hero"><p className="kicker">Contact</p><h1>Good stories often<br />begin with <em>hello.</em></h1><p>For professional conversations, choose the reason that fits best and prepare a clear collaboration brief.</p></header>
      <section className="contact-reasons section-pad"><div>{siteContent.contactReasons.map((reason, index) => <p key={reason}><span>0{index + 1}</span>{reason}</p>)}</div><aside><p className="kicker">Professional inquiries</p><h2>Contact details are being confirmed.</h2><p>{siteContent.contact.note}</p><Link className="button gold" href="/collaborate">Prepare an inquiry <span>→</span></Link></aside></section>
    </main>
  );
}
