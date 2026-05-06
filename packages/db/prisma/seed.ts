import {
  createWorkspaceWithCampaign,
  ensureCoreEntityTypesForCampaign,
  getPrismaClient,
} from "../src";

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
    await ensureCoreEntityTypesForCampaign(existingMembership.campaignId);
    return;
  }

  const { campaign } = await createWorkspaceWithCampaign({
    campaignName: "Harbor of Ash",
    ownerUserId: user.id,
    workspaceName: "Sample Realmory Table",
  });
  await ensureCoreEntityTypesForCampaign(campaign.id);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
