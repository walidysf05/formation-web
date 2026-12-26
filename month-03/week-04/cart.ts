// cart.ts

import { assertPositiveInteger } from './validation.ts';
import { PromoCode } from './promo.ts';
import type { Product } from './product.ts';

export type CartLine = { product: Product; quantity: number };

/**
 * A shopping cart. Lines are private; `lines` returns a copy.
 * Adding to the cart does not lower the product's stock.
 */
export class Cart {
  /** @type {CartLine[]} */
  #lines: CartLine[] = [];

  /** @type {PromoCode | null} The promo code is use (only one at a time). */
  #promoCode: PromoCode | null = null;

  /**
   * Finds the line of a product (compared by object reference).
   * @param {Product} product
   * @returns {CartLine | undefined}
   */
  #findLine(product: Product): CartLine | undefined {
    return this.#lines.find((line) => line.product === product);
  }

  /**
   * Adds a product to the cart. If it is already there, the quantities add up.
   * The stock check includes what is already in the cart.
   *
   * @param {Product} product - The product to add.
   * @param {number} [quantity=1] - Quantity: integer > 0.
   * @throws {Error} If the quantity is invalid or the product is not available
   *   (the cart is left unchanged).
   * @returns {void}
   */
  add(product: Product, quantity: number = 1): void {
    if (
      product === null ||
      typeof product !== "object" ||
      typeof product.isAvailable !== "function" ||
      typeof product.removeFromStock !== "function" || 
      typeof product.name !== "string" ||
      !Number.isSafeInteger(product.price) ||
      product.price < 0
    ) {
      throw new Error("product must be a valid product");
    }
    assertPositiveInteger(quantity, "quantity");

    const line = this.#findLine(product);
    const alreadyInCart = line ? line.quantity : 0;
    const wantedQuantity = alreadyInCart + quantity;
    const projectedItemCount =
      this.#lines.reduce((sum, item) => sum + BigInt(item.quantity), 0n) +
      BigInt(quantity);

    if (
      !Number.isSafeInteger(wantedQuantity) ||
      projectedItemCount > BigInt(Number.MAX_SAFE_INTEGER)
    ) {
      throw new Error("cart quantity exceeds the maximum safe integer");
    }
    if (!product.isAvailable(wantedQuantity)) {
      throw new Error(`not enough stock for "${product.name}"`);
    }

    // Keep cart totals exact: Number cannot represent every integer above
    // Number.MAX_SAFE_INTEGER, so refuse an addition that would exceed it.
    const projectedTotal =
      this.#lines.reduce(
        (sum, item) => sum + BigInt(item.product.price) * BigInt(item.quantity),
        0n,
      ) +
      BigInt(product.price) * BigInt(quantity);

    if (projectedTotal > BigInt(Number.MAX_SAFE_INTEGER)) {
      throw new Error("cart total exceeds the maximum safe integer in cents");
    }

    if (line) {
      line.quantity = wantedQuantity;
    } else {
      this.#lines.push({ product, quantity });
    }
  }

  /**
   * Deletes the whole line of a product.
   * Does nothing if the product is not in the cart.
   *
   * @param {Product} product - The product to remove.
   * @returns {void}
   */
  remove(product: Product): void {
    this.#lines = this.#lines.filter((line) => line.product !== product);
  }

  /**
   * Empties the cart: the lines AND the promo code.
   * @returns {void}
   */
  clear(): void {
    this.#lines = [];
    this.#promoCode = null;
  }

  /**
   * Buys everything in the cart: removes the quantities from the stocks,
   * empties the cart and returns the amount paid.
   * All or nothing: if one product is no longer available, an error is thrown
   * and NOTHING changes (neither the cart, nor the promo code, nor the stocks).
   *
   * @throws {Error} If a product is no longer available in the wanted quantity.
   * @returns {number} The amount paid in cents (after the promo code).
   */
  checkout(): number {
    // 1. Check everything first: nothing is changed in this loop.
    for (const { product, quantity } of this.#lines) {
      if (!product.isAvailable(quantity)) {
        throw new Error(`"${product.name}" is no longer available`);
      }
    }

    // 2. Everything is fine: now we can change things.
    const paid = this.totalToPay; // before clear(), which forgets the promo code
    for (const { product, quantity } of this.#lines) {
      product.removeFromStock(quantity);
    }
    this.clear();
    return paid;
  }

  /**
   * Uses a promo code. Only one code at a time: a new code replaces the old one.
   *
   * @param {PromoCode} promoCode - The promo code to use.
   * @throws {Error} If `promoCode` is not a `PromoCode` (the old code is kept).
   * @returns {void}
   */
  applyCode(promoCode: PromoCode): void {
    if (!(promoCode instanceof PromoCode)) {
      throw new Error("promoCode must be a PromoCode");
    }
    this.#promoCode = promoCode;
  }

  /** @type {number} Total number of items (sum of the quantities). */
  get itemCount() {
    return this.#lines.reduce((sum, line) => sum + line.quantity, 0);
  }

  /** @type {number} Cart total in cents. */
  get total() {
    return this.#lines.reduce(
      (sum, line) => sum + line.product.price * line.quantity,
      0,
    );
  }

  /**
   * @type {number} Amount to pay in cents: the total after the promo code
   *  (the same as `total` if there is no code).
   */
  get totalToPay() {
    return this.#promoCode ? this.#promoCode.apply(this.total) : this.total;
  }

  /**
   * The cart lines. This is a copy: changing it does not change the cart.
   * @type {CartLine[]}
   */
  get lines(): CartLine[] {
    return this.#lines.map((line) => ({ ...line }));
  }
}
