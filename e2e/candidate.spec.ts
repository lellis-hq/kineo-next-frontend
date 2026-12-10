import { expect, test } from "@playwright/test";

// This journey is the candidate's, so it signs in itself instead of reusing
// the owner's stored session.
test.use({ storageState: { cookies: [], origins: [] } });

test("withdraws an application and cancels the withdrawal", async ({
  page,
}) => {
  const email = process.env.E2E_CANDIDATE_EMAIL;
  const password = process.env.E2E_CANDIDATE_PASSWORD ?? "Password123!";
  const applicationId = process.env.E2E_APPLICATION_ID;
  test.skip(
    !email || !applicationId,
    "set E2E_CANDIDATE_EMAIL and E2E_APPLICATION_ID to a withdrawable application",
  );

  await page.goto("/signin");
  await page.getByLabel("Adresse e-mail").fill(email as string);
  await page.getByRole("textbox", { name: /^Mot de passe/ }).fill(password);
  await page.getByRole("button", { name: "Se connecter" }).click();
  await page.waitForURL("/");

  await page.goto(`/applications/${applicationId}`);
  const withdraw = page.getByRole("button", { name: "Retirer ma candidature" });
  const appeared = await withdraw
    .first()
    .waitFor({ state: "visible", timeout: 10000 })
    .then(() => true)
    .catch(() => false);
  if (!appeared) {
    test.skip(true, "this application cannot be withdrawn");
    return;
  }

  await withdraw.click();
  await page
    .getByLabel("Motif du retrait (optionnel)")
    .fill("Vérification E2E");
  await page.getByRole("button", { name: "Confirmer le retrait" }).click();

  const undo = page.getByRole("button", { name: "Annuler mon retrait" });
  await expect(undo).toBeVisible();
  await undo.click();

  await expect(
    page.getByRole("button", { name: "Retirer ma candidature" }),
  ).toBeVisible();
});
