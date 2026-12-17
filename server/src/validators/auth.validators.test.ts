import assert from "node:assert/strict";
import test from "node:test";
import { registerSchema, updateProfileSchema } from "./auth.validators";

test("normalizes emails and accepts customer signup details", () => {
  const result = registerSchema.safeParse({
    name: "Example Customer",
    email: "  TRAVELLER@example.com ",
    phone: "+1 555 010 0100",
    password: "A secure password",
  });

  assert.equal(result.success, true);
  if (result.success) assert.equal(result.data.email, "traveller@example.com");
});

test("rejects short passwords and phone values without enough digits", () => {
  const result = registerSchema.safeParse({
    name: "Example Customer",
    email: "traveller@example.com",
    phone: "+++++++",
    password: "short",
    role: "admin",
  });

  assert.equal(result.success, false);
});

test("validates and normalizes passport, PAN, and booking insurance preferences", () => {
  const result = updateProfileSchema.safeParse({
    name: "Example Customer",
    email: "traveller@example.com",
    phone: "+1 555 010 0100",
    passportNumber: "AB1234567",
    passportExpiryDate: "2030-10-10",
    passportIssuingCountry: "India",
    panCardNumber: "abcde1234f",
    insurancePreferences: {
      domesticHotel: true,
      domesticFlight: false,
      internationalHotel: true,
      internationalFlight: false,
    },
  });

  assert.equal(result.success, true);
  if (result.success) {
    assert.equal(result.data.panCardNumber, "ABCDE1234F");
    assert.equal(result.data.insurancePreferences?.domesticHotel, true);
  }
});

test("rejects invalid passport expiry dates and PAN numbers", () => {
  const result = updateProfileSchema.safeParse({
    name: "Example Customer",
    email: "traveller@example.com",
    phone: "+1 555 010 0100",
    passportExpiryDate: "2030-02-31",
    panCardNumber: "not-a-pan",
  });

  assert.equal(result.success, false);
});
