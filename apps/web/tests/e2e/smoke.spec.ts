import { expect, test } from "@playwright/test";

// Requer a stack no ar com dados de demonstração (seed_demo).
const PASS = process.env.DEMO_PASSWORD ?? "Vertice@2026!";

async function login(page: import("@playwright/test").Page, email: string) {
  await page.goto("/login");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha").fill(PASS);
  await page.getByRole("button", { name: "Entrar" }).click();
}

test("home exibe hero e serviços vindos da API", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Tecnologia que move");
  await expect(page.getByText("Plataformas Web Sob Medida").first()).toBeVisible();
});

test("formulário de contato cria lead", async ({ page }) => {
  await page.goto("/contato");
  await page.getByLabel("Nome").fill("Teste E2E");
  await page.getByLabel(/E-mail/).fill("e2e@empresa.com");
  await page.getByLabel(/Como podemos/).fill("Mensagem de teste automatizado.");
  await page.getByRole("button", { name: "Enviar mensagem" }).click();
  await expect(page.getByText("Mensagem recebida!")).toBeVisible();
});

test("admin vê o painel; cliente é redirecionado ao portal", async ({ page, context }) => {
  await login(page, "admin@vertice.digital");
  await expect(page).toHaveURL(/\/admin/);
  await expect(page.getByRole("heading", { name: "Visão geral" })).toBeVisible();
  await context.clearCookies();
  await login(page, "cliente@orbita.com.br");
  await expect(page).toHaveURL(/\/portal/);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/portal/);
});
