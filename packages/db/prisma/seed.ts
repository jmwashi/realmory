import { createWorkspaceWithCampaign, getPrismaClient } from "../src";

const prisma = getPrismaClient();

async function main() {
  const user = await prisma.user.upsert({
    create: {
      email: "dm@realmory.local",
      emailVerified: true,
      name: "Sample Game Master",
      updatedAt: new Date(),
    },
    update: {},
    where: {
      email: "dm@realmory.local",
    },
  });

  const existingMembership = await prisma.campaignMember.findFirst({
    where: {
      userId: user.id,
    },
  });

  if (existingMembership) {
    return;
  }

  await createWorkspaceWithCampaign({
    campaignName: "Harbor of Ash",
    ownerUserId: user.id,
    workspaceName: "Sample Realmory Table",
  });
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
