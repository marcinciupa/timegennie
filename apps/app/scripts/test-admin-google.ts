// Google sign-in in place of the panel's code (#T36) against a real Postgres: when it counts (lib/adminFactor.ts), what the
// session keeps of it (lib/auth.ts), and that a Google account joins only the account with its own address
// (lib/googleSignIn.ts). Nothing goes to Google. Refuses any database whose name lacks "test". Run, from apps/app, after
// npx prisma migrate reset --force --skip-seed against that database:
//   DATABASE_URL=postgresql://timegennie:timegennie_local@localhost:5493/timegennie_test npx tsx --tsconfig scripts/tsconfig.test.json scripts/test-admin-google.ts
import assert from "node:assert/strict";

assert.match(process.env.DATABASE_URL ?? "", /\/[^/?]*test[^/?]*(\?|$)/, "DATABASE_URL must point at a test database");
// read when the modules load, so set before the imports in main()
process.env.GOOGLE_CLIENT_ID = "test-client.apps.googleusercontent.com";
process.env.GOOGLE_CLIENT_SECRET = "test-secret";

const MIN = 60_000;
const HOUR = 60 * MIN;
// An ID token as next-auth keeps it with the account link. Only the claims matter here: next-auth checks the signature when the token comes from Google.
const idToken = (claims: Record<string, unknown>) => ["e30", Buffer.from(JSON.stringify(claims)).toString("base64url"), "sig"].join(".");

async function main() {
  const { prisma } = await import("../src/lib/prisma");
  const { confirmedAddressOf } = await import("../src/lib/googleSignIn");
  const { decide, googleCounts } = await import("../src/lib/adminFactor");
  const { authOptions } = await import("../src/lib/auth");

  const step = async (name: string, f: () => Promise<void> | void) => {
    await f();
    console.log("ok  ", name);
  };

  await step("Google counts only for @gmail.com, and only once Google sign-in is set up", () => {
    for (const a of ["kim@gmail.com", "Kim.Lee@GMAIL.com", "kim@googlemail.com", " kim@gmail.com "]) assert.equal(googleCounts(a), true, a);
    for (const a of ["kim@timegennie.app", "kim@gmail.com.example.com", "kim@sub.gmail.com", "kim@gmail.co", "gmail.com"]) assert.equal(googleCounts(a), false, a);
    const id = process.env.GOOGLE_CLIENT_ID;
    delete process.env.GOOGLE_CLIENT_ID;
    assert.equal(googleCounts("kim@gmail.com"), false);
    process.env.GOOGLE_CLIENT_ID = id;
  });

  const now = Date.now();
  type Input = Parameters<typeof decide>[0];
  // an admin who can use Google, signed in with Google a minute ago, on a server with ADMIN_2FA_REQUIRED=true
  const at = (f: Partial<Input>) => {
    const r = decide({ enrolled: false, google: true, viaGoogle: true, authAt: now - MIN, passAt: null, required: true, now, ...f });
    return { verified: r.verified, recent: r.recent, ask: r.ask };
  };

  await step("a Google sign-in opens the panel for 12 hours, and for 5 minutes sensitive actions need nothing more", () => {
    assert.deepEqual(at({}), { verified: true, recent: true, ask: null });
    assert.deepEqual(at({ authAt: now - 10 * MIN }), { verified: true, recent: false, ask: "google" });
    assert.deepEqual(at({ authAt: now - 11 * HOUR }), { verified: true, recent: false, ask: "google" });
    assert.equal(at({ authAt: now - 12 * HOUR - 1 }).verified, false);
  });

  await step("a link from email does not open it for an admin who can use Google, even without ADMIN_2FA_REQUIRED", () => {
    assert.deepEqual(at({ viaGoogle: false }), { verified: false, recent: false, ask: "google" });
    assert.equal(at({ viaGoogle: false, required: false }).verified, false);
  });

  await step("Google does not count where Google does not own the address", () => {
    assert.equal(at({ google: false }).verified, false);
    // no factor at all and ADMIN_2FA_REQUIRED off: open, as before
    assert.deepEqual(at({ google: false, required: false }), { verified: true, recent: false, ask: null });
  });

  await step("the code works as before, alone or next to Google", () => {
    const code = { google: false, viaGoogle: false, enrolled: true };
    assert.deepEqual(at({ ...code, passAt: now - MIN }), { verified: true, recent: true, ask: null });
    assert.deepEqual(at({ ...code, passAt: now - 10 * MIN }), { verified: true, recent: false, ask: "code" });
    assert.deepEqual(at({ ...code, passAt: null }), { verified: false, recent: false, ask: "code" });
    // both: Google opens the panel, and a sensitive action takes a code or a fresh Google sign-in
    assert.deepEqual(at({ enrolled: true, authAt: now - 10 * MIN }), { verified: true, recent: false, ask: "code" });
    assert.deepEqual(at({ enrolled: true }), { verified: true, recent: true, ask: null });
  });

  await step("the session notes Google only when Google confirmed this account's own address", async () => {
    const jwt = authOptions.callbacks?.jwt;
    assert.ok(jwt);
    type P = Parameters<typeof jwt>[0];
    const user = { id: "u1", email: "Kim@gmail.com" } as P["user"];
    const google = { provider: "google", type: "oauth", providerAccountId: "g1" } as P["account"];
    const email = { provider: "email", type: "email", providerAccountId: "kim@gmail.com" } as P["account"];
    const signIn = (account: P["account"], profile?: Record<string, unknown>) => jwt({ token: {}, user, account, profile } as P);
    const viaGoogle = await signIn(google, { email: "kim@gmail.com", email_verified: true });
    assert.equal(viaGoogle.viaGoogle, true);
    assert.equal((await signIn(google, { email: "someone@gmail.com", email_verified: true })).viaGoogle, false);
    assert.equal((await signIn(google, { email: "kim@gmail.com", email_verified: false })).viaGoogle, false);
    assert.equal((await signIn(email)).viaGoogle, false);
    // reading the session later keeps what the sign-in noted
    assert.equal((await jwt({ token: viaGoogle } as P)).viaGoogle, true);
  });

  await step("a Google account joins only the account with the same address, confirmed by Google, in the adapter lib/auth.ts uses", async () => {
    // The adapter the app signs in with, not one built here, so this fails if lib/auth.ts ever drops the guard.
    const adapter = authOptions.adapter;
    assert.ok(adapter, "lib/auth.ts gives next-auth an adapter");
    const stamp = Date.now();
    const kim = await prisma.user.create({ data: { email: `kim.${stamp}@gmail.com` } });
    const link = (sub: string, claims: Record<string, unknown> | null) =>
      adapter.linkAccount?.({ userId: kim.id, type: "oauth", provider: "google", providerAccountId: sub, ...(claims ? { id_token: idToken({ sub, ...claims }) } : {}) });
    // Someone holding Kim's session signs in with their own Google account: next-auth would give it to Kim's account.
    await assert.rejects(async () => link(`a${stamp}`, { email: `someone.${stamp}@gmail.com`, email_verified: true }), /another address/);
    await assert.rejects(async () => link(`b${stamp}`, { email: kim.email, email_verified: false }), /another address/);
    await assert.rejects(async () => link(`c${stamp}`, null), /another address/);
    assert.equal(await prisma.account.count({ where: { userId: kim.id } }), 0);
    await link(`d${stamp}`, { email: kim.email?.toUpperCase(), email_verified: true });
    assert.equal(await prisma.account.count({ where: { userId: kim.id, provider: "google" } }), 1);
    assert.equal(confirmedAddressOf("not.a-token"), null);
  });

  console.log("all passed");
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
