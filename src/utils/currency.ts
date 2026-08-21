export interface CurrencyConfig {
  code: string;
  symbol: string;
  name: string;
  flag: string;
  rateFromUSD: number; // 1 USD = rateFromUSD in this currency
  decimals: number;
}

export const SUPPORTED_CURRENCIES: Record<string, CurrencyConfig> = {
  USD: {
    code: 'USD',
    symbol: '$',
    name: 'US Dollar',
    flag: '🇺🇸',
    rateFromUSD: 1.0,
    decimals: 0,
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    name: 'Euro',
    flag: '🇪🇺',
    rateFromUSD: 0.92,
    decimals: 0,
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    name: 'British Pound',
    flag: '🇬🇧',
    rateFromUSD: 0.79,
    decimals: 0,
  },
  SGD: {
    code: 'SGD',
    symbol: 'S$',
    name: 'Singapore Dollar',
    flag: '🇸🇬',
    rateFromUSD: 1.34,
    decimals: 0,
  },
  JPY: {
    code: 'JPY',
    symbol: '¥',
    name: 'Japanese Yen',
    flag: '🇯🇵',
    rateFromUSD: 154.0,
    decimals: 0,
  },
  AUD: {
    code: 'AUD',
    symbol: 'A$',
    name: 'Australian Dollar',
    flag: '🇦🇺',
    rateFromUSD: 1.52,
    decimals: 0,
  },
  CAD: {
    code: 'CAD',
    symbol: 'CA$',
    name: 'Canadian Dollar',
    flag: '🇨🇦',
    rateFromUSD: 1.37,
    decimals: 0,
  },
  HKD: {
    code: 'HKD',
    symbol: 'HK$',
    name: 'Hong Kong Dollar',
    flag: '🇭🇰',
    rateFromUSD: 7.82,
    decimals: 0,
  },
  CHF: {
    code: 'CHF',
    symbol: 'CHF ',
    name: 'Swiss Franc',
    flag: '🇨🇭',
    rateFromUSD: 0.89,
    decimals: 0,
  },
  AED: {
    code: 'AED',
    symbol: 'AED ',
    name: 'UAE Dirham',
    flag: '🇦🇪',
    rateFromUSD: 3.67,
    decimals: 0,
  },
};

export const DEFAULT_CURRENCY_CODE = 'USD';

/**
 * Converts a base USD price to the target currency
 */
export function convertUSDToCurrency(
  amountInUSD: number,
  currencyCode: string = DEFAULT_CURRENCY_CODE
): number {
  const config = SUPPORTED_CURRENCIES[currencyCode] || SUPPORTED_CURRENCIES.USD;
  return Math.round(amountInUSD * config.rateFromUSD);
}

/**
 * Converts a price in target currency back to base USD
 */
export function convertCurrencyToUSD(
  amountInCurrency: number,
  currencyCode: string = DEFAULT_CURRENCY_CODE
): number {
  const config = SUPPORTED_CURRENCIES[currencyCode] || SUPPORTED_CURRENCIES.USD;
  if (!config.rateFromUSD) return amountInCurrency;
  return Math.round(amountInCurrency / config.rateFromUSD);
}

/**
 * Formats a USD base price directly in the requested currency
 */
export function formatCurrency(
  amountInUSD: number,
  currencyCode: string = DEFAULT_CURRENCY_CODE,
  includeCode: boolean = false
): string {
  const config = SUPPORTED_CURRENCIES[currencyCode] || SUPPORTED_CURRENCIES.USD;
  const converted = convertUSDToCurrency(amountInUSD, currencyCode);

  const formattedNumber = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: config.decimals,
    minimumFractionDigits: config.decimals,
  }).format(converted);

  if (includeCode) {
    return `${config.symbol}${formattedNumber} ${config.code}`;
  }
  return `${config.symbol}${formattedNumber}`;
}
