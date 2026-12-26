// cart.test.ts

// A brand new cart is created before each test (beforeEach), so the tests are independent:
// if one fails, the others are not affected.

import { Product } from './product.ts';
import { Cart } from './cart.ts';
import type { CartLine } from './cart.ts';
import { PromoCode } from './promo.ts';
import { DigitalProduct } from './digital-product.ts';

const makeKeyboard = (stock = 5) => new Product("Keyboard", 2990, stock);
const makeMouse = (stock = 5) => new Product("Mouse", 1550, stock);

let cart: Cart;

beforeEach(() => {
  cart = new Cart();
});

// Adds 2 keyboards (5980) and 1 mouse (1550) : total = 7530
const fillCartWith7530 = () => {
  cart.add(makeKeyboard(), 2);
  cart.add(makeMouse(), 1);
};

// Cart: adding

test("PAN-011 : add a valid quantity", () => {
  const keyboard = makeKeyboard(5);

  cart.add(keyboard, 3);

  expect(cart.lines.length).toBe(1);
  expect(cart.itemCount).toBe(3);
  expect(keyboard.stock).toBe(5); // the cart does not reserve the stock
});

test.each([
  ["quantity 1", [1]],
  ["quantity omitted", []],
])("PAN-012 : add() with %s gives an itemCount of 1", (_label, args) => {
  const keyboard = makeKeyboard(5);

  cart.add(keyboard, ...args);

  expect(cart.itemCount).toBe(1);
});

test("PAN-013 : add exactly the whole stock", () => {
  const keyboard = makeKeyboard(5);

  cart.add(keyboard, 5);

  expect(cart.itemCount).toBe(5);
  expect(keyboard.stock).toBe(5);
});

test.each([
  [0],
  [-1],
  [1.5],
])("PAN-014 : add() rejects the quantity %p and changes nothing", (quantity) => {
  const keyboard = makeKeyboard(5);

  const action = () => cart.add(keyboard, quantity);

  expect(action).toThrow("quantity must be a whole number > 0");
  expect(cart.itemCount).toBe(0);
  expect(keyboard.stock).toBe(5);
});

test.each([
  ["2"],
  ["abc"],
  [NaN],
  [null],
  [Infinity],
])("PAN-015 : add() rejects the quantity %p (wrong type or not a number)", (quantity) => {
  const keyboard = makeKeyboard(5);

  // @ts-expect-error
  const action = () => cart.add(keyboard, quantity);

  expect(action).toThrow("quantity must be a whole number > 0");
  expect(cart.itemCount).toBe(0);
});

test("PAN-016 : refuse stock + 1 in a single add (another rule, another message)", () => {
  const keyboard = makeKeyboard(5);

  const action = () => cart.add(keyboard, 6);

  expect(action).toThrow('not enough stock for "Keyboard"');
  expect(cart.itemCount).toBe(0);
});

// Trap: two additions of the same product that exceed the stock together.
// The plan has one case with four steps; each step is its own test so the tests stay independent.

test("PAN-017 : a second add that exceeds the stock together (3 + 3 > 5) is refused", () => {
  const keyboard = makeKeyboard(5);
  cart.add(keyboard, 3);

  const action = () => cart.add(keyboard, 3);

  expect(action).toThrow('not enough stock for "Keyboard"');
  expect(cart.itemCount).toBe(3);
});

test("PAN-017 : a second add that reaches exactly the stock (3 + 2 = 5) is accepted", () => {
  const keyboard = makeKeyboard(5);
  cart.add(keyboard, 3);

  cart.add(keyboard, 2);

  expect(cart.itemCount).toBe(5);
  expect(cart.lines.length).toBe(1); // the same product adds up on one line
  expect(keyboard.stock).toBe(5);
});

test("PAN-017 : one more after the stock is reached is refused", () => {
  const keyboard = makeKeyboard(5);
  cart.add(keyboard, 3);
  cart.add(keyboard, 2);

  const action = () => cart.add(keyboard, 1);

  expect(action).toThrow("not enough stock");
  expect(cart.itemCount).toBe(5);
});

// Cart: removing and total

test("PAN-018 : remove a product that is in the cart", () => {
  const keyboard = makeKeyboard();
  const pen = new Product("Pen", 500, 5);
  cart.add(keyboard, 2);
  cart.add(pen, 1);

  cart.remove(keyboard);

  expect(cart.lines.length).toBe(1);
  expect(cart.lines[0].product).toBe(pen);
  expect(cart.itemCount).toBe(1);
  expect(cart.total).toBe(500);
  expect(keyboard.stock).toBe(5);
});

test("PAN-019 : remove() deletes the whole line (no partial removal)", () => {
  const keyboard = makeKeyboard();
  cart.add(keyboard, 5);

  // @ts-expect-error
  cart.remove(keyboard, 2); // the second argument does not exist

  expect(cart.lines.length).toBe(0); // not "3 left"
  expect(cart.itemCount).toBe(0);
  expect(cart.total).toBe(0);
  expect(keyboard.stock).toBe(5);
});

test("PAN-020 : remove() of a product that is not in the cart does nothing", () => {
  const cheap = new Product("Cheap", 100, 5);
  cart.add(cheap, 2);
  const neverAdded = makeMouse();

  const action = () => cart.remove(neverAdded);

  expect(action).not.toThrow();
  expect(cart.lines.length).toBe(1);
  expect(cart.total).toBe(200);
});

test("PAN-020 : remove() on an empty cart does nothing", () => {
  const neverAdded = makeMouse();

  const action = () => cart.remove(neverAdded);

  expect(action).not.toThrow();
  expect(cart.lines.length).toBe(0);
});

test("PAN-021 : total of several lines, in cents", () => {
  const keyboard = makeKeyboard();
  const pen = new Product("Pen", 500, 5);
  cart.add(keyboard, 2); // 5980
  cart.add(pen, 1);      // 500

  const { total, itemCount } = cart;

  expect(total).toBe(6480);
  expect(itemCount).toBe(3);
});

test("PAN-022 : total of an empty cart", () => {
  const { total, itemCount, lines } = cart;

  expect(total).toBe(0);
  expect(itemCount).toBe(0);
  expect(lines.length).toBe(0);
});

// Trap: 0.1 + 0.2. toBe is exact, toBeCloseTo accepts a tiny difference.

test("PAN-023 : 0.1 + 0.2 is not exactly 0.3 (toBe), but it is close to 0.3 (toBeCloseTo)", () => {
  const a = 0.1;
  const b = 0.2;

  const sum = a + b;

  expect(sum).toBe(0.30000000000000004); // the exact value
  expect(sum).not.toBe(0.3);             // toBe: the trap
  expect(sum).toBeCloseTo(0.3);          // toBeCloseTo: ignores the tiny difference
});

test("PAN-023 : with whole cents, the cart total is exactly 30 (10 + 20)", () => {
  const tenCents = new Product("A", 10, 1);
  const twentyCents = new Product("B", 20, 1);
  cart.add(tenCents);
  cart.add(twentyCents);

  const total = cart.total;

  expect(total).toBe(30); // exact: no need for toBeCloseTo
});

// Trap: the space before the euro symbol. We use Product.toString(), which shows the price.

test("PAN-024 : the space before the euro symbol is a non-breaking space (U+00A0)", () => {
  const keyboard = new Product("Keyboard", 2990, 5);
  const typedWithNormalSpace = "Keyboard : 29,90 €";

  const text = keyboard.toString();

  expect(text).toContain("29,90");                   // check the number, not the whole string
  expect(text.endsWith("\u00A0€")).toBe(true);       // non-breaking space before the euro symbol
  expect(text.endsWith(" €")).toBe(false);           // a normal space is NOT what we get
  expect(text).not.toBe(typedWithNormalSpace);
});

test.each([
  ["edit a line", (copy: CartLine[]) => { copy[0].quantity = 99; }],
  // @ts-expect-error
  ["push a line", (copy: CartLine[]) => { copy.push({}); }],
  ["empty the copy", (copy: CartLine[]) => { copy.length = 0; }],
])("PAN-025 : lines returns a copy: trying to %s does not change the cart", (label, change) => {
  const cheap = new Product("Cheap", 100, 5);
  cart.add(cheap, 2);
  const copy = cart.lines;

  change(copy);

  expect(cart.total).toBe(200);
  expect(cart.itemCount).toBe(2);
  expect(cart.lines.length).toBe(1);
});

// Digital products in the cart

test("PAN-031 : unlimited stock: 1,000,000 copies can be added and bought", () => {
  const book = new DigitalProduct("E-book", 1200, 0.1);
  cart.add(book, 1000000);

  const paid = cart.checkout();

  expect(paid).toBe(1200000000);
  expect(book.stock).toBe(Infinity);
});

// Promo codes in the cart

test("PAN-033 : create and apply a valid promo code", () => {
  const phone = new Product("Phone", 5000, 5);
  cart.add(phone, 2); // subtotal 10000
  const promo = PromoCode.fromText("BIENVENUE10");

  cart.applyCode(promo);

  expect(promo.code).toBe("BIENVENUE10");
  expect(promo.percent).toBe(10);
  expect(cart.total).toBe(10000);      // before the discount
  expect(cart.totalToPay).toBe(9000);  // after the discount
});

test("PAN-034 : a 100 % code makes the cart free", () => {
  const phone = new Product("Phone", 5000, 5);
  cart.add(phone, 2);
  const promo = new PromoCode("FREE", 100);

  cart.applyCode(promo);

  expect(cart.totalToPay).toBe(0);
  expect(cart.total).toBe(10000);
});

// Trap: promo code in lowercase with spaces, used in the cart.

test.each([
  ["  bienvenue10  ", 6777], // 10 % of 7530
  [" soldes 20 ", 6024],     // 20 % of 7530
])("PAN-036 : the code %j (lowercase, spaces) works in the cart: totalToPay is %i", (text, expected) => {
  fillCartWith7530();

  cart.applyCode(PromoCode.fromText(text));

  expect(cart.totalToPay).toBe(expected);
  expect(cart.total).toBe(7530);
});

test("PAN-036 : 'bienvenue' without the 10 is refused and the cart is left unchanged", () => {
  fillCartWith7530();

  const action = () => cart.applyCode(PromoCode.fromText("  bienvenue  "));

  expect(action).toThrow('unknown promo code "bienvenue"');
  expect(cart.totalToPay).toBe(7530); // no discount
});

test("PAN-037 : an unknown code is refused and the code already applied is kept", () => {
  const phone = new Product("Phone", 5000, 5);
  cart.add(phone, 2);
  cart.applyCode(PromoCode.fromText("BIENVENUE10"));

  const action = () => cart.applyCode(PromoCode.fromText("INCONNU2026"));

  expect(action).toThrow('unknown promo code "INCONNU2026"');
  expect(cart.totalToPay).toBe(9000);
  expect(cart.itemCount).toBe(2);
});

test("PAN-038 : the discount is rounded to the nearest cent in the cart", () => {
  const cable = new Product("Cable", 1999, 5);
  cart.add(cable, 1);

  cart.applyCode(new PromoCode("A", 10));

  expect(cart.totalToPay).toBe(1799); // 1799.1 rounded
});

test("PAN-039 : the second code replaces the first one (no stacking)", () => {
  fillCartWith7530();

  cart.applyCode(new PromoCode("A", 10));
  cart.applyCode(new PromoCode("B", 20));

  expect(cart.totalToPay).toBe(6024); // 20 % of 7530, not 5422
});

test("PAN-039 : applying the same code twice does not stack either", () => {
  fillCartWith7530();
  const promo = new PromoCode("A", 10);

  cart.applyCode(promo);
  cart.applyCode(promo);

  expect(cart.totalToPay).toBe(6777);
});

// Tougher cases

test("PAN-047 : an add that would make the total unsafe is refused, the total stays exact", () => {
  const expensive = new Product("A", Number.MAX_SAFE_INTEGER, 5);
  const cheap = new Product("B", 2, 5);
  cart.add(expensive);

  const action = () => cart.add(cheap);

  expect(action).toThrow("cart total exceeds the maximum safe integer in cents");
  expect(cart.total).toBe(Number.MAX_SAFE_INTEGER);
  expect(cart.lines.length).toBe(1);
});

test("PAN-048 : a gigantic quantity on an unlimited-stock product is refused", () => {
  const book = new DigitalProduct("E-book", 1200, 4.5);

  const action = () => cart.add(book, 1e308);

  expect(action).toThrow();
  expect(cart.itemCount).toBe(0);
  expect(cart.total).toBe(0); // never Infinity
});

test.each([
  [null],
  [undefined], // same as cart.add() with no argument
])("PAN-050 : add(%p) gives a clear error and leaves the cart unchanged", (value) => {
  cart.add(makeKeyboard(), 1);

  // @ts-expect-error
  const action = () => cart.add(value, 1);

  expect(action).toThrow("product must be a valid product");
  expect(cart.itemCount).toBe(1);
});

// Not in the plan: tests from the previous version


test("NOT-IN-PLAN : totalToPay equals total when there is no promo code", () => {
  fillCartWith7530();

  const { total, totalToPay } = cart;

  expect(totalToPay).toBe(7530);
  expect(totalToPay).toBe(total);
});

test.each([
  ["SOLDES20"],
  [undefined],
  [{ percent: 10, apply: () => 0 }],
])("NOT-IN-PLAN : applyCode() rejects %p and keeps the previous code", (notAPromoCode) => {
  fillCartWith7530();
  cart.applyCode(new PromoCode("A", 10));

  // @ts-expect-error
  const action = () => cart.applyCode(notAPromoCode);

  expect(action).toThrow("promoCode must be a PromoCode");
  expect(cart.totalToPay).toBe(6777);
});

test("NOT-IN-PLAN : add() rejects an object without isAvailable()", () => {
  const fake = { name: "Fake", price: 1 };

  // @ts-expect-error
  const action = () => cart.add(fake, 1);

  expect(action).toThrow("product must be a valid product");
  expect(cart.itemCount).toBe(0);
});

test("NOT-IN-PLAN : a refused add() leaves an existing line unchanged", () => {
  const keyboard = makeKeyboard(3);
  cart.add(keyboard, 2);

  const action = () => cart.add(keyboard, 5);

  expect(action).toThrow();
  expect(cart.lines[0].quantity).toBe(2);
  expect(cart.total).toBe(2 * 2990);
});

test("NOT-IN-PLAN : adding to a line cannot push its quantity past the maximum safe integer", () => {
  const freeBook = new DigitalProduct("Free e-book", 0, 1); // price 0, so the total stays exact
  cart.add(freeBook, Number.MAX_SAFE_INTEGER);

  const action = () => cart.add(freeBook, 1);

  expect(action).toThrow("cart quantity exceeds the maximum safe integer");
  expect(cart.itemCount).toBe(Number.MAX_SAFE_INTEGER);
});