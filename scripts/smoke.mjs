import assert from "node:assert/strict";
import { setTimeout as delay } from "node:timers/promises";

const origin = new URL(process.argv[2] ?? "http://localhost:3100");

async function request(path) {
  return fetch(new URL(path, origin), {
    redirect: "manual",
    signal: AbortSignal.timeout(5_000),
  });
}

async function waitForServer() {
  const deadline = Date.now() + 30_000;
  while (true) {
    try {
      return await request("/");
    } catch (error) {
      if (Date.now() >= deadline) throw error;
      await delay(500);
    }
  }
}

const home = await waitForServer();
assert.equal(home.status, 200, "The landing page must render");
assert.match(await home.text(), /<h1\b/i, "The landing page must render a heading");
assert.equal(home.headers.get("cross-origin-opener-policy"), "same-origin");
assert.equal(home.headers.get("cross-origin-embedder-policy"), "credentialless");

const signIn = await request("/sign-in");
assert.equal(signIn.status, 200, "The sign-in page must render");
await signIn.body?.cancel();

const projects = await request("/chat/projects");
assert.equal(projects.status, 307, "Signed-out visitors must be redirected");
const location = projects.headers.get("location");
assert.ok(location, "The redirect must include a destination");
const destination = new URL(location, origin);
assert.equal(destination.pathname, "/sign-in");
assert.equal(destination.searchParams.get("redirect_url"), "/chat/projects");
await projects.body?.cancel();

console.log("Landing page, isolation headers, sign-in and protected-route redirect passed.");

