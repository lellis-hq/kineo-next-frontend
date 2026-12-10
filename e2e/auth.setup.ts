import { expect, test as setup } from "@playwright/test";

const authFile = "e2e/.auth/user.json";

setup("authenticate", async ({ page }) => {
  const email = process.env.E2E_EMAIL ?? "alice.martin@medecin.fr";
  const password = process.env.E2E_PASSWORD ?? "Password123!";

  await page.goto("/signin");
  await page.getByLabel("Adresse e-mail").fill(email);
  await page.getByRole("textbox", { name: /^Mot de passe/ }).fill(password);
  await page.getByRole("button", { name: "Se connecter" }).click();

  await page.waitForURL("/");
  await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();

  await page.context().storageState({ path: authFile });
});
