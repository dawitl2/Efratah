import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Gallery } from "@/components/Gallery";
import { getJourneyChapter, journeyChapters } from "@/data/site-content";

export function generateStaticParams() { return journeyChapters.map(({ slug }) => ({ slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const chapter = getJourneyChapter(slug);
  if (!chapter) return {};
  return { title: chapter.name, description: chapter.summary, alternates: { canonical: `/journey/${slug}` } };
}

export default async function JourneyDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const chapter = getJourneyChapter(slug);
  if (!chapter) notFound();
  const index = journeyChapters.findIndex((item) => item.slug === slug);
  const previous = journeyChapters[(index - 1 + journeyChapters.length) % journeyChapters.length];
  const next = journeyChapters[(index + 1) % journeyChapters.length];
  return (
    <main id="main" className="inner-page detail-page">
      <header className="detail-hero"><p className="kicker">Chapter {chapter.number} · {chapter.region}</p><h1>{chapter.name}</h1><p>{chapter.title}</p></header>
      <Gallery images={chapter.images} place={chapter.name} />
      <section className="chapter-body section-pad"><div><p className="kicker">The place</p><h2>{chapter.summary}</h2></div><div><p>{chapter.context}</p><p>{chapter.reflection}</p><a className="source-link" href={chapter.sourceUrl} target="_blank" rel="noreferrer">Place facts: {chapter.sourceLabel} ↗</a></div></section>
      <nav className="chapter-nav" aria-label="Journey chapters"><Link href={`/journey/${previous.slug}`}><small>Previous</small>← {previous.name}</Link><Link href="/journey">All chapters</Link><Link href={`/journey/${next.slug}`}><small>Next</small>{next.name} →</Link></nav>
      <section className="detail-cta"><p className="kicker">Make the next story</p><h2>Have a destination or cultural project in mind?</h2><Link className="button light-button" href="/collaborate">Collaborate with Efratah <span>→</span></Link></section>
    </main>
  );
}
