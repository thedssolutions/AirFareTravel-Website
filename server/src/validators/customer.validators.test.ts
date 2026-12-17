import assert from "node:assert/strict";
import test from "node:test";
import { coTravellerInputSchema, wishlistItemInputSchema } from "./customer.validators";

test("validates co-traveller and wishlist account records", () => {
  const traveller = coTravellerInputSchema.parse({
    fullName: "Asha Patel",
    relationship: "friend",
    dateOfBirth: "2000-01-01",
  });
  const wishlistItem = wishlistItemInputSchema.parse({
    category: "holiday",
    title: "Goa getaway",
    destination: "Goa",
    travelDate: null,
    notes: "",
  });

  assert.equal(traveller.fullName, "Asha Patel");
  assert.equal(wishlistItem.title, "Goa getaway");
});

test("rejects malformed dates and unknown customer record fields", () => {
  assert.throws(() => coTravellerInputSchema.parse({
    fullName: "Asha Patel",
    relationship: "friend",
    dateOfBirth: "not-a-date",
  }));
  assert.throws(() => wishlistItemInputSchema.parse({
    category: "holiday",
    title: "Goa getaway",
    isAdmin: true,
  }));
});
