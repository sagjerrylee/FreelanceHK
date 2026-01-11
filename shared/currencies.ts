/**
 * Top 10 popular currencies with HKD as default
 * Includes currency code, symbol, and localized names
 */

export interface Currency {
  code: string;
  symbol: string;
  name: string;
  nameZhTW: string;
  nameZhCN: string;
}

export const currencies: Currency[] = [
  {
    code: "HKD",
    symbol: "HK$",
    name: "Hong Kong Dollar",
    nameZhTW: "港幣",
    nameZhCN: "港币",
  },
  {
    code: "USD",
    symbol: "$",
    name: "US Dollar",
    nameZhTW: "美元",
    nameZhCN: "美元",
  },
  {
    code: "EUR",
    symbol: "€",
    name: "Euro",
    nameZhTW: "歐元",
    nameZhCN: "欧元",
  },
  {
    code: "GBP",
    symbol: "£",
    name: "British Pound",
    nameZhTW: "英鎊",
    nameZhCN: "英镑",
  },
  {
    code: "JPY",
    symbol: "¥",
    name: "Japanese Yen",
    nameZhTW: "日圓",
    nameZhCN: "日元",
  },
  {
    code: "CNY",
    symbol: "¥",
    name: "Chinese Yuan",
    nameZhTW: "人民幣",
    nameZhCN: "人民币",
  },
  {
    code: "AUD",
    symbol: "A$",
    name: "Australian Dollar",
    nameZhTW: "澳元",
    nameZhCN: "澳元",
  },
  {
    code: "CAD",
    symbol: "C$",
    name: "Canadian Dollar",
    nameZhTW: "加元",
    nameZhCN: "加元",
  },
  {
    code: "SGD",
    symbol: "S$",
    name: "Singapore Dollar",
    nameZhTW: "新加坡元",
    nameZhCN: "新加坡元",
  },
  {
    code: "CHF",
    symbol: "CHF",
    name: "Swiss Franc",
    nameZhTW: "瑞士法郎",
    nameZhCN: "瑞士法郎",
  },
];

export const DEFAULT_CURRENCY = "HKD";

export function getCurrencyByCode(code: string): Currency | undefined {
  return currencies.find((c) => c.code === code);
}

export function formatCurrency(amount: number | string, currencyCode: string): string {
  const currency = getCurrencyByCode(currencyCode);
  if (!currency) return `${amount}`;
  return `${currency.symbol}${amount}`;
}
