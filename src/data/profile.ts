/**
 * YOUR IDENTITY - start here.
 *
 * Everything that says who you are lives in this file: name, handle, photo,
 * socials, email and the Home headline. Every value below is a PLACEHOLDER.
 * Replace the text, or hand this file to your AI assistant and tell it what
 * to put in each field.
 *
 * Page-specific copy (projects, services, testimonials, FAQs) lives in the
 * other files in src/data/ and at the top of each view component.
 */

import { Briefcase, SealCheck, Clock, type Icon } from '@/components/slab'
// Stats below: 2 yrs is from the About page, 33/33 is 18/18 AI + 15/15 CRM
// tests in data/results.ts, GMT+8 is the About page's time zone.

export type SocialLink = {
  label: string
  href: string
  iconPath: string
}

/** A proof fact on the phone's Home: a glyph, a short value, a caption. */
export type Stat = { value: string; label: string; Icon: Icon }

export type Profile = {
  name: string
  /** First name, used in "Hi, I'm ___." on About. */
  firstName: string
  handle: string
  /** Short role line under the handle on phones. */
  role: string
  /** Square image. An SVG, WebP or PNG with a transparent background looks best. */
  avatarSrc: string
  /** Tooltip / screen-reader label on the verified tick next to your name. */
  verifiedLabel: string
  email: string
  location: string
  /** Three short proof facts shown on phones under the Home lede. */
  stats: Stat[]
  displayName: { line1: string; line2: string }
  hero: {
    body: string
    portraitSrc: string
    portraitAlt: string
  }
  /** The About page and the About cards use their own photo, separate from
   *  the main profile picture above. Transparent cutouts look best. */
  about: {
    /** Full-length portrait on the About page. */
    photoSrc: string
    photoAlt: string
    /** 3:4 crops for the fanned photos on the Home About card. */
    fanSrcs: string[]
  }
  socials: SocialLink[]
}

export const profile: Profile = {
  name: 'Keybird N. Evasco',
  firstName: 'Keybird',
  handle: 'keformywork@gmail.com',
  role: 'GoHighLevel Automation Specialist for Real Estate Teams',
  avatarSrc: '/images/profile/profile-avatar.png',
  verifiedLabel: 'Certified: Marketing Automation Foundations, Simplilearn',
  email: 'keformywork@gmail.com',
  location: 'Based in the Philippines',
  // Pick any icon from https://phosphoricons.com and import it above.
  stats: [
    { value: '2 yrs', label: 'In business operations', Icon: Briefcase },
    { value: '33/33', label: 'Build tests passed', Icon: SealCheck },
    { value: 'GMT+8', label: 'Covers US hours', Icon: Clock },
  ],
  // The intro types this line, then flies it into the Home headline.
  // Keep it short: two halves, 5-8 words total.
  displayName: { line1: 'Every lead answered.', line2: 'In seconds.' },
  hero: {
    body: 'I build GoHighLevel systems for real estate teams: instant replies, AI lead scoring and follow-up that runs until the lead books a call. Also building for agencies, consultants and event organizers.',
    portraitSrc: '/images/profile/profile.png',
    portraitAlt: 'Portrait of Keybird N. Evasco',
  },
  about: {
    photoSrc: '/images/profile/about.png',
    photoAlt: 'Portrait of Keybird N. Evasco',
    fanSrcs: [
      '/images/profile/about-bust.png',
      '/images/profile/about.png',
      '/images/profile/about-head.png',
    ],
  },
  socials: [
    { label: 'Facebook profile', href: 'https://www.facebook.com/profile.php?id=61590681716735', iconPath: '/icons/facebook.svg' },
    { label: 'LinkedIn profile', href: 'https://www.linkedin.com/in/keybird-evasco-3820602b0/', iconPath: '/icons/linkedin.svg' },
    // wa.me needs the international form: 0951... becomes 63951...
    { label: 'WhatsApp chat', href: 'https://wa.me/639514668141', iconPath: '/icons/whatsapp.svg' },
    { label: 'Slack profile', href: 'https://sunnydaystays.slack.com/team/U09D45SRD1D', iconPath: '/icons/slack.svg' },
  ],
}
