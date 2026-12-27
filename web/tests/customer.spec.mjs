import { pathToFileURL } from "node:url";
import { test, expect } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { copyFileSync, readFileSync } from "node:fs";

const samples = [
	"service-schedule.csv",
	"shop-count.docx",
	"van-counts.xlsx",
	"dispatch-tickets.pdf",
].map((n) => `public/customer-zero/${n}`);
const documentInput = (page) => page.getByLabel("Business documents");
const btn = (page, name) => page.getByRole("button", { name, exact: true });
async function start(page, context, mode = "offline") {
	await page.clock.setFixedTime(new Date("2026-12-28T06:30:00Z"));
	const issues = [];
	page.on("pageerror", (e) => issues.push(e.message));
	page.on("console", (m) => {
		if (["error", "warning"].includes(m.type())) issues.push(m.text());
	});
	if (mode !== "portable")
		await context.route("**/*", (route) => {
			if (new URL(route.request().url()).origin === "http://127.0.0.1:4173")
				return route.continue();
			issues.push("Off-origin request");
			return route.abort();
		});
	if (mode === "portable") {
		const path = test.info().outputPath("Truck-Ready.html");
		copyFileSync("dist/Truck-Ready.html", path);
		const entry = pathToFileURL(path).href;
		context.on("request", (r) => {
			if (
				r.url() !== entry &&
				!(r.resourceType() === "script" && r.url().startsWith("blob:"))
			)
				issues.push("Unexpected portable resource");
		});
		await context.setOffline(true);
		await page.goto(entry, { waitUntil: "networkidle" });
	} else await page.goto("/", { waitUntil: "networkidle" });
	await btn(page, "New plan").click();
	await page.evaluate(() => document.fonts.ready);
	await page.waitForLoadState("networkidle");
	context.on("request", (r) =>
		issues.push(`${r.method()} ${r.resourceType()}`),
	);
	page.on("websocket", () => issues.push("socket"));
	await context.setOffline(mode !== "online");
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
		const errors = await start(
			page,
			context,
			width === 1440 ? "online" : "offline",
		);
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
for (const mode of ["offline", "portable"]) {
	for (const ext of ["csv", "pdf", "xlsx", "docx"]) {
		test(`${mode} negative controls ${ext}`, async ({ page, context }) => {
			const errors = await start(page, context, mode);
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
test("portable pilot from disk without network or server", async ({
	page,
	context,
}) => {
	await page.setViewportSize({ width: 390, height: 844 });
	const errors = await start(page, context, "portable");
	await documentInput(page).setInputFiles(samples);
	await btn(page, "Set up fleet").click();
	await page.getByLabel("Depot name").fill("Northwind");
	await btn(page, "Review rows").click();
	await expect(
		page.getByText(/8 trucks · 9 jobs · 10 stock rows/),
	).toBeVisible();
	await page.getByRole("checkbox").check();
	await btn(page, "Create plan").click();
	await expect(page.getByTestId("ready")).toHaveText("5 / 8");
	await page.getByRole("link", { name: "Departure packet" }).click();
	const json = page.waitForEvent("download");
	await btn(page, "Save JSON").click();
	const report = JSON.parse(readFileSync(await (await json).path(), "utf8"));
	expect(report.summary).toMatchObject({
		ready: 5,
		jobs: 8,
		stage: 13,
		shop: 3,
		short: 2,
		estimatedUSD: 17,
	});
	expect(report.jobs.map((j) => j.id)).toEqual(
		Array.from({ length: 8 }, (_, i) => `NW-${101 + i}`),
	);
	const file = page.waitForEvent("download");
	await btn(page, "Offline copy").click();
	expect(readFileSync(await (await file).path(), "utf8")).toContain("NW-108");
	expect(errors).toEqual([]);
});
test("portable CSV record cap cannot silently drop later rows", async ({
	page,
	context,
}) => {
	const errors = await start(page, context, "portable");
	await documentInput(page).setInputFiles({
		name: "counts.csv",
		mimeType: "text/csv",
		buffer: Buffer.from(
			`SKU,Name,Qty,Location\nF,Filter,1,Shop\n${"\n".repeat(5001)}G,Gasket,3,Shop`,
		),
	});
	await expect(page.getByRole("alert")).toContainText("exceeds");
	await expect(btn(page, "Set up fleet")).toBeDisabled();
	expect(errors).toEqual([]);
});
