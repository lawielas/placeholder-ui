/**
 * Tests stand-in for next/font/google, which is a build-time transform and
 * can't run in Vitest. Each font returns its plain family name.
 * src/fonts/fonts.test.ts checks every font on the list is here.
 */
const font = (family: string) => () => ({ className: "", variable: "", style: { fontFamily: `'${family}'` } });

export const Archivo = font("Archivo");
export const Atkinson_Hyperlegible_Next = font("Atkinson Hyperlegible Next");
export const Bebas_Neue = font("Bebas Neue");
export const Bricolage_Grotesque = font("Bricolage Grotesque");
export const Caveat = font("Caveat");
export const DM_Sans = font("DM Sans");
export const DM_Serif_Display = font("DM Serif Display");
export const Dancing_Script = font("Dancing Script");
export const EB_Garamond = font("EB Garamond");
export const Figtree = font("Figtree");
export const Fira_Code = font("Fira Code");
export const Fraunces = font("Fraunces");
export const Fredoka = font("Fredoka");
export const Geist = font("Geist");
export const Geist_Mono = font("Geist Mono");
export const IBM_Plex_Mono = font("IBM Plex Mono");
export const IBM_Plex_Sans = font("IBM Plex Sans");
export const Instrument_Sans = font("Instrument Sans");
export const Instrument_Serif = font("Instrument Serif");
export const Inter = font("Inter");
export const JetBrains_Mono = font("JetBrains Mono");
export const Karla = font("Karla");
export const Lexend = font("Lexend");
export const Libre_Baskerville = font("Libre Baskerville");
export const Lora = font("Lora");
export const Manrope = font("Manrope");
export const Merriweather = font("Merriweather");
export const Newsreader = font("Newsreader");
export const Nunito = font("Nunito");
export const Oswald = font("Oswald");
export const Outfit = font("Outfit");
export const Pacifico = font("Pacifico");
export const Playfair_Display = font("Playfair Display");
export const Plus_Jakarta_Sans = font("Plus Jakarta Sans");
export const Poppins = font("Poppins");
export const Public_Sans = font("Public Sans");
export const Quicksand = font("Quicksand");
export const Roboto_Slab = font("Roboto Slab");
export const Rubik = font("Rubik");
export const Sora = font("Sora");
export const Source_Sans_3 = font("Source Sans 3");
export const Source_Serif_4 = font("Source Serif 4");
export const Space_Grotesk = font("Space Grotesk");
export const Space_Mono = font("Space Mono");
export const Syne = font("Syne");
export const Unbounded = font("Unbounded");
export const Work_Sans = font("Work Sans");
export const Young_Serif = font("Young Serif");
