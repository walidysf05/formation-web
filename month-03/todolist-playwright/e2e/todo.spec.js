import { test, expect } from "@playwright/test";

async function ajouterTache(page, titre, priorite = "normal") {
  await page.getByLabel("Titre de la tâche").fill(titre);
  await page.getByLabel("Priorité").selectOption(priorite);
  await page.getByRole("button", { name: "Ajouter", exact: true }).click();
}

test.beforeEach(async ({ page }) => {
  // Fausse réponse de l'API : la liste démarre vide
  await page.route("**/jsonplaceholder.typicode.com/**", (route) =>
    route.fulfill({ json: [] }),
  );
  await page.goto("/");
});

test("ajouter une tâche urgente", async ({ page }) => {
  await ajouterTache(page, "Apprendre Playwright", "urgent");

  const tache = page
    .getByRole("listitem")
    .filter({ hasText: "Apprendre Playwright" });
  await expect(tache).toBeVisible();
  await expect(tache).toContainText("Urgente");
  await expect(page.locator("#counter")).toHaveText("1 tâche restante");
});

test("cocher une tâche", async ({ page }) => {
  //Préparer
  await ajouterTache(page, "Réviser");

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
  await ajouterTache(page, "A supprimer");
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
  await ajouterTache(page, "A sauvegarder");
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

test("afficher une erreur si l'API échoue", async ({ page }) => {
  // Préparer : l'API répond 500 (cette route passe avant celle du beforeEach)
  await page.route("**/jsonplaceholder.typicode.com/**", (route) =>
    route.fulfill({ status: 500 }),
  );
  // Le beforeEach a déjà sauvegardé [] : sans ce nettoyage, l'API n'est pas rappelée
  await page.evaluate(() => localStorage.clear());

  // Agir
  await page.reload();

  // Vérifier
  await expect(page.locator("#message .alert")).toHaveText(
    "Impossible de charger les tâches. Vérifie ta connexion.",
  );
  await expect(page.getByRole("listitem")).toHaveCount(0);
  await expect(page.locator("#counter")).toHaveText(
    "Aucune tâche pour le moment.",
  );

  // La liste reste utilisable après l'erreur
  await ajouterTache(page, "Hors ligne");
  await expect(page.getByRole("listitem")).toHaveCount(1);
});