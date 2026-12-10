import { expect, test } from "@playwright/test";

test("shortlists and reopens a candidate", async ({ page }) => {
  await page.goto("/listings/mine");

  const offers = page.getByRole("button", { name: /candidature/ });
  await expect(offers.first()).toBeVisible();
  const offerCount = await offers.count();

  let found = false;
  for (let index = 0; index < Math.min(offerCount, 6); index += 1) {
    await offers.nth(index).click();
    await expect(
      page.getByRole("heading", { name: "Candidatures reçues" }),
    ).toBeVisible();
    found = await page
      .getByRole("button", { name: "Retenir" })
      .first()
      .waitFor({ state: "visible", timeout: 2000 })
      .then(() => true)
      .catch(() => false);
    if (found) break;
  }
  expect(found).toBe(true);

  await page.getByRole("button", { name: "Retenir" }).first().click();

  const reopen = page
    .getByRole("button", { name: "Remettre en attente" })
    .first();
  await expect(reopen).toBeVisible();
  await reopen.click();

  await expect(
    page.getByRole("button", { name: "Retenir" }).first(),
  ).toBeVisible();
});
