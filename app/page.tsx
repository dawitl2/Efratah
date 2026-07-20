import Image from "next/image";
import Link from "next/link";
import { siteContent } from "@/data/site-content";

export default function Home() {
  return (
    <main id="main">
      <section className="hero">
        <div className="hero-background" aria-hidden="true" />
        <div className="hero-rings" aria-hidden="true" />
        <div className="hero-copy">
          <p className="symbol" aria-hidden="true">✦</p>
          <h1>Ethiopia,<br /><em>through my eyes.</em></h1>
          <span className="short-rule" />
          <p>{siteContent.brand.supporting}</p>
          <div className="hero-actions">
            <Link className="button gold" href="/journey">Explore My World <span>→</span></Link>
            <Link className="button outline" href="/collaborate">Work With Efratah <span>→</span></Link>
          </div>
        </div>
        <Image className="hero-person" src="/images/hero-main.webp" alt="Efratah standing confidently in a striped Ethiopian-inspired dress" width={941} height={1672} priority />
        <div className="hero-postcard" aria-label="Journey glimpses">
          <Image src="/images/wenchi-1.webp" alt="Wenchi Crater Lake" width={260} height={160} />
          <Image src="/images/entoto-1.webp" alt="Entoto Maryam Church" width={260} height={160} />
          <Image src="/images/arba-minch-1.webp" alt="Green landscape near Arba Minch" width={260} height={160} />
        </div>
        <div className="hero-chapter"><span className="rosette" aria-hidden="true">✣</span><div><small>Current chapter</small><p>Face of Ethiopia</p></div></div>
      </section>

      <section className="chapter-feature section-pad">
        <div className="section-heading"><p className="kicker">Current chapter · 2026</p><h2>A journey made of <em>places</em></h2></div>
        <div className="chapter-feature-grid">
          <div className="feature-image landscape"><Image src="/images/wenchi-1.webp" alt="Wenchi Crater Lake viewed from a glass overlook" fill sizes="(max-width: 900px) 100vw, 65vw" /><span>03 · Wenchi</span></div>
          <div className="feature-copy"><p className="kicker">Face of Ethiopia journey</p><h3>Culture is not a backdrop. It is the story.</h3><p>Face of Ethiopia describes its mission as a national cultural-ambassador program. Efratah’s visual diary moves through three destinations—looking beyond the landmark to the atmosphere, memory and people around it.</p><Link className="text-link" href="/journey">Follow the journey <span>↗</span></Link></div>
        </div>
      </section>

      <section className="featured-story section-pad dark-section">
        <div className="story-photo"><Image src="/images/arba-minch-2.webp" alt="Efratah exploring the forest in Arba Minch" fill sizes="(max-width: 900px) 100vw, 45vw" /></div>
        <div className="story-copy"><p className="kicker">Featured story · Places</p><h2>Stories live everywhere.<br /><em>She goes looking for them.</em></h2><p>From the green quiet of Arba Minch to the highland air of Entoto and the crater rim at Wenchi, every place asks for a different kind of attention.</p><Link className="text-link light" href="/journey/arba-minch">Enter the first chapter <span>→</span></Link></div>
      </section>

      <section className="worlds section-pad">
        <div className="section-heading split-heading"><div><p className="kicker">Selected worlds</p><h2>Three ways of <em>seeing</em></h2></div><p>Early notes toward a larger body of work about Ethiopia—observed with curiosity and told with care.</p></div>
        <div className="world-grid">
          {[
            ["Places", "Landscape, movement and the character of a destination.", "/images/wenchi-3.webp", "/journey"],
            ["Culture", "Living heritage, ceremony and the details that carry memory.", "/images/entoto-1.webp", "/journey/entoto-maryam"],
            ["People", "Portraits of presence, personality and shared experience.", "/images/arba-minch-4.webp", "/story"],
          ].map(([title, text, image, href], index) => (
            <Link className="world-card" href={href} key={title}><div><Image src={image} alt="" fill sizes="(max-width: 760px) 100vw, 33vw" /></div><span>0{index + 1}</span><h3>{title}</h3><p>{text}</p><b>Explore ↗</b></Link>
          ))}
        </div>
      </section>

      <section className="story-preview section-pad">
        <div className="story-preview-image"><Image src="/images/graduation.webp" alt="Efratah in a graduation cap and management stole" fill sizes="(max-width: 900px) 100vw, 44vw" /></div>
        <div className="story-preview-copy"><p className="kicker">Her story</p><h2>Building a voice<br />with <em>range and purpose.</em></h2><p>{siteContent.biography.intro}</p><p>{siteContent.biography.direction}</p><Link className="button outline" href="/story">Meet Efratah <span>→</span></Link></div>
      </section>

      <section className="collaboration-strip"><p className="kicker">Collaborate</p><h2>Let’s make a story<br /><em>worth remembering.</em></h2><p>For brands, destinations and cultural organizations looking for a thoughtful Ethiopian voice.</p><Link className="button light-button" href="/collaborate">Start a conversation <span>→</span></Link></section>
    </main>
  );
}
