/** Human-readable dates in the administration interface, always in Cairo. */
export function adminDate(value: string | number | Date | null | undefined, ar: boolean, withTime = false): string {
  if (value === null || value === undefined || value === '') return ar ? 'غير متاح' : 'Unavailable';
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return ar ? 'غير متاح' : 'Unavailable';
  const locale = ar ? 'ar-EG' : 'en-GB';
  const day = new Intl.DateTimeFormat(locale, { timeZone: 'Africa/Cairo', day: 'numeric', month: 'long', year: 'numeric' }).format(date);
  if (!withTime) return day;
  const parts = new Intl.DateTimeFormat(locale, { timeZone: 'Africa/Cairo', hour: 'numeric', minute: '2-digit', hour12: true }).formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find(item => item.type === type)?.value || '';
  const period = ar ? (part('dayPeriod') === 'ص' ? 'صباحًا' : 'مساءً') : part('dayPeriod');
  return ar ? `${day}، الساعة ${part('hour')}:${part('minute')} ${period}` : `${day}, ${part('hour')}:${part('minute')} ${period}`;
}
