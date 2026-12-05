import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 } });

test("mobile workspace navigation opens, closes, and does not overflow", async ({
  page,
}) => {
  await page.goto("/dashboard");

  const viewportWidth = page.viewportSize()?.width ?? 390;
  const bodyWidth = await page.evaluate(
    () => document.documentElement.scrollWidth,
  );
  expect(bodyWidth).toBeLessThanOrEqual(viewportWidth + 1);

  await page.getByRole("button", { name: "Open navigation" }).click();
  const drawer = page.getByRole("complementary", {
    name: "Workspace navigation drawer",
  });
  await expect(drawer).toBeVisible();
  await expect(
    drawer.getByRole("link", { name: "New Analysis", exact: true }),
  ).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(drawer).toHaveCount(0);
});
