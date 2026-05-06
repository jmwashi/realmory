import { expect, test } from "@playwright/test";

test.describe("email auth and first campaign", () => {
  test.skip(!process.env.DATABASE_URL, "DATABASE_URL is required for the auth smoke test.");

  test("creates an account and lands in a campaign command view", async ({ page }) => {
    const stamp = Date.now();

    await page.goto("/sign-up");
    await page.getByLabel("Name").fill("Playwright GM");
    await page.getByLabel("Email").fill(`gm-${stamp}@realmory.test`);
    await page.getByLabel("Password").fill("realmory-password");
    await page.getByRole("button", { name: "Create account" }).click();

    await expect(page.getByRole("heading", { name: "Start your table memory." })).toBeVisible();

    await page.getByLabel("Workspace name").fill("E2E Table");
    await page.getByLabel("Campaign name").fill("E2E Harbor");
    await page.getByRole("button", { name: "Create campaign" }).click();

    await expect(page).toHaveURL(/\/campaigns\/.+/);
    await expect(page.getByRole("heading", { name: "E2E Harbor" })).toBeVisible();
  });
});
