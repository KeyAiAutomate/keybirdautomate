/**
 * One FAQ. The answer is a short block of light markup, rendered by the
 * Contact view:
 *   - a blank line starts a new paragraph
 *   - lines starting with "- " become a bullet list
 *   - **double asterisks** make text bold
 */
export type QA = { q: string; a: string }

/**
 * The questions people ask before they email, shown as the FAQ accordion on
 * the Contact view. One opens at a time and the list scrolls inside its
 * plate, so long answers are fine.
 */
export const FAQS: QA[] = [
  {
    q: 'What can you help me with?',
    a: `I build GoHighLevel systems for real estate teams, and also for agencies, consultants and event organizers:

- **Instant replies** to every new inquiry, even at night and on weekends
- **AI lead scoring** that puts ready buyers and sellers in front of an agent first
- **CRM setup and cleanup**, so every lead has an owner and a next step
- **Follow-up and booking** that runs until the lead books or replies
- **Client onboarding** that starts with one click

Each one is a working build you can open on the Projects page.`,
  },
  {
    q: 'Is AI lead scoring safe for fair housing?',
    a: `It is built for it. In my AI lead qualification build, Claude scores only readiness to buy or sell: timeline, financing, motivation and detail. It never sees or mentions protected characteristics, and it never recommends neighborhoods.

I tested this directly. The fair-housing test passed, and the summaries stayed clean of protected details.

Claude also never has the last word. Unclear leads, renters and anyone already working with an agent go to a person, and **a licensed agent always makes the final call.**`,
  },
  {
    q: 'How can automation help my business grow?',
    a: `Automation can help you save time, respond to leads faster, follow up consistently, and reduce repetitive work.

When your systems are organized, you can spend more time focusing on your clients, sales, and growing your business instead of doing the same tasks manually.`,
  },
  {
    q: 'What kind of work can you automate?',
    a: `I can help automate processes such as:

- Lead capture and follow-up
- Appointment booking and reminders
- CRM and pipeline updates
- Email and SMS follow-ups
- Client onboarding
- Internal notifications
- Lead nurturing
- Data transfer between different platforms
- Marketing workflows`,
  },
  {
    q: 'Can you help if I already have a CRM?',
    a: `Yes. You don't have to start from zero.

I can review your existing system, find areas that can be improved, and help make your CRM and workflows more organized and efficient.`,
  },
  {
    q: 'Do you only work with GoHighLevel?',
    a: `GoHighLevel is one of the main platforms I work with, especially for CRM, websites, funnels, calendars, forms, and automation.

I can also work with tools such as **Zapier, Make, n8n, APIs, and webhooks** to connect different systems together.`,
  },
  {
    q: "What if I don't know what should be automated?",
    a: `That's okay.

You don't need to know the technical side of automation. You can simply show me how you currently handle a process.

I'll help identify repetitive tasks, possible bottlenecks, and opportunities where automation can save you time.`,
  },
  {
    q: "Can you troubleshoot an automation that isn't working?",
    a: `Yes.

I can help identify problems with triggers, conditions, actions, integrations, data mapping, webhooks, and other parts of the workflow.

My goal is to find the actual problem instead of simply adding more steps to the system.`,
  },
  {
    q: 'Can you help with technical issues?',
    a: `Yes. I can assist with CRM setup, workflows, forms, calendars, pipelines, domains and subdomains, integrations, and other technical tasks related to your business systems.`,
  },
  {
    q: 'Do you use AI?',
    a: `Yes, in two ways.

**Inside your system:** Claude can read and score every new inquiry, write a short summary on the contact, and route it. It costs less than 1 cent per lead, and if the AI fails, the lead goes to a person instead of getting stuck.

**In how I work:** I use Claude and Codex to build and troubleshoot faster. I still review and test every path myself before it goes live.`,
  },
  {
    q: 'Will you understand my business before building anything?',
    a: `Yes.

I believe good automation starts with understanding the business process first.

Before building a workflow, I want to understand what you are currently doing, what takes too much time, where leads or customers may be getting lost, and what you want to improve.`,
  },
  {
    q: 'What is your main goal when working with a client?',
    a: `My goal is simple:

**Help you build better systems so you can spend less time on repetitive work and more time growing your business.**

I don't want automation to make your business more complicated. I want it to make your work **simpler, more organized, and easier to manage.**`,
  },
]
