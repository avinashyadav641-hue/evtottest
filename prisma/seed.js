const { PrismaClient } = require("@prisma/client");


const prisma = new PrismaClient();

async function main() {
  // Create test users
  const adminUser = await prisma.user.upsert({
    where: { email: "admin@test.com" },
    update: {},
    create: {
      username: "admin",
      email: "admin@test.com",
    },
  });

  const viewerUser = await prisma.user.upsert({
    where: { email: "viewer@test.com" },
    update: {},
    create: {
      username: "viewer",
      email: "viewer@test.com",
    },
  });

  const permissions = [
    { action: "read", resource: "users" },
    { action: "write", resource: "users" },
    { action: "read", resource: "batteries" },
    { action: "write", resource: "batteries" },
  ];

  for (const p of permissions) {
    await prisma.permission.upsert({
      where: {
        action_resource: {
          action: p.action,
          resource: p.resource,
        },
      },
      update: {},
      create: p,
    });
  }

//   const adminRole = await prisma.role.upsert({
//     where: { name: "admin" },
//     update: {},
//     create: { name: "admin", description: "Full access" },
//   });

//   const viewerRole = await prisma.role.upsert({
//     where: { name: "viewer" },
//     update: {},
//     create: { name: "viewer", description: "Read-only access" },
//   });

const adminRole = await prisma.role.upsert({
  where: { name: "admin" },
  update: {},
  create: { name: "admin" },
});

const viewerRole = await prisma.role.upsert({
  where: { name: "viewer" },
  update: {},
  create: { name: "viewer" },
});

  const allPermissions = await prisma.permission.findMany();

  for (const perm of allPermissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: adminRole.id,
          permissionId: perm.id,
        },
      },
      update: {},
      create: {
        roleId: adminRole.id,
        permissionId: perm.id,
      },
    });
  }

  const readPermissions = allPermissions.filter(p => p.action === "read");

  for (const perm of readPermissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: viewerRole.id,
          permissionId: perm.id,
        },
      },
      update: {},
      create: {
        roleId: viewerRole.id,
        permissionId: perm.id,
      },
    });
  }

  // Assign admin role to admin user
  await prisma.userRole.upsert({
    where: {
      userId_roleId: {
        userId: adminUser.id,
        roleId: adminRole.id,
      },
    },
    update: {},
    create: {
      userId: adminUser.id,
      roleId: adminRole.id,
    },
  });

  // Assign viewer role to viewer user
  await prisma.userRole.upsert({
    where: {
      userId_roleId: {
        userId: viewerUser.id,
        roleId: viewerRole.id,
      },
    },
    update: {},
    create: {
      userId: viewerUser.id,
      roleId: viewerRole.id,
    },
  });

  console.log("Seed completed");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
