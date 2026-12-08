export function toIso(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function parseIso(iso) {
  const [year, month, day] = String(iso).split('-').map(Number);
  return new Date(year, (month || 1) - 1, day || 1);
}

export function monthOf(iso) {
  const date = parseIso(iso);
  return { year: date.getFullYear(), month: date.getMonth() };
}

export function shiftMonth(cursor, delta) {
  const date = new Date(cursor.year, cursor.month + delta, 1);
  return { year: date.getFullYear(), month: date.getMonth() };
}

export function monthTitle(year, month) {
  const title = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' }).format(
    new Date(year, month, 1),
  );
  return title.charAt(0).toLocaleUpperCase('fr-FR') + title.slice(1);
}

export function longDate(iso) {
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parseIso(iso));
}

export function monthCells(year, month) {
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const count = new Date(year, month + 1, 0).getDate();
  const cells = Array.from({ length: offset }, () => null);
  for (let day = 1; day <= count; day += 1) {
    cells.push({ day, iso: toIso(new Date(year, month, day)) });
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export function previousMonthEndsBefore(cursor, minIso) {
  return toIso(new Date(cursor.year, cursor.month, 0)) < minIso;
}

export function nextMonthStartsAfter(cursor, maxIso) {
  return toIso(new Date(cursor.year, cursor.month + 1, 1)) > maxIso;
}

export function alignReturnDate(departure, returnDate) {
  return returnDate < departure ? departure : returnDate;
}
