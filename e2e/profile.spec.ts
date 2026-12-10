import { expect, test } from "@playwright/test";

test("reads the profile and opens its editor", async ({ page }) => {
  await page.goto("/profile");

  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const edit = page.getByRole("button", { name: "Modifier le profil" });
  await expect.soft(edit).toBeVisible();

  await edit.click();
  await expect(page).toHaveURL(/\/profile\/edit/);
  await expect(
    page.getByRole("heading", { name: "Modifier le profil" }),
  ).toBeVisible();
});
