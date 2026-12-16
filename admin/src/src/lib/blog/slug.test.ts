import { test } from "node:test";
import assert from "node:assert/strict";
import { isValidSlug, slugify, uniqueSlug } from "./slug.ts";

test("slugify lowercases, strips punctuation and joins words with hyphens", () => {
  assert.equal(slugify("  Top 5 Goa Beaches — for a Long Weekend!  "), "top-5-goa-beaches-for-a-long-weekend");
});

test("slugify removes accents and collapses repeated separators", () => {
  assert.equal(slugify("Café  --  Déjà vu"), "cafe-deja-vu");
});

test("uniqueSlug keeps a free slug and suffixes taken ones", () => {
  assert.equal(uniqueSlug("goa-guide", ["other"]), "goa-guide");
  assert.equal(uniqueSlug("goa-guide", ["goa-guide"]), "goa-guide-2");
  assert.equal(uniqueSlug("goa-guide", ["goa-guide", "goa-guide-2"]), "goa-guide-3");
});

test("uniqueSlug uses the fallback when the base is empty", () => {
  assert.equal(uniqueSlug("", []), "post");
});

test("isValidSlug accepts only lowercase hyphenated slugs", () => {
  assert.equal(isValidSlug("goa-guide-2"), true);
  assert.equal(isValidSlug("Goa Guide"), false);
  assert.equal(isValidSlug("-goa"), false);
  assert.equal(isValidSlug("goa--guide"), false);
});
