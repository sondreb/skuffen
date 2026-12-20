import { expect, test, type Page, type Route } from "@playwright/test";
import { openPersonTab } from "../helpers/app";

const name = "Mika North";
const site = "https://studio.example/mika";
const sources = [{ resource: site, title: "Studio" }];
const photo = "https://studio.example/portrait.png";

function button(page: Page, label: string) {
  return page.getByRole("button", { name: label, exact: true });
}

async function setup(page: Page, provider: "Grok" | "Gemini", respond: (route: Route) => Promise<void>) {
  await page.route("**/*", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin === "http://127.0.0.1:1420") return route.continue();
    if (url.href === site) return route.fulfill({
      contentType: "text/html", body: '<meta property="og:image" content="' + photo + '">',
    });
    if (url.hostname === "studio.example" && url.pathname.endsWith(".png")) {
      return route.fulfill({ path: "src/assets/skuffen-icon.png", contentType: "image/png" });
    }
    if (url.hostname === "api.x.ai" || url.hostname === "generativelanguage.googleapis.com") return respond(route);
    return route.abort();
  });
  await page.goto("/");
  await page.locator("[data-add-person='chrome']").click();
  await page.getByLabel("Name", { exact: true }).fill(name);
  await page.getByLabel("How you know them").fill("Private context");
  await button(page, "Connect provider").click();
  await page.getByLabel(provider === "Grok" ? "API key fallback" : "Google AI Studio key").fill("fake-test-key");
  await button(page, "Save " + provider + " key").click();
  await expect(page.getByLabel(provider === "Grok" ? "API key fallback" : "Google AI Studio key")).toHaveValue("");
  await button(page, "Back").click();
  await expect(page.locator(".lookup-heading")).toContainText("via " + provider);
}

test("Grok web search preserves the draft and reruns only propose changes, including a new profile", async ({ page }) => {
  const calls: string[] = [];
  await setup(page, "Grok", async (route) => {
    expect(route.request().url()).toBe("https://api.x.ai/v1/responses");
    const body = route.request().postDataJSON();
    expect(body.tools).toEqual([{ type: "web_search" }]);
    expect(body.tool_choice).toBe("required");
    expect(body.store).toBe(false);
    calls.push(body.input[1].content);
    const suggestions = [
      { kind: "field", title: "Email", field: "email", value: "new@studio.example", sources },
      { kind: "social", network: "website", title: "Website", url: site, sources },
      ...(calls.length > 1 ? [{ kind: "photo", title: "New portrait", url: "https://studio.example/new.png", sources }] : []),
    ];
    await route.fulfill({ json: {
      output: [{ type: "web_search_call", status: "completed" },
        { type: "message", content: [{ type: "output_text", text: JSON.stringify({ suggestions }) }] }],
    } });
  });

  await button(page, "More details").click();
  await page.getByLabel("Email", { exact: true }).fill("private@studio.example");
  await page.getByLabel("Search hint").fill("Studio Oslo");
  await button(page, "Search web").click();
  const proposal = page.locator("[data-name-proposal]");
  await expect(proposal).toContainText("Grok · Web searched");
  expect(calls).toHaveLength(1);
  expect(calls[0]).toContain("Studio Oslo");
  expect(calls[0]).toContain(name);
  expect(calls[0]).not.toMatch(/Private context|private@/);
  await expect(proposal.locator("a").first()).toHaveAttribute("href", site);
  await expect(proposal.locator("[data-photo-preview]")).toHaveAttribute("src", photo);
  await expect(proposal.locator(".fact-offer", { hasText: "new@studio.example" }).getByRole("checkbox")).not.toBeChecked();
  await expect(page.locator(".sidebar .person-card")).toHaveCount(0);
  await button(page, "Accept selected").click();
  await expect(page.getByRole("heading", { name })).toBeVisible();
  await expect(page.locator(".nameplate")).toContainText("Private context");
  await button(page, "Research").click();
  await button(page, "Search web").click();
  await expect(page.locator(".suggest .fact-offer")).toHaveCount(2);
  expect(calls[1]).toContain(site);
  expect(calls[1]).not.toMatch(/Private context|private@/);
  const email = page.locator("[data-suggestion-kind=field]");
  await expect(email).toContainText("Current · private@studio.example");
  await expect(email.getByRole("checkbox")).not.toBeChecked();
  await button(page, "Search again").click();
  await expect(page.locator(".suggest")).toContainText("No new details");
  await expect(page.locator(".suggest .fact-offer")).toHaveCount(2);
  await email.getByRole("checkbox").check();
  await page.getByLabel("Use as profile photo").check();
  await button(page, "Accept selected").click();
  await expect(page.locator(".suggest .fact-offer")).toHaveCount(0);
  await expect(page.locator(".nameplate")).toContainText("new@studio.example");
  await openPersonTab(page, "Photos");
  await expect(page.locator("[data-photos] [data-photo-profile]")).toContainText("New portrait");
  await expect(page.locator("[data-photos] article")).toHaveCount(2);
  await button(page, "Search again").click();
  await expect(page.locator(".suggest")).toContainText("No new details");
  await expect(page.locator(".suggest .fact-offer")).toHaveCount(0);
  expect(calls).toHaveLength(4);
});

test("local save stays local and Gemini must confirm grounding before review", async ({ page }) => {
  let calls = 0;
  await setup(page, "Gemini", async (route) => {
    calls++;
    expect(route.request().url()).toContain(":generateContent");
    expect(route.request().postDataJSON().tools).toEqual([{ googleSearch: {} }]);
    const text = JSON.stringify({ suggestions: [
      { kind: "field", field: "phone", title: "Phone", value: "+1 555 0140", sources },
    ] });
    await route.fulfill({ json: { candidates: [{
      content: { role: "model", parts: [{ text }] },
      groundingMetadata: calls === 1 ? {} : { webSearchQueries: [name] },
    }] } });
  });
  await page.locator(".card-form button[type=submit]").click();
  await expect(page.getByRole("heading", { name })).toBeVisible();
  expect(calls).toBe(0);
  await button(page, "Research").click();
  await button(page, "Search web").click();
  await expect(page.getByText(/did not confirm a web search/)).toBeVisible();
  await expect(page.locator(".suggest .fact-offer")).toHaveCount(0);
  await button(page, "Search web").click();
  await expect(page.locator(".suggest")).toContainText("Gemini · Web searched");
  await expect(page.locator(".suggest .fact-offer")).toHaveCount(1);
  expect(calls).toBe(2);
});

test("empty and failed searches preserve the draft and a matching name can open the existing contact", async ({ page }) => {
  let calls = 0;
  await setup(page, "Grok", async (route) => {
    calls++;
    if (calls === 1) return route.fulfill({ status: 429, body: "private diagnostics" });
    await route.fulfill({ json: {
      output: [{ type: "web_search_call", status: "completed" }],
      output_text: '{"suggestions":[]}',
    } });
  });
  await page.getByLabel("Search hint").fill("Bergen");
  await button(page, "Search web").click();
  await expect(page.getByText(/Provider limit reached/)).toBeVisible();
  await expect(page.getByText(/private diagnostics/)).toHaveCount(0);
  await button(page, "Search with Grok").click();
  await expect(page.getByText(/No new details/)).toBeVisible();
  await expect(button(page, "Accept selected")).toHaveCount(0);
  await button(page, "Edit search").click();
  await expect(page.getByLabel("How you know them")).toHaveValue("Private context");
  await expect(page.getByLabel("Search hint")).toHaveValue("Bergen");
  await page.locator(".card-form button[type=submit]").click();
  await expect(page.getByRole("heading", { name })).toBeVisible();
  await page.locator("[data-add-person='chrome']").click();
  await page.getByLabel("Name", { exact: true }).fill(name);
  await button(page, "Research existing " + name).click();
  await expect(page.locator(".suggest")).toBeVisible();
  await expect(page.locator(".sidebar .person-card")).toHaveCount(1);
  expect(calls).toBe(2);
});
