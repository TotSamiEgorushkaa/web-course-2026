const moneyFormatter = new Intl.NumberFormat('ru-RU', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

export function formatMoney(value) {
  return moneyFormatter.format(value);
}

export function formatDate(isoDate) {
  const [year, month, day] = isoDate.split('-');
  return `${day}.${month}.${year}`;
}

export const TYPE_LABELS = Object.freeze({ income: 'доход', expense: 'расход' });
