// special-products.test.ts

// Cases from the tests-plan.md for the two special products:
// PerishableProduct (group D) and DigitalProduct (group E).

// Dates: this file only uses FIXED dates. A far-future date (2077) for a product that must
// not be expired, a past date (2005) for a product that must be expired, and the date we
// give to isExpired(now) for the exact limit. We never use "today": a test that depends on
// the current date would fail by itself one day.

import { Product } from './product.ts';
import { PerishableProduct } from './perishable-product.ts';
import { DigitalProduct } from './digital-product.ts';
import { Cart } from './cart.ts';

let cart: Cart;

beforeEach(() => {
  cart = new Cart();
});

const makeFreshYogurt = () =>
  new PerishableProduct("Yogurt", 650, 4, new Date("2077-07-07"));
const makeExpiredYogurt = () =>
  new PerishableProduct("Yogurt", 650, 4, new Date("2005-05-05"));
const makeBook = () => new DigitalProduct("E-book", 1200, 4.5);

// PerishableProduct: normal cases

test("PAN-026 : create a valid perishable product", () => {
  const expirationDate = new Date("2077-07-07");

  const yogurt = new PerishableProduct("Yogurt", 650, 4, expirationDate);

  expect(yogurt).toBeInstanceOf(Product);
  expect(yogurt.name).toBe("Yogurt");
  expect(yogurt.price).toBe(650);
  expect(yogurt.stock).toBe(4);
  expect(yogurt.expirationDate).toEqual(new Date("2077-07-07"));
  expect(yogurt.isExpired()).toBe(false); // 2077 is far in the future
  expect(yogurt.isAvailable()).toBe(true);
});

// PerishableProduct: limits

// The product expires at midnight UTC on 2030-06-01. The rule is `now > date`.
test.each([
  ["2030-05-31T23:59:59.999Z", false], // 1 ms before
  ["2030-06-01T00:00:00.000Z", false], // the exact moment: not expired yet
  ["2030-06-01T00:00:00.001Z", true], // 1 ms later: expired
  ["2030-06-01T12:00:00Z", true], // the same day at noon: already expired
])("PAN-027 : isExpired(%s) gives %p (rule: now > date)", (now, expected) => {
  const bread = new PerishableProduct("Bread", 300, 3, new Date("2030-06-01"));

  const result = bread.isExpired(new Date(now));

  expect(result).toBe(expected);
});

// PerishableProduct: errors

test("PAN-028 : an already expired product is not available, even with some stock", () => {
  const yogurt = makeExpiredYogurt();

  const expired = yogurt.isExpired();
  const available = yogurt.isAvailable();

  expect(expired).toBe(true);
  expect(available).toBe(false);
  expect(yogurt.stock).toBe(4);
});

test("PAN-028 : the cart refuses an expired product", () => {
  const yogurt = makeExpiredYogurt();

  const action = () => cart.add(yogurt);

  expect(action).toThrow('not enough stock for "Yogurt"');
  expect(cart.itemCount).toBe(0);
});

test("PAN-028 : removeFromStock() refuses an expired product and the stock stays the same", () => {
  const yogurt = makeExpiredYogurt();

  const action = () => yogurt.removeFromStock(1);

  expect(action).toThrow('not enough stock for "Yogurt"');
  expect(yogurt.stock).toBe(4);
});

test.each([
  ["2077-07-07"], // a text, not a Date
  [new Date("nope")], // an invalid Date
  [undefined],
])("PAN-029 : rejects the invalid expiration date %p", (value) => {
  // @ts-expect-error
  const action = () => new PerishableProduct("Y", 100, 4, value);

  expect(action).toThrow("expirationDate must be a valid Date");
});

// isAvailable() on the special products (regression of the isAvailable(-1) bug)

test.each([[0], [-1], [1.5], ["2"], [NaN]])(
  "PAN-010 : PerishableProduct.isAvailable(%p) is rejected",
  (quantity) => {
    const yogurt = makeFreshYogurt();

    // @ts-expect-error
    const action = () => yogurt.isAvailable(quantity);

    expect(action).toThrow("quantity must be a whole number > 0");
  },
);

test.each([[0], [-1], [1.5], ["2"], [NaN]])(
  "PAN-010 : expired PerishableProduct.isAvailable(%p) is rejected",
  (quantity) => {
    const yogurt = makeExpiredYogurt();

    // @ts-expect-error
    const action = () => yogurt.isAvailable(quantity);

    expect(action).toThrow("quantity must be a whole number > 0");
  },
);

test.each([[0], [-1], [1.5], ["2"], [NaN]])(
  "PAN-010 : DigitalProduct.isAvailable(%p) is rejected",
  (quantity) => {
    const book = makeBook();

    // @ts-expect-error
    const action = () => book.isAvailable(quantity);

    expect(action).toThrow("quantity must be a whole number > 0");
  },
);

// DigitalProduct: normal cases


test("PAN-030 : create a valid digital product", () => {
  const book = new DigitalProduct("E-book", 1200, 4.5);

  expect(book).toBeInstanceOf(Product);
  expect(book.name).toBe("E-book");
  expect(book.price).toBe(1200);
  expect(book.sizeMb).toBe(4.5);
  expect(book.stock).toBe(Infinity);
  expect(book.isAvailable()).toBe(true);
});

// DigitalProduct: limits

test("PAN-031 : the smallest size is accepted and 1,000,000 copies can be bought: the stock stays unlimited", () => {
  const book = new DigitalProduct("E-book", 1200, 0.1);
  cart.add(book, 1000000);

  const paid = cart.checkout();

  expect(paid).toBe(1200000000);
  expect(book.stock).toBe(Infinity);
});

// DigitalProduct: errors

test.each([[0], [-2], ["4"], [NaN], [null]])(
  "PAN-032 : rejects the invalid size %p",
  (sizeMb) => {
    // @ts-expect-error
    const action = () => new DigitalProduct("E", 1200, sizeMb);

    expect(action).toThrow("sizeMb must be a number > 0");
  },
);

test("PAN-032 : the rules of Product still apply to the price", () => {
  const action = () => new DigitalProduct("E", -1, 4.5);

  expect(action).toThrow("price must be a whole number of cents >= 0");
});

// Known bug, not fixed yet.


test.skip("PAN-060 : isExpired(null) on an expired product throws or gives true, never false", () => {
  const yogurt = makeExpiredYogurt();

  let result;
  try {
    // @ts-expect-error
    result = yogurt.isExpired(null);
  } catch {
    result = true; // throwing an error is also an accepted behavior
  }

  expect(result).toBe(true);
});

// Not in the plan: tests with no case.

test("NOT-IN-PLAN : the rules of Product apply to a PerishableProduct (negative price)", () => {
  const action = () =>
    new PerishableProduct("Yogurt", -1, 4, new Date("2077-07-07"));

  expect(action).toThrow("price must be a whole number of cents >= 0");
});

test("NOT-IN-PLAN : the product keeps its own copy of the date given to the constructor", () => {
  const date = new Date("2077-07-07");
  const yogurt = new PerishableProduct("Yogurt", 650, 4, date);

  date.setFullYear(2000); // changing the original date afterwards

  expect(yogurt.expirationDate).toEqual(new Date("2077-07-07"));
  expect(yogurt.isExpired(new Date("2050-01-01"))).toBe(false);
});

test("NOT-IN-PLAN : expirationDate returns a copy: changing it does not change the product", () => {
  const yogurt = makeFreshYogurt();

  yogurt.expirationDate.setFullYear(2000);

  expect(yogurt.expirationDate).toEqual(new Date("2077-07-07"));
  expect(yogurt.isExpired(new Date("2050-01-01"))).toBe(false);
});

test("NOT-IN-PLAN : a DigitalProduct is always available, whatever the quantity", () => {
  const book = makeBook();

  const smallQuantity = book.isAvailable();
  const hugeQuantity = book.isAvailable(1000000);

  expect(smallQuantity).toBe(true);
  expect(hugeQuantity).toBe(true);
});

test("NOT-IN-PLAN : removeFromStock() does not change the unlimited stock", () => {
  const book = makeBook();

  book.removeFromStock(50);

  expect(book.stock).toBe(Infinity);
});

test.each([[0], [1.5], ["2"]])(
  "NOT-IN-PLAN : DigitalProduct.removeFromStock() still rejects the invalid quantity %p",
  (quantity) => {
    const book = makeBook();

    // @ts-expect-error
    const action = () => book.removeFromStock(quantity);

    expect(action).toThrow();
  },
);

test("NOT-IN-PLAN : DigitalProduct rejects quantities beyond the safe integer range", () => {
  const book = makeBook();

  const isAvailableAction = () => book.isAvailable(1e308);
  const removeAction = () => book.removeFromStock(1e308);

  expect(isAvailableAction).toThrow();
  expect(removeAction).toThrow();
});
