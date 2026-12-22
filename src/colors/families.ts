import type { Family, FamilyInfo } from "./types";

/**
 * What each family of colors tends to mean. These are common associations
 * in Western design, not rules: people read color through culture, context
 * and their own memories.
 */
export const FAMILY_INFO: Record<Family, FamilyInfo> = {
  red: {
    id: "red",
    associations:
      "Red raises the pulse. It reads as passion, urgency and appetite, which is why it sells food, sales and alerts, and why too much of it feels aggressive.",
    culture:
      "In China and much of East Asia red means luck and celebration and is worn at weddings. In some parts of Africa it is linked with mourning. Stock markets in East Asia often show gains in red, the opposite of Western ones.",
    usedFor: ["food", "beauty", "creative"],
  },
  orange: {
    id: "orange",
    associations:
      "Orange is red's friendlier side: energetic, warm and approachable without the alarm. It suits brands that want to feel affordable, social and upbeat.",
    culture:
      "Saffron orange is sacred in Hinduism and Buddhism. In the Netherlands it is the national color, and in Northern Ireland it carries political meaning.",
    usedFor: ["food", "kids", "community", "tech"],
  },
  yellow: {
    id: "yellow",
    associations:
      "Yellow is sunshine: optimism, attention and cheer. It is the most visible color, so it works for highlights and warnings, but it is hard to read as text on white.",
    culture:
      "Yellow was the imperial color in China. In parts of Latin America it can be linked with mourning, and in some European traditions with jealousy or caution.",
    usedFor: ["kids", "food", "education"],
  },
  green: {
    id: "green",
    associations:
      "Green means growth, health and go. It calms the eye and is the natural choice for sustainability, money and wellness.",
    culture:
      "Green is sacred in Islam. In the US it is tied to money; in Ireland to national identity. In some Southeast Asian contexts certain greens can carry negative meanings.",
    usedFor: ["nature", "finance", "health", "food"],
  },
  teal: {
    id: "teal",
    associations:
      "Teal sits between blue's trust and green's renewal. It feels clear, modern and refreshing, a favorite for health, travel and calm software.",
    culture:
      "Turquoise is a protective stone in many cultures, from Persia to the Navajo Nation, so teal often feels lucky and healing.",
    usedFor: ["health", "tech", "nature", "finance"],
  },
  blue: {
    id: "blue",
    associations:
      "Blue is the most widely liked color. It reads as trust, calm and competence, which is why banks, hospitals and software lean on it, and why it can also feel corporate.",
    culture:
      "Blue is protective in the Middle East (the evil-eye charm) and associated with Krishna in Hinduism. In some contexts it can carry sadness, as in 'feeling blue'.",
    usedFor: ["finance", "tech", "health", "education"],
  },
  purple: {
    id: "purple",
    associations:
      "Purple is rare in nature, so it reads as special: creativity, imagination and luxury. Light purples feel gentle; deep ones feel rich and a little mysterious.",
    culture:
      "Purple was the color of royalty in Rome and Byzantium. In Thailand and parts of Brazil it is associated with mourning.",
    usedFor: ["creative", "beauty", "tech", "education"],
  },
  pink: {
    id: "pink",
    associations:
      "Pink ranges from soft and caring (blush) to loud and confident (hot pink). It feels playful, romantic and modern, and is no longer only a 'girls' color.",
    culture:
      "In Japan pink is tied to cherry blossoms and the briefness of life. Its link with girls in the West is only about a century old.",
    usedFor: ["beauty", "kids", "creative", "food"],
  },
  brown: {
    id: "brown",
    associations:
      "Brown is earth, wood and coffee: dependable, cozy and honest. It grounds a palette and suits crafted, natural and food products.",
    culture:
      "Brown is humble or earthy in most cultures. In parts of India it can be linked with mourning.",
    usedFor: ["food", "nature", "beauty"],
  },
  neutral: {
    id: "neutral",
    associations:
      "Neutrals do most of the work in any interface: backgrounds, text and borders. Warm neutrals feel friendly, cool ones feel precise, and pure black and white feel stark and premium.",
    culture:
      "White means purity and weddings in the West but mourning in much of East Asia. Black means mourning in the West and is seen as elegant almost everywhere.",
    usedFor: ["finance", "tech", "beauty", "creative"],
  },
};
