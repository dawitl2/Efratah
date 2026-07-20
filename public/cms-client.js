(function () {
  "use strict";

  const localApi = "http://localhost:8080/api/content.php";
  const apiUrl = window.location.hostname === "localhost" && window.location.port === "3000"
    ? localApi
    : "/api/content.php";

  const first = (selector) => document.querySelector(selector);
  const all = (selector) => Array.from(document.querySelectorAll(selector));
  const setText = (selector, value) => {
    const node = first(selector);
    if (node && typeof value === "string") node.textContent = value;
  };
  const setTexts = (selector, values) => {
    if (!Array.isArray(values)) return;
    all(selector).forEach((node, index) => {
      if (typeof values[index] === "string") node.textContent = values[index];
    });
  };
  const setLink = (selector, href, label) => {
    const node = first(selector);
    if (!node) return;
    if (typeof href === "string" && href) node.setAttribute("href", href);
    if (typeof label === "string") {
      const icon = node.querySelector("span");
      const match = label.match(/\s*([→↗])$/);
      const cleanLabel = match ? label.slice(0, match.index).trim() : label;
      if (icon) {
        const textNode = Array.from(node.childNodes).find((child) => child.nodeType === Node.TEXT_NODE);
        if (textNode) textNode.textContent = `${cleanLabel} `;
        else node.insertBefore(document.createTextNode(`${cleanLabel} `), node.firstChild);
        if (match) icon.textContent = match[1];
      } else {
        node.textContent = label;
      }
    }
  };
  const setImage = (selector, source, alt) => {
    const image = first(selector);
    if (!image || typeof source !== "string" || !source) return;
    image.removeAttribute("srcset");
    image.removeAttribute("sizes");
    image.src = source;
    if (typeof alt === "string") image.alt = alt;
  };
  const splitHeading = (root, normal, emphasis) => {
    const heading = first(root);
    if (!heading) return;
    const em = heading.querySelector("em");
    const normalParts = Array.isArray(normal) ? normal : [normal];
    const textNodes = Array.from(heading.childNodes).filter((node) => node.nodeType === Node.TEXT_NODE);
    textNodes.forEach((node, index) => {
      if (typeof normalParts[index] === "string") node.textContent = normalParts[index];
    });
    if (em && typeof emphasis === "string") em.textContent = emphasis;
  };
  const setMeta = (seo) => {
    if (!seo) return;
    if (seo.title) document.title = seo.title;
    const description = first('meta[name="description"]');
    if (description && seo.description) description.setAttribute("content", seo.description);
  };

  function hydrateCommon(content) {
    const brand = content.brand || {};
    const contact = content.contact || {};
    const footer = content.footer || {};
    setTexts(".wordmark, .footer-wordmark", [brand.name, brand.name]);
    setText(".footer-tagline", brand.statement);
    all('.header-socials a[aria-label="Instagram"], .mobile-socials a[aria-label="Instagram"], .footer-socials a[aria-label="Instagram"]').forEach((node) => node.href = contact.instagram || node.href);
    all('.header-socials a[aria-label="TikTok"], .mobile-socials a[aria-label="TikTok"], .footer-socials a[aria-label="TikTok"]').forEach((node) => node.href = contact.tiktok || node.href);
    const whatsapp = contact.whatsapp ? `https://wa.me/${String(contact.whatsapp).replace(/\D/g, "")}?text=Hello%20Efratah` : "https://wa.me/?text=Hello%20Efratah";
    all('a[aria-label="WhatsApp"], .social-card-grid .whatsapp').forEach((node) => node.href = whatsapp);
    setText(".footer-bottom p:first-child", footer.location);
    setText(".designer-credit a:first-child", footer.designer_label);
    const designer = first(".designer-credit a:first-child");
    if (designer && footer.designer_url) designer.href = footer.designer_url;
    const github = first(".developer-github");
    if (github && footer.github_url) github.href = footer.github_url;
  }

  function hydrateHome(content) {
    const home = content.home || {};
    const hero = home.hero || {};
    setText(".hero-line-one", hero.line_one);
    setText(".hero-line-two", hero.line_two);
    setText(".hero-line-three", hero.line_three);
    setText(".hero-copy .desktop-support", hero.supporting);
    setTexts(".hero-copy .mobile-support span", hero.mobile_support);
    setLink(".hero-actions .button.gold", hero.primary_url, `${hero.primary_label || ""} →`);
    setLink(".hero-actions .button.outline", hero.secondary_url, `${hero.secondary_label || ""} →`);
    setImage(".hero-person", hero.person_image, hero.person_alt);
    const background = first(".hero-background");
    if (background && hero.background_image) background.style.setProperty("--cms-hero-background", `url('${hero.background_image}')`);
    (hero.postcards || []).forEach((card, index) => {
      const figure = all(".hero-postcard figure")[index];
      if (!figure) return;
      const image = figure.querySelector("img");
      if (image) setImage(`.hero-postcard figure:nth-child(${index + 1}) img`, card.image, card.alt);
      const caption = figure.querySelector("figcaption");
      if (caption) caption.lastChild.textContent = card.label || "";
    });
    (hero.mobile_strip || []).forEach((item, index) => setImage(`.hero-mobile-strip img:nth-child(${index + 1})`, item.image, item.alt));

    const chapter = home.chapter || {};
    setText(".hero-chapter small span", chapter.kicker);
    setText(".hero-chapter small strong", chapter.status);
    setText(".hero-chapter b", chapter.title);
    setText(".hero-chapter em", chapter.subtitle);

    const story = home.story || {};
    setText(".home-story-copy .kicker", story.kicker);
    splitHeading(".home-story-copy h2", story.heading, story.emphasis);
    setText(".home-story-copy > p:not(.kicker)", story.body);
    setLink(".home-story-copy .text-link", story.link_url, `${story.link_label || ""} ↗`);
    setImage(".home-story-image img", story.image, story.image_alt);

    const spotlight = home.spotlight || {};
    setText(".home-chapter-spotlight .kicker", spotlight.kicker);
    splitHeading(".home-chapter-spotlight h2", spotlight.heading, spotlight.emphasis);
    setText(".home-chapter-spotlight div:last-child > p:not(.kicker)", spotlight.body);
    setLink(".home-chapter-spotlight .text-link", spotlight.link_url, `${spotlight.link_label || ""} ↗`);
    setImage(".home-chapter-spotlight img", spotlight.image, spotlight.image_alt);

    const journey = home.journey || {};
    setText(".home-journey .kicker", journey.kicker);
    setText(".home-journey h2", journey.heading);
    setLink(".home-journey .compact-heading .text-link", journey.link_url, `${journey.link_label || ""} ↗`);

    const collaboration = home.collaboration || {};
    setText(".collaboration-strip .kicker", collaboration.kicker);
    splitHeading(".collaboration-strip h2", collaboration.heading, collaboration.emphasis);
    setText(".collaboration-strip > p:not(.kicker)", collaboration.body);
    setLink(".collaboration-strip .button", collaboration.button_url, `${collaboration.button_label || ""} →`);
  }

  function hydrateStory(content) {
    const story = content.story || {};
    setMeta(content.seo && content.seo.story);
    setText(".story-hero .kicker", story.kicker);
    splitHeading(".story-hero h1", story.heading, story.emphasis);
    setText(".story-hero > p", story.intro);
    setImage(".portrait-editorial img", story.portrait_image, story.portrait_alt);
    setText(".editorial-copy .chapter-number", story.chapter_label);
    setText(".editorial-copy h2", story.chapter_heading);
    setTexts(".editorial-copy > p:not(.chapter-number)", story.chapter_paragraphs);
    setText(".beliefs > .kicker", story.beliefs_kicker);
    (story.beliefs || []).forEach((belief, index) => {
      const article = `.belief-grid article:nth-child(${index + 1})`;
      setText(`${article} h3`, belief.title);
      setText(`${article} p`, belief.text);
    });
    setText(".story-socials .kicker", story.social_kicker);
    setText(".story-socials h2", story.social_heading);
    setText(".face-section .kicker", story.face_kicker);
    setText(".face-section h2", story.face_heading);
    setTexts(".face-section > div:last-child > p", story.face_paragraphs);
    setLink(".face-section .source-link", story.face_source_url, `${story.face_source_label || ""} ↗`);
    setText(".next-step .kicker", story.next_kicker);
    setText(".next-step h2", story.next_heading);
    setLink(".next-step .button", story.next_url, `${story.next_label || ""} →`);
  }

  function hydrateJourneyIndex(content) {
    const page = content.journey_page || {};
    setMeta(content.seo && content.seo.journey);
    setText(".journey-hero .kicker", page.kicker);
    splitHeading(".journey-hero h1", page.heading, page.emphasis);
    setText(".journey-hero > p", page.intro);
    (content.journeys || []).forEach((chapter, index) => {
      const entry = `.journey-entry:nth-child(${index + 1})`;
      setImage(`${entry} .journey-image img`, chapter.cover, chapter.cover_alt);
      setText(`${entry} .journey-copy .kicker`, chapter.eyebrow);
      setText(`${entry} .journey-copy h2`, chapter.name);
      setText(`${entry} .journey-copy .region`, chapter.region);
      setText(`${entry} .journey-copy h3`, chapter.title);
      setText(`${entry} .journey-copy > p:not(.kicker):not(.region)`, chapter.summary);
    });
  }

  function hydrateJourneyDetail(content, slug) {
    const journeys = content.journeys || [];
    const chapter = journeys.find((item) => item.slug === slug);
    if (!chapter) return;
    setMeta({ title: `${chapter.name} — EFRATAH`, description: chapter.summary });
    setText(".detail-hero .kicker", `Chapter ${chapter.number} · ${chapter.region}`);
    setText(".detail-hero h1", chapter.name);
    setText(".detail-hero > p:last-child", chapter.title);
    (chapter.images || []).forEach((item, index) => setImage(`.gallery-mosaic .mosaic-item:nth-child(${index + 1}) img`, item.src, item.alt));
    setText(".chapter-body h2", chapter.summary);
    setTexts(".chapter-body > div:last-child > p", [chapter.context, chapter.reflection]);
    setLink(".chapter-body .source-link", chapter.source_url, `Place facts: ${chapter.source_label || ""} ↗`);
  }

  function hydrateCollaborate(content) {
    const page = content.collaborate || {};
    setMeta(content.seo && content.seo.collaborate);
    setText(".collaborate-hero .kicker", page.kicker);
    splitHeading(".collaborate-hero h1", page.heading, page.emphasis);
    setText(".collaborate-hero > p", page.intro);
    setText(".services-compact > .kicker", page.services_kicker);
    (content.partnerships || []).forEach((item, index) => {
      const article = `.services-compact article:nth-child(${index + 1})`;
      setText(`${article} h2`, item.title);
      setText(`${article} p`, item.text);
      const option = all(".inquiry-form select option")[index + 1];
      if (option) option.textContent = item.title;
    });
    setText(".contact-hub-intro .kicker", page.contact_kicker);
    setText(".contact-hub-intro h2", page.contact_heading);
    setText(".contact-hub-intro > p:not(.kicker)", page.contact_intro);
  }

  function hydrateJourneyCards(content) {
    (content.journeys || []).forEach((chapter, index) => {
      const card = `.home-journey-grid > a:nth-child(${index + 1})`;
      setImage(`${card} img`, chapter.cover, chapter.cover_alt);
      setText(`${card} h3`, chapter.name);
    });
  }

  fetch(apiUrl, { headers: { Accept: "application/json" }, credentials: "same-origin" })
    .then((response) => response.ok ? response.json() : Promise.reject(new Error("CMS unavailable")))
    .then((content) => {
      hydrateCommon(content);
      const path = window.location.pathname.replace(/\/+$/, "") || "/";
      if (path === "/") {
        setMeta(content.seo && content.seo.home);
        hydrateHome(content);
        hydrateJourneyCards(content);
      } else if (path === "/story") {
        hydrateStory(content);
      } else if (path === "/journey") {
        hydrateJourneyIndex(content);
      } else if (path.startsWith("/journey/")) {
        hydrateJourneyDetail(content, path.split("/").filter(Boolean).pop());
      } else if (path === "/collaborate" || path === "/contact") {
        hydrateCollaborate(content);
      }
    })
    .catch(() => {
      // The built-in content remains visible if PHP/MySQL is not running locally.
    });
})();
