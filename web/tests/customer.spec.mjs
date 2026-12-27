import { test, expect } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { readFileSync } from "node:fs";

const samples = [
	"service-schedule.csv",
	"shop-count.docx",
	"van-counts.xlsx",
	"dispatch-tickets.pdf",
].map((n) => `public/customer-zero/${n}`);
const documentInput = (page) => page.getByLabel("Business documents");
const btn = (page, name) => page.getByRole("button", { name, exact: true });
async function start(page, context) {
	const issues = [];
	page.on("pageerror", (e) => issues.push(e.message));
	page.on("console", (m) => {
		if (["error", "warning"].includes(m.type())) issues.push(m.text());
	});
	await context.route("**/*", (route) => {
		if (new URL(route.request().url()).origin === "http://127.0.0.1:4173")
			return route.continue();
		issues.push("Off-origin request");
		return route.abort();
	});
	await page.goto("/", { waitUntil: "networkidle" });
	await btn(page, "New plan").click();
	await page.evaluate(() => document.fonts.ready);
	await page.waitForLoadState("networkidle");
	context.on("request", (r) =>
		issues.push(`${r.method()} ${r.resourceType()}`),
	);
	page.on("websocket", () => issues.push("socket"));
	await context.setOffline(true);
	return issues;
}
async function check(page, width) {
	expect(
		await page.evaluate(() => document.documentElement.scrollWidth),
	).toBeLessThanOrEqual(width);
	const axe = await new AxeBuilder({ page })
		.withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
		.analyze();
	expect(
		axe.violations.map((v) => [
			v.id,
			v.nodes.slice(0, 2).map((n) => [n.target, n.failureSummary]),
		]),
	).toEqual([]);
}
for (const [width, height] of [
	[1440, 900],
	[390, 844],
	[768, 1024],
]) {
	test(`eight vehicles ${width}`, async ({ page, context }) => {
		await page.setViewportSize({ width, height });
		const errors = await start(page, context);
		const button = (name) => btn(page, name);
		const shot = async (name) => {
			await page.screenshot({ path: `test-results/${name}-${width}.png` });
			await check(page, width);
		};
		await documentInput(page).setInputFiles(samples);
		await expect(page.getByText("Reading locally…")).toHaveCount(0);
		await expect(page.getByRole("alert")).toHaveCount(0);
		await shot("files");
		await button("Set up fleet").click();
		await expect(page.getByRole("textbox", { name: /Truck name/ })).toHaveCount(
			8,
		);
		await page.getByLabel("Depot name").fill("Northwind Air");
		await button("Add truck").click();
		await page.getByLabel("Truck name 9").fill("Van 08");
		await button("Review rows").click();
		await expect(page.getByRole("alert")).toContainText("Duplicate");
		await button("Remove truck 9").click();
		await page.getByLabel("Truck name 8").fill("Service 8");
		await shot("fleet");
		await button("Review rows").click();
		await expect(
			page.getByText(/8 trucks · 9 jobs · 10 stock rows/),
		).toBeVisible();
		await expect(button("Create plan")).toBeDisabled();
		await shot("review");
		await button("Next row").click();
		await page.getByLabel("Site", { exact: true }).fill("Café Workshop");
		await page.getByRole("checkbox").check();
		await button("Create plan").click();
		await expect(page.getByTestId("ready")).toHaveText("5 / 8");
		await shot("dispatch");
		await page.getByRole("link", { name: "Departure packet" }).click();
		const download = async () => {
			const promise = page.waitForEvent("download");
			await button("Save JSON").click();
			return JSON.parse(readFileSync(await (await promise).path(), "utf8"));
		};
		const report = await download();
		expect(report.summary).toMatchObject({
			ready: 5,
			jobs: 8,
			stage: 13,
			shop: 3,
			pickup: 3,
			short: 2,
			gap: 5,
			estimatedUSD: 17,
		});
		expect(report.jobs[1].site).toBe("Café Workshop");
		expect(new Set(report.jobs.map((j) => j.truck)).size).toBe(8);
		expect(
			report.summary.actions
				.filter((a) => a.kind === "SOURCE")
				.map((a) => [a.job, a.quantity]),
		).toEqual([
			["NW-106", 1],
			["NW-108", 1],
		]);
		await page.getByLabel("Truck scope").selectOption("Service 8");
		await expect(page.getByText("Pick up at shop")).toBeVisible();
		await expect(page.getByText(/Source externally/)).toBeVisible();
		await shot("departure");
		expect((await download()).summary).toMatchObject({
			stage: 0,
			shop: 2,
			short: 1,
		});
		await page.getByLabel("Scheduled day").selectOption("2026-12-29");
		await page.getByLabel("Truck scope").selectOption("All trucks");
		expect((await download()).summary).toMatchObject({
			stage: 2,
			jobs: 1,
			ready: 1,
		});
		await page.getByRole("link", { name: "Stock & demand" }).click();
		await page
			.getByLabel("Location", { exact: true })
			.selectOption("Service 8");
		await expect(button("Edit Service 8 FLT-20")).toBeVisible();
		expect(
			await page.evaluate(() => [localStorage.length, sessionStorage.length]),
		).toEqual([0, 0]);
		expect(errors).toEqual([]);
	});
}
for (const ext of ["csv", "pdf", "xlsx", "docx"]) {
	test(`negative controls ${ext}`, async ({ page, context }) => {
		const errors = await start(page, context);
		const file = (type) => `tests/controls/${type}.${ext}`;
		for (const [type, expected] of [
			["malformed", /Malformed|Invalid/],
			["ambiguous", /Ambiguous/],
		]) {
			await documentInput(page).setInputFiles(file(type));
			await expect(page.getByRole("alert")).toContainText(expected);
			await expect(btn(page, "Set up fleet")).toBeDisabled();
			await btn(page, `Remove file ${type}.${ext}`).click();
		}
		await documentInput(page).setInputFiles([file("incomplete"), samples[0]]);
		await btn(page, "Set up fleet").click();
		await page.getByLabel("Depot name").fill("Northwind");
		await btn(page, "Review rows").click();
		await expect(page.locator(".rowEditor [role=alert]")).toHaveText(
			"Enter quantity.",
		);
		await expect(btn(page, "Create plan")).toBeDisabled();
		await page.getByLabel("Quantity").fill("2");
		await expect(page.locator(".rowEditor [role=alert]")).toHaveCount(0);
		await page.getByRole("checkbox").check();
		await btn(page, "Create plan").click();
		await expect(page.getByTestId("ready")).toHaveText("0 / 6");
		expect(errors).toEqual([]);
	});
}
test("reject formulas and read a left aligned PDF table offline", async ({
	page,
	context,
}) => {
	const errors = await start(page, context);
	await documentInput(page).setInputFiles("tests/controls/formula.xlsx");
	await expect(page.getByRole("alert")).toContainText("Formulas");
	await btn(page, "Remove file formula.xlsx").click();
	await documentInput(page).setInputFiles("tests/controls/aligned.pdf");
	await expect(btn(page, "Set up fleet")).toBeEnabled();
	expect(errors).toEqual([]);
});
