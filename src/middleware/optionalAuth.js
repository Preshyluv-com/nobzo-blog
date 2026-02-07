const jwt = require("jsonwebtoken");
const User = require("../models/user");

async function optionalAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const [type, token] = header.split(" ");

  if (type !== "Bearer" || !token) {
    return next();
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub).select("_id name email");
    if (user) req.user = user;
  } catch {
    // ignore invalid token for optional auth
  }

  return next();
}

module.exports = { optionalAuth };
