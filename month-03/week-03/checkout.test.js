// checkout.test.js

// The most important tests of the project are the ones where checkout() is refused
// (PAN-043, PAN-044, PAN-053, PAN-054): after the error, the cart AND the stocks
// must be exactly as before.

import { jest } from "@jest/globals";
import { Product } from "../week-01/product.js";
import { PerishableProduct } from "../week-01/perishable-product.js";
import { Cart } from "../week-01/cart.js";
import { PromoCode } from "../week-01/promo.js";

const makeKeyboard = (stock = 5) => new Product("Keyboard", 2990, stock);
const makeMouse = (stock = 5) => new Product("Mouse", 1550, stock);

let cart;

beforeEach(() => {
  cart = new Cart();
});

afterEach(() => {
  jest.useRealTimers();
});

// Checkout: normal cases

test("PAN-040 : checkout() returns the amount paid, lowers the stocks and empties the cart", () => {
  const keyboard = makeKeyboard(5);
  const pen = new Product("Pen", 500, 5);
  cart.add(keyboard, 2);
  cart.add(pen, 1);

  const paid = cart.checkout();

  expect(paid).toBe(6480);
  expect(keyboard.stock).toBe(3);
  expect(pen.stock).toBe(4);
  expect(cart.itemCount).toBe(0);
  expect(cart.lines.length).toBe(0);
  expect(cart.total).toBe(0);
});

test("PAN-041 : checkout() with a promo code returns the amount after the discount", () => {
  const keyboard = makeKeyboard(5);
  const mouse = makeMouse(5);
  cart.add(keyboard, 2);
  cart.add(mouse, 1);
  cart.applyCode(new PromoCode("A", 10));

  const paid = cart.checkout();

  expect(paid).toBe(6777);
  expect(keyboard.stock).toBe(3);
  expect(mouse.stock).toBe(4);
});

test("PAN-042 : checkout() of a free product returns 0 and lowers the stock", () => {
  const freebie = new Product("Freebie", 0, 3);
  cart.add(freebie, 1);

  const paid = cart.checkout();

  expect(paid).toBe(0);
  expect(freebie.stock).toBe(2);
});

test("PAN-042 : checkout() of an empty cart returns 0 without error", () => {
  const paid = cart.checkout();

  expect(paid).toBe(0);
  expect(cart.itemCount).toBe(0);
});

test("PAN-045 : a second checkout() returns 0 and does not lower the stock twice", () => {
  const keyboard = makeKeyboard(5);
  cart.add(keyboard, 2);

  const first = cart.checkout();
  const second = cart.checkout();

  expect(first).toBe(5980);
  expect(second).toBe(0);
  expect(keyboard.stock).toBe(3);
});

test("PAN-046 : the promo code is forgotten after the checkout", () => {
  cart.add(makeKeyboard(), 2);
  cart.add(makeMouse(), 1);
  cart.applyCode(new PromoCode("A", 10));
  cart.checkout();

  cart.add(makeKeyboard(), 1);

  expect(cart.totalToPay).toBe(2990); // full price, no discount
});

// A refused checkout() changes nothing (the most important tests of the project)

// Trap: the check fails in the middle. The first line is fine, the second one is not.
test("PAN-043 : a refused checkout() changes nothing: cart, promo code and stocks", () => {
  const keyboard = makeKeyboard(5);
  const mouse = makeMouse(3);
  cart.add(keyboard, 2); // this line is fine...
  cart.add(mouse, 3); // ...this one will become invalid
  cart.applyCode(new PromoCode("A", 10));
  mouse.removeFromStock(1); // someone else buys one: 2 left, 3 wanted

  const action = () => cart.checkout();
  expect(action).toThrow(); // the message is checked in PAN-044, here we check the state
  expect(keyboard.stock).toBe(5); // NOT lowered, even if its line was fine
  expect(mouse.stock).toBe(2);
  expect(cart.lines.length).toBe(2);
  expect(cart.itemCount).toBe(5);
  expect(cart.totalToPay).toBe(9567); // the promo code is kept: 10 % off 10630
});

test("PAN-044 : checkout() throws if the stock became too low after the add, and changes nothing", () => {
  const keyboard = makeKeyboard(3);
  cart.add(keyboard, 2);
  keyboard.removeFromStock(2); // the stock goes down to 1

  const action = () => cart.checkout();

  expect(action).toThrow('"Keyboard" is no longer available');
  expect(keyboard.stock).toBe(1); // never negative
  expect(cart.itemCount).toBe(2);
});

// Fake timers: the product expires between the add and the checkout, without waiting.
test("PAN-053 : a product that expires between the add and the checkout is refused, and nothing changes", () => {
  jest.useFakeTimers();
  jest.setSystemTime(new Date("2030-01-01T00:00:00.000Z"));
  const yogurt = new PerishableProduct(
    "Yogurt",
    120,
    5,
    new Date("2030-01-01T00:00:00.300Z"),
  );
  cart.add(yogurt, 2); // accepted: the yogurt expires 300 ms later
  jest.setSystemTime(new Date("2030-01-01T00:00:00.450Z")); // 450 ms later: expired

  const action = () => cart.checkout();

  expect(action).toThrow('"Yogurt" is no longer available');
  expect(yogurt.stock).toBe(5);
  expect(cart.itemCount).toBe(2);
});

test("PAN-054 : the same product in two carts: the second checkout() is refused and nothing changes", () => {
  const keyboard = makeKeyboard(5);
  const otherCart = new Cart();
  cart.add(keyboard, 5);
  otherCart.add(keyboard, 5); // accepted: each cart checks alone
  const paidByFirst = cart.checkout();

  const checkoutOfSecond = () => otherCart.checkout();

  expect(paidByFirst).toBe(14950);
  expect(checkoutOfSecond).toThrow('"Keyboard" is no longer available');
  expect(keyboard.stock).toBe(0);
  expect(otherCart.itemCount).toBe(5);
});

// Known bug, not fixed yet.

test("PAN-057 : add() refuses a product that cannot be removed from the stock, so checkout() cannot fail halfway", () => {
  const real = new Product("Real", 2990, 5);
  const fake = { name: "Fake", price: 100, isAvailable: () => true }; // no removeFromStock()
  cart.add(real, 2);

  const action = () => cart.add(fake, 1);

  expect(action).toThrow("product must be a valid product");
  expect(cart.itemCount).toBe(2);
  expect(real.stock).toBe(5);
});
