import { describe, expect, it } from "vitest";
import { currencies, DEFAULT_CURRENCY, getCurrencyByCode, formatCurrency } from "../shared/currencies";

describe("Currency Data", () => {
  it("should have HKD as the default currency", () => {
    expect(DEFAULT_CURRENCY).toBe("HKD");
  });

  it("should have exactly 10 currencies", () => {
    expect(currencies).toHaveLength(10);
  });

  it("should have HKD as the first currency", () => {
    expect(currencies[0].code).toBe("HKD");
  });

  it("should include all top 10 popular currencies", () => {
    const expectedCurrencies = ["HKD", "USD", "EUR", "GBP", "JPY", "CNY", "AUD", "CAD", "SGD", "CHF"];
    const currencyCodes = currencies.map(c => c.code);
    
    expectedCurrencies.forEach(code => {
      expect(currencyCodes).toContain(code);
    });
  });

  it("should have valid structure for each currency", () => {
    currencies.forEach(currency => {
      expect(currency).toHaveProperty("code");
      expect(currency).toHaveProperty("symbol");
      expect(currency).toHaveProperty("name");
      expect(currency).toHaveProperty("nameZhTW");
      expect(currency).toHaveProperty("nameZhCN");
      expect(currency.code).toHaveLength(3);
    });
  });
});

describe("getCurrencyByCode", () => {
  it("should return correct currency for HKD", () => {
    const currency = getCurrencyByCode("HKD");
    expect(currency).toBeDefined();
    expect(currency?.code).toBe("HKD");
    expect(currency?.symbol).toBe("HK$");
    expect(currency?.name).toBe("Hong Kong Dollar");
  });

  it("should return correct currency for USD", () => {
    const currency = getCurrencyByCode("USD");
    expect(currency).toBeDefined();
    expect(currency?.code).toBe("USD");
    expect(currency?.symbol).toBe("$");
  });

  it("should return undefined for invalid currency code", () => {
    const currency = getCurrencyByCode("INVALID");
    expect(currency).toBeUndefined();
  });
});

describe("formatCurrency", () => {
  it("should format HKD correctly", () => {
    expect(formatCurrency(1000, "HKD")).toBe("HK$1000");
  });

  it("should format USD correctly", () => {
    expect(formatCurrency(500, "USD")).toBe("$500");
  });

  it("should format EUR correctly", () => {
    expect(formatCurrency(250, "EUR")).toBe("€250");
  });

  it("should handle string amounts", () => {
    expect(formatCurrency("1500", "GBP")).toBe("£1500");
  });

  it("should return amount only for invalid currency", () => {
    expect(formatCurrency(100, "INVALID")).toBe("100");
  });
});
