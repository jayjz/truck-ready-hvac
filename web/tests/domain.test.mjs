import { table, review, labelled, columns } from "../src/intake/review.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { importCSV, readCSV } from "../src/csv.ts";
import { allocate, scoped, summarize } from "../src/domain/engine.ts";
import { changeJob, changeCount } from "../src/domain/model.ts";
import { packet, verifyPacket } from "../src/packet.ts";
const day = "2026-12-28",
	scope = { date: day, truck: "All trucks" },
	time = `${day}T12:00:00Z`;
const t = "Truck 01",
	u = "Truck 02";
const inv = "sku,name,quantity\n",
	jobs = "job_id,customer_name,scheduled_date,job_type,required_parts\n";
const row = `A,Depot,${day},Test,`;
const load = (i, j) => importCSV(inv + i, jobs + j, t, t);
const pair = {
	...load("cap,Foil,4", `${row}CAP:3:low\nB,Depot,${day},Test,CAP:3:high`),
	fleet: [t, u],
};
const summary = (x) => scoped(x, scope).summary;
test("v1 shared CSV, fixed oracle and intentional scoring difference", () => {
	const source = (f) => readFileSync(`tests/shared/${f}.csv`, "utf8");
	const python =
		process.platform === "win32"
			? "../.venv/Scripts/python.exe"
			: "../.venv/bin/python";
	const v1 = JSON.parse(
		execFileSync(python, ["tests/reference.py"], { encoding: "utf8" }),
	);
	assert.deepEqual(v1, {
		stage: { CAP: 4, FUSE: 1 },
		pickup: { CAP: 2, BELT: 2 },
		reorder: ["BELT"],
		score: 0.33,
		ready: ["B"],
	});
	const result = summary(importCSV(source("inventory"), source("jobs"), t, t));
	const sum = (kind) =>
		result.actions
			.filter((a) => a.kind === kind)
			.reduce((r, a) => {
				r[a.sku] = (r[a.sku] ?? 0) + a.quantity;
				return r;
			}, {});
	assert.deepEqual(sum("STAGE"), v1.stage);
	assert.deepEqual(sum("SOURCE"), v1.pickup);
	assert.deepEqual(Object.keys(sum("REORDER")), v1.reorder);
	assert.equal(result.ready, 0);
	assert.deepEqual(
		[result.pricedUnits, result.short, result.estimatedUSD],
		[2, 4, 25],
	);
});
test("4 units for 6, order-independent, edits and reset", () => {
	const plan = allocate(pair);
	assert.deepEqual(
		plan.jobs.map((j) => [j.id, j.stage, j.gap]),
		[
			["A", 1, 2],
			["B", 3, 0],
		],
	);
	assert.deepEqual(allocate({ ...pair, jobs: [...pair.jobs].reverse() }), plan);
	assert.equal(summary(changeCount(pair, t, "cap", "Foil", 6)).ready, 2);
	assert.equal(allocate(changeJob(pair, "A", t, "critical")).jobs[0].stage, 3);
	assert.equal(allocate(changeJob(pair, "A", t, "high")).jobs[0].stage, 3);
	assert.equal(summary(changeJob(pair, "B", u)).short, 3);
	assert.deepEqual(allocate(pair), plan);
	const later = {
		...pair,
		jobs: pair.jobs.map((j) => ({
			...j,
			date: j.id === "A" ? "2026-12-29" : day,
		})),
	};
	assert.throws(() => allocate(later), /departure day/);
	assert.equal(allocate(later, "2026-12-29").jobs[0].stage, 3);
	assert.equal(scoped(later, scope).jobs[0].stage, 3);
	assert.equal(allocate(changeJob(pair, "A", t, "high")).jobs[1].stage, 1);
});
test("two trucks share one shop, filters do not release hidden reservations", () => {
	const x = changeCount(changeJob(pair, "B", u), "Shop", "cap", "Foil", 2);
	const y = changeCount(x, t, "cap", "Foil", 0);
	assert.deepEqual(
		allocate(y).jobs.map((j) => [j.stage, j.lines[0].shop, j.lines[0].short]),
		[
			[0, 0, 3],
			[0, 2, 1],
		],
	);
	assert.equal(scoped(y, { date: day, truck: t }).summary.short, 3);
	assert.equal(summary(y).ready, 0);
});
test("capacity and conservation over 125 independent count combinations", () => {
	for (let a = 0; a <= 4; a++)
		for (let b = 0; b <= 4; b++)
			for (let c = 0; c <= 4; c++) {
				const x = changeCount(
					changeCount(
						changeCount(changeJob(pair, "B", u), t, "cap", "X", a),
						u,
						"cap",
						"X",
						b,
					),
					"Shop",
					"cap",
					"X",
					c,
				);
				const plan = allocate(x);
				const s = summarize(plan.jobs);
				assert.equal(s.stage, Math.min(a, 3) + Math.min(b, 3));
				assert.equal(s.shop, Math.min(c, 6 - s.stage));
				assert.equal(s.stage + s.shop + s.short, 6);
				for (const bin of plan.bins)
					assert.ok(bin.free >= 0 && bin.free + bin.allocated === bin.count);
			}
});
test("partial, absent, empty, unconfirmed", () => {
	const x = load("C,Cap,1", `${row}C:3;Z:2`);
	const s = summary(x);
	assert.deepEqual(
		s.actions.filter((a) => a.sku === "C").map((a) => a.quantity),
		[1, 2, null],
	);
	assert.deepEqual(
		s.actions.filter((a) => a.sku === "Z").map((a) => a.kind),
		["SOURCE", "REORDER"],
	);
	assert.equal(s.short, 4);
	assert.equal(summary(load("", `${row}C:2`)).short, 2);
	const blank = load("", ""),
		generic = load("CAP-45-5,Cap,5", row);
	assert.equal(summary(blank).jobs, 0);
	assert.equal(summary(generic).stage, 0);
	for (const data of [blank, generic])
		assert.throws(() => packet(data, scope, false, [], time));
	assert.equal(summary(changeJob(generic, "A", t, undefined, true)).stage, 1);
});
test("CSV syntax, row positions, UTF-8, IDs and validation boundaries", async () => {
	const good = `${row}C:1`;
	assert.throws(() => importCSV(undefined, jobs + good, t, t), /both/);
	for (const bad of ["", "-1", "0.5", "1e2", "Infinity", "99999999999"])
		assert.throws(() => load(`C,Cap,${bad}`, good), /row 2/);
	for (const bad of ["C:0", "C:", ";", "C:2:fast", "C:1:high:low", ":2"])
		assert.throws(() => load("", row + bad));
	for (const bad of [
		`${good}\n${good.toLowerCase()}`,
		good.replace(day, "2026-02-29"),
		good.replace(day, "tomorrow"),
		good.replace("A,", "=bad,"),
	])
		assert.throws(() => load("", bad));
	for (const bad of [
		"sku,name,sku,quantity",
		"sku,name",
		"sku,,quantity",
		'sku,name,quantity\nC,"broken,1',
	])
		assert.throws(() => importCSV(bad, jobs, t, t));
	assert.throws(() => load('C,"one\ntwo",1\nZ,z,-1', good), /row 4/);
	assert.throws(() => importCSV("", jobs, t, ""));
	await assert.rejects(readCSV(new File([new Uint8Array([255])], "bad.csv")));
	assert.equal(
		importCSV(
			'\ufeff SKU , Name ,quantity\nc,"one, two",1',
			jobs + good,
			t,
			"Shop",
		).stock[0].name,
		"one, two",
	);
	for (const bad of [
		null,
		{},
		{ ...pair, schema: "old" },
		{ ...pair, stock: [{ ...pair.stock[0], count: NaN }] },
	])
		assert.throws(() => allocate(bad));
});
test("documented v1 samples stay advisory until confirmed", () => {
	const sample = (file) => readFileSync(`../data/samples/${file}.csv`, "utf8");
	const x = importCSV(sample("inventory"), sample("jobs"), t, t);
	assert.equal(x.stock.length, 10);
	const plan = scoped(x, { date: "2026-07-28", truck: t });
	assert.equal(plan.summary.unresolved, 3);
	assert.equal(plan.summary.short, 1);
	assert.equal(plan.summary.stage, 4);
	assert.equal(plan.summary.estimatedUSD, 185);
	assert.throws(() =>
		packet(x, { date: "2026-07-28", truck: t }, false, [], time),
	);
});
test("packet roundtrip, stale and corrupt data rejected", () => {
	const p = packet(pair, scope, true, ["B|0|STAGE"], time);
	const json = JSON.stringify(p);
	assert.deepEqual(verifyPacket(json, pair, true), p);
	for (const bad of [
		"{",
		json.replace("departure/3", "departure/1"),
		json.replace("STAGE", "WRONG"),
		json.replace('"stage":4', '"stage":6'),
	])
		assert.throws(() => verifyPacket(bad, pair, true));
	assert.throws(() => verifyPacket(json, changeJob(pair, "A", u), true));
	assert.throws(() => verifyPacket(json, pair, false));
});
test("one day, eight vehicles, one shop and distinct external action", () => {
	const fleet = Array.from({ length: 8 }, (_, i) => `Van ${i + 1}`);
	const x = {
		...pair,
		fleet,
		stock: [
			{ ...pair.stock[0], count: 1, place: fleet[7] },
			{ ...pair.stock[0], count: 1, place: "Shop" },
		],
		jobs: pair.jobs.map((j, i) => ({
			...j,
			truck: fleet[7],
			date: i ? "2026-12-29" : day,
		})),
	};
	const s = summary(x);
	assert.deepEqual(
		s.actions.map((a) => [a.kind, a.quantity]),
		[
			["STAGE", 1],
			["PICK_UP", 1],
			["SOURCE", 1],
			["REORDER", null],
		],
	);
	assert.deepEqual([s.jobs, s.stage, s.pickup, s.short], [1, 1, 1, 1]);
	assert.throws(
		() => allocate({ ...x, fleet: [...fleet, "van 8"] }, day),
		/Duplicate/,
	);
	assert.throws(() => changeJob(x, "A", "UNKNOWN"), /Unknown/);
	assert.throws(() => allocate({ ...x, fleet: ["Shop"] }, day));
	assert.equal(
		scoped(x, { date: "2026-12-29", truck: "Van 8" }).summary.stage,
		1,
	);
});
test("intake rejects conflicting demand and stock headings", () => {
	for (const cells of [
		["SKU", "Name", "Required qty"],
		["Work order", "SKU", "On hand"],
		["SKU", "Qty", "Available"],
		["SKU", "Qty", "Quantity"],
		["Work order", "SKU", "Parts list"],
	]) {
		assert.throws(
			() =>
				table(
					[
						{ cells, line: 1 },
						{ cells: ["A", "B", "1"], line: 2 },
					],
					"fixture",
				),
			/Ambiguous/,
		);
	}
});
test("review blocks inferred counts, duplicate lines, invalid dates and mismatched assignments", () => {
	const stock = labelled(
		["Part number: A", "Description: Filter", "Location: Shop", "On hand: 0"],
		"count",
	)[0];
	const job = labelled(
		[
			"Work order: T",
			"Service: Visit",
			"Site: Shop",
			"Truck: Van",
			"Date: 2026-12-28",
			"Parts: A:1",
			"Priority: HIGH",
		],
		"ticket",
	)[0];
	const plan = (...rows) => review(rows, ["Van"], "Depot");
	assert.ok(columns(job).includes("urgency"));
	assert.equal(plan(job, stock).input.jobs[0].parts[0].urgency, "high");
	assert.equal(plan(job, stock).input.stock[0].count, 0);
	assert.equal(plan(job).input, undefined);
	assert.deepEqual(review([job], ["Van"], "Depot", true).input.stock, []);
	for (const [line, values] of [
		[stock, { count: "" }],
		[stock, { count: "-1" }],
		[job, { parts: "A:0" }],
		[job, { place: "" }],
		[job, { place: "Other" }],
		[job, { date: "01/02/26" }],
		[job, { time: "25:00" }],
	]) {
		const changed = { ...line, values: { ...line.values, ...values } };
		const result = plan(changed, line === stock ? job : stock);
		assert.equal(result.input, undefined);
		assert.ok(result.issues.has(0));
	}
	assert.match(plan(job, stock, job).issues.get(2), /Repeated/);
	assert.match(plan(job, stock, stock).issues.get(2), /Duplicate/);
	assert.match(
		plan(job, stock, {
			...job,
			values: { ...job.values, site: "Elsewhere" },
		}).issues.get(2),
		/Conflicting/,
	);
});
