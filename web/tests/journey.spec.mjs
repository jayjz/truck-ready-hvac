import { test, expect } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
for (const [width, height] of [
	[390, 844],
	[768, 1024],
	[1440, 900],
]) {
	test(`dispatch ${width}`, async ({ page, context, browser }, info) => {
		await page.setViewportSize({ width, height });
		const errors = [];
		page.on("pageerror", (e) => errors.push(e.message));
		page.on("console", (m) => {
			if (m.type() === "error" || m.type() === "warning") errors.push(m.text());
		});
		page.on("requestfailed", (r) => errors.push(r.url()));
		page.on("response", (r) => {
			if (r.status() >= 400) errors.push(r.url());
		});
		await context.route("**/*", (route) => {
			const url = new URL(route.request().url());
			if (url.origin === "http://127.0.0.1:4173" || url.protocol === "file:")
				return route.continue();
			errors.push(url.href);
			return route.abort();
		});
		const fit = async () =>
			expect(
				await page.evaluate(() => document.documentElement.scrollWidth),
			).toBeLessThanOrEqual(width);
		await page.goto("/");
		await page.evaluate(() => document.fonts.ready);
		await page.screenshot({ path: `test-results/board-${width}.png` });
		await fit();
		const audit = async () => {
			const { violations } = await new AxeBuilder({ page })
				.withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
				.analyze();
			expect(
				violations.map((v) => [
					v.id,
					v.nodes.slice(0, 2).map((n) => [n.target, n.failureSummary]),
				]),
			).toEqual([]);
		};
		await audit();
		console.log(browser.version(), width);
		const btn = (name) => page.getByRole("button", { name, exact: true });
		const field = (name) => page.getByLabel(name, { exact: true });
		const choose = (name, value) =>
			page.getByRole("combobox", { name, exact: true }).selectOption(value);
		const ready = (value) =>
			expect(page.getByTestId("ready")).toHaveText(value);
		const link = (name) =>
			page.getByRole("link", { name, exact: true }).click();
		const save = async (name, ext) => {
			const pending = page.waitForEvent("download");
			await btn(name).click();
			const file = await pending;
			const path = info.outputPath(`report.${ext}`);
			await file.saveAs(path);
			return path;
		};
		const json = async () =>
			JSON.parse(readFileSync(await save("Save JSON", "json"), "utf8"));
		await ready("4 / 7");
		await page.keyboard.press("Tab");
		await expect(page.locator(".brand")).toBeFocused();
		await choose("Depot", "South depot");
		await ready("1 / 2");
		await choose("Depot", "North depot");
		await choose("Scheduled day", "2026-07-29");
		await ready("1 / 1");
		await choose("Scheduled day", "2026-07-28");
		await choose("Technician", "Sam K.");
		await choose("Urgency", "high");
		await choose("State", "Ready");
		await expect(page.locator("button.job")).toHaveCount(1);
		await ready("4 / 7");
		await choose("Truck scope", "Truck 01");
		await ready("1 / 3");
		await expect(page.locator(".detail")).toContainText("2 reserved at shop");
		await page.locator("button.job").filter({ hasText: "Willow Hall" }).click();
		await expect(page.locator(".detail")).toContainText("Earlier reservations");
		if (width <= 1020)
			await expect(field("Selected work order")).toBeInViewport();
		await page.locator("button.job").filter({ hasText: "Maple Court" }).click();
		await btn("Edit count CAP-45-5").focus();
		await page.keyboard.press("Enter");
		await audit();
		await field("On hand").fill("-1");
		await btn("Apply scenario").click();
		await expect(page.getByRole("alert")).toContainText("whole quantity");
		await field("On hand").fill("3");
		await btn("Apply scenario").click();
		await ready("2 / 3");
		await expect(page.locator(".scenario")).toContainText("Pickup 3 → 1");
		await link("Departure packet");
		const after = await json();
		expect(after.scenario).toBe(true);
		expect(after.summary).toMatchObject({
			ready: 2,
			stage: 10,
			shop: 1,
			short: 0,
		});
		await btn("Reset scenario").click();
		expect((await json()).summary).toMatchObject({
			ready: 1,
			stage: 8,
			shop: 3,
		});
		await link("Dispatch");
		await btn("Edit job").click();
		await choose("Assigned truck", "Truck 03");
		await choose("Parts urgency", "low");
		await btn("Apply scenario").click();
		await ready("1 / 2");
		await btn("Reset scenario").click();
		await link("Stock & demand");
		await fit();
		await audit();
		await field("Search stock").fill("CAP-45");
		await choose("Location", "Shop");
		await expect(page.locator(".bin:not(.columns)")).toHaveCount(1);
		await btn("Edit Shop CAP-45-5").click();
		await field("On hand").fill("0");
		await btn("Apply scenario").click();
		await expect(page.locator(".scenario")).toContainText("To source 0 → 2");
		await btn("Reset scenario").click();
		await btn("Add part").click();
		await field("SKU").fill("test-7");
		await field("Part name").fill("Sample");
		await field("On hand").fill("8");
		await btn("Apply scenario").click();
		await field("Search stock").fill("TEST-7");
		await choose("Location", "");
		await expect(page.locator(".bin:not(.columns)")).toContainText("Sample");
		await btn("Reset demo").click();
		const header =
			"job_id,job_type,customer_name,scheduled_date,required_parts\n";
		const site = "Café <img src=x> 東京";
		const inventory = "sku,name,quantity\n";
		const jobs = `${header}ABC,=Test,${site},2026-07-28,F:3;Z:1`;
		const file = (name, body) =>
			field(name).setInputFiles({
				name: "sample.csv",
				mimeType: "text/csv",
				buffer: Buffer.from(body),
			});
		const start = async (i, j) => {
			await btn("New plan").click();
			await btn("Use the original CSV v1 pair").click();
			await file("Jobs CSV", j);
			await file("Inventory CSV", i);
			await choose("Jobs truck", "Truck 02");
			await choose("Inventory location", "Truck 02");
			await btn("Load files").click();
		};
		await start(`${inventory}F,Filtre,-1`, jobs);
		await expect(page.getByRole("alert")).toContainText("Inventory row 2");
		await audit();
		await expect(btn("Save JSON")).toHaveCount(0);
		await fit();
		await file("Inventory CSV", `${inventory}F,Filtre,1`);
		await btn("Load files").click();
		await ready("0 / 1");
		await expect(page.locator(".detail h2")).toHaveText(site);
		await expect(page.locator(".detail img")).toHaveCount(1);
		await expect(page.locator(".detail")).toContainText("Stage 1");
		await link("Packet");
		await fit();
		await audit();
		const boxes = page.getByRole("checkbox");
		await expect(boxes).toHaveCount(5);
		for (const box of await boxes.all()) await box.check();
		const report = await json();
		expect(report).toMatchObject({
			schema: "truck-ready/departure/3",
			source: "CSV v1",
			scenario: false,
			jobs: [{ id: "ABC", site, truck: "Truck 02", stage: 1, type: "=Test" }],
			summary: { short: 3, stage: 1, pickup: 0, gap: 3, shop: 0, ready: 0 },
		});
		expect(report.reviewed).toHaveLength(5);
		expect(report.summary.actions.map((a) => [a.kind, a.quantity])).toEqual([
			["STAGE", 1],
			["SOURCE", 2],
			["REORDER", null],
			["SOURCE", 1],
			["REORDER", null],
		]);
		const offline = await save("Offline copy", "html");
		await page.evaluate(() => {
			window.print = () => {
				document.body.dataset.print = "requested";
			};
		});
		await btn("Print").click();
		await expect(page.locator("body")).toHaveAttribute(
			"data-print",
			"requested",
		);
		await page.emulateMedia({ media: "print" });
		await expect(page.locator("header")).toBeHidden();
		await expect(page.locator("article")).toContainText(
			"5 of 5 lines reviewed",
		);
		if (width === 1440)
			await page.screenshot({ path: "test-results/print.png", fullPage: true });
		const pdf = await page.pdf({ path: info.outputPath("packet.pdf") });
		expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
		await page.emulateMedia({ media: "screen" });
		await page.reload();
		await expect(page.locator("article")).toContainText("Fictional demo");
		await start("", jobs);
		await ready("0 / 1");
		await link("Packet");
		expect((await json()).summary).toMatchObject({ short: 4, stage: 0 });
		await start(inventory, header);
		await expect(page.locator(".empty")).toContainText("No jobs");
		await link("Packet");
		await expect(btn("Save JSON")).toHaveCount(0);
		await start(inventory, `${header}AB,Service,Demo,2026-07-28,`);
		await expect(page.locator(".detail")).toContainText("Generic list");
		await link("Packet");
		await expect(btn("Save JSON")).toHaveCount(0);
		await link("Dispatch");
		await btn("Edit job").click();
		await page.getByRole("checkbox").check();
		await btn("Apply scenario").click();
		await link("Packet");
		expect((await json()).jobs[0].origin).toBe("Confirmed generic");
		await context.setOffline(true);
		await page.goto(pathToFileURL(offline).href);
		await expect(page.locator("article")).toContainText(site);
		await fit();
		await expect(page.locator("article")).toContainText("[x]");
		expect(await page.locator("img,script").count()).toBe(0);
		const copy = await page.pdf({ path: info.outputPath("offline.pdf") });
		expect(copy.subarray(0, 5).toString()).toBe("%PDF-");
		expect(errors).toEqual([]);
	});
}
