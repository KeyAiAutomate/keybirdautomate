/**
 * Website bookings -> Google Calendar, and the visit counter with its emails.
 *
 * Runs inside the Google account whose calendar takes the bookings, as a web
 * app that only the website's server (api/booking.js, api/visit.js) calls. Opening hours and
 * call length live in api/booking.js; this file checks the calendar and writes
 * to it. Setup steps: README.md in this folder.
 */
var CALENDAR = 'primary';
var ZONE = 'Asia/Manila';
var MAX_VISIT_EMAILS = 40; // A day. Visits after that are still counted.
var MAX_PER_DAY = 20; // Safety stop, so nobody can flood the calendar.

/** Busy times between ?from= and ?to=, as [startMs, endMs] pairs. No event details leave the account. */
function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.total) return reply({ total: visitTotal() });
  if (!p.from || !p.to) return reply({ ok: true });
  return reply({ busy: busyTimes(new Date(p.from), new Date(p.to)) });
}

/** Books one call: { start, end (ms), name, email, phone, note, timeZone }. */
function doPost(e) {
  var b = JSON.parse(e.postData.contents);
  if (b.type === 'visit') return reply({ total: countVisit(b) });
  var start = new Date(b.start);
  var end = new Date(b.end);
  var minutes = (end - start) / 60000;
  if (!b.name || !b.email || !(start > new Date()) || !(minutes > 0 && minutes <= 120)) return reply({ error: 'invalid' });
  if (Utilities.formatDate(start, ZONE, 'u') === '7') return reply({ error: 'invalid' }); // Sunday

  // One booking at a time, so two people cannot take the same slot.
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (busyTimes(start, end).length) return reply({ error: 'taken' });

    var email = String(b.email).toLowerCase();
    var mine = Calendar.Events.list(CALENDAR, {
      timeMin: new Date().toISOString(),
      privateExtendedProperty: 'bookedBy=' + email,
      singleEvents: true,
      maxResults: 1,
    });
    if ((mine.items || []).length) return reply({ error: 'limit' });

    var props = PropertiesService.getScriptProperties();
    var today = Utilities.formatDate(new Date(), ZONE, 'yyyy-MM-dd');
    var count = props.getProperty('day') === today ? Number(props.getProperty('count')) : 0;
    if (count >= MAX_PER_DAY) return reply({ error: 'daily cap reached' });

    var event = Calendar.Events.insert(
      {
        summary: 'Call: ' + noLinks(b.name) + ' x Keybird',
        description: [
          'Booked on www.keybirdautomates.com',
          '',
          'Name: ' + noLinks(b.name),
          'Email: ' + email,
          b.phone ? 'Phone / WhatsApp: ' + noLinks(b.phone) : '',
          'Guest time zone: ' + b.timeZone,
          b.note ? '\nWhat to look at:\n' + noLinks(b.note) : '',
        ].filter(function (line, i) { return line || i === 1; }).join('\n'),
        start: { dateTime: start.toISOString(), timeZone: ZONE },
        end: { dateTime: end.toISOString(), timeZone: ZONE },
        attendees: [{ email: email, displayName: noLinks(b.name) }],
        reminders: { useDefault: false, overrides: [{ method: 'popup', minutes: 60 }, { method: 'popup', minutes: 10 }] },
        extendedProperties: { private: { bookedBy: email } },
        conferenceData: {
          createRequest: { requestId: Utilities.getUuid(), conferenceSolutionKey: { type: 'hangoutsMeet' } },
        },
      },
      CALENDAR,
      { conferenceDataVersion: 1, sendUpdates: 'all' }
    );
    props.setProperties({ day: today, count: String(count + 1) });
    return reply({ ok: true, meetUrl: event.hangoutLink || null });
  } finally {
    lock.releaseLock();
  }
}

function visitTotal() {
  return Number(PropertiesService.getScriptProperties().getProperty('visits') || 0);
}

/** Counts a visit and emails this account's owner: { visitor, place, device, page, from }. Returns the total. */
function countVisit(b) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  var total, emails;
  try {
    // The same person within 6 hours is one visit.
    var cache = CacheService.getScriptCache();
    var key = 'visitor-' + b.visitor;
    if (cache.get(key)) return visitTotal();
    cache.put(key, '1', 21600);

    var props = PropertiesService.getScriptProperties();
    var today = Utilities.formatDate(new Date(), ZONE, 'yyyy-MM-dd');
    total = visitTotal() + 1;
    emails = (props.getProperty('visitDay') === today ? Number(props.getProperty('visitEmails')) : 0) + 1;
    props.setProperties({ visits: String(total), visitDay: today, visitEmails: String(emails) });
  } finally {
    lock.releaseLock();
  }

  if (emails <= MAX_VISIT_EMAILS) {
    try {
      MailApp.sendEmail({
        to: Session.getEffectiveUser().getEmail(),
        name: 'Portfolio visits',
        subject: 'Someone visited your portfolio (visit #' + total + ')',
        body: [
          'Someone just opened www.keybirdautomates.com',
          '',
          'When: ' + Utilities.formatDate(new Date(), ZONE, "EEE, MMM d 'at' h:mm a") + ' (Philippine time)',
          'Where: ' + b.place + ' (approximate)',
          'Device: ' + b.device,
          'First page: ' + b.page,
          'Came from: ' + b.from,
          '',
          'Total visits: ' + total,
          emails === MAX_VISIT_EMAILS ? '\nThis is the last visit email for today. More visits are still counted.' : '',
        ].join('\n'),
      });
    } catch (err) {
      console.error('Visit counted, but the email failed: ' + err);
    }
  }
  return total;
}

function busyTimes(from, to) {
  var busy = [];
  var pageToken;
  do {
    var page = Calendar.Events.list(CALENDAR, {
      timeMin: from.toISOString(),
      timeMax: to.toISOString(),
      singleEvents: true,
      maxResults: 2500,
      pageToken: pageToken,
    });
    (page.items || []).forEach(function (ev) {
      if (ev.status === 'cancelled' || ev.transparency === 'transparent') return; // Shown as "Free".
      var declined = (ev.attendees || []).some(function (a) { return a.self && a.responseStatus === 'declined'; });
      if (declined) return;
      busy.push([startOrEnd(ev.start), startOrEnd(ev.end)]);
    });
    pageToken = page.nextPageToken;
  } while (pageToken);
  return busy;
}

/** All-day events carry a date only; read it as midnight in the Philippines. */
function startOrEnd(t) {
  return new Date(t.dateTime || t.date + 'T00:00:00+08:00').getTime();
}

/** The guest receives this text by email from your account, so it never carries links a stranger typed. */
function noLinks(s) {
  return String(s).replace(/(https?:\/\/|www\.)\S+/gi, '[link removed]');
}

function reply(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/** Run this once from the editor: it asks for the permissions and prints this week's busy count. */
function setup() {
  Logger.log('Connected. Busy blocks in the next 7 days: ' + busyTimes(new Date(), new Date(Date.now() + 7 * 864e5)).length);
}
