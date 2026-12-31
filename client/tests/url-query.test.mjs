import assert from "node:assert/strict";
import test from "node:test";
import { buildFragmentUrl, decodeQueryValue, normalizeParameterLink } from "../src/lib/url-query.ts";

test("builds fragment URLs that round-trip prefilled values without query strings", () => {
  const cases = [
    ["/form-page", { service: "Study Abroad", destination: "Delhi → Singapore" }],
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

test("moves legacy query links to fragments while preserving their values", () => {
  const cases = [
    ["/form-page?service=Study%20Abroad&destination=Delhi%20%E2%86%92%20Singapore", "/form-page#service=Study_Abroad&destination=Delhi-arrow-Singapore"],
    ["/get-a-quote?from=Chennai&to=Hyderabad", "/get-a-quote#from=Chennai&to=Hyderabad"],
    ["/cheap-holiday-deals?q=Bali", "/cheap-holiday-deals#q=Bali"],
    ["/visa-assistance-services?destination=Japan", "/visa-assistance-services#destination=Japan"],
  ];

  for (const [legacy, normalized] of cases) {
    assert.equal(normalizeParameterLink(legacy), normalized);
  }
});

test("leaves unrelated external links unchanged", () => {
  const link = "https://example.com/form-page?service=Flights";
  assert.equal(normalizeParameterLink(link), link);
});
