import { expect, test } from "@playwright/test";

test.describe("email auth, campaign setup, and entities", () => {
  test.skip(!process.env.DATABASE_URL, "DATABASE_URL is required for the auth smoke test.");

  test("creates a campaign entity graph with backlinks and unresolved links", async ({ page }) => {
    const stamp = Date.now();

    await page.goto("/sign-up");
    await page.getByLabel("Name").fill("Playwright GM");
    await page.getByLabel("Email").fill(`gm-${stamp}@realmory.test`);
    await page.getByLabel("Password").fill("realmory-password");
    await page.getByRole("button", { name: "Claim your table" }).click();

    await expect(page.getByRole("heading", { name: "Begin a new campaign." })).toBeVisible();

    await page.getByLabel("Workspace name").fill("E2E Table");
    await page.getByLabel("Campaign name").fill("E2E Harbor");
    await page.getByRole("button", { name: "Create campaign" }).click();

    await expect(page).toHaveURL(/\/campaigns\/.+/);
    await expect(page.getByRole("heading", { name: "E2E Harbor" })).toBeVisible();

    await page.getByRole("link", { name: "New entity" }).first().click();
    await page.getByLabel("Title").fill("Brass Gate");
    await page.getByLabel("Type").selectOption("location");
    await page.getByLabel("Summary").fill("A guarded threshold in the lower city.");
    await page.getByRole("button", { name: "Create entity" }).click();

    await expect(page.getByRole("heading", { name: "Brass Gate" })).toBeVisible();
    await page.getByRole("link", { name: "E2E Harbor" }).click();

    await page.getByRole("link", { name: "New entity" }).first().click();
    await page.getByLabel("Title").fill("Captain Vale");
    await page.getByLabel("Aliases").fill("The Captain");
    await page.getByLabel("Tags").fill("npc, harbor");
    await page.getByRole("button", { name: "Create entity" }).click();

    await expect(page.getByRole("heading", { name: "Captain Vale" })).toBeVisible();

    await page.getByRole("link", { name: "Edit" }).click();
    await page.getByLabel("Summary").fill("Meet her at [[Brass Gate]].");
    await page.getByLabel("Private DM notes").fill("She is hunting [[Missing Relic|the relic]].");
    await page.getByRole("button", { name: "Save entity" }).click();

    await expect(page.getByRole("heading", { name: "Captain Vale" })).toBeVisible();
    await expect(page.getByText("Missing Relic").first()).toBeVisible();
    await expect(page.getByText("unresolved from dmNotes")).toBeVisible();

    await page.getByRole("link", { name: /Brass Gate/ }).click();

    await expect(page.getByRole("heading", { name: "Brass Gate" })).toBeVisible();
    await expect(page.getByText("Captain Vale")).toBeVisible();
  });
});
