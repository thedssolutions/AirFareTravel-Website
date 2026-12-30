import assert from "node:assert/strict";
import { once } from "node:events";
import type { AddressInfo } from "node:net";
import test from "node:test";
import { app } from "./app";
import { authCookieName, authCookieOptions } from "./middleware/auth";
import { MediaAsset } from "./models/MediaAsset";

test("uses separate auth cookies for customer and admin frontends", () => {
  assert.equal(authCookieName("customer"), "customerAccessToken");
  assert.equal(authCookieName("admin"), "staffAccessToken");
  assert.equal(authCookieName(undefined), "accessToken");
});

test("uses secure cross-site auth cookies in production", () => {
  const productionOptions = authCookieOptions(true);
  assert.equal(productionOptions.sameSite, "none");
  assert.equal(productionOptions.secure, true);
  assert.equal(productionOptions.httpOnly, true);

  const localOptions = authCookieOptions(false);
  assert.equal(localOptions.sameSite, "lax");
  assert.equal(localOptions.secure, false);
});

test("media asset optional unique indexes exclude null values", () => {
  const indexes = MediaAsset.schema.indexes();
  const fileNameIndex = indexes.find(([keys]) => keys.fileName === 1);
  const cloudinaryIndex = indexes.find(([keys]) => keys.cloudinaryPublicId === 1);

  assert.ok(fileNameIndex?.[1].unique);
  assert.deepEqual(fileNameIndex?.[1].partialFilterExpression, { fileName: { $type: "string" } });
  assert.ok(cloudinaryIndex?.[1].unique);
  assert.deepEqual(cloudinaryIndex?.[1].partialFilterExpression, { cloudinaryPublicId: { $type: "string" } });
});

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
        Origin: "http://localhost:3000",
        "Access-Control-Request-Method": "GET",
        "Access-Control-Request-Headers": "content-type",
      },
    });

    assert.equal(response.status, 204);
    assert.equal(response.headers.get("access-control-allow-origin"), "http://localhost:3000");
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
      "/api/v1/admin/payments",
      "/api/v1/admin/customers",
      "/api/v1/admin/content/header",
      "/api/v1/admin/blogs",
      "/api/v1/admin/media",
      "/api/v1/admin/blogs/bulk-visibility",
    ];
    const responses = await Promise.all(paths.map((path) =>
      fetch(`http://127.0.0.1:${address.port}${path}`),
    ));
    const cardImageResponse = await fetch(
      `http://127.0.0.1:${address.port}/api/v1/admin/content/page%3Acheap-hotel-deals/card-image`,
      {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          sectionId: "hotel-destinations",
          cardId: "singapore",
          imageUrl: "https://res.cloudinary.com/example/image/upload/singapore.jpg",
        }),
      },
    );

    assert.equal(responses.length, paths.length);
    assert.ok(responses.every((response) => response.status === 401));
    assert.equal(cardImageResponse.status, 401);
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

test("account data and device routes require an authenticated user", async () => {
  const server = app.listen(0, "127.0.0.1");

  try {
    await once(server, "listening");
    const address = server.address() as AddressInfo;
    const paths = [
      "/api/v1/auth/me/travellers",
      "/api/v1/auth/me/sessions",
      "/api/v1/auth/me/sessions/507f1f77bcf86cd799439011",
      "/api/v1/auth/me/sessions/revoke-others",
      "/api/v1/wishlist",
      "/api/v1/booking-requests/mine",
      "/api/v1/payments/options",
      "/api/v1/payments/payable-bookings",
    ];
    const responses = await Promise.all(paths.map((path) =>
      fetch(`http://127.0.0.1:${address.port}${path}`, {
        method: path.includes("/507f1f77") ? "DELETE" : path.endsWith("/revoke-others") ? "POST" : "GET",
      }),
    ));

    assert.ok(responses.every((response) => response.status === 401));
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

test("requires authentication before creating a payment attempt", async () => {
  const server = app.listen(0, "127.0.0.1");

  try {
    await once(server, "listening");
    const address = server.address() as AddressInfo;
    const response = await fetch(`http://127.0.0.1:${address.port}/api/v1/payments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        bookingRequestId: "507f1f77bcf86cd799439011",
        gateway: "paypal",
      }),
    });

    assert.equal(response.status, 401);
    const body = await response.json() as { ok: boolean; error: { code: string } };
    assert.equal(body.ok, false);
    assert.equal(body.error.code, "AUTHENTICATION_REQUIRED");
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

test("allows guest payment checkout without login and validates its amount", async () => {
  const server = app.listen(0, "127.0.0.1");

  try {
    await once(server, "listening");
    const address = server.address() as AddressInfo;
    const response = await fetch(`http://127.0.0.1:${address.port}/api/v1/payments/guest`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: 0,
        name: "Guest User",
        email: "guest@example.com",
        phone: "9876543210",
        gateway: "paypal",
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
