import { createAdaDemo, createBeaDemo, expect, leavePersonCard, openDemo, test } from "../helpers/app";

test("drafts stay with their person and keyboard search finds saved notes", async ({ demoPage: page }) => {
  await openDemo(page);
  await createAdaDemo(page);
  const note = page.getByRole("button", { name: "Note", exact: true });
  const body = page.locator('[name="quick-note"]');
  await note.click();
  await expect(body).toBeFocused();
  await body.fill("Compare books at the library");
  await page.locator('[name="quick-note-title"]').fill("Next meeting");

  await createBeaDemo(page);
  await note.click();
  await expect(body).toHaveValue("");
  await page.locator('[data-person-row="ada-demo"]').click();
  await note.click();
  await expect(body).toHaveValue("Compare books at the library");
  await body.press("Control+Enter");
  await expect(body).toHaveCount(0);
  await expect(page.locator('[data-card-panel="about"]')).not.toContainText("/people/ada-demo/person.md");

  await leavePersonCard(page);
  await page.keyboard.press("Control+k");
  const search = page.locator("[data-people-filter]");
  await expect(search).toBeFocused();
  await search.fill("library");
  await expect(page.locator("[data-person-row]")).toHaveCount(1);
  await expect(page.locator("[data-people-gallery-thumb]")).toHaveText(/Note · Next meeting/);
  await search.press("Enter");
  await expect(page.locator(".nameplate h1")).toHaveText("Ada Demo");
  await search.press("Escape");
  await expect(page.locator("[data-person-row]")).toHaveCount(2);
  await note.click();
  await expect(body).toHaveValue("");
});

test("narrow directory and profile stay inside the viewport", async ({ demoPage: page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openDemo(page);
  await createAdaDemo(page);
  for (const target of [".chrome", ".main"]) {
    expect(await page.locator(target).evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  }
  await leavePersonCard(page);
  await expect(page.locator("[data-people-gallery-thumb]")).toBeVisible();
  expect(await page.locator(".gallery-root").evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
});
