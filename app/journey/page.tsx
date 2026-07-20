import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { journeyChapters } from "@/data/site-content";

export const metadata: Metadata = { title: "Journey", description: "Follow Efratah’s cultural travel notes through Ethiopia.", alternates: { canonical: "/journey" } };

export default function JourneyPage() {
  return (
    <main id="main" className="inner-page">
      <header className="page-hero journey-hero"><div><p className="kicker">My field notes</p><h1>Where the road<br /><em>leads next.</em></h1></div><p>I’m collecting moments from landscapes where nature, heritage and daily life meet. This is an open-ended journey.</p></header>
      <section className="journey-list section-pad">
        {journeyChapters.map((chapter, index) => <article className={`journey-entry ${index % 2 ? "reverse" : ""}`} key={chapter.slug}>
          <Link className="journey-image" href={`/journey/${chapter.slug}`} aria-label={`Open ${chapter.name} chapter`}><Image src={chapter.cover} alt="" fill sizes="(max-width: 900px) 100vw, 55vw" /><span>{chapter.number}</span></Link>
          <div className="journey-copy"><p className="kicker">{chapter.eyebrow}</p><h2>{chapter.name}</h2><p className="region">{chapter.region}</p><h3>{chapter.title}</h3><p>{chapter.summary}</p><Link className="text-link" href={`/journey/${chapter.slug}`}>Open chapter <span>↗</span></Link></div>
        </article>)}
      </section>
    </main>
  );
}
