import assert from "node:assert/strict";
import { test } from "node:test";
import { withSequentialOrder } from "./homepage-helpers.ts";

test("withSequentialOrder renumbers sections by position", () => {
  const sections = [
    { id: "a", order: 9 },
    { id: "b", order: 2 },
  ].map((s) => ({ ...s, type: "CUSTOM", title: "", subtitle: "", description: "", imageUrl: "", backgroundImageUrl: "", buttons: [], cards: [], enabled: true }));
  const result = withSequentialOrder(sections as Parameters<typeof withSequentialOrder>[0]);
  assert.deepEqual(result.map((s) => [s.id, s.order]), [["a", 1], ["b", 2]]);
});
