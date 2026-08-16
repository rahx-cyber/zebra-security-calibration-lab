// Deliberately vulnerable: returns ANY profile by id, with no check that the
// requester actually owns that id. This is the vulnerability - not a bug in
// this comment's existence. (Comment stripped from any candidate-facing view;
// this file is only ever executed server-side.)

const PROFILES = {
  1042: { id: 1042, username: "candidate_guest", role: "guest", bio: "Standard lab account." },
  1043: { id: 1043, username: "j.torres", role: "guest", bio: "Marketing team." },
  1337: {
    id: 1337,
    username: "admin_operator",
    role: "admin",
    bio: "Internal admin account.",
    flag: "ZEBRA{1d0r_pr0f1l3_3num3r4t10n}",
  },
};

exports.handler = async (event) => {
  const id = event.queryStringParameters && event.queryStringParameters.id;

  if (!id || !PROFILES[id]) {
    return {
      statusCode: 404,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: "No profile found for that id." }),
    };
  }

  return {
    statusCode: 200,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(PROFILES[id]),
  };
};
