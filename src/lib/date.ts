import type { SkyMood } from '../types';

export const WEEKDAYS_LONG = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];
export const WEEKDAYS_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const WEEKDAYS_MIN = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
export const MONTHS_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
export const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export const pad2 = (n: number) => String(n).padStart(2, '0');

export const dateKey = (d: Date) =>
  `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;

export const parseKey = (key: string) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const addDays = (d: Date, n: number) => {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() + n);
  return x;
};

export const monthKeyOf = (d: Date) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`;

export const daysInMonth = (year: number, month0: number) =>
  new Date(year, month0 + 1, 0).getDate();

/** Monday = 0 ... Sunday = 6 */
export const mondayIndex = (d: Date) => (d.getDay() + 6) % 7;

export const formatLongDate = (d: Date) =>
  `${WEEKDAYS_LONG[d.getDay()]} ${d.getDate()} ${MONTHS_LONG[d.getMonth()]}`;

export const formatMonthYear = (year: number, month0: number) =>
  `${MONTHS_LONG[month0]} ${year}`;

export const formatShort = (key: string) => {
  const d = parseKey(key);
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
};

export const formatTime = (time: string) => {
  if (!time) return 'All day';
  const [h, m] = time.split(':').map(Number);
  const ampm = h >= 12 ? 'pm' : 'am';
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${hh}:${pad2(m)} ${ampm}`;
};

export const relativeDayLabel = (key: string, today: Date) => {
  const tk = dateKey(today);
  if (key === tk) return 'Today';
  if (key === dateKey(addDays(today, 1))) return 'Tomorrow';
  if (key === dateKey(addDays(today, -1))) return 'Yesterday';
  return `${WEEKDAYS_SHORT[mondayIndex(parseKey(key))]} ${formatShort(key)}`;
};

export const getSkyMood = (d: Date): SkyMood => {
  const h = d.getHours();
  if (h >= 5 && h < 11) return 'morning';
  if (h >= 11 && h < 17) return 'day';
  if (h >= 17 && h < 21) return 'dusk';
  return 'night';
};

export const greetingFor = (d: Date) => {
  const h = d.getHours();
  if (h >= 5 && h < 12) return 'Good morning';
  if (h >= 12 && h < 17) return 'Good afternoon';
  return 'Good evening';
};

export const clock = (seconds: number) => {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  return `${pad2(m)}:${pad2(s % 60)}`;
};
