// digital-product.ts

import { Product } from './product.ts';
import { assertPositiveInteger } from './validation.ts';

/**
 * A digital product (e-book...): copies never run out, so the stock is unlimited.
 */
export class DigitalProduct extends Product {
  /** @type {number} */
  #sizeMb: number;

  /**
   * @param {string} name
   * @param {number} price - Price in cents: integer >= 0.
   * @param {number} sizeMb - File size in MB: number > 0.
   * @throws {Error} If one argument is invalid.
   */
  constructor(name: string, price: number, sizeMb: number) {
    super(name, price, 0); // the parent stock is never used
    if (!Number.isFinite(sizeMb) || sizeMb <= 0) {
      throw new Error("sizeMb must be a number > 0");
    }
    this.#sizeMb = sizeMb;
  }

  /** @type {number} File size in MB (read-only). */
  get sizeMb() {
    return this.#sizeMb;
  }

  /** @type {number} Unlimited stock. */
  override get stock() {
    return Infinity;
  }

  /** Always `true`: there is always a copy left.
   * @param {number} [quantity=1] - Wanted quantity: integer > 0.
   * @throws {Error} If the quantity is not an integer > 0.
   * @returns {boolean}
   */
  override isAvailable(quantity: number = 1): boolean {
    assertPositiveInteger(quantity, "quantity");
    return true;
  }

  /**
   * Nothing to remove (unlimited stock), but the quantity is still validated.
   * @param {number} quantity - Integer > 0.
   * @throws {Error} If the quantity is invalid.
   * @returns {void}
   */
  override removeFromStock(quantity: number): void {
    assertPositiveInteger(quantity, "quantity");
  }
}
