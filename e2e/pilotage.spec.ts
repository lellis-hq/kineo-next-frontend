import { expect, test } from "@playwright/test";

test("lists the owner's postings and filters them", async ({ page }) => {
  await page.goto("/listings/mine");

  await expect(page).toHaveTitle(/Kineo/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Mes annonces" }),
  ).toBeVisible();

  const enCours = page.getByRole("button", { name: /^En cours/ });
  await enCours.click();
  await expect.soft(enCours).toHaveAttribute("aria-pressed", "true");
  await expect.soft(page).toHaveURL(/filter=RECRUITING/);

  const pourvues = page.getByRole("button", { name: /^Pourvues/ });
  await pourvues.click();
  await expect(pourvues).toHaveAttribute("aria-pressed", "true");
  await expect.soft(page).toHaveURL(/filter=FILLED/);
  await expect.soft(enCours).toHaveAttribute("aria-pressed", "false");
});
