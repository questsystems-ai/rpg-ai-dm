// ─── Sample Books — Public Domain Romantasy ─────────────────────────────────
// All titles are confirmed public domain via Project Gutenberg.
// Plain-text URLs point to Gutenberg's UTF-8 mirrors.

export interface SampleBook {
  id: string;
  title: string;
  author: string;
  year: number;
  genre: string;
  wordCount: string;           // approximate
  hook: string;                // 1-2 sentence pitch
  textUrl: string;             // Gutenberg plain-text UTF-8
  gutenbergId: number;
  illustrationHighlights: string;  // why this book illustrates well
}

export const SAMPLE_BOOKS: SampleBook[] = [
  {
    id: "carmilla",
    title: "Carmilla",
    author: "J. Sheridan Le Fanu",
    year: 1872,
    genre: "Gothic Vampire Romance",
    wordCount: "~26,000",
    hook: "Young Laura forms an intense, erotically charged bond with the mysterious Carmilla — only to discover her beautiful companion is a centuries-old vampire countess. Predates Dracula by 25 years.",
    textUrl: "https://www.gutenberg.org/cache/epub/10007/pg10007.txt",
    gutenbergId: 10007,
    illustrationHighlights: "Styrian castle, midnight visits, vampire seduction, ruined chapel, candlelit bedrooms",
  },
  {
    id: "phantastes",
    title: "Phantastes: A Faerie Romance",
    author: "George MacDonald",
    year: 1858,
    genre: "Fantasy Romance",
    wordCount: "~65,000",
    hook: "On his 21st birthday, Anodos enters Fairy Land and falls hopelessly in love with a white marble lady, encountering tree-women, a corrupting shadow, and a palace of living stories.",
    textUrl: "https://www.gutenberg.org/cache/epub/325/pg325.txt",
    gutenbergId: 325,
    illustrationHighlights: "Enchanted forest, marble lady, fairy palace, shadow creature, tree-women singing, dream landscapes",
  },
  {
    id: "phantom-opera",
    title: "The Phantom of the Opera",
    author: "Gaston Leroux",
    year: 1910,
    genre: "Gothic Romance",
    wordCount: "~110,000",
    hook: "A disfigured genius haunts the Paris Opera House, obsessively devoted to soprano Christine Daaé, trapping her in a subterranean world of candlelit lakes and masked seduction.",
    textUrl: "https://www.gutenberg.org/cache/epub/175/pg175.txt",
    gutenbergId: 175,
    illustrationHighlights: "Underground lake, masked phantom, Christine in white, chandelier crash, opera house grandeur",
  },
  {
    id: "east-of-sun",
    title: "East of the Sun and West of the Moon",
    author: "Peter Christen Asbjørnsen & Jørgen Moe",
    year: 1859,
    genre: "Fairy Tale Romance Collection",
    wordCount: "~50,000",
    hook: "A girl is taken by a great white bear to an enchanted castle. When she breaks a taboo and lights a candle to see her invisible prince, she must journey beyond the world to free him from a troll princess.",
    textUrl: "https://www.gutenberg.org/cache/epub/30973/pg30973.txt",
    gutenbergId: 30973,
    illustrationHighlights: "White bear, enchanted castle, troll princess, journey beyond the north wind, candlelit revelation",
  },
  {
    id: "undine",
    title: "Undine",
    author: "Friedrich de la Motte Fouqué",
    year: 1811,
    genre: "Fairy Tale Romance",
    wordCount: "~30,000",
    hook: "A knight shelters with a fisherman and his ethereal foster-daughter Undine — a water spirit seeking a human soul through love. Their marriage is threatened by jealous elemental forces and a wavering heart.",
    textUrl: "https://www.gutenberg.org/cache/epub/3714/pg3714.txt",
    gutenbergId: 3714,
    illustrationHighlights: "Water spirit bride, enchanted fountain, river spirits, stormy seas, castle by the water, moonlit wedding",
  },
  {
    id: "king-elfland",
    title: "The King of Elfland's Daughter",
    author: "Lord Dunsany",
    year: 1924,
    genre: "High Fantasy Romance",
    wordCount: "~55,000",
    hook: "Alveric crosses the twilight border into Elfland to win the Elf King's daughter Lirazel. He brings her into the mortal world — but Elfland's timeless enchantment and human life pull their marriage apart across dimensions.",
    textUrl: "https://www.gutenberg.org/cache/epub/61077/pg61077.txt",
    gutenbergId: 61077,
    illustrationHighlights: "Twilight border between worlds, Elf King's palace, Lirazel's otherworldly beauty, magic runes, enchanted forest edge",
  },
];

// ─── Source Directory — Where to Find More ──────────────────────────────────

export interface SourceDirectory {
  name: string;
  url: string;
  description: string;
  bestFor: string;
}

export const SOURCE_DIRECTORY: SourceDirectory[] = [
  {
    name: "Project Gutenberg",
    url: "https://www.gutenberg.org",
    description: "70,000+ free public domain ebooks. The largest single source of legal free texts. Search for romance, gothic, fairy tales, fantasy.",
    bestFor: "Classic novels, gothic romance, fairy tale collections",
  },
  {
    name: "Standard Ebooks",
    url: "https://standardebooks.org",
    description: "Beautifully formatted public domain ebooks with modern typography. Curated collection with superior EPUB quality.",
    bestFor: "Polished editions of classics — Bronte, Le Fanu, MacDonald, Radcliffe, Morris",
  },
  {
    name: "Internet Archive — Open Library",
    url: "https://openlibrary.org",
    description: "Borrow and read millions of books. Includes scanned PDFs of out-of-print titles not yet on Gutenberg.",
    bestFor: "Obscure romantasy, out-of-print fantasy, scanned illustrated editions",
  },
  {
    name: "Wikisource",
    url: "https://en.wikisource.org",
    description: "Free library of public domain texts maintained by the Wikimedia community. Good plain text quality.",
    bestFor: "Short stories, fairy tales, poetry, novellas",
  },
  {
    name: "ManyBooks",
    url: "https://manybooks.net",
    description: "Free ebook library aggregating public domain content in many formats including EPUB and PDF.",
    bestFor: "Easy browsing by genre — romance, fantasy, gothic categories",
  },
  {
    name: "Feedbooks Public Domain",
    url: "https://www.feedbooks.com/catalog/public_domain",
    description: "Curated public domain catalog with clean EPUB downloads. Good genre filtering.",
    bestFor: "Quick EPUB downloads, browseable categories",
  },
  {
    name: "Adelaide University eBooks",
    url: "https://ebooks.adelaide.edu.au",
    description: "High-quality HTML editions of classic literature from the University of Adelaide library.",
    bestFor: "Academic-quality texts, well-formatted HTML for extraction",
  },
];

// ─── Additional Recommended Titles (not pre-loaded) ─────────────────────────

export const MORE_TITLES = [
  { title: "Jane Eyre", author: "Charlotte Brontë", gutenbergId: 1260, genre: "Gothic Romance" },
  { title: "Wuthering Heights", author: "Emily Brontë", gutenbergId: 768, genre: "Gothic Romance" },
  { title: "The Blue Fairy Book", author: "Andrew Lang", gutenbergId: 503, genre: "Fairy Tale Collection" },
  { title: "Beauty and the Beast", author: "Mme de Beaumont", gutenbergId: 7074, genre: "Fairy Tale Romance" },
  { title: "Lilith: A Romance", author: "George MacDonald", gutenbergId: 1640, genre: "Dark Fantasy Romance" },
  { title: "The Wood Beyond the World", author: "William Morris", gutenbergId: 3055, genre: "Fantasy Romance" },
  { title: "The Well at the World's End", author: "William Morris", gutenbergId: 169, genre: "Epic Fantasy Romance" },
  { title: "Lud-in-the-Mist", author: "Hope Mirrlees", gutenbergId: 68061, genre: "Fantasy Romance" },
  { title: "The Mysteries of Udolpho", author: "Ann Radcliffe", gutenbergId: 3268, genre: "Gothic Romance" },
];
