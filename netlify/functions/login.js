// This is a SIMULATED SQL injection challenge - there is no real database
// behind it (keeps this dependency-free and safely deployable as a static
// Netlify Function with zero native modules). It behaves like a classic
// vulnerable login query built via string concatenation:
//
//   SELECT * FROM users WHERE username='<input>' AND password='<input>'
//
// and is deliberately bypassable using the standard tautology payload
// ( ' OR '1'='1 ) or a comment-based payload ( admin'-- ), exactly like a
// real unsanitized query would be. This is intentional and documented in
// the admin-only answer key - not an oversight.

const USERS = [
  { username: "admin987", password: "S3cureP@ss!", role: "admin" },
  { username: "guest", password: "guest123", role: "guest" },
];

const SQLI_FLAG = "ZEBRA{51mul4t3d_5ql1_byp455}";

function detectBypass(username, password) {
  const tautology = /'\s*or\s*'?1'?\s*=\s*'?1/i;
  if (tautology.test(username) || tautology.test(password)) {
    return { bypass: true, type: "tautology" };
  }

  const commentTruncation = /^([^']*)'\s*(--|#)/;
  const match = username.match(commentTruncation);
  if (match) {
    return { bypass: true, type: "comment", extractedUsername: match[1] };
  }

  return { bypass: false };
}

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  let body;
  try {
    body = JSON.parse(event.body || "{}");
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: "Invalid request body." }) };
  }

  const username = body.username || "";
  const password = body.password || "";

  const result = detectBypass(username, password);

  let matchedUser = null;

  if (result.bypass && result.type === "tautology") {
    // Classic tautology bypass - "OR '1'='1" makes the WHERE clause always
    // true, so a real vulnerable query would return the first matching row.
    matchedUser = USERS[0];
  } else if (result.bypass && result.type === "comment") {
    // Comment-based truncation - everything after -- is ignored by the DB,
    // so the password check never actually runs.
    matchedUser = USERS.find((u) => u.username === result.extractedUsername) || null;
  } else {
    matchedUser = USERS.find((u) => u.username === username && u.password === password) || null;
  }

  if (!matchedUser) {
    return {
      statusCode: 401,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: "Invalid username or password." }),
    };
  }

  return {
    statusCode: 200,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: `Logged in as ${matchedUser.username} (${matchedUser.role}).`,
      // A normal login is not proof of a bypass. Only return the challenge
      // flag when the simulated vulnerable query condition was triggered.
      flag: result.bypass ? SQLI_FLAG : null,
    }),
  };
};
