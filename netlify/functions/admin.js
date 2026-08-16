// Deliberately vulnerable: trusts a client-supplied header to decide access,
// instead of checking a real server-side session/role.

exports.handler = async (event) => {
  const role = event.headers["x-user-role"] || event.headers["X-User-Role"] || "guest";

  if (role.toLowerCase() !== "admin") {
    return {
      statusCode: 403,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: "Access denied. Admins only." }),
    };
  }

  return {
    statusCode: 200,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: "Welcome, admin.",
      flag: "ZEBRA{cl13nt_c0ntr0ll3d_r0l3_h34d3r}",
    }),
  };
};
