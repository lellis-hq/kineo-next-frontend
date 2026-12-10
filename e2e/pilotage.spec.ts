import { expect, test } from "@playwright/test";

test("lists the owner's postings and filters them", async ({ page }) => {
  await page.goto("/listings/mine");

  await expect(
    page.getByRole("heading", { level: 1, name: "Mes annonces" }),
  ).toBeVisible();

  const enCours = page.getByRole("button", { name: /^En cours/ });
  await enCours.click();

  await expect(enCours).toHaveAttribute("aria-pressed", "true");
  await expect(page).toHaveURL(/filter=RECRUITING/);
});
