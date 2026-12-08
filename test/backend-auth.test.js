import test from "node:test";
import assert from "node:assert/strict";
import {
  createSessionToken, hashPassword, setSessionCookie, verifyPassword, verifySessionToken,
} from "../server/auth.js";

test("password hashes are salted and verify only the matching password", async () => {
  const firstHash = await hashPassword("correct horse battery staple");
  const secondHash = await hashPassword("correct horse battery staple");

  assert.notEqual(firstHash, secondHash);
  assert.equal(await verifyPassword("correct horse battery staple", firstHash), true);
  assert.equal(await verifyPassword("incorrect password", firstHash), false);
  assert.equal(await verifyPassword("password", "invalid-hash"), false);
});

test("JWT sessions are signed and cookies are HttpOnly", () => {
  const previousSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = "test-secret-with-at-least-32-characters";
  try {
    const token = createSessionToken("user-id");
    assert.equal(verifySessionToken(token), "user-id");
    const signatureStart = token.lastIndexOf(".") + 1;
    const signature = token.slice(signatureStart);
    const tamperedSignature = `${signature.startsWith("A") ? "B" : "A"}${signature.slice(1)}`;
    const tamperedToken = `${token.slice(0, signatureStart)}${tamperedSignature}`;
    assert.throws(() => verifySessionToken(tamperedToken), { code: "UNAUTHENTICATED" });

    let cookie;
    setSessionCookie({ cookie: (name, value, options) => { cookie = { name, value, options }; } }, token);
    assert.equal(cookie.name, "pulseworks_session");
    assert.equal(cookie.options.httpOnly, true);
    assert.equal(cookie.options.sameSite, "lax");
    assert.equal(cookie.options.path, "/");
  } finally {
    if (previousSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previousSecret;
  }
});
