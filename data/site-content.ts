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
    supporting: "Culture, places and people—told through my journey.",
  },
  navigation: [
    { label: "Home", href: "/" },
    { label: "Story", href: "/story" },
    { label: "Journey", href: "/journey" },
    { label: "Collaborate", href: "/collaborate" },
  ] satisfies NavItem[],
  biography: {
    intro: "I’m an Ethiopian creator, cultural storyteller and Business Management graduate with a curious eye for the places and people that shape us.",
    purpose: "I want my work to make room for beauty, context and curiosity—without flattening Ethiopia into a postcard.",
    direction: "I’m building a path where cultural storytelling, presenting and thoughtful creative partnerships can meet.",
  },
  partnerships: [
    { title: "Brand stories", text: "Warm, human campaigns made for film, photography and social media." },
    { title: "Travel & hospitality", text: "Destination stories that connect landscape, culture and experience." },
    { title: "Fashion & beauty", text: "Editorial collaborations grounded in personality and Ethiopian context." },
    { title: "Hosting & culture", text: "Presenting, interviews and cultural campaigns made with care." },
  ],
  contact: {
    whatsappNumber: "",
    instagram: "https://www.instagram.com/_efratah/",
    tiktok: "https://www.tiktok.com/@efraalop",
    note: "The social handle was supplied for this project. A direct WhatsApp number can be connected once confirmed.",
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
    summary: "In Arba Minch, green ridges, groundwater forest and the worlds of Lakes Abaya and Chamo meet.",
    context: "I moved from the wide landscape into the shade of tangled forest, where water runs over dark stone. The Forty Springs and nearby Nech Sar make this one of southern Ethiopia’s most layered natural destinations.",
    reflection: "The scale changes quickly here: a mountain becomes a canopy, and a landscape becomes the sound of a small stream. I wanted to remember both.",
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
    summary: "Entoto Maryam brings faith, royal history and the highland light of Addis Ababa into one place.",
    context: "The octagonal church is associated with Emperor Menelik II and Empress Taytu. Its stone walls, painted timber and patterned details stand beside a museum preserving objects connected with the royal household.",
    reflection: "I found heritage and ordinary joy in the same afternoon: architecture, a bright dress, a decorated horse and a pause above the city.",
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
    summary: "Inside Mount Wanchi’s cultivated caldera, a crater lake, highland forest and island monastery share one horizon.",
    context: "Walking paths, horseback routes and small boats connect visitors with the lake and surrounding communities. The landscape feels dramatic and lived-in at once—crater walls, farms, woodland, water and sacred history together.",
    reflection: "I kept returning to the rim, where the lake seems close enough to touch. It made me wonder how many lives and stories can fit inside a single view.",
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
