const {
  safeEqualString,
  verifyPassword,
  createSessionToken,
  verifySessionRequest,
  setSessionCookie,
  clearSessionCookie,
  isSameOrigin,
  readJsonBody,
  sendJson,
} = require("./_lib/auth");

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

module.exports = async function handler(req, res) {
  if (req.method === "GET") {
    const session = verifySessionRequest(req);
    if (!session) {
      return sendJson(res, 200, { authenticated: false });
    }
    return sendJson(res, 200, {
      authenticated: true,
      username: session.username,
      expiresAt: session.exp,
    });
  }

  if (req.method !== "POST") {
    return sendJson(res, 405, { error: "Method not allowed." });
  }

  if (!isSameOrigin(req)) {
    return sendJson(res, 403, { error: "Invalid request origin." });
  }

  let body;
  try {
    body = await readJsonBody(req, 16 * 1024);
  } catch {
    return sendJson(res, 400, { error: "Invalid JSON payload." });
  }

  if (body.action === "logout") {
    clearSessionCookie(req, res);
    return sendJson(res, 200, { ok: true, authenticated: false });
  }

  if (body.action !== "login") {
    return sendJson(res, 400, { error: "Invalid action." });
  }

  const adminUser = process.env.ADMIN_USERNAME;
  const adminHash = process.env.ADMIN_PASSWORD_HASH;
  const sessionSecret = process.env.SESSION_SECRET;

  if (!adminUser || !adminHash || !sessionSecret || sessionSecret.length < 16) {
    return sendJson(res, 503, {
      error:
        "Admin environment variables are not configured on the server. See ADMIN-SETUP.md.",
    });
  }

  const username = typeof body.username === "string" ? body.username.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  const userOk = safeEqualString(username, adminUser);
  const passOk = verifyPassword(password, adminHash);

  if (!userOk || !passOk) {
    await sleep(600);
    return sendJson(res, 401, { error: "Invalid username or password." });
  }

  const token = createSessionToken(adminUser, sessionSecret);
  setSessionCookie(req, res, token);
  return sendJson(res, 200, { ok: true, authenticated: true, username: adminUser });
};
