import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SocialCards } from "@/components/SocialCards";
import { siteContent } from "@/data/site-content";

export const metadata: Metadata = { title: "My Story", description: "Meet Efratah—an Ethiopian creator and Business Management graduate building a cultural storytelling practice.", alternates: { canonical: "/story" } };

export default function StoryPage() {
  return (
    <main id="main" className="inner-page">
      <header className="page-hero story-hero"><div><p className="kicker">My story</p><h1>A curious eye.<br /><em>A voice in motion.</em></h1></div><p>{siteContent.biography.intro}</p></header>
      <section className="portrait-editorial section-pad">
        <div className="editorial-image tall"><Image src="/images/graduation.webp" alt="Efratah dressed for her Business Management graduation portrait" fill sizes="(max-width: 900px) 100vw, 45vw" priority /></div>
        <div className="editorial-copy"><p className="chapter-number">01 · Who I am</p><h2>I’m building a creative life with range.</h2><p>{siteContent.biography.purpose}</p><p>My Business Management background gives me a practical foundation; storytelling gives me a way to explore travel, culture, fashion and everyday Ethiopian life.</p><p>{siteContent.biography.direction}</p></div>
      </section>
      <section className="beliefs section-pad"><p className="kicker">What guides my work</p><div className="belief-grid"><article><span>01</span><h3>Look closer</h3><p>A destination becomes a story through detail, context and the people who live there.</p></article><article><span>02</span><h3>Stay human</h3><p>Beauty matters most when it still has warmth, humor and real connection.</p></article><article><span>03</span><h3>Keep becoming</h3><p>I’m learning in public and letting every chapter make the next one stronger.</p></article></div></section>
      <section className="story-socials section-pad"><div><p className="kicker">Come along</p><h2>See the everyday story.</h2></div><SocialCards /></section>
      <section id="face-of-ethiopia" className="face-section section-pad"><div><p className="kicker">Current chapter · Top 100</p><h2>Face of Ethiopia</h2></div><div><p>I’m proud to have reached Ethiopia’s Top 100 in the Face of Ethiopia journey. It is a beginning, not a finish line—and I’m ready to keep going further.</p><p>I’m using this chapter to look more closely at Ethiopia—its landscapes, living heritage and people—and to grow as a cultural storyteller.</p><p>Face of Ethiopia describes itself as a national cultural-ambassador program built around culture, creativity and purpose. Its published journey moves from a digital portal and regional auditions toward a national shortlist, heritage boot camp and grand finale.</p><a className="source-link" href="https://www.faceofethiopia.et/" target="_blank" rel="noreferrer">Official Face of Ethiopia site ↗</a></div></section>
      <section className="next-step section-pad"><p className="kicker">Where next</p><h2>Follow the places shaping my journey.</h2><Link className="button gold" href="/journey">Explore the journey <span>→</span></Link></section>
    </main>
  );
}
