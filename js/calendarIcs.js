// Swasth Sakhi: 100% Private Local Calendar Reminder (.ics) Generator
// Inspired by UK NHS / Australian National Screening Register call-and-recall reminders,
// implemented with zero server storage so reminders live privately on the user's phone.

function pad2(n) {
  return String(n).padStart(2, '0');
}

function formatIcsDate(isoDate) {
  const clean = /^\d{4}-\d{2}-\d{2}$/.test(String(isoDate || ''))
    ? String(isoDate)
    : new Date().toISOString().slice(0, 10);
  return clean.replace(/-/g, '');
}

function escapeIcsText(str) {
  return String(str ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

export function resolveReminderDate(test) {
  if (test?.nextDueDate && /^\d{4}-\d{2}-\d{2}$/.test(test.nextDueDate)) {
    return test.nextDueDate;
  }
  const base = new Date();
  const slot = String(test?.timelineSlot || '').toLowerCase();
  let offsetDays = 14;
  if (slot.includes('month 2')) offsetDays = 45;
  else if (slot.includes('month 3')) offsetDays = 75;
  else if (slot.includes('6')) offsetDays = 180;
  base.setUTCDate(base.getUTCDate() + offsetDays);
  return base.toISOString().slice(0, 10);
}

export function buildTestReminderIcs({ test, profileName = 'Family Member' }) {
  const dueIso = resolveReminderDate(test);
  const dtStart = formatIcsDate(dueIso);
  const dtEndDate = new Date(dueIso + 'T00:00:00Z');
  dtEndDate.setUTCDate(dtEndDate.getUTCDate() + 1);
  const dtEnd = `${dtEndDate.getUTCFullYear()}${pad2(dtEndDate.getUTCMonth() + 1)}${pad2(dtEndDate.getUTCDate())}`;

  const now = new Date();
  const dtStamp = `${now.getUTCFullYear()}${pad2(now.getUTCMonth() + 1)}${pad2(now.getUTCDate())}T${pad2(now.getUTCHours())}${pad2(now.getUTCMinutes())}${pad2(now.getUTCSeconds())}Z`;
  const uid = `swasthsakhi-${String(test?.id || 'check').replace(/[^a-zA-Z0-9_-]/g, '')}-${dtStart}@local`;

  const freqStr = String(test?.frequency || test?.frequencyLabel || '').toLowerCase();
  let rrule = '';
  if (freqStr.includes('every 5 yr')) rrule = 'RRULE:FREQ=YEARLY;INTERVAL=5';
  else if (freqStr.includes('every 3 yr')) rrule = 'RRULE:FREQ=YEARLY;INTERVAL=3';
  else if (freqStr.includes('every 6 mo') || freqStr.includes('twice a year')) rrule = 'RRULE:FREQ=MONTHLY;INTERVAL=6';
  else if (freqStr.includes('12 mo') || freqStr.includes('yearly') || freqStr.includes('annual')) rrule = 'RRULE:FREQ=YEARLY';

  const summary = `Swasth Sakhi: ${test?.name || 'Health Screening'} (${profileName})`;
  const descParts = [
    `Frequency: ${test?.frequency || test?.frequencyLabel || 'As scheduled'}`,
    test?.freeGovtOption ? `Free Option: ${test.freeGovtOption}` : '',
    test?.whereInIndia ? `Where in India: ${test.whereInIndia}` : '',
    test?.prepNote ? `Preparation: ${test.prepNote}` : '',
    'Educational wellness reminder from Swasth Sakhi (100% private on device).'
  ].filter(Boolean);

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Swasth Sakhi//Preventive Health Reminder//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART;VALUE=DATE:${dtStart}`,
    `DTEND;VALUE=DATE:${dtEnd}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `DESCRIPTION:${escapeIcsText(descParts.join('\n'))}`,
    rrule,
    'BEGIN:VALARM',
    'TRIGGER:-P2D',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(summary)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ].filter(Boolean);

  return lines.join('\r\n');
}
