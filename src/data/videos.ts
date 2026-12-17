/**
 * Video walkthroughs for /videos.
 *
 * Each video plays either from YouTube (`youtubeId`: the part after youtu.be/)
 * or from a file in public/video/ (`src`). The Oakridge walkthrough is served
 * by the site: YouTube removed it because the test lead's email and phone are
 * on screen.
 * Chapter times are in seconds and come from
 * each video's subtitle file in "GHL Trial Proof/10-Looms/": if a video is
 * re-cut, re-read its .srt and update the times here.
 */

export type Chapter = { t: number; label: string }
export type VideoNote = { title: string; body?: string; points?: string[] }

export type Walkthrough = {
  id: string
  title: string
  length: string
  youtubeId?: string
  src?: string
  poster?: string
  summary: string
  chapters: Chapter[]
  notes: VideoNote[]
}

export const WALKTHROUGHS: Walkthrough[] = [
  {
    id: 'lead-follow-up',
    title: 'Lead follow-up system for a real estate business',
    length: '6 min 25 s',
    src: '/video/oakridge-walkthrough.mp4',
    summary:
      'Oakridge Realty’s broker-owner is out at showings all day, so online leads waited hours for a reply. I built a GoHighLevel system that replies to every lead within seconds, alerts the team, follows up until the lead books, sends reminders before the call and asks for a review after the deal closes. In the video, I go through the whole system as a new lead, Maria Santos.',
    chapters: [
      { t: 0, label: 'The problem: leads waiting hours' },
      { t: 25, label: 'A new lead fills in the form' },
      { t: 63, label: 'Instant emails and the team alert' },
      { t: 94, label: 'Automatic tags and a “Call now” task' },
      { t: 125, label: 'Deal added to the sales pipeline' },
      { t: 143, label: 'Follow-ups until the lead books' },
      { t: 180, label: 'Main intake workflow, and leads who already have an agent' },
      { t: 231, label: 'The lead books a consultation' },
      { t: 254, label: 'Confirmations and reminders' },
      { t: 284, label: 'Closing the deal' },
      { t: 292, label: 'Review request' },
      { t: 321, label: 'After-hours chat bot and fair housing' },
      { t: 353, label: 'Test log: 9 scenarios, all passed' },
    ],
    notes: [
      {
        title: 'What I built',
        points: [
          'Website form with an SMS consent box that is unticked by default',
          'Welcome email within seconds and an alert to the team',
          'Automatic tags, an assigned coordinator and a “Call now” task',
          'A sales pipeline that shows every lead and its stage',
        ],
      },
      {
        title: 'How the workflows behave',
        points: [
          'Follow-ups stop as soon as the lead books or replies',
          'Reminders 24 hours and 1 hour before the call to cut no-shows',
          'Review request 3 days after closing, with one reminder',
          'Leads who already have an agent get one polite email and are never chased',
        ],
      },
      {
        title: 'How I checked it',
        body: 'I ran 9 test scenarios, including a no-show, a cancellation, a duplicate form and a lead with no phone number. For each one I wrote down what should happen, what did happen and any fix I made. All 9 passed.',
      },
    ],
  },
  {
    id: 'troubleshooting',
    title: 'Fixing a workflow that isn’t working',
    length: '2 min 49 s',
    youtubeId: 'OgRnWLpYP8I',
    summary:
      '“Why isn’t my workflow working?” is the question GoHighLevel specialists hear most. In this video, a new lead filled in the Oakridge form and nothing happened: no tags, no task for the team and no welcome email. I go through my checks in order, find the cause, fix it and test it again.',
    chapters: [
      { t: 0, label: 'The most common question' },
      { t: 16, label: 'The problem: the lead got nothing' },
      { t: 33, label: 'Check 1: is the workflow published?' },
      { t: 52, label: 'Check 2: did the lead enter it?' },
      { t: 67, label: 'Check 3: re-entry setting' },
      { t: 81, label: 'Check 4: the trigger (the cause)' },
      { t: 94, label: 'The fix' },
      { t: 105, label: 'Testing the fix' },
      { t: 132, label: 'If the lead had entered: skipped steps' },
      { t: 150, label: 'My checklist' },
    ],
    notes: [
      {
        title: 'What went wrong',
        body: 'The workflow’s trigger was set to the wrong form, the Booking Form, instead of the Consultation Request Form. The lead’s form submission never reached the workflow, so none of the steps ran.',
      },
      {
        title: 'How I fixed it',
        body: 'I changed the trigger to the right form and saved the workflow. Then I sent a new test lead through the form. The execution log showed every step running, and the welcome email reached the inbox.',
      },
      {
        title: 'The checklist I use every time',
        points: [
          'Is the workflow published?',
          'Is the trigger set correctly?',
          'Did the contact enter the workflow?',
          'Does the execution log show skipped steps?',
          'Is re-entry allowed?',
          'Does the contact have the data the workflow needs?',
          'Is the email or SMS sending set up correctly?',
        ],
      },
    ],
  },
]
