import type { Metadata } from "next";
import Link from "next/link";
import { Gallery } from "@/components/Gallery";
import { journeyChapters } from "@/data/site-content";

export const metadata: Metadata = {
  title: "Journey place",
  description: "A place from Efratah’s journey through Ethiopia.",
  robots: { index: false, follow: true },
};

export default function DynamicJourneyPlacePage() {
  const chapter = journeyChapters[0];
  const previous = journeyChapters[journeyChapters.length - 1];
  const next = journeyChapters[1];

  return (
    <main id="main" className="inner-page detail-page">
      <header className="detail-hero"><p className="kicker">Chapter {chapter.number} · {chapter.region}</p><h1>{chapter.name}</h1><p>{chapter.title}</p></header>
      <Gallery images={chapter.images} place={chapter.name} />
      <section className="chapter-body section-pad"><div><p className="kicker">The place</p><h2>{chapter.summary}</h2></div><div><p>{chapter.context}</p><p>{chapter.reflection}</p><a className="source-link" href={chapter.sourceUrl} target="_blank" rel="noreferrer">Place facts: {chapter.sourceLabel} ↗</a></div></section>
      <nav className="chapter-nav" aria-label="Journey chapters"><Link href={`/journey/place/?slug=${previous.slug}`}><small>Previous</small>← {previous.name}</Link><Link href="/journey">All chapters</Link><Link href={`/journey/place/?slug=${next.slug}`}><small>Next</small>{next.name} →</Link></nav>
      <section className="detail-cta"><p className="kicker">Make the next story</p><h2>Have a destination or cultural project in mind?</h2><Link className="button light-button" href="/collaborate">Collaborate with me <span>→</span></Link></section>
    </main>
  );
}
