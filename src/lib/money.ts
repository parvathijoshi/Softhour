const usd0 = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const usd2 = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const money = (n: number) => usd2.format(n);
export const money0 = (n: number) => usd0.format(n);
export const moneyAuto = (n: number) =>
  Number.isInteger(Math.round(n * 100) / 100) ? usd0.format(n) : usd2.format(n);
