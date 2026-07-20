import Image from "next/image";
import Link from "next/link";
import { ChapterLink } from "@/components/ChapterLink";
import { journeyChapters, siteContent } from "@/data/site-content";

export default function Home() {
  return (
    <main id="main">
      <section className="hero">
        <div className="hero-background" aria-hidden="true" />
        <div className="hero-ground" aria-hidden="true" />
        <div className="hero-rings" aria-hidden="true" />
        <div className="hero-person-shadow" aria-hidden="true" />
        <div className="hero-copy">
          <p className="symbol" aria-hidden="true">✦</p>
          <h1>Ethiopia,<br /><em>through my eyes.</em></h1>
          <span className="short-rule" />
          <p>{siteContent.brand.supporting}</p>
          <div className="hero-actions"><Link className="button gold" href="/journey">Explore My World <span>→</span></Link><Link className="button outline" href="/collaborate">Work With Efratah <span>→</span></Link></div>
        </div>
        <Image className="hero-person" src="/images/hero-main.webp" alt="Efratah standing confidently in a striped Ethiopian-inspired dress" width={941} height={1672} priority />
        <div className="hero-postcard" aria-label="Journey glimpses">{[["01", "Discover", "/images/wenchi-1.webp", "Wenchi Crater Lake"],["02", "Heritage", "/images/entoto-1.webp", "Entoto Maryam Church"],["03", "Breathe", "/images/arba-minch-1.webp", "Green landscape near Arba Minch"]].map(([number, label, src, alt]) => <figure key={number}><Image src={src} alt={alt} width={260} height={160} /><figcaption><span>{number}</span>{label}</figcaption></figure>)}</div>
        <ChapterLink />
      </section>

      <section className="home-story section-pad"><div className="home-story-image"><Image src="/images/graduation.webp" alt="Efratah in her Business Management graduation portrait" fill sizes="(max-width: 800px) 100vw, 46vw" /></div><div className="home-story-copy"><p className="kicker">My story</p><h2>Curiosity, culture<br />and <em>purpose.</em></h2><p>{siteContent.biography.intro}</p><Link className="text-link" href="/story">Read my story <span>↗</span></Link></div></section>

      <section className="home-chapter-spotlight section-pad"><div className="spotlight-image"><Image src="/images/entoto-3.webp" alt="Efratah smiling beside a decorated horse near Entoto" fill sizes="(max-width: 800px) 100vw, 44vw" /></div><div><p className="kicker">Current chapter · Top 100</p><h2>Representing Ethiopia with <em>curiosity and purpose.</em></h2><p>Reaching the Face of Ethiopia Top 100 is one step in a longer journey—an invitation to keep learning, creating and showing the country through a personal lens.</p><Link className="text-link light" href="/story#face-of-ethiopia">Read this chapter <span>↗</span></Link></div></section>

      <section className="home-journey section-pad"><div className="compact-heading"><div><p className="kicker">From the road</p><h2>Places that stay with me.</h2></div><Link className="text-link" href="/journey">See the journey <span>↗</span></Link></div><div className="home-journey-grid">{journeyChapters.map((chapter) => <Link href={`/journey/${chapter.slug}`} key={chapter.slug}><Image src={chapter.cover} alt="" fill sizes="(max-width: 800px) 100vw, 33vw" /><span>{chapter.number}</span><h3>{chapter.name}</h3></Link>)}</div></section>

      <section className="collaboration-strip"><p className="kicker">Collaborate</p><h2>Let’s make something<br /><em>worth remembering.</em></h2><p>For brands, destinations and creative teams looking for a thoughtful Ethiopian voice.</p><Link className="button light-button" href="/collaborate">Start a conversation <span>→</span></Link></section>
    </main>
  );
}
