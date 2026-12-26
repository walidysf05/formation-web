// product.test.ts

// Every test follows the three-step method :
// Arrange (create the objects) => Act (call the method) => Assert (expect)

import { Product } from './product.ts';

// Product: normal cases

test("PAN-001 : create a valid product", () => {
  const product = new Product("Keyboard", 2990, 5);

  const { name, price, stock } = product;

  expect(name).toBe("Keyboard");
  expect(price).toBe(2990);
  expect(stock).toBe(5);
});

test("PAN-009 : fromObject() creates a real Product and ignores the other properties", () => {
  const data = { name: "Mouse", price: 1550, stock: 3, color: "red" };

  const product = Product.fromObject(data);

  expect(product).toBeInstanceOf(Product);
  expect(product.name).toBe("Mouse");
  expect(product.price).toBe(1550);
  expect(product.stock).toBe(3);
  // @ts-expect-error
  expect(product.color).toBeUndefined();
});

test("PAN-009 : fromObject() without stock sets the stock to 0", () => {
  const data = { name: "Mouse", price: 1550 };

  // @ts-expect-error
  const product = Product.fromObject(data);

  expect(product.stock).toBe(0);
});

// Product: limits

test.each([
  [0, "free product, not confused with a missing value"],
  [1, "smallest paid price"],
])("PAN-002 : accepts the boundary price %i (%s)", (price) => {
  const product = new Product("A", price, 1);

  const result = product.price;

  expect(result).toBe(price);
});

test("PAN-005 : missing stock defaults to 0 (out of stock)", () => {
  const product = new Product("Mouse", 500);

  const stock = product.stock;
  const available = product.isAvailable();

  expect(stock).toBe(0);
  expect(available).toBe(false);
});

test.each([
  [0, false],
  [1, true],
])("PAN-006 : a stock of %i gives isAvailable() = %p", (stock, expected) => {
  const product = new Product("A", 100, stock);

  const available = product.isAvailable();

  expect(available).toBe(expected);
});

// Product: errors

test("PAN-003 : rejects a negative price", () => {
  const action = () => new Product("A", -1);

  expect(action).toThrow("price must be a whole number of cents >= 0");
});

test.each([
  [29.9],
  ["2990"],
  [NaN],
  [null],
  [undefined], 
  [Infinity],
])("PAN-004 : rejects a price that is not a whole number or has the wrong type (%p)", (price) => {
  // @ts-expect-error
  const action = () => new Product("A", price);

  expect(action).toThrow("price must be a whole number of cents >= 0");
});

test.each([
  [-1],
  [1.5],
  ["3"],
  [NaN],
  [null], // undefined is accepted (it becomes 0, see PAN-005), null is rejected
  [Infinity],
])("PAN-007 : rejects the invalid stock %p", (stock) => {
  // @ts-expect-error
  const action = () => new Product("A", 100, stock);

  expect(action).toThrow("stock must be a whole number >= 0");
});

test.each([
  [""],
  ["   "],
  [42],
  [undefined],
])("PAN-008 : rejects the invalid name %p", (name) => {
  const action = () => new Product(name as string, 100);

  expect(action).toThrow("name must be a non-empty string");
});

test.each([
  [0],
  [-1],
  [1.5],
  ["2"],
  [NaN],
])("PAN-010 : isAvailable() rejects the invalid quantity %p (regression of the isAvailable(-1) bug)", (quantity) => {
  const product = new Product("A", 100, 5);

  // @ts-expect-error
  const action = () => product.isAvailable(quantity);

  expect(action).toThrow("quantity must be a whole number > 0");
});

// Tester traps 

test("PAN-023 : 0.1 + 0.2 gives 0.30000000000000004, not 0.3", () => {
  const a = 0.1;
  const b = 0.2;

  const sum = a + b;

  expect(sum).toBe(0.30000000000000004);
  expect(sum).not.toBe(0.3);
});

test("PAN-023 : with whole cents, 10 + 20 gives exactly 30", () => {
  const a = new Product("A", 10, 1);
  const b = new Product("B", 20, 1);

  const sum = a.price + b.price;

  expect(sum).toBe(30);
});

test("PAN-023 : the decimal price 0.1 is rejected", () => {
  const action = () => new Product("A", 0.1);

  expect(action).toThrow("price must be a whole number of cents >= 0");
});

// Known bugs, not fixed yet . The expected result is the one of a robust
// library, so these tests fail today. Replace test.skip with test once the Issue is fixed.

test.skip("PAN-058 : a -0 price is rejected or normalized to 0, never displayed as '-0,00 €'", () => {
  const create = () => String(new Product("Free", -0, 1));

  let text;
  try {
    text = create();
  } catch {
    text = "rejected"; // rejecting -0 is also an accepted behavior
  }

  expect(text).not.toContain("-0,00");
});

test.skip("PAN-059 : an invisible name (U+200B) is rejected like an empty name", () => {
  const action = () => new Product("\u200B", 100, 1);

  expect(action).toThrow("name must be a non-empty string");
});

// Not in the plan: tests from the previous version, with no case in the week 12 plan.
// The plan does not give their error messages, so toThrow() has no message.

test("NOT-IN-PLAN : the name is trimmed, also with fromObject()", () => {
  const direct = new Product("  Mouse  ", 100);
  // @ts-expect-error
  const fromObject = Product.fromObject({ name: "  Mouse  ", price: 100 });

  const names = [direct.name, fromObject.name];

  expect(names).toEqual(["Mouse", "Mouse"]);
});

test.each([
  [3, true],  // limit: exactly the stock
  [4, false], // limit: one more than the stock
])("NOT-IN-PLAN : isAvailable(%i) with a stock of 3 gives %p", (quantity, expected) => {
  const product = new Product("A", 100, 3);

  const result = product.isAvailable(quantity);

  expect(result).toBe(expected);
});

test("NOT-IN-PLAN : removeFromStock() throws if the stock is too low and changes nothing", () => {
  const product = new Product("A", 100, 2);

  const action = () => product.removeFromStock(3);

  expect(action).toThrow();
  expect(product.stock).toBe(2);
});

test.each([
  [0],
  [-1],
  [1.5],
  ["2"],
  [NaN],
])("NOT-IN-PLAN : removeFromStock() rejects the invalid quantity %p and changes nothing", (quantity) => {
  const product = new Product("A", 100, 5);

  // @ts-expect-error
  const action = () => product.removeFromStock(quantity);

  expect(action).toThrow();
  expect(product.stock).toBe(5);
});

// The space before "€" is a non-breaking space, so we only check "29,90".

test("NOT-IN-PLAN : toString() shows the name and the price", () => {
  const product = new Product("Keyboard", 2990, 5);

  const text = product.toString();

  expect(text.startsWith("Keyboard : ")).toBe(true);
  expect(text).toContain("29,90");
});

test.each([
  [undefined],
  [null],
  ["Keyboard"],
  [42],
])("NOT-IN-PLAN : fromObject() throws if it does not receive an object (%p)", (value) => {
  // @ts-expect-error
  const action = () => Product.fromObject(value);

  expect(action).toThrow();
});

test.each([
  [{ name: "", price: 100 }],
  [{ name: "A", price: -1 }],
  [{ name: "A", price: 29.9 }],
  [{ name: "A", price: "2990" }],
  [{ name: "A", price: 100, stock: -1 }],
  [{ name: "A", price: 100, stock: null }],
])("NOT-IN-PLAN : fromObject() has the same checks as the constructor (%j)", (data) => {
  // @ts-expect-error
  const action = () => Product.fromObject(data);

  expect(action).toThrow();
});

test("NOT-IN-PLAN : removeFromStock() says why it refuses", () => {
  const product = new Product("Keyboard", 2990, 1);
  let message = "";

  try {
    product.removeFromStock(2);
  } catch (e) {
    // e is unknown: check it is an Error before reading e.message
    if (e instanceof Error) {
      message = e.message;
    }
  }

  expect(message).toBe('not enough stock for "Keyboard"');
});