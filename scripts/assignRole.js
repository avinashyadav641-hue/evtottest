const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  // 1. Find the user
  const user = await prisma.user.findUnique({
    where: { email: "admin@test.com" }
  });

  if (!user) {
    throw new Error("User not found");
  }

  // 2. Find the role
  const role = await prisma.role.findUnique({
    where: { name: "admin" }
  });

  if (!role) {
    throw new Error("Role not found");
  }

  // 3. Assign role to user
  await prisma.userRole.create({
    data: {
      userId: user.id,
      roleId: role.id
    }
  });

  console.log("User assigned to admin role");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
