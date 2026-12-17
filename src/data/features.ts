/**
 * Feature switches for whole sections of the site.
 *
 * testimonials - STANDBY. The Testimonials page and its files are kept as-is
 *   (components/TestimonialsGrid.tsx, styles/testimonials*.css). While this is
 *   false, the Results page (/results) takes its place everywhere: the rail,
 *   the Home card, the phone Home tile and section, and /testimonials
 *   redirects to /results.
 *
 *   To bring testimonials back once you have real client quotes or videos:
 *   1. Fill in the content in components/TestimonialsGrid.tsx and the
 *      CLIENTS list in components/HomeBento.tsx.
 *   2. Set testimonials to true below.
 *   Results stays reachable at /results either way.
 *
 * showcase - STANDBY. The /showcase page (ShowcaseGrid, Flagship) is still
 *   template placeholder copy. While this is false it is left out of the rail
 *   and the phone Home, and /showcase redirects to /projects. Fill in
 *   Flagship.tsx and ShowcaseGrid.tsx, then set it to true.
 *
 * pricing - STANDBY. The /pricing page (components/PricingGrid.tsx,
 *   data/pricing.ts, styles/pricing.css) is built and kept, but hidden. While
 *   this is false it is left out of the rail and the Home buttons, and
 *   /pricing redirects to /services. Set it to true to show it again.
 *   The full price review lives in "Pricing Review/" at the project root.
 */
export const FEATURES = {
  testimonials: false,
  showcase: false,
  pricing: false,
} as const
