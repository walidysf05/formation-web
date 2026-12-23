import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  // Fausse réponse de l'API : la liste démarre vide
  await page.route("**/jsonplaceholder.typicode.com/**", (route) =>
    route.fulfill({ json: [] }),
  );
  await page.goto("/");
});

test("ajouter une tâche urgente", async ({ page }) => {
  await page.getByLabel("Titre de la tâche").fill("Apprendre Playwright");
  await page.getByLabel("Priorité").selectOption("urgent");
  await page.getByRole("button", { name: "Ajouter", exact: true }).click();

  const tache = page
    .getByRole("listitem")
    .filter({ hasText: "Apprendre Playwright" });
  await expect(tache).toBeVisible();
  await expect(tache).toContainText("Urgente");
  await expect(page.locator("#counter")).toHaveText("1 tâche restante");
});

test("cocher une tâche", async ({ page }) => {
  //Préparer
  await page.getByLabel("Titre de la tâche").fill("Réviser");
  await page.getByRole("button", { name: "Ajouter", exact: true }).click();

  //Agir
  await page.getByRole("checkbox", { name: "Réviser" }).check();

  //Vérifier
  await expect(page.locator("#counter")).toHaveText(
    "Toutes les tâches sont terminées.",
  );
  await page.getByRole("button", { name: "À faire" }).click();
  await expect(page.getByRole("listitem")).toHaveCount(0);
});

test("supprimer une tâche", async ({ page }) => {
  // Préparer
  await page.getByLabel("Titre de la tâche").fill("A supprimer");
  await page.getByRole("button", { name: "Ajouter", exact: true }).click();
  await expect(page.getByRole("listitem")).toHaveCount(1);

  // Agir
  await page.getByRole("button", { name: "Supprimer la tâche" }).click();

  // Vérifier
  await expect(page.getByRole("listitem")).toHaveCount(0);
  await expect(page.locator("#counter")).toHaveText(
    "Aucune tâche pour le moment.",
  );
});

test("sauvegarde localStorage", async ({ page }) => {
  // Préparer
  await page.getByLabel("Titre de la tâche").fill("A sauvegarder");
  await page.getByRole("button", { name: "Ajouter", exact: true }).click();
  await page.getByRole("checkbox", { name: "A sauvegarder" }).check();
  await expect(page.getByRole("listitem")).toHaveCount(1);

  // Agir
  await page.reload();

  // Vérifier
  await expect(page.getByRole("listitem")).toHaveCount(1);
  await expect(page.getByRole("listitem")).toContainText("A sauvegarder");
  await expect(page.getByRole("checkbox", { name: "A sauvegarder" })).toBeChecked();
  await expect(page.locator("#counter")).toHaveText("Toutes les tâches sont terminées.");
});
