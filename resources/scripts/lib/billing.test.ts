import { describe, expect, it } from 'vitest';
import { applyDiscount, discountPercent, priceFor, yearlySavings } from './billing';

const product = { price: 3000, yearlyPrice: 24000, discountPercent: 0 };

describe('product discounts', () => {
    it('leaves the price alone without a discount', () => {
        expect(priceFor(product, 'monthly')).toBe(3000);
        expect(priceFor(product, 'yearly')).toBe(24000);
    });

    it('applies the percentage to both cycles', () => {
        const discounted = { ...product, discountPercent: 20 };

        expect(priceFor(discounted, 'monthly')).toBe(2400);
        expect(priceFor(discounted, 'yearly')).toBe(19200);
    });

    it('clamps the discount to the range the panel accepts', () => {
        expect(discountPercent({ ...product, discountPercent: -5 })).toBe(0);
        expect(discountPercent({ ...product, discountPercent: 150 })).toBe(99);
        expect(applyDiscount({ ...product, discountPercent: 150 }, 1000)).toBe(10);
    });

    it('keeps the yearly savings percentage unchanged', () => {
        expect(yearlySavings({ ...product, discountPercent: 20 })).toBe(yearlySavings(product));
    });
});
