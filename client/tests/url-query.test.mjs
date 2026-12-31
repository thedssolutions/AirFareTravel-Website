import assert from "node:assert/strict";
import test from "node:test";
import { buildFragmentUrl, decodeQueryValue, normalizeParameterLink } from "../src/lib/url-query.ts";

test("builds fragment URLs that round-trip prefilled values without query strings", () => {
  const cases = [
    ["/get-a-quote", { from: "Chennai", to: "Hyderabad" }],
    ["/cheap-holiday-deals", { q: "Northern Europe & Fjords" }],
    ["/visa-assistance-services", { destination: "Japan" }],
  ];

  for (const [path, params] of cases) {
    const href = buildFragmentUrl(path, params);
    const url = new URL(href, "https://example.test");
    const fragment = new URLSearchParams(url.hash.slice(1));

    assert.equal(url.pathname, path);
    assert.equal(url.search, "");
    assert.ok(!href.includes(" ") && !href.includes("%20"), href);
    for (const [key, value] of Object.entries(params)) {
      assert.equal(decodeQueryValue(fragment.get(key)), value);
    }
  }
});

test("moves searchable filters out of query strings while preserving their values", () => {
  const cases = [
    ["/contact-us?service=Hotels&destination=New%20York", "/contact-us"],
    ["/get-a-quote?from=Chennai&to=Hyderabad", "/get-a-quote#from=Chennai&to=Hyderabad"],
    ["/cheap-holiday-deals?q=Bali", "/cheap-holiday-deals#q=Bali"],
    ["/visa-assistance-services?destination=Japan", "/visa-assistance-services#destination=Japan"],
  ];

  for (const [legacy, normalized] of cases) {
    assert.equal(normalizeParameterLink(legacy), normalized);
  }
});

test("normalizes deprecated paths in internal links", () => {
  const cases = [
    ["/form-page?service=Hotels&destination=Jaipur", "/contact-us"],
    ["/form-page#service=Hotels&destination=Jaipur", "/contact-us"],
    ["/hotel-booking", "/cheap-hotel-deals"],
    ["/hotels", "/cheap-hotel-deals"],
  ];

  for (const [legacy, canonical] of cases) {
    assert.equal(normalizeParameterLink(legacy), canonical);
  }
});

test("removes contact-only query parameters while preserving unrelated parameters", () => {
  assert.equal(
    normalizeParameterLink("/contact-us?service=Hotels&destination=New%20York&utm_source=mailer"),
    "/contact-us?utm_source=mailer",
  );
});

test("leaves unrelated external links unchanged", () => {
  const link = "https://example.com/form-page?service=Flights";
  assert.equal(normalizeParameterLink(link), link);
});
