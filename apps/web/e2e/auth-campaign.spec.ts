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
    await page.getByLabel("Role", { exact: true }).selectOption("npc");
    await page.getByLabel("Current HP").fill("18");
    await page.getByLabel("Max HP").fill("24");
    await page.getByLabel("AC").fill("15");
    await page.getByLabel("Conditions").selectOption(["poisoned"]);
    await page.getByLabel("Prep status").selectOption("ready");
    await page.getByRole("button", { name: "Create entity" }).click();

    await expect(page.getByRole("heading", { name: "Captain Vale" })).toBeVisible();
    await expect(page.getByLabel("Current HP")).toHaveValue("18");
    await expect(page.getByLabel("Conditions")).toHaveValues(["poisoned"]);

    const hpField = page.locator(".entity-quick-field").filter({ hasText: "Current HP" });
    await hpField.getByLabel("Current HP").fill("9");
    await hpField.getByRole("button", { name: "Save" }).click();
    await expect(page.getByLabel("Current HP")).toHaveValue("9");

    const conditionsField = page.locator(".entity-quick-field").filter({ hasText: "Conditions" });
    await conditionsField.getByLabel("Conditions").selectOption(["prone"]);
    await conditionsField.getByRole("button", { name: "Save" }).click();
    await expect(page.getByLabel("Conditions")).toHaveValues(["prone"]);

    await page.getByRole("link", { name: "E2E Harbor" }).click();
    await expect(page.getByRole("link", { name: /Captain Vale/ })).toContainText("HP 9/24");
    await expect(page.getByRole("link", { name: /Captain Vale/ })).toContainText("Prone");

    await page.getByRole("link", { name: "Sessions" }).click();
    await expect(page.getByRole("heading", { name: "Session cockpit" })).toBeVisible();
    await page.getByLabel("Title").fill("Session 12");
    await page.getByLabel("Summary").fill("Open the ash gate and survive the ambush.");
    await page.getByRole("button", { name: "Create session" }).click();

    await expect(page.getByRole("heading", { name: "Session 12" })).toBeVisible();
    await page.getByLabel("Scene type").selectOption("combat");
    await page.getByPlaceholder("New scene title...").fill("The Ash Gate Opens");
    await page.getByRole("button", { name: "Add scene" }).click();
    await expect(page.locator(".scene-prep-row").filter({ hasText: "The Ash Gate Opens" })).toBeVisible();

    const sceneReferenceForm = page.locator(".scene-reference-form");
    await sceneReferenceForm.locator("select").selectOption({ label: "Captain Vale (Character)" });
    await sceneReferenceForm.getByRole("button", { name: "Attach" }).click();
    await expect(
      page.locator(".scene-reference-chips .chip").filter({ hasText: "Captain Vale" }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Create blank encounter" }).click();
    await page.getByRole("link", { name: "Open encounter" }).click();
    await expect(page.getByRole("heading", { name: "The Ash Gate Opens Encounter" })).toBeVisible();

    const addLibraryCombatant = page.locator("form.encounter-add-card").filter({ hasText: "Add from library" });
    await addLibraryCombatant.locator("select[name='entityId']").selectOption({ label: "Captain Vale (Character)" });
    await addLibraryCombatant.getByLabel("Flip on combat-ready if needed").check();
    await addLibraryCombatant.locator("input[name='initiativeModifier']").fill("4");
    await addLibraryCombatant.getByRole("button", { name: "Add combatant" }).click();
    await expect(page.locator(".encounter-combatant-row").filter({ hasText: "Captain Vale" })).toBeVisible();

    const quickCreateCombatant = page.locator("form.encounter-add-card").filter({ hasText: "Quick-create draft" });
    await quickCreateCombatant.locator("input[name='title']").fill("Ash Gate Guard");
    await quickCreateCombatant.locator("input[name='hp']").fill("7");
    await quickCreateCombatant.locator("input[name='maxHp']").fill("7");
    await quickCreateCombatant.locator("input[name='armorClass']").fill("13");
    await quickCreateCombatant.getByRole("button", { name: "Create draft" }).click();
    await expect(page.locator(".encounter-combatant-row").filter({ hasText: "Ash Gate Guard" })).toBeVisible();

    await page.getByLabel("Dice notation").fill("1d20+4");
    await page.getByRole("button", { name: "Roll" }).click();
    await expect(page.locator(".dice-roll").first()).toContainText("1d20+4");

    const captainRunRow = page.locator(".encounter-combatant-row").filter({ hasText: "Captain Vale" });
    await captainRunRow.locator("input[name='delta']").fill("-1");
    await captainRunRow.getByRole("button", { name: "Apply" }).click();
    await captainRunRow.locator("select[name='condition']").selectOption("Poisoned");
    await captainRunRow.getByRole("button", { name: "Condition" }).click();

    await page.getByRole("link", { name: "E2E Harbor" }).click();
    await expect(page.getByRole("link", { name: /Captain Vale/ })).toContainText("HP 9/24");
    await expect(page.getByRole("link", { name: /Captain Vale/ })).toContainText("Prone");
    await page.getByRole("link", { name: /Captain Vale/ }).click();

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
