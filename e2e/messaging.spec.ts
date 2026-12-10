import { clerk, clerkSetup } from "@clerk/testing/playwright";
import { test, expect } from "./fixture";

test.beforeAll(async () => { await clerkSetup(); });

test("send a workspace support message and read it in the Pashto inbox", async ({ page, pilot }) => {
  await page.goto("/sign-in");
  await clerk.signIn({ page, emailAddress: pilot.email });
  await page.evaluate(async (organization) => { await window.Clerk.setActive({ organization }); }, pilot.clerkOrganizationId);

  await page.goto("/messages");
  await page.getByRole("link", { name: "Contact support" }).click();
  await page.getByRole("textbox", { name: "Message", exact: true }).fill("Did the delivery receipt save?");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page).toHaveURL(/\/messages\?thread=[0-9a-f-]+/);
  await expect(page.getByText("Did the delivery receipt save?", { exact: true })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Message", exact: true })).toHaveValue("");

  await page.getByRole("link", { name: "Support inbox" }).click();
  await expect(page.getByRole("list", { name: "Conversations" }).getByRole("link")).toHaveCount(1);
  await page.getByRole("list", { name: "Conversations" }).getByRole("link").click();
  await expect(page.getByText("Did the delivery receipt save?", { exact: true })).toBeVisible();

  await page.setViewportSize({ width: 412, height: 800 });
  await page.getByRole("combobox", { name: "Language" }).click();
  await page.getByRole("option", { name: "پښتو (افغانستان)", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.getByRole("heading", { name: "پیغامونه", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "د ملاتړ صندوق", exact: true })).toBeVisible();
  await expect(page.getByText("Did the delivery receipt save?", { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(412);
});
