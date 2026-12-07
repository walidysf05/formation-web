import { Product } from "../week-01/product.js";

test("toString() contains 29,90", () => {
  const product = new Product("Keyboard", 2990, 5);
  expect(product.toString().includes("29,90")).toBe(true);
});