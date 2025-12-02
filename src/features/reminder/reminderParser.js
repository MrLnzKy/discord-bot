function parseWaktu(input) {
  const now = new Date();

  // Format: YYYY-MM-DD HH:mm
  const fullDateTimeRegex = /^(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})$/;
  if (fullDateTimeRegex.test(input)) {
    return new Date(input);
  }

  // Format: YYYY-MM-DD (set jam ke 00:00)
  const dateOnlyRegex = /^(\d{4})-(\d{2})-(\d{2})$/;
  if (dateOnlyRegex.test(input)) {
    const date = new Date(input);
    date.setHours(0, 0, 0, 0);
    return date;
  }

  // Format: HH:mm (hari ini)
  const timeOnlyRegex = /^(\d{2}):(\d{2})$/;
  if (timeOnlyRegex.test(input)) {
    const [hours, minutes] = input.split(":").map(Number);
    const date = new Date(now);
    date.setHours(hours, minutes, 0, 0);
    return date;
  }

  return null;
}

module.exports = { parseWaktu };
