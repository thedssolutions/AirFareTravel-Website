import assert from "node:assert/strict";
import test from "node:test";
import { saveContentCardImageSchema } from "./content.validators";

test("card image saves require a valid web URL and card identifiers", () => {
  const valid = {
    sectionId: "hotel-destinations",
    cardId: "singapore",
    imageUrl: "https://res.cloudinary.com/example/image/upload/singapore.jpg",
  };
  assert.equal(saveContentCardImageSchema.safeParse(valid).success, true);
  assert.equal(saveContentCardImageSchema.safeParse({ ...valid, imageUrl: "javascript:alert(1)" }).success, false);
  assert.equal(saveContentCardImageSchema.safeParse({ ...valid, cardId: "" }).success, false);
});
