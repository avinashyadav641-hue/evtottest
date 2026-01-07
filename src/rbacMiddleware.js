const { hasPermission } = require("./rbac");

/**
 * Express middleware factory
 */
function requirePermission(action, resource) {
  return async (req, res, next) => {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: "Unauthenticated" });
    }

    const allowed = await hasPermission(userId, action, resource);

    if (!allowed) {
      return res.status(403).json({ error: "Forbidden" });
    }

    next();
  };
}

module.exports = { requirePermission };
