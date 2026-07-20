export type NavItem = { label: string; href: string };
export type JourneyImage = { src: string; alt: string };

export type JourneyChapter = {
  number: string;
  slug: string;
  name: string;
  region: string;
  eyebrow: string;
  title: string;
  summary: string;
  context: string;
  reflection: string;
  cover: string;
  images: JourneyImage[];
  sourceLabel: string;
  sourceUrl: string;
};

export const siteContent = {
  brand: {
    name: "EFRATAH",
    personalName: "Efrata Nabiyu",
    domain: "https://efratah.et",
    statement: "Ethiopia, through my eyes.",
    supporting:
      "Culture, places and people—told through Efratah’s evolving journey.",
  },
  navigation: [
    { label: "Home", href: "/" },
    { label: "Story", href: "/story" },
    { label: "Journey", href: "/journey" },
    { label: "Collaborate", href: "/collaborate" },
    { label: "Contact", href: "/contact" },
  ] satisfies NavItem[],
  biography: {
    intro:
      "Efratah is an emerging Ethiopian creator and cultural storyteller interested in the places, people and everyday details that hold a country’s memory.",
    purpose:
      "Her work is moving toward a presenting and editorial practice that makes room for beauty, context and curiosity—without flattening Ethiopia into a postcard.",
    direction:
      "With a growing interest in management, communication and creative production, she is shaping a path where cultural storytelling and professional collaboration can meet.",
  },
  partnerships: [
    {
      title: "Brand storytelling",
      text: "Human-led campaign concepts, on-camera stories, short-form films and editorial social content.",
      formats: "Campaign film · Reels · Photo essays · Hosted stories",
    },
    {
      title: "Tourism & hospitality",
      text: "Destination narratives that connect landscape, local knowledge, service and a sense of place.",
      formats: "Travel diaries · Property stories · Destination features",
    },
    {
      title: "Fashion & beauty",
      text: "Image-led collaborations grounded in personality, Ethiopian context and considered art direction.",
      formats: "Editorial shoots · Product stories · On-camera content",
    },
    {
      title: "Events & presenting",
      text: "Warm, prepared on-camera or in-person hosting for cultural, lifestyle and community moments.",
      formats: "Event hosting · Interviews · Branded segments",
    },
    {
      title: "Cultural campaigns",
      text: "Purposeful stories for institutions and organizations working across heritage, tourism and public culture.",
      formats: "Awareness films · Field stories · Cultural features",
    },
    {
      title: "Creative collaborations",
      text: "A flexible space for photographers, filmmakers, stylists and writers to build something original together.",
      formats: "Portraits · Editorials · Experimental short films",
    },
  ],
  contactReasons: [
    "Brand partnership",
    "Press or media",
    "Event invitation",
    "Photography or creative collaboration",
    "General message",
  ],
  contact: {
    whatsappNumber: "",
    note: "A public email and approved social profiles will be added after confirmation.",
  },
};

export const journeyChapters: JourneyChapter[] = [
  {
    number: "01",
    slug: "arba-minch",
    name: "Arba Minch",
    region: "Gamo Zone · South Ethiopia",
    eyebrow: "Springs, forest, two lakes",
    title: "Where water shapes the city",
    summary:
      "Arba Minch sits beside the landscapes of Nech Sar National Park, between the worlds of Lakes Abaya and Chamo. Its name is tied to the springs that feed a lush groundwater forest.",
    context:
      "The chapter moves from a wide view across green ridges into the shade of tangled forest, where water runs over dark stone. Nearby, Lake Chamo, Lake Abaya, the Forty Springs and Nech Sar make the region one of southern Ethiopia’s most layered natural destinations.",
    reflection:
      "In these photographs, scale changes quickly: a mountain becomes a canopy, and a landscape becomes the sound of a small stream. The story is not only the view—it is the feeling of entering it.",
    cover: "/images/arba-minch-1.webp",
    images: [
      { src: "/images/arba-minch-1.webp", alt: "Green mountain and forest viewed from a terrace near Arba Minch" },
      { src: "/images/arba-minch-2.webp", alt: "Efratah standing among the vines and trees of the Arba Minch forest" },
      { src: "/images/arba-minch-3.webp", alt: "Efratah crouching beside a clear rocky stream in Arba Minch" },
      { src: "/images/arba-minch-4.webp", alt: "Efratah smiling on a shaded forest path in Arba Minch" },
    ],
    sourceLabel: "Visit Ethiopia — Arba Minch and Nech Sar",
    sourceUrl: "https://visitethiopia.travel/destinations/arbaminch-and-nech-sar-national-park/",
  },
  {
    number: "02",
    slug: "entoto-maryam",
    name: "Entoto Maryam",
    region: "Mount Entoto · Addis Ababa",
    eyebrow: "Faith, memory, highland air",
    title: "Above the city, history gathers",
    summary:
      "Entoto Maryam is an octagonal Ethiopian Orthodox church on Mount Entoto, associated with Emperor Menelik II and Empress Taytu and with the early history of Addis Ababa.",
    context:
      "The church’s stone walls, painted timber and patterned crosses make it immediately recognizable. A nearby museum preserves objects connected with the royal household, while the mountain setting opens wide views over the capital.",
    reflection:
      "This chapter holds heritage and ordinary joy in the same frame: architecture, a bright dress, a decorated horse and a pause in the highland light.",
    cover: "/images/entoto-1.webp",
    images: [
      { src: "/images/entoto-1.webp", alt: "The octagonal stone and painted timber exterior of Entoto Maryam Church" },
      { src: "/images/entoto-2.webp", alt: "Efratah in a coral dress riding a decorated horse near Entoto" },
      { src: "/images/entoto-3.webp", alt: "Efratah smiling beside a decorated horse near Entoto" },
    ],
    sourceLabel: "Visit Ethiopia — Entoto Maryam Church",
    sourceUrl: "https://visitethiopia.travel/addis-ababa/entoto-maryam-church/",
  },
  {
    number: "03",
    slug: "wenchi-crater-lake",
    name: "Wenchi Crater Lake",
    region: "Oromia · Between Ambo and Woliso",
    eyebrow: "Caldera, farms, island monastery",
    title: "A lake held inside a volcano",
    summary:
      "Mount Wanchi is an extinct volcano rising to 3,386 metres. Inside its cultivated caldera lies a crater lake, highland forest and the island monastery of Wenchi Chirkos.",
    context:
      "Walking, horseback routes and small boats connect visitors to the lake and surrounding communities. The landscape is both dramatic and lived-in: crater walls, farms, woodland, water and sacred history share one horizon.",
    reflection:
      "The photographs linger at the rim, where the lake seems close enough to touch. It is a chapter about perspective—looking outward, then noticing how many lives and stories fit inside one view.",
    cover: "/images/wenchi-1.webp",
    images: [
      { src: "/images/wenchi-1.webp", alt: "Panoramic view of Wenchi Crater Lake from a glass lookout" },
      { src: "/images/wenchi-2.webp", alt: "Efratah taking a portrait with Wenchi Crater Lake behind her" },
      { src: "/images/wenchi-3.webp", alt: "Efratah standing on the Wenchi overlook above the crater lake" },
    ],
    sourceLabel: "Visit Ethiopia — Wenchi Crater Lake",
    sourceUrl: "https://www.visitethiopia.et/space/wonchi-crater-lake",
  },
];

export function getJourneyChapter(slug: string) {
  return journeyChapters.find((chapter) => chapter.slug === slug);
}
