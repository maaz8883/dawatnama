export type Category = "wedding" | "birthday";
export type Tier = "Essential" | "Premium" | "Signature" | "Birthday";
/** Our own designs by name; `card:<slug>` is a card from the collection (public/cards). */
export type Theme = "mehrab" | "gulposh" | "sitara" | "saada" | "ghubbare" | "gulzaar" | "qufl" | `card:${string}`;
export type Wording = "muslim" | "general";

export type InviteEvent = {
  name: string;
  date: string; // ISO date, e.g. 2027-01-14
  time: string; // e.g. 7:00 PM
  venue: string;
};

export type InviteData = {
  wording: Wording;
  nameA: string;
  nameB?: string; // second partner, weddings only
  age?: number; // birthdays only
  hosts: string;
  /** The two families, shown in their own moment. Weddings only, optional. */
  familyA?: string;
  familyB?: string;
  /** The letter guests open. Empty means a default message for the wording. */
  message?: string;
  events: InviteEvent[];
  /** Cards about one person (Aqiqah, Bismillah, bride or groom to be): their parents and grandparents. */
  parents?: string;
  dada?: string;
  nana?: string;
  /** A baby's card: born on, at, weighing (free text, as the family writes it). */
  born?: { date: string; time: string; weight: string };
  /** Gallery photos. Not saved with the text: added from the photos table when a card is shown. */
  photos?: { src: string; caption?: string }[];
};

export type Design = {
  /** Not for sale unless Admin → Designs & prices switches it on. Existing cards keep working. */
  hiddenByDefault?: boolean;
  slug: string;
  name: string;
  category: Category;
  tier: Tier;
  theme: Theme;
  price: number;
  originalPrice: number;
  summary: string;
  swatch: [string, string, string]; // background, accent, text
  /** Most events the customer can add (default: 1 for birthdays, 4 for weddings). */
  maxEvents?: number;
  /** Fewest functions the card can show (a collection card with a section for its third function needs three). */
  minEvents?: number;
  /** Hidden by the admin: not listed and not for sale; existing cards keep working. */
  hidden?: boolean;
  sample: InviteData;
  /** Set for a card from the collection. `couple`: it shows two names (and two families), else one. */
  card?: {
    poster: string;
    couple: boolean;
    occasion: string;
    group: string;
    groupLabel: string;
    /** "events": names, families and functions. "person": one person, their family, one day. */
    layout: "events" | "person";
    /** Person cards for a baby: born on, at, weighing. */
    born?: boolean;
    /** Fewest functions this card can show. */
    minEvents?: number;
  };
};

export const cardSlugOf = (theme: Theme) => (theme.startsWith("card:") ? theme.slice(5) : null);

const weddingEvents: InviteEvent[] = [
  { name: "Mehndi", date: "2027-01-14", time: "7:00 PM", venue: "Gulberg Marquee, Lahore" },
  { name: "Baraat", date: "2027-01-15", time: "8:00 PM", venue: "Royal Palm Hall, Lahore" },
  { name: "Walima", date: "2027-01-16", time: "8:00 PM", venue: "Pearl Banquet, Lahore" },
];

export const designs: Design[] = [
  {
    slug: "save-the-date",
    name: "Save the Date: Qufl",
    category: "wedding",
    tier: "Essential",
    theme: "qufl",
    hiddenByDefault: true,
    price: 1500,
    originalPrice: 3000,
    maxEvents: 1,
    summary: "A one-screen save the date. Guests turn a golden key in an ornate lock, and a candle-lit hall reveals your date.",
    swatch: ["#f3ece2", "#b8925a", "#6b5a45"],
    sample: {
      wording: "muslim",
      nameA: "Rayyan",
      nameB: "Mehwish",
      hosts: "The Ahmed & Qureshi families",
      message: "Formal invitation to follow",
      events: [{ name: "Nikah", date: "2027-03-20", time: "7:00 PM", venue: "Faletti's Hotel, Lahore" }],
    },
  },
  {
    slug: "gulzaar",
    name: "Gulzaar",
    category: "wedding",
    tier: "Signature",
    theme: "gulzaar",
    hiddenByDefault: true,
    price: 7500,
    originalPrice: 14000,
    summary: "A rose garden in peach and sage: carved garden doors, a scratch-to-reveal heart, and every event under its own arch.",
    swatch: ["#f7e6d6", "#7d9270", "#9a4f55"],
    sample: {
      wording: "muslim",
      nameA: "Zain",
      nameB: "Alizeh",
      hosts: "The Malik & Sheikh families",
      familyA: "Mr. & Mrs. Asif Malik",
      familyB: "Mr. & Mrs. Nadeem Sheikh",
      events: [
        { name: "Mayun", date: "2027-02-11", time: "4:00 PM", venue: "Malik House, Model Town, Lahore" },
        { name: "Mehndi", date: "2027-02-12", time: "8:00 PM", venue: "Gulberg Garden Lawn, Lahore" },
        { name: "Baraat", date: "2027-02-13", time: "7:30 PM", venue: "Pearl Continental, Lahore" },
        { name: "Walima", date: "2027-02-14", time: "8:00 PM", venue: "Royal Palm Golf Club, Lahore" },
      ],
      // Placeholders that show where the couple's own photos go.
      photos: [
        { src: "/designs/gulzaar/garden.webp", caption: "Your photo here" },
        { src: "/brand/photos/hero-silk.webp", caption: "Add up to 12 of your own" },
        { src: "/designs/gulzaar/doors.webp", caption: "With a caption under each" },
        { src: "/brand/photos/table-phone.webp", caption: "Guests swipe through them" },
      ],
    },
  },
  {
    slug: "shahi-mehrab",
    name: "Shahi Mehrab",
    category: "wedding",
    tier: "Signature",
    theme: "mehrab",
    hiddenByDefault: true,
    price: 6500,
    originalPrice: 12000,
    summary: "Deep maroon and antique gold under a Mughal arch, with lanterns that glow as the card opens.",
    swatch: ["#5b1220", "#d4a64a", "#f7e9c8"],
    sample: {
      wording: "muslim",
      nameA: "Hamza",
      nameB: "Mahnoor",
      hosts: "Mr. & Mrs. Tariq Mehmood",
      familyA: "Mr. & Mrs. Tariq Mehmood",
      familyB: "Mr. & Mrs. Khalid Rasheed",
      events: weddingEvents,
    },
  },
  {
    slug: "gulposh",
    name: "Gulposh",
    category: "wedding",
    tier: "Premium",
    theme: "gulposh",
    hiddenByDefault: true,
    price: 4500,
    originalPrice: 8000,
    summary: "Soft blush florals and sage leaves that bloom across the card. Made for Mehndi and daytime events.",
    swatch: ["#fbeee9", "#c9707d", "#4a3b3e"],
    sample: {
      wording: "muslim",
      nameA: "Usman",
      nameB: "Areeba",
      hosts: "The Siddiqui & Qureshi families",
      familyA: "Mr. & Mrs. Imran Siddiqui",
      familyB: "Mr. & Mrs. Faisal Qureshi",
      events: weddingEvents.slice(0, 2),
    },
  },
  {
    slug: "sitara",
    name: "Sitara",
    category: "wedding",
    tier: "Premium",
    theme: "sitara",
    hiddenByDefault: true,
    price: 4500,
    originalPrice: 8000,
    summary: "A midnight sky with drifting stars and clean modern type, for couples who like it understated.",
    swatch: ["#0f1a33", "#e8c77a", "#eef1f8"],
    sample: {
      wording: "general",
      nameA: "Daniyal",
      nameB: "Hira",
      hosts: "Together with their families",
      familyA: "Mr. & Mrs. Adeel Ahmed",
      familyB: "Mr. & Mrs. Naveed Akhtar",
      events: weddingEvents.slice(1),
    },
  },
  {
    slug: "saada",
    name: "Saada",
    category: "wedding",
    tier: "Essential",
    theme: "saada",
    hiddenByDefault: true,
    price: 2000,
    originalPrice: 3500,
    summary: "Ivory paper, a fine gold border and nothing else. Simple, elegant and quick to share.",
    swatch: ["#faf6ee", "#b08d57", "#2f2a24"],
    sample: {
      wording: "muslim",
      nameA: "Bilal",
      nameB: "Sana",
      hosts: "Mr. & Mrs. Abdul Rehman",
      familyA: "Mr. & Mrs. Abdul Rehman",
      familyB: "Mr. & Mrs. Shahid Hussain",
      events: [weddingEvents[2]],
    },
  },
  {
    slug: "ghubbare",
    name: "Ghubbare",
    category: "birthday",
    tier: "Birthday",
    theme: "ghubbare",
    hiddenByDefault: true,
    price: 1800,
    originalPrice: 3000,
    summary: "Bright balloons float up and confetti falls. A cheerful card for kids' birthdays.",
    swatch: ["#fff6e0", "#ff7a59", "#2b2d42"],
    sample: {
      wording: "general",
      nameA: "Ayaan",
      age: 5,
      hosts: "Ayaan's parents",
      events: [{ name: "Birthday Party", date: "2027-02-20", time: "4:00 PM", venue: "Fun Zone, DHA Karachi" }],
    },
  },
];

export function getDesign(slug: string) {
  return designs.find((d) => d.slug === slug);
}

export const tiers: { name: Exclude<Tier, "Birthday">; blurb: string; features: string[] }[] = [
  {
    name: "Essential",
    blurb: "One elegant card for one event.",
    features: ["1 event", "Animated opening", "Venue map link", "Share on WhatsApp", "Live for 30 days"],
  },
  {
    name: "Premium",
    blurb: "The full wedding, every event in one card.",
    features: [
      "Up to 4 events",
      "Separate link for each event",
      "Background music",
      "Countdown timer",
      "English & Urdu wording",
      "Live for 90 days",
    ],
  },
  {
    name: "Signature",
    blurb: "Our richest designs and personal guest links.",
    features: [
      "Everything in Premium",
      "Personal link for each guest",
      "RSVP & guest wishes",
      "Photo gallery",
      "Priority WhatsApp support",
      "Live for 1 year",
    ],
  },
];

export function formatDate(iso: string) {
  const d = new Date(iso + "T00:00:00");
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}
