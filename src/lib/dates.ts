export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
export const SHORT_MONTHS = MONTHS.map((m) => m.slice(0, 3));
export const MONTH_NUMBERS = MONTHS.map((_, i) => String(i + 1));
export const THIS_YEAR = new Date().getFullYear();

export function nextBirthday(month: number, day: number) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let date = new Date(now.getFullYear(), month - 1, day);
  if (date < today) date = new Date(now.getFullYear() + 1, month - 1, day);
  const days = Math.round((date.getTime() - today.getTime()) / 86_400_000);
  return { days, date, year: date.getFullYear() };
}

export function weekday(date: Date) {
  return new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(date);
}

export function shortDate(month: number, day: number) {
  return `${SHORT_MONTHS[month - 1] ?? ""} ${day}`;
}
