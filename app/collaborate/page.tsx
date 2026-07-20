import type { Metadata } from "next";
import { InquiryForm } from "@/components/InquiryForm";
import { siteContent } from "@/data/site-content";

export const metadata: Metadata = { title: "Collaborate", description: "Explore brand, tourism, fashion, event and cultural storytelling collaborations with Efratah.", alternates: { canonical: "/collaborate" } };

export default function CollaboratePage() {
  return (
    <main id="main" className="inner-page">
      <header className="page-hero collaborate-hero"><div><p className="kicker">Work with Efratah</p><h1>Bring the brief.<br /><em>Build the story.</em></h1></div><p>Thoughtful creative partnerships for brands, destinations and organizations that care about context as much as attention.</p></header>
      <section className="services section-pad"><p className="kicker">Ways to collaborate</p><div className="service-list">{siteContent.partnerships.map((item, index) => <article key={item.title}><span>0{index + 1}</span><div><h2>{item.title}</h2><p>{item.text}</p><small>{item.formats}</small></div></article>)}</div></section>
      <section className="inquiry section-pad"><div className="inquiry-intro"><p className="kicker">Start a conversation</p><h2>Tell us what you’re imagining.</h2><p>Complete the brief below to prepare a structured message. Nothing is stored or sent automatically in this local version.</p></div><InquiryForm /></section>
    </main>
  );
}
