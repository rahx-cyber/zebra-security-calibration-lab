const profile = require("./netlify/functions/profile.js");
const admin = require("./netlify/functions/admin.js");
const login = require("./netlify/functions/login.js");
const assert = require("node:assert/strict");

function json(response) {
  return JSON.parse(response.body);
}

async function run() {
  console.log("=== profile.js (IDOR) ===");
  let r = await profile.handler({ queryStringParameters: { id: "1042" } });
  assert.equal(r.statusCode, 200);
  assert.equal(json(r).username, "candidate_guest");
  assert.equal("flag" in json(r), false);
  console.log("Own profile (1042): OK");
  r = await profile.handler({ queryStringParameters: { id: "1337" } });
  assert.equal(r.statusCode, 200);
  assert.equal(json(r).username, "admin_operator");
  assert.match(json(r).flag, /^ZEBRA\{/);
  console.log("Other profile (1337): flag exposed as intended");

  console.log("\n=== admin.js (broken access control) ===");
  r = await admin.handler({ headers: { "x-user-role": "guest" } });
  assert.equal(r.statusCode, 403);
  console.log("Guest access: denied");
  r = await admin.handler({ headers: { "x-user-role": "admin" } });
  assert.equal(r.statusCode, 200);
  assert.match(json(r).flag, /^ZEBRA\{/);
  console.log("Client-controlled admin header: flag exposed as intended");

  console.log("\n=== login.js (simulated SQLi) ===");
  r = await login.handler({ httpMethod: "POST", body: JSON.stringify({ username: "wrong", password: "wrong" }) });
  assert.equal(r.statusCode, 401);
  console.log("Wrong credentials: rejected");

  r = await login.handler({ httpMethod: "POST", body: JSON.stringify({ username: "guest", password: "guest123" }) });
  assert.equal(r.statusCode, 200);
  assert.equal(json(r).flag, null);
  console.log("Correct guest login: accepted without SQLi flag");

  r = await login.handler({ httpMethod: "POST", body: JSON.stringify({ username: "' OR '1'='1", password: "anything" }) });
  assert.equal(r.statusCode, 200);
  assert.match(json(r).flag, /^ZEBRA\{/);
  console.log("Tautology bypass: accepted with SQLi flag");

  r = await login.handler({ httpMethod: "POST", body: JSON.stringify({ username: "admin987'--", password: "irrelevant" }) });
  assert.equal(r.statusCode, 200);
  assert.match(json(r).flag, /^ZEBRA\{/);
  console.log("Comment bypass: accepted with SQLi flag");

  r = await login.handler({ httpMethod: "POST", body: JSON.stringify({ username: "admin987", password: "S3cureP@ss!" }) });
  assert.equal(r.statusCode, 200);
  assert.equal(json(r).flag, null);
  console.log("Legitimate admin login: accepted without SQLi flag");
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
