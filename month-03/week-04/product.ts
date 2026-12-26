// product.ts

import { formatEuro } from './money.ts';
import { assertPositiveInteger } from './validation.ts';

/**
 * A product for sale. The price (in cents) and the stock are private:
 * they are read through getters, and the stock can only be changed with
 * {@link Product#removeFromStock}.
 */
export class Product {
  /** @type {string} */
  #name: string;
  /** @type {number} Price in cents. */
  #price: number;
  /** @type {number} */
  #stock: number;

  /**
   * @param {string} name - Product name (non-empty string, surrounding spaces are trimmed).
   * @param {number} price - Price in cents: safe integer >= 0.
   * @param {number} [stock=0] - Quantity in stock: safe integer >= 0.
   * @throws {Error} If the name, the price or the stock is invalid.
   */
  constructor(name: string, price: number, stock: number = 0) {
    if (typeof name !== "string" || name.trim() === "") {
      throw new Error("name must be a non-empty string");
    }
    if (!Number.isSafeInteger(price) || price < 0) {
      throw new Error("price must be a whole number of cents >= 0");
    }
    if (!Number.isSafeInteger(stock) || stock < 0) {
      throw new Error("stock must be a whole number >= 0");
    }
    this.#name = name.trim();
    this.#price = price;
    this.#stock = stock;
  }

  /**
   * Creates a Product from a simple object. The checks are the ones of the
   * constructor: if a value is invalid, an error is thrown.
   * @example Product.fromObject({ name: "keyboard", price: 2990, stock: 5 })
   *
   * @param {{ name: string, price: number, stock: number }} data
   *  Other properties are ignored.
   * @throws {Error} If `data` is not an object, or a value is invalid.
   * @returns {Product}
   */
  static fromObject(data: { name: string; price: number; stock: number }): Product {
    if (typeof data !== "object" || data === null) {
      throw new Error("data must be an object like { name, price, stock }");
    }
    const { name, price, stock } = data;
    return new Product(name, price, stock);
  }

  /** @type {string} Product name (read-only). */
  get name() {
    return this.#name;
  }

  /** @type {number} Price in cents (read-only). */
  get price() {
    return this.#price;
  }

  /** @type {number} Quantity currently in stock (read-only). */
  get stock() {
    return this.#stock;
  }

  /**
   * Tells whether the stock is enough for a given quantity.
   *
   * @param {number} [quantity=1] - Wanted quantity: integer > 0.
   * @throws {Error} If the quantity is not an integer > 0.
   * @returns {boolean} `true` if `stock >= quantity`.
   */
  isAvailable(quantity: number = 1): boolean {
    assertPositiveInteger(quantity, "quantity");
    return this.#stock >= quantity;
  }

  /**
   * Removes a quantity from the stock.
   *
   * @param {number} quantity - Quantity to remove: integer > 0.
   * @throws {Error} If the quantity is invalid or the stock is too low
   *   (in that case the stock is left unchanged).
   * @returns {void}
   */
  removeFromStock(quantity: number): void {
    assertPositiveInteger(quantity, "quantity");
    if (!this.isAvailable(quantity)) {
      throw new Error(`not enough stock for "${this.#name}"`);
    }
    this.#stock -= quantity;
  }

  /**
   * @example new Product("Keyboard", 2990).toString() // "Keyboard : 29,90 €"
   * @returns {string} The name and the formatted price.
   */
  toString(): string {
    return `${this.#name} : ${formatEuro(this.#price)}`;
  }
}
