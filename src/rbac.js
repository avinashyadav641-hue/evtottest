const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function hasPermission(userId, action, resource) {
  const userRoles = await prisma.userRole.findMany({
    where: { userId },
    include: {
      role: {
        include: {
          rolePermissions: {
            include: {
              permission: true
            }
          }
        }
      }
    }
  });

  for (const ur of userRoles) {
    for (const rp of ur.role.rolePermissions) {
      if (
        rp.permission.action === action &&
        rp.permission.resource === resource
      ) {
        return true;
      }
    }
  }

  return false;
}

module.exports = { hasPermission };
