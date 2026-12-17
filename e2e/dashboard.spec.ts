import { expect, test } from "@playwright/test";

test("redirects to login without a session", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveURL(/\/login$/);
  await expect(
    page.getByRole("heading", { name: "SysDash Login" })
  ).toBeVisible();
});

test("logs in and displays the dashboard", async ({ page }) => {
  const password = process.env.APP_PASSWORD;

  if (!password) {
    throw new Error("APP_PASSWORD is missing for the E2E test.");
  }

  await page.goto("/login");

  await page.getByLabel("Username").fill("admin");
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();

  await expect(
    page.getByRole("heading", { name: "SysDash", exact: true })
  ).toBeVisible();

  await expect(
    page.getByRole("heading", { name: "CPU Load", exact: true })
  ).toBeVisible();
});