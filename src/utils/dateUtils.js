import { language } from '@/locales';

export const formatTimestamp = (timestampString) => {
  const date = new Date(timestampString);
  return date.toLocaleTimeString(language.value, {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
};

// Function to format the date as "day of the week, day, and month"
export const formatDate = (timestampString) => {
  const date = new Date(timestampString);
  const options = { weekday: "long", day: "numeric", month: "long" };
  return date.toLocaleDateString(language.value, options);
};

export const formatTimeFromDateString = (dateString) => {
  if (!dateString) {
    return ""
  }

  const date = new Date(dateString);
  const currentDate = new Date();

  // Check if the date is in the same day as today
  if (
    date.getDate() === currentDate.getDate() &&
    date.getMonth() === currentDate.getMonth() &&
    date.getFullYear() === currentDate.getFullYear()
  ) {
    return formatTimestamp(date);
  }

  if (
    date.getFullYear() === currentDate.getFullYear() &&
    getWeekNumber(currentDate) === getWeekNumber(date)
  ) {
    return date.toLocaleDateString(language.value, { weekday: "long" });
  }

  return date.toLocaleDateString(language.value, { day: "2-digit", month: "2-digit" });
};

function getWeekNumber(d) {
  d = new Date(+d);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 4 - (d.getDay() || 7));
  var yearStart = new Date(d.getFullYear(), 0, 1);
  var weekNo = Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
  return weekNo;
}
