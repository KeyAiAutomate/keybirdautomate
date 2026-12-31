import { ArrowLeft } from '@/components/slab'
import { Link, useNavigate } from 'react-router-dom'
import { profile } from '@/data/profile'

/**
 * Privacy Policy. Written for what this site actually does: the contact form
 * is emailed to my Gmail through Resend (api/contact.js), bookings go to my Google
 * Calendar (api/booking.js, google-booking/), api/visit.js counts visits and emails me, and the
 * only browser storage is the theme, accessibility and booking pop-up flags. If any of
 * that changes (an analytics script, a new form, a booking widget), update
 * the matching section and the date.
 */
const UPDATED = 'December 31, 2026'

export default function Privacy() {
  const navigate = useNavigate()

  return (
    <main className="legal-page" aria-label="Privacy Policy">
      <div className="legal-page__card">
        <button
          className="legal-page__back"
          onClick={() => navigate('/')}
          aria-label="Back to home"
        >
          <ArrowLeft weight="bold" size={15} aria-hidden="true" />
          Back to home
        </button>

        <h1 className="legal-page__title">Privacy Policy</h1>
        <p className="legal-page__updated">Last updated: {UPDATED}</p>

        <div className="legal-page__body">
          <h2>Who this covers</h2>
          <p>
            This website, www.keybirdautomates.com, is run by {profile.name}, an independent GoHighLevel
            automation specialist based in the Philippines. In this policy, “I” and “me” mean {profile.firstName}.
            It covers this website and the information you share with me when you get in
            touch or hire me.
          </p>

          <h2>What I collect</h2>
          <ul>
            <li>
              <strong>The contact form:</strong> your first name, last name, email address and the message you
              write.
            </li>
            <li>
              <strong>The booking calendar:</strong> your name, email address, time zone and chosen time, plus your
              phone number and note if you add them.
            </li>
            <li>
              <strong>When you visit:</strong> I get an email with the time, your approximate city and country, your type
              of device and browser, the first page you opened and the site you came from. It has no name and no IP
              address. To avoid counting you twice, a scrambled code made from your IP address and browser is kept for
              6 hours. The site shows the total number of visits.
            </li>
            <li>
              <strong>When you contact me directly</strong> by email, WhatsApp, LinkedIn, Facebook or Slack: what
              you send me there.
            </li>
            <li>
              <strong>When you hire me:</strong> the access you give me to your accounts (such as GoHighLevel), and
              the business details I need to build your system.
            </li>
          </ul>
          <p>
            This site has <strong>no advertising trackers and no tracking cookies</strong>. Your theme
            choice (light or dark), accessibility settings, and whether you have seen the booking pop-up, booked a
            call or been counted as a visit are saved in your own browser. They are never sent to me.
          </p>

          <h2>Where it goes</h2>
          <ul>
            <li>
              <strong>Resend:</strong> an email service that delivers contact form messages and booking notices to my inbox.
            </li>
            <li>
              <strong>Gmail (Google):</strong> where your message arrives and where I reply from.
            </li>
            <li>
              <strong>Google Calendar and Meet:</strong> where your booked call is saved, and what sends your
              invitation and hosts the call. Google also runs the script that counts visits and
              emails me about them.
            </li>
            <li>
              <strong>Vercel:</strong> hosts this website. Like any web host, it keeps short technical logs (such as
              IP address and browser type) to run and protect the site.
            </li>
            <li>
              <strong>YouTube:</strong> some walkthrough videos on the Videos page play from YouTube in its
              privacy-enhanced mode. YouTube’s own privacy policy applies to its player.
            </li>
            <li>
              <strong>Your email app:</strong> if the form cannot reach my inbox, it offers to send your message from
              your own email instead. Nothing is sent until you press send there.
            </li>
          </ul>

          <h2>How I use it</h2>
          <p>
            I use your details to reply to you, understand your business, and send you a proposal if you ask for
            one. I may follow up about your inquiry. I don’t add you to a marketing list without asking, and I
            <strong> never sell or rent your information</strong> to anyone.
          </p>

          <h2>Your clients’ data</h2>
          <p>
            When I work inside your accounts, I see your contacts and leads. I use that data only to build, test and
            support the work you hired me for. I don’t copy it out of your systems or use it for anything else. When
            I show my work in my portfolio, I remove names, contact details and anything else that identifies your
            clients. If your build uses AI (such as Claude for lead scoring), lead details are processed through
            the AI account you set up and control.
          </p>

          <h2>How long I keep it</h2>
          <p>
            Inquiries that don’t become projects are deleted within 2 years of our last conversation. Project
            records are kept as long as needed for the work, support and my business records. When a project ends,
            you can remove my access to your accounts at any time, and I will ask you to.
          </p>

          <h2>Keeping it safe</h2>
          <p>
            This site only runs over a secure (HTTPS) connection. The key that connects the form to my email stays on
            the server and is never shown in the page. For client work, I ask to be invited as a user on your
            accounts instead of receiving your passwords.
          </p>

          <h2>Your choices</h2>
          <p>
            You can ask me to show you, correct or delete the information I hold about you, or to stop contacting
            you. Email me and I will do it within 30 days. If you are in the Philippines, you also have rights under
            the Data Privacy Act of 2012, and you can contact the National Privacy Commission.
          </p>

          <h2>Children</h2>
          <p>This site and my services are for businesses. They are not meant for anyone under 18.</p>

          <h2>Changes</h2>
          <p>
            If this policy changes, I will update it here and change the date at the top. See also the{' '}
            <Link to="/terms">Terms of Service</Link>.
          </p>

          <h2>Contact</h2>
          <p>
            Questions about this policy or your data: <a href={`mailto:${profile.email}`}>{profile.email}</a>
          </p>
        </div>
      </div>
    </main>
  )
}
