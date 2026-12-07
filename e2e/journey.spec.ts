import { expect, test } from "@playwright/test";

const REQUEST =
  "Build a modern website for my coffee shop. It should look premium, work on mobile, and be ready as soon as possible. I want customers to be able to see our menu and contact us.";

test.describe("main journey", () => {
  test.beforeEach(async ({ context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  });

  test("landing, analyse, edit, persist, and copy questions", async ({
    page,
  }) => {
    test.setTimeout(60_000);
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Stop guessing. Start scoping." }),
    ).toBeVisible();

    await page.getByRole("link", { name: "Analyse a Request" }).first().click();
    await expect(page).toHaveURL(/\/dashboard$/);

    const textarea = page.getByLabel("Client Project Request");
    await page.getByRole("button", { name: /Coffee shop website/i }).click();
    await expect(textarea).toHaveValue(REQUEST);
    await expect(page.getByText(`${REQUEST.length} / 4,000`)).toBeVisible();

    await page.getByRole("button", { name: /Analyse Request/i }).click();
    await expect(page).toHaveURL(/\/analysis\/loading$/);
    await expect(
      page.getByRole("heading", { name: "Analysing your project request" }),
    ).toBeVisible();

    await expect(page).toHaveURL(/\/analysis\/results$/, { timeout: 25_000 });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    const summary = page.locator('section[aria-label="Scope summary"]');
    await expect(summary).toContainText("Confirmed");
    await expect(summary).toContainText("Unclear");
    await expect(summary).toContainText("Missing Info");

    await expect(
      page.getByRole("heading", { name: /A\. Confirmed Requirements/ }),
    ).toBeVisible();

    await page.getByRole("tab", { name: /^Missing \(/ }).click();
    await expect(
      page.getByRole("heading", { name: /A\. Confirmed Requirements/ }),
    ).toHaveCount(0);

    await page.getByRole("tab", { name: /^All \(/ }).click();
    await page
      .getByRole("button", { name: /Edit statement for/ })
      .first()
      .click();
    const statement = page.getByLabel("Requirement Statement");
    await statement.fill("Website is required");
    await page.getByRole("button", { name: "Save Update" }).click();
    await expect(
      page.getByRole("heading", { name: "Website is required" }),
    ).toBeVisible();

    await page.getByRole("link", { name: "Project Brief", exact: true }).click();
    await expect(page).toHaveURL(/\/brief$/);
    const overview = page.locator("#brief-overview");
    await overview.fill("A premium single-page coffee shop website.");
    await page.getByRole("button", { name: "Save Changes" }).click();
    await expect(page.getByText("Saved", { exact: true })).toBeVisible();

    await page.getByRole("link", { name: "Deliverables", exact: true }).click();
    await expect(page).toHaveURL(/\/deliverables$/);
    const firstCheckbox = page.getByRole("checkbox").first();
    const wasChecked = await firstCheckbox.isChecked();
    if (wasChecked) {
      await firstCheckbox.uncheck();
    } else {
      await firstCheckbox.check();
    }

    await page.getByRole("link", { name: "Questions", exact: true }).click();
    await expect(page).toHaveURL(/\/questions$/);
    await page.getByRole("button", { name: "Copy All Questions" }).click();
    await expect(
      page.getByText(/clarification questions copied/i),
    ).toBeVisible();

    await page.reload();
    await expect(page).toHaveURL(/\/questions$/);
    await expect(
      page.getByRole("heading", { name: "Client Clarification Questions" }),
    ).toBeVisible();

    await page.getByRole("link", { name: "Project Brief", exact: true }).click();
    await expect(page.locator("#brief-overview")).toHaveValue(
      "A premium single-page coffee shop website.",
    );

    await page.getByRole("link", { name: "Analysis Results", exact: true }).click();
    await expect(
      page.getByRole("heading", { name: "Website is required" }),
    ).toBeVisible();
  });
});
