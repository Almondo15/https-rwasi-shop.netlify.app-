/** Shipping rules shared by server and client (no server-only imports). */

export const FREE_SHIPPING_THRESHOLD_CENTS = 10000; // $100.00
export const SHIPPING_FLAT_CENTS = 500; // $5.00

export function shippingFor(subtotalCents: number): number {
  return subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS
    ? 0
    : SHIPPING_FLAT_CENTS;
}
