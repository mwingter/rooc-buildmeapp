import { test, expect } from "@playwright/test";

test("creates, saves, resumes, and publishes a build with skill selections", async ({ page }, testInfo) => {
  const buildName = `Build E2E ${testInfo.project.name} ${Date.now()}`;
  await page.goto("/login");
  await page.getByRole("button", { name: "Entrar como jogador de desenvolvimento" }).click();
  await page.waitForURL("**/builds/create");
  await expect(page.getByRole("heading", { name: "Criar novo preset" })).toBeVisible();
  await expect(page.getByLabel("Classe").locator("option")).toHaveCount(17);
  const classTree = await page.request.get("/api/catalog/skills?className=Paladin");
  expect(classTree.ok()).toBe(true);
  expect((await classTree.json()).evolutions.map((evolution: { name: string }) => evolution.name)).toEqual([
    "Espadachim",
    "Templário",
    "Paladino",
  ]);
  const alternateClassBuild = await page.request.post("/api/builds", {
    data: {
      name: `Paladin E2E ${testInfo.project.name} ${Date.now()}`,
      description: "Confirma que o catálogo de produção inclui as classes alternativas.",
      className: "Paladin",
      specialization: "Shield",
      role: "Tank",
      content: ["PvE"],
      patchVersion: "2026.11",
      visibility: "PRIVATE",
      attributes: { vit: 1 },
      skills: [],
      skillSelections: [],
      equipment: [],
      cards: [],
      draft: true,
    },
  });
  expect(alternateClassBuild.status()).toBe(201);

  const incompatibleSkill = await page.request.post("/api/builds", {
    data: {
      name: "Invalid class skill",
      description: "This build deliberately includes a skill from another class.",
      className: "Lord Knight",
      specialization: "Spear",
      role: "MVP",
      content: ["MVP"],
      patchVersion: "2026.11",
      visibility: "PUBLIC",
      attributes: { str: 1 },
      skills: [],
      skillSelections: [{ skillId: "skill-high-priest:meditatio", level: 1 }],
      equipment: [],
      cards: [],
    },
  });
  expect(incompatibleSkill.status()).toBe(400);

  await page.getByLabel("Nome do preset").fill(buildName);
  await page.getByLabel("Descrição").fill("Uma descrição completa para validar o editor de build.");
  await page.getByRole("button", { name: "Continuar" }).click();
  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(page.getByRole("heading", { name: "Lord Knight · árvore de skills" })).toBeVisible();
  await page.getByRole("button", { name: "Aumentar Provocar" }).click();
  await expect(page.getByText("1/10")).toBeVisible();
  await page.getByRole("button", { name: "Continuar" }).click();
  await page.getByRole("button", { name: "Salvar rascunho" }).click();
  await expect(page.getByRole("status")).toContainText("Rascunho salvo");

  await page.goto("/my-builds");
  const draftCard = page.locator("article").filter({ hasText: buildName });
  await expect(draftCard).toContainText("Rascunho privado");
  const draftDetailPath = await draftCard.getByRole("heading", { name: buildName }).getByRole("link").getAttribute("href");
  expect(draftDetailPath).toBeTruthy();
  const publicSearch = await page.request.get(`/api/builds?q=${encodeURIComponent(buildName)}`);
  expect(await publicSearch.json()).toHaveLength(0);
  const browser = page.context().browser();
  if (!browser) throw new Error("Playwright browser context is unavailable.");
  const anonymousContext = await browser.newContext();
  const anonymousBuildResponse = await anonymousContext.request.get(`/api/builds/${draftDetailPath!.split("/").pop()}`);
  expect(anonymousBuildResponse.status()).toBe(404);
  await anonymousContext.close();
  await draftCard.getByRole("link", { name: "Editar preset" }).click();
  await expect(page.getByRole("heading", { name: "Editar preset" })).toBeVisible();
  await page.getByRole("button", { name: "Continuar" }).click();
  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(page.getByText("1/10")).toBeVisible();
  await page.getByRole("button", { name: "Continuar" }).click();
  await page.getByRole("button", { name: "Publicar preset" }).click();
  await expect(page.getByRole("status")).toContainText("Preset publicado");
});

test("shows a recoverable message when the save request cannot reach the server", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  await page.route("**/api/builds", async (route) => {
    if (route.request().method() === "POST") {
      await route.abort("failed");
      return;
    }
    await route.continue();
  });
  await page.goto("/login");
  await page.getByRole("button", { name: "Entrar como jogador de desenvolvimento" }).click();
  await page.waitForURL("**/builds/create");
  await page.getByLabel("Nome do preset").fill("Build de teste de conexão");
  await page.getByLabel("Descrição").fill("Simula uma indisponibilidade da API ao salvar.");
  await page.getByRole("button", { name: "Continuar" }).click();
  await page.getByRole("button", { name: "Continuar" }).click();
  await page.getByRole("button", { name: "Continuar" }).click();
  await page.getByRole("button", { name: "Salvar rascunho" }).click();
  await expect(page.locator("p[role='alert']")).toContainText("Falha de conexão ao salvar");
  expect(pageErrors).toHaveLength(0);
});
