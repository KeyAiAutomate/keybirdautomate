/**
 * The /showcase page: hands-on GoHighLevel work from my GHL trial
 * (Nov 24 - Dec 9, 2026).
 *
 * Every fact here comes from "GHL Trial Proof/Notes.docx.txt" and
 * "GHL Trial Proof/test-log.csv". Screenshots are copies from
 * "GHL Trial Proof/", converted to WebP in public/images/showcase/.
 * Oakridge Realty, Crestline Realty Group and Harborview Home Group are
 * practice businesses, and every contact is test data.
 */

import type { Shot, Tool } from '@/data/case-studies'

const img = (file: string, w: number, h: number, alt: string, caption: string): Shot => ({
  src: `/images/showcase/${file}.webp`,
  w,
  h,
  alt,
  caption,
})

export const SHOWCASE_TOOLS: Tool[] = [
  { name: 'GoHighLevel', icon: '/icons/gohighlevel.png' },
  { name: 'Conversation AI' },
  { name: 'Make', icon: '/icons/tools/make.svg' },
  { name: 'Claude AI', icon: '/icons/anthropic.svg' },
  { name: 'Cloudflare DNS', icon: '/icons/ai/cloudflare.svg' },
]

export const SHOWCASE_HERO = img(
  'chat-widget-live',
  1882,
  937,
  'Oakridge Realty landing page with the Ava chat widget open',
  'The Oakridge funnel page I built, live with the Ava chat bot.',
)

export const SHOWCASE_STATS = [
  { value: '16', label: 'Workflows built, tested and published' },
  { value: '37/37', label: 'Test scenarios passed, each one written down' },
  { value: '9.5/10', label: 'Email deliverability score on mail-tester' },
  { value: '$0.25', label: 'Total usage cost to test everything' },
]

export type Module = {
  id: string
  index: string
  /** Label in the sticky section bar: one or two words. */
  nav: string
  /** Short label above the title. */
  area: string
  title: string
  summary: string
  did: string[]
  /** Problems I found in testing and how I fixed them. */
  fixed: string[]
  shots: Shot[]
}

export const MODULES: Module[] = [
  {
    id: 'setup',
    nav: 'Setup & email',
    index: '01',
    area: 'Account setup & email',
    title: 'A sub-account that is ready for real leads',
    summary:
      'I set up the Oakridge Realty sub-account from scratch and connected its own sending domain, so emails come from the business and land in the inbox.',
    did: [
      'Business profile, users and permissions: the coordinator only sees the contacts assigned to her',
      'Custom fields, custom values (like the booking link), tags, a pipeline with a stage for every step, a calendar and smart lists',
      'Connected mail.keybirdautomates.com through Cloudflare. SPF, DKIM, DMARC and MX all verified',
      'Sent real test emails: 9.5/10 on mail-tester and straight to the Gmail inbox',
    ],
    fixed: [
      'DMARC failed while SPF and DKIM passed. The record had extra text before v=DMARC1. I fixed the value and it passed',
      'A test email "failed" because I mistyped the address. Lesson: check the contact before blaming the system',
    ],
    shots: [
      img('setup-pipeline', 1516, 892, 'Oakridge Leads pipeline stages', 'The Oakridge Leads pipeline, one stage for every step of the deal.'),
      img('email-domain', 1920, 1096, 'Domains page with keybirdautomates.com connected', 'The sending domain connected, with DNS managed in Cloudflare.'),
      img('mail-tester', 1920, 3337, 'mail-tester result of 9.5 out of 10', 'mail-tester: 9.5/10. The missing half point was only the brand-new domain.'),
    ],
  },
  {
    id: 'funnel',
    nav: 'Funnel',
    index: '02',
    area: 'Funnel & form',
    title: 'A consultation funnel that captures clean data',
    summary:
      'A landing page, a thank-you page with the booking calendar and a privacy page, built in GoHighLevel and checked on desktop and on a real phone.',
    did: [
      'Landing page with the consultation form embedded, written for buyers and sellers',
      'Form fields that feed the workflows: what they want, timeline, price range, pre-approval, other agent',
      'SMS consent box that is unticked by default, with the opt-out wording',
      'Thank-you page with the calendar, and a privacy policy page',
    ],
    fixed: ['The SMS consent box was not saving to the SMS Consent field, so no lead could get a text. Fixed it in the form builder and re-tested'],
    shots: [img('funnel-landing', 1920, 6864, 'Full Oakridge Realty landing page', 'The full landing page, from the headline to the form and FAQs.')],
  },
  {
    id: 'lead-system',
    nav: 'Workflows',
    index: '03',
    area: 'Workflows',
    title: '9 workflows, from first inquiry to review request',
    summary:
      'The full Oakridge lead system: every lead gets a reply in seconds, an owner and a task, follow-up until they book, reminders before the call, and a review request after the deal closes.',
    did: [
      'OR 01 New Lead Intake: tags, owner, a "Call now" task, instant email and a team alert. Leads with another agent get one polite email and are never chased',
      'OR 02 and 03: follow-up on day 1, 3 and 7 that stops the moment the lead replies',
      'OR 04 to 07: booking confirmation, reminders 24 hours and 1 hour before, no-show rebooking, cancellations and next steps after the call',
      'OR 08 and 09: a review request after Closed - Won, and a hand-off task when the chat bot needs a person',
      'Tested with 9 test leads: hot buyer, seller, a reply, a no-show, a cancellation, a closed deal, a duplicate form, a lead with an agent and a lead with no phone. All 9 passed',
    ],
    fixed: [
      'The lead-type branches checked tags that did not exist yet. I changed them to check the form answer instead',
      'Hot leads would have received two call tasks because of the order of two steps. I swapped them',
      'The cancellation email had no cancel link, so the Cancelled workflow could never run. I added one',
      'The review emails went out with a blank link. I re-inserted the merge field and re-tested until the link worked',
    ],
    shots: [
      img('or01-intake-workflow', 4784, 6658, 'OR 01 New Lead Intake workflow canvas', 'OR 01: every action is named, so the execution log reads like plain English.'),
      img('oakridge-pipeline', 1847, 922, 'Oakridge pipeline with test leads in each stage', 'Test leads moving through the pipeline on their own.'),
      img('review-request-email', 1595, 406, 'Review request email in Gmail', 'The review request after Closed - Won, with the working link.'),
    ],
  },
  {
    id: 'chat-bot',
    nav: 'Chat bot',
    index: '04',
    area: 'Conversation AI',
    title: 'Ava, a chat bot that books calls and knows when to stop',
    summary:
      'A Conversation AI agent on the Oakridge funnel page. It answers questions from a knowledge base, books consultations on its own and hands off to a person when it should.',
    did: [
      'A prompt with strict fair-housing rules: no neighborhood advice, no prices, no commission talk',
      'A knowledge base of 12 FAQs, tested for strong matches',
      'A booking action that collects name, email, phone and buy or sell before offering times',
      'Hand-off to the coordinator for 3 cases: asks for a person, upset visitor, legal question',
      '10 of 10 test chats passed, plus one real booking on Auto-pilot that ran the booking workflow',
    ],
    fixed: [
      'Ava offered times before taking contact details. I replaced the soft rule with strict booking steps',
      'Ava answered off-topic questions. I added an off-topic rule and re-tested',
      'Hand-off did nothing in Suggestive mode. Actions only run in Auto-pilot, so I tested it there',
    ],
    shots: [
      img('chat-fair-housing-test', 377, 892, 'Chat test where the bot declines a neighborhood safety question', 'Fair-housing test: Ava does not advise on "safe" neighborhoods.'),
      img('chat-booking', 362, 752, 'Chat where the bot books a consultation', 'A real booking made by Ava on Auto-pilot.'),
    ],
  },
  {
    id: 'crestline',
    nav: 'CRM',
    index: '05',
    area: 'CRM & assignment',
    title: 'Fair lead sharing for a 3-agent brokerage',
    summary:
      'A second practice CRM for Crestline Realty Group: leads are shared fairly between agents, sorted by temperature, and the broker hears about any lead nobody has called.',
    did: [
      'Round robin assignment between 3 agents, with the broker as admin',
      'Hot, Warm and Cold rules from timeline, lead type and pre-approval. Hot leads get a "Call now" task due today',
      'A 1-hour speed alert to the broker when no call has been logged',
      'The call outcome an agent logs moves the pipeline stage by itself, forward or back',
      'Smart lists for "Hot, not called" and for each agent. 13 of 13 tests passed',
    ],
    fixed: [
      'The temperature rules overlapped, so a pre-approved renter was both hot and cold. I rebuilt them as 5 branches that never overlap',
      'Agent alerts were "missing". They were in Spam, sent from GHL\'s shared domain. For a real client I connect their own sending domain',
    ],
    shots: [img('crestline-board', 1582, 886, 'Crestline Leads pipeline board', 'Each call outcome moved the lead to the right stage on its own.')],
  },
  {
    id: 'snapshot',
    nav: 'Snapshots',
    index: '06',
    area: 'Snapshots',
    title: 'A reusable snapshot, installed and checked',
    summary:
      'I saved the Crestline CRM as a snapshot (82 assets), installed it into a new sub-account and fixed everything that did not copy over cleanly.',
    did: [
      'Created "Crestline Realty CRM v1.0": workflows, form, pipelines, tags and custom fields',
      'Installed it into a new sub-account and checked every workflow and user-based step',
      'Ran a test lead through the installed copy until it passed',
      'Refreshed the snapshot from the fixed account, so the next install is right first time',
    ],
    fixed: [
      'The workflows arrived already published, with broken user steps. Now I check status first',
      'Round robin showed raw user IDs. Giving the agents access to the new account brought their names back',
      'The broker alert lost its recipient completely. I re-selected her',
      'A 1-minute test wait had shipped inside the snapshot. I set it back to 1 hour in both accounts and refreshed the snapshot',
    ],
    shots: [
      img('snapshot-contents', 970, 786, 'Snapshot details showing 82 assets', 'Crestline Realty CRM v1.0: 82 assets.'),
      img('snapshot-round-robin-before', 1897, 936, 'Round robin step showing raw user IDs after install', 'Before: the installed round robin only shows user IDs.'),
      img('snapshot-round-robin-after', 1887, 935, 'Round robin step showing agent names after the fix', 'After: agent names back and split set to Equally.'),
    ],
  },
  {
    id: 'ai-qualification',
    nav: 'AI + Make',
    index: '07',
    area: 'AI + Make',
    title: 'AI lead scoring inside GoHighLevel',
    summary:
      'I rebuilt my Harborview AI lead qualification project in GoHighLevel. Make sends each inquiry to Claude, which scores it, and GoHighLevel routes the lead.',
    did: [
      '18 custom fields, 8 tags, a 9-stage pipeline and 5 workflows: intake, Hot, Warm, Cold and Needs Review',
      'Make webhook to Claude, then the score, summary and next step written back to the contact',
      'A 10-minute watchdog: if the AI does not answer, the lead goes to a person',
      'Tests passed: Hot 100, Warm 60, Cold 28, and a fallback with Make switched off',
    ],
    fixed: [
      'Make refused the connection with "User type mismatch". It needs the Location OAuth connection, not Company',
      'A second test with the same phone number overwrote the first contact. Now every test uses a new number',
    ],
    shots: [
      img('ai-intake-workflow', 2088, 4856, 'Inquiry intake workflow with watchdog', 'Intake: existing clients go to a person, new leads go to Make, and the watchdog catches failures.'),
      img('ai-hot-lead-contact', 1570, 885, 'Contact with AI score 100 and a call task', 'A hot lead: score 100, summary, next step and a call task.'),
    ],
  },
  {
    id: 'troubleshooting',
    nav: 'Troubleshooting',
    index: '08',
    area: 'Troubleshooting',
    title: 'Finding why a workflow did nothing',
    summary:
      'Five cases where a workflow did not do its job. I checked each one in the same order until I found the cause. One of them is in the troubleshooting video on the Videos page.',
    did: [
      'A workflow left in Draft',
      'A trigger set to the wrong form',
      'An email step that was skipped',
      'Re-entry turned off, so a returning lead was ignored',
      'A hot-lead condition that never matched',
    ],
    fixed: ['My checklist: Is it published? Is the trigger right? Did the contact enter? What does the execution log show? Is re-entry allowed? Does the contact have the data the workflow needs?'],
    shots: [img('troubleshoot-wrong-trigger', 1902, 931, 'Workflow trigger set to the wrong form', 'The cause: the trigger listened to the Booking Form, not the Consultation Request form.')],
  },
]

/** What the trial taught me, in my own words from the notes. */
export const LESSONS = [
  '"Success" in the execution log only means the step ran. I check the real result: the inbox, the tags and the pipeline card.',
  'If the log says an email went out but it is missing, I check Spam before changing the workflow.',
  'I shorten waits to test, then set them back, and check the real values before saving a snapshot.',
  'After installing a snapshot, I check workflow status and every step that points at a user first.',
  'The real GoHighLevel screen does not always match a guide. I adapt, and I write down what changed.',
]

/** Said plainly, so nobody reads more into the page than is true. */
export const SHOWCASE_LIMIT =
  'The SMS steps are built into the workflows, but none were sent: the trial account had no registered phone number (A2P).'
