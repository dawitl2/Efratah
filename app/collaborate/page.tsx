import type { Metadata } from "next";
import { InquiryForm } from "@/components/InquiryForm";
import { SocialCards } from "@/components/SocialCards";
import { siteContent } from "@/data/site-content";

export const metadata: Metadata = { title: "Collaborate", description: "Start a creative, travel or cultural collaboration with Efratah.", alternates: { canonical: "/collaborate" } };

export default function CollaboratePage() {
  return (
    <main id="main" className="inner-page collaborate-page">
      <header className="page-hero collaborate-hero"><div><p className="kicker">Collaborate</p><h1>Let’s build<br /><em>the story.</em></h1></div><p>I work with brands, destinations and creative teams that care about people, place and a clear point of view.</p></header>
      <section className="services-compact section-pad"><p className="kicker">A few possibilities</p><div>{siteContent.partnerships.map((item, index) => <article key={item.title}><span>0{index + 1}</span><h2>{item.title}</h2><p>{item.text}</p></article>)}</div></section>
      <section id="inquiry" className="contact-hub section-pad">
        <div className="contact-hub-intro"><p className="kicker">One place to reach me</p><h2>Tell me what you’re imagining.</h2><p>Four short fields prepare a clear message, then WhatsApp opens with it ready to send.</p><SocialCards compact /></div>
        <InquiryForm />
      </section>
    </main>
  );
}
