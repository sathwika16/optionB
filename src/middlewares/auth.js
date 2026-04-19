const bcrypt = require("bcryptjs");
const { User } = require("../models");

function parseBasicAuthHeader(authHeader) {
  if (!authHeader || !authHeader.startsWith("Basic ")) {
    return null;
  }

  const encoded = authHeader.split(" ")[1];
  const decoded = Buffer.from(encoded, "base64").toString("utf8");
  const separatorIndex = decoded.indexOf(":");

  if (separatorIndex === -1) {
    return null;
  }

  const username = decoded.slice(0, separatorIndex);
  const password = decoded.slice(separatorIndex + 1);

  if (!username || !password) {
    return null;
  }

  return { username, password };
}

async function basicAuth(req, res, next) {
  try {
    const credentials = parseBasicAuthHeader(req.headers.authorization);
    if (!credentials) {
      return res.status(401).json({ error: "Missing or invalid Authorization header" });
    }

    const user = await User.findOne({ where: { username: credentials.username } });
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(credentials.password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    req.user = {
      id: user.id,
      username: user.username,
      role: user.role,
    };

    return next();
  } catch (error) {
    return next(error);
  }
}

module.exports = basicAuth;
