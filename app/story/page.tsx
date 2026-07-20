import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { siteContent } from "@/data/site-content";

export const metadata: Metadata = { title: "Her Story", description: "Meet Efratah—an emerging Ethiopian creator shaping a thoughtful cultural storytelling practice.", alternates: { canonical: "/story" } };

export default function StoryPage() {
  return (
    <main id="main" className="inner-page">
      <header className="page-hero story-hero"><div><p className="kicker">Her story</p><h1>A curious eye.<br /><em>A voice in motion.</em></h1></div><p>{siteContent.biography.intro}</p></header>
      <section className="portrait-editorial section-pad">
        <div className="editorial-image tall"><Image src="/images/graduation.webp" alt="Efratah dressed for a graduation portrait" fill sizes="(max-width: 900px) 100vw, 45vw" priority /></div>
        <div className="editorial-copy"><p className="chapter-number">01 · Who she is</p><h2>More interested in meaning than in labels.</h2><p>{siteContent.biography.purpose}</p><p>Her visual language is warm and composed, but the ambition is wider: to become a presenter and creative personality able to move between travel, culture, fashion and everyday Ethiopian life.</p></div>
      </section>
      <section className="beliefs section-pad"><p className="kicker">What guides the work</p><div className="belief-grid"><article><span>01</span><h3>Look closer</h3><p>A destination begins with a view, but becomes a story through detail, context and the people who live there.</p></article><article><span>02</span><h3>Stay human</h3><p>Beauty matters most when it still feels lived-in—open to humor, warmth, surprise and real connection.</p></article><article><span>03</span><h3>Keep becoming</h3><p>{siteContent.biography.direction}</p></article></div></section>
      <section className="quote-panel"><span aria-hidden="true">ኢትዮጵያ</span><p>Her relationship with Ethiopia is not a single statement. It is an ongoing practice of paying attention.</p></section>
      <section className="next-step section-pad"><p className="kicker">Where next</p><h2>Follow the places shaping the journey.</h2><Link className="button gold" href="/journey">Explore the journey <span>→</span></Link></section>
    </main>
  );
}
