import { ArrowLeft } from '@/components/slab'
import { Link, useNavigate } from 'react-router-dom'
import { profile } from '@/data/profile'

/**
 * Terms of Service. Written to match how the site describes the work: fixed
 * price, scope approved before starting, tested before launch, built in the
 * client's own accounts. A signed proposal for a project overrides these
 * where the two differ. Update the date when anything here changes.
 */
const UPDATED = 'December 21, 2026'

export default function ToS() {
  const navigate = useNavigate()

  return (
    <main className="legal-page" aria-label="Terms of Service">
      <div className="legal-page__card">
        <button
          className="legal-page__back"
          onClick={() => navigate('/')}
          aria-label="Back to home"
        >
          <ArrowLeft weight="bold" size={15} aria-hidden="true" />
          Back to home
        </button>

        <h1 className="legal-page__title">Terms of Service</h1>
        <p className="legal-page__updated">Last updated: {UPDATED}</p>

        <div className="legal-page__body">
          <h2>Who these terms are with</h2>
          <p>
            These terms are between you and {profile.name}, an independent GoHighLevel automation specialist based
            in the Philippines (“I”, “me”). They apply when you use www.keybirdautomates.com and when you hire me.
            If we sign a proposal for a project, the proposal wins wherever it says something different.
          </p>

          <h2>Using this site</h2>
          <p>
            You are welcome to read, watch and share this site. Please don’t copy its design, text or images to
            present as your own, and don’t send spam or automated messages through the contact form.
          </p>
          <p>
            The case studies show how each system was built and how it performed in testing. Your own results depend
            on your leads, your offer and your team, so they are examples, not guarantees.
          </p>

          <h2>Scope and price</h2>
          <ul>
            <li>Before I start, you receive a written proposal with the scope, the price and the timeline.</li>
            <li>
              Work starts when you approve it. The price is fixed for that scope.{' '}
              <strong>No hourly surprises.</strong>
            </li>
            <li>
              If you want something outside the agreed scope, I quote it first. Nothing extra is billed without your
              approval.
            </li>
          </ul>

          <h2>Payment</h2>
          <ul>
            <li>
              Payment follows the schedule in your proposal. Usually the first part is paid when we start and the
              rest on delivery or in agreed monthly parts.
            </li>
            <li>If a payment is late, I may pause the work until it is settled.</li>
            <li>
              <strong>Your tools are paid by you, directly:</strong> your GoHighLevel subscription, SMS and email
              usage, phone number and carrier registration, AI usage (such as Claude), and any other apps the system
              uses (such as Zapier or Make).
            </li>
          </ul>

          <h2>What you provide</h2>
          <ul>
            <li>Access to your accounts, by inviting me as a user. Please don’t send me your passwords.</li>
            <li>The information, content and decisions I need, in time to keep the project on schedule.</li>
            <li>
              Permission to use any content you give me (logos, text, images, contact lists).
            </li>
            <li>
              <strong>Consent and compliance for your messages.</strong> You are responsible for having permission
              to text, call and email your contacts, and for following the rules that apply to your business, such
              as SMS and email laws, fair housing rules and licensing rules.
            </li>
          </ul>

          <h2>Testing and delivery</h2>
          <p>
            Every path in your system is run with test contacts before launch. If a test fails, I fix it before you
            pay the final part. You receive plain-English documentation of what was built and how it works.
          </p>
          <p>
            If something I built doesn’t work as agreed within 14 days after launch, I fix it at no charge. Changes
            to what was agreed, or problems caused by later edits or by other apps, are new work.
          </p>

          <h2>AI features</h2>
          <p>
            AI steps, such as lead scoring and summaries, help your team decide faster. They can make mistakes. A
            person on your team should make the final decision about any lead or client.
          </p>

          <h2>Ownership</h2>
          <p>
            Everything is built inside your own accounts. Once paid in full, the workflows, templates, pages and
            documentation made for you are yours to keep and change. There is no lock-in.
          </p>
          <p>
            I keep my general know-how and methods, and I may reuse them for other clients without your data or
            branding. I may describe the project in my portfolio with your clients’ details removed, unless you ask
            me not to.
          </p>

          <h2>Confidentiality</h2>
          <p>
            Anything private I see while working for you stays private. I use it only for your project. See the{' '}
            <Link to="/privacy">Privacy Policy</Link> for how I handle personal data.
          </p>

          <h2>Other platforms</h2>
          <p>
            Your system runs on platforms I don’t control, such as GoHighLevel, carriers, email providers, Stripe and
            AI providers. I am not responsible for their outages, price changes, feature changes or message
            filtering, but I will help you work around them where I can.
          </p>

          <h2>Limit of liability</h2>
          <p>
            As far as the law allows, my total responsibility for any claim about a project is limited to the amount
            you paid me for that project. I am not responsible for indirect losses, such as lost profits, lost
            leads or lost data.
          </p>

          <h2>Ending a project</h2>
          <p>
            Either of us can end a project with written notice. You pay for the work done up to that point, and I
            hand over everything finished so far.
          </p>

          <h2>Law</h2>
          <p>These terms follow the laws of the Republic of the Philippines.</p>

          <h2>Changes</h2>
          <p>
            I may update these terms. The date at the top shows the latest version. Projects already agreed keep the
            terms they started with.
          </p>

          <h2>Contact</h2>
          <p>
            Questions about these terms: <a href={`mailto:${profile.email}`}>{profile.email}</a>
          </p>
        </div>
      </div>
    </main>
  )
}
