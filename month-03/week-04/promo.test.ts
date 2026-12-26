// promo.test.ts


import { PromoCode } from './promo.ts';

// Promo codes: normal cases

test("PAN-033 : create a valid promo code with fromText()", () => {
  const text = "BIENVENUE10";

  const promo = PromoCode.fromText(text);

  expect(promo.code).toBe("BIENVENUE10");
  expect(promo.percent).toBe(10);
});

// Promo codes: limits

test.each([
  [1, 9900],
  [2, 9800],
  [99, 100],
  [100, 0], // a 100 % discount gives a total of 0
])("PAN-034 : apply(10000) with %i %% gives %i", (percent, expected) => {
  const promo = new PromoCode("A", percent);

  const result = promo.apply(10000);

  expect(result).toBe(expected);
});

test.each([
  ["  bienvenue10  ", "BIENVENUE10", 10],
  [" soldes 20 ", "SOLDES20", 20], // spaces (even in the middle) and case are ignored
])("PAN-036 : fromText(%j) is recognized as %s", (text, expectedCode, expectedPercent) => {
  const input = text;

  const promo = PromoCode.fromText(input);

  expect(promo.code).toBe(expectedCode);
  expect(promo.percent).toBe(expectedPercent);
});

test("PAN-036 : fromText() rejects 'bienvenue' without the 10", () => {
  const text = "  bienvenue  ";

  const action = () => PromoCode.fromText(text);

  expect(action).toThrow('unknown promo code "bienvenue"');
});

test.each([
  [1999, 10, 1799], // 1799.1 rounded: a discount of 200 cents
  [5, 50, 3],       // 2.5 rounded up (Math.round)
])("PAN-038 : apply(%i) with %i %% is rounded to the nearest cent: %i", (total, percent, expected) => {
  const promo = new PromoCode("A", percent);

  const result = promo.apply(total);

  expect(result).toBe(expected);
});

test.each([
  ["ſoldes20"],    // "ſ" (long s, U+017F)
  ["bıenvenue10"], // "ı" (dotless i, U+0131)
])("PAN-051 : fromText(%s) rejects letters from other alphabets", (text) => {
  const action = () => PromoCode.fromText(text);

  expect(action).toThrow("unknown promo code");
});

test("PAN-055 : the discount on a very large total stays exact", () => {
  const promo = new PromoCode("A", 10);

  const result = promo.apply(Number.MAX_SAFE_INTEGER);

  expect(result).toBe(8106479329266892);
});

// Promo codes: errors

test.each([
  [0],
  [-1],
  [101],
  [10.5],
  ["10"],
  [NaN],
  [null],
  [undefined],
  [Infinity],
])("PAN-035 : rejects the invalid percentage %p", (percent) => {
  const action = () => new PromoCode("A", percent as number);

  expect(action).toThrow("percent must be a whole number from 1 to 100");
});

test.each([
  ["INCONNU2026", 'unknown promo code "INCONNU2026"'],
  ["", 'unknown promo code ""'],
  [undefined, "text must be a string"],
])("PAN-037 : fromText(%p) throws the expected error", (text, expectedMessage) => {
  const action = () => PromoCode.fromText(text as string);

  expect(action).toThrow(expectedMessage);
});

// Not in the plan: tests from the previous version.
// The plan does not give their error messages, so toThrow() has no message.

test("NOT-IN-PLAN : the code is trimmed in the constructor", () => {
  const promo = new PromoCode("  SOLDES20  ", 20);

  const code = promo.code;

  expect(code).toBe("SOLDES20");
});

test.each([
  ["   "],
  [42],
  [undefined],
  [null],
])("NOT-IN-PLAN : the constructor rejects the invalid code %p", (code) => {
  const action = () => new PromoCode(code as string, 10);

  expect(action).toThrow();
});

test.each([
  [10, 2990, 2691],
  [20, 2990, 2392],
])("NOT-IN-PLAN : apply() with %i %% on %i cents gives %i", (percent, total, expected) => {
  const promo = new PromoCode("A", percent);

  const result = promo.apply(total);

  expect(result).toBe(expected);
});

test("NOT-IN-PLAN : a total of 0 stays 0", () => {
  const promo = new PromoCode("A", 20);

  const result = promo.apply(0);

  expect(result).toBe(0);
});

test.each([
  [-1],
  [29.9],
  ["2990"],
  [NaN],
])("NOT-IN-PLAN : apply() rejects the invalid total %p", (total) => {
  const promo = new PromoCode("A", 10);

  const action = () => promo.apply(total as number);

  expect(action).toThrow();
});

test("NOT-IN-PLAN : fromText() returns a PromoCode that can be applied", () => {
  const promo = PromoCode.fromText("soldes20");

  const result = promo.apply(2990);

  expect(promo).toBeInstanceOf(PromoCode);
  expect(result).toBe(2392);
});

test.each([
  ["soldes20", "SOLDES20", 20],
  ["SoLdEs20", "SOLDES20", 20],
])("NOT-IN-PLAN : fromText(%s) ignores the case", (text, expectedCode, expectedPercent) => {
  const input = text;

  const promo = PromoCode.fromText(input);

  expect(promo.code).toBe(expectedCode);
  expect(promo.percent).toBe(expectedPercent);
});

test.each([
  ["   "],
  [null],
  [20],
])("NOT-IN-PLAN : fromText(%p) throws (empty text or not a string)", (text) => {
  const action = () => PromoCode.fromText(text as string);

  expect(action).toThrow();
});

test("NOT-IN-PLAN : fromText() is static: it belongs to the class, not to an instance", () => {
  const promo = new PromoCode("A", 10);

  const onInstance = "fromText" in promo;
  const onClass = typeof PromoCode.fromText;

  expect(onInstance).toBe(false);
  expect(onClass).toBe("function");
});

// Demonstration 

test("Jest executes the code without checking types", () => {
  const double = (n: number) => n * 2;
// @ts-expect-error
  expect(double("5")).toBe(10);
});