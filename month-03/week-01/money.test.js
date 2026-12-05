// money.test.js

import { test, assertEqual, assertThrows } from "./tests.js";
import { formatEuro } from "./money.js";

// The space before "€" is a non-breaking space, so we only check "29,90".
test("formatEuro() formats an amount in cents", () => {
  const text = formatEuro(2990);
  assertEqual(text.includes("29,90"), true);
  assertEqual(text.endsWith("€"), true);
});

test("formatEuro() formats 0", () => {
  assertEqual(formatEuro(0).includes("0,00"), true);
});

test("formatEuro() rejects a value that is not a whole number of cents", () => {
  assertThrows(() => formatEuro("abc"));
  assertThrows(() => formatEuro(undefined));
  assertThrows(() => formatEuro(null));
  assertThrows(() => formatEuro(NaN));
  assertThrows(() => formatEuro(29.9));
  assertThrows(() => formatEuro("2990"));
  assertThrows(() => formatEuro(Infinity));
  assertThrows(() => formatEuro(Number.MAX_SAFE_INTEGER + 1));
});
