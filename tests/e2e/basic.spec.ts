import { test, expect } from "@playwright/test";

test("text analyze flow UI renders", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Офлайн трекер питания" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Разобрать текст" })).toBeVisible();
});

