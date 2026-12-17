import { expect, test } from "@playwright/test";

test("dashboard displays the system tiles", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: "SysDash", exact: true })
  ).toBeVisible();

  await expect(
    page.getByRole("heading", { name: "CPU Load", exact: true })
  ).toBeVisible();
});