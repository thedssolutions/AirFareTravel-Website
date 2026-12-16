import assert from "node:assert/strict";
import { once } from "node:events";
import type { AddressInfo } from "node:net";
import test from "node:test";
import { app } from "./app";

test("POST /api/v1/enquiries returns a structured 400 for invalid input", async () => {
  const server = app.listen(0, "127.0.0.1");

  try {
    await once(server, "listening");
    const address = server.address() as AddressInfo;
    const response = await fetch(`http://127.0.0.1:${address.port}/api/v1/enquiries`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "$where",
        subject: "Contact enquiry",
        fields: { name: "Traveller" },
      }),
    });
    assert.equal(response.status, 400);
    const body = await response.json() as { ok: boolean; error: { code: string } };
    assert.equal(body.ok, false);
    assert.equal(body.error.code, "VALIDATION_ERROR");
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

test("protects admin catalog routes and validates public search filters", async () => {
  const server = app.listen(0, "127.0.0.1");

  try {
    await once(server, "listening");
    const address = server.address() as AddressInfo;
    const adminResponse = await fetch(`http://127.0.0.1:${address.port}/api/v1/admin/catalog/flights`);
    const searchResponse = await fetch(`http://127.0.0.1:${address.port}/api/v1/flights/search?unknown=value`);

    assert.equal(adminResponse.status, 401);
    assert.equal(searchResponse.status, 400);
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

test("allows the local admin frontend through credentialed CORS", async () => {
  const server = app.listen(0, "127.0.0.1");

  try {
    await once(server, "listening");
    const address = server.address() as AddressInfo;
    const response = await fetch(`http://127.0.0.1:${address.port}/api/v1/auth/me`, {
      method: "OPTIONS",
      headers: {
        Origin: "http://localhost:3001",
        "Access-Control-Request-Method": "GET",
        "Access-Control-Request-Headers": "content-type",
      },
    });

    assert.equal(response.status, 204);
    assert.equal(response.headers.get("access-control-allow-origin"), "http://localhost:3001");
    assert.equal(response.headers.get("access-control-allow-credentials"), "true");
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

test("protects admin operations, CMS, blog, and media endpoints", async () => {
  const server = app.listen(0, "127.0.0.1");

  try {
    await once(server, "listening");
    const address = server.address() as AddressInfo;
    const paths = [
      "/api/v1/admin/dashboard",
      "/api/v1/admin/enquiries",
      "/api/v1/admin/customers",
      "/api/v1/admin/content/header",
      "/api/v1/admin/blogs",
      "/api/v1/admin/media",
      "/api/v1/admin/blogs/bulk-visibility",
    ];
    const responses = await Promise.all(paths.map((path) =>
      fetch(`http://127.0.0.1:${address.port}${path}`),
    ));

    assert.equal(responses.length, paths.length);
    assert.ok(responses.every((response) => response.status === 401));
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});
