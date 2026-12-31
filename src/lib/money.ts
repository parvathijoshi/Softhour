export interface MoneyFormat {
  money: (n: number) => string;
  money0: (n: number) => string;
  moneyAuto: (n: number) => string;
}

const FALLBACK: MoneyFormat = {
  money: (n) => `$${n.toFixed(2)}`,
  money0: (n) => `$${Math.round(n)}`,
  moneyAuto: (n) => `$${Math.round(n * 100) / 100}`,
};

/** Currency-aware formatters (used for both the planner's USD and MoneyFlo's currency). */
export function makeMoney(currency: string): MoneyFormat {
  try {
    const locale = currency === 'INR' ? 'en-IN' : 'en-US';
    const f0 = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
    const f2 = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return {
      money: (n) => f2.format(n),
      money0: (n) => f0.format(n),
      moneyAuto: (n) => (Number.isInteger(Math.round(n * 100) / 100) ? f0.format(n) : f2.format(n)),
    };
  } catch {
    return FALLBACK;
  }
}

const usd = makeMoney('USD');
export const money = usd.money;
export const money0 = usd.money0;
export const moneyAuto = usd.moneyAuto;
