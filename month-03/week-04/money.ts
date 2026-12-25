// money.ts - prices are stored in CENTS (integers); we only format for display.

const euro = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
});

/**
 * Formats an safe-integer amount in cents as a euro price.
 * @example formatEuro(2990) // "29,90 €" (the space before "€" is a non-breaking space)
 *
 * @param {number} cents - The amount in cents (safe integer).
 * @throws {Error} If `cents` is not a whole number (text, `null`, `NaN`, `Infinity`, decimal...).
 * @returns {string} The formatted amount (fr-FR locale).
 */
export function formatEuro(cents: number): string {
  if (!Number.isSafeInteger(cents)) {
    throw new Error("cents must be a whole number of cents");
  }
  return euro.format(cents / 100);
}

