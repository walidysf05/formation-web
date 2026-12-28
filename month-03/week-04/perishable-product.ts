// perishable-product.ts

import { Product } from './product.ts';

/**
 * A product with an expiration date (yogurt, bread...).
 * It IS a Product, with one extra rule: an expired product is not available.
 */
export class PerishableProduct extends Product {
  #expirationDate: Date;

  /**
   * @param {string} name
   * @param {number} price - Price in cents: integer >= 0.
   * @param {number} stock - Quantity in stock: integer >= 0.
   * @param {Date} expirationDate - Moment when the product expires.
   * @throws {Error} If one argument is invalid.
   */
  constructor(name: string, price: number, stock: number, expirationDate: Date) {
    super(name, price, stock); // Product validates name, price and stock
    if (
      !(expirationDate instanceof Date) ||
      Number.isNaN(expirationDate.getTime())
    ) {
      throw new Error("expirationDate must be a valid Date");
    }
    this.#expirationDate = new Date(expirationDate); // our own copy
  }

  get expirationDate() {
    return new Date(this.#expirationDate);
  }

  /**
   * @param {Date} [now=new Date()] - Passing a date makes testing easy.
   * @returns {boolean} `true` if the expiration date is passed.
   */
  isExpired(now: Date = new Date()): boolean {
    return now > this.#expirationDate;
  }

  /** Same as Product, but an expired product is never available.
   * @param {number} [quantity=1]
   * @returns {boolean}
   */
  override isAvailable(quantity: number = 1): boolean {
    return super.isAvailable(quantity) && !this.isExpired();
  }
}
