# Product pricing and markup rules

Implementation: `src/lib/pricing/markup.ts` (pure functions, no dependencies).
Tests: `npm test` (covers the calculator, CSV import/export and homepage helpers).

## Formula

```
Markup Amount = Original Price × Markup % / 100 + Fixed Amount
Final Price   = Original Price + Markup Amount
```

Both values are rounded half-up to 2 decimal places (paise). Rounding works in paise
to avoid floating-point drift (`1.005` rounds to `1.01`).

Example: ₹10,000 with 5% global markup → markup ₹500.00 → final ₹10,500.00.

## Tax basis

**Tax-inclusive** (selected). The original price includes tax, the markup percentage is
applied to that price, and the final selling price is also tax-inclusive.

Tax-exclusive pricing needs per-product tax rates and is planned for the backend phase.

## Priority

1. **Product markup**: if the product has its own markup (not "inherit"), it is used.
2. **Category markup**: if the product inherits and its category has a markup, it is used.
3. **Global markup**: used when neither of the above applies.

A product or category markup that exists but is **disabled** means *no markup*. It does
not fall through to a lower rule. This is the intended behaviour: a disabled override
must not silently pick up the global rate.

## Invariants

- The original price is never overwritten. Markup is computed on read.
- Markup is never applied twice: the calculator always starts from the original price.
- Invalid input (negative or non-finite price, markup above 1000%) throws `RangeError`.
