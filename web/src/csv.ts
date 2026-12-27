import { parse } from "csv-parse/browser/esm/sync";
import {
	countOf,
	inputSchema,
	validate,
	type Truck,
	type Place,
} from "./domain/model.ts";

function rows(text: string, label: string, required: string[]) {
	if (!text.trim()) return [];
	let records: string[][];
	try {
		records = parse(text.replace(/\r\n?/g, "\n"), {
			bom: true,
			relax_column_count: true,
			to: 5002,
		});
	} catch (e) {
		throw new Error(
			label +
				" row " +
				(e as { lines: number }).lines +
				" — malformed CSV quoting.",
		);
	}
	let line = 1;
	let keys: string[] = [];
	const result = [];
	for (const row of records) {
		const start = line;
		line += 1 + row.reduce((n, c) => n + c.split("\n").length - 1, 0);
		if (row.length === 1 && !row[0].trim()) continue;
		if (!keys.length) {
			keys = row.map((k) => k.trim().toLowerCase().replaceAll(" ", "_"));
			if (keys.includes("") || new Set(keys).size !== keys.length)
				throw new Error(`${label} — blank or duplicate header.`);
			for (const field of required)
				if (!keys.includes(field))
					throw new Error(`${label} — missing ${field} header.`);
			continue;
		}
		if (row.length > keys.length)
			throw new Error(`${label} row ${start} — too many fields.`);
		const data = new Map(keys.map((k, i) => [k, row[i]?.trim() ?? ""]));
		result.push({ start, field: (key: string) => data.get(key) ?? "" });
	}
	if (records.length >= 5002)
		throw new Error(`${label} — limit of 5001 records including header.`);
	return result;
}
function defaults(type: string) {
	if (/install|heat_pump|replacement/i.test(type))
		return "LINESET-50:1:critical;PAD-CONC:1:high;WHIP-6/3:1:high;FILTER-20X25:2";
	if (/maintenance|tune/i.test(type))
		return "FILTER-20X25:2;FILTER-16X25:1:low;CAP-45-5:1";
	return "CAP-45-5:1:high;CAP-35-5:1;CONT-30A:1:high;FILTER-20X25:2:low";
}
function at<T>(label: string, line: number, fn: () => T) {
	try {
		return fn();
	} catch (e) {
		throw new Error(`${label} row ${line} — ${(e as Error).message}`);
	}
}
export function importCSV(
	inventory: string,
	schedule: string,
	truck: Truck,
	place: Place,
) {
	if (typeof inventory !== "string" || typeof schedule !== "string")
		throw new Error("Supply both CSV files.");
	if (!truck || !place) throw new Error("Select both locations.");
	const stock = rows(inventory, "Inventory", ["sku", "name", "quantity"]).map(
		({ start, field: f }) =>
			at("Inventory", start, () => {
				const cost = f("unit_cost");
				if (cost && !/^(?:\d+\.?\d*|\.\d+)$/.test(cost))
					throw new Error("Invalid unit_cost");
				return validate(inputSchema.shape.stock.element, {
					sku: f("sku"),
					name: f("name"),
					place,
					count: countOf(f("quantity")),
					point: countOf(f("reorder_point") || "5"),
					cost: cost ? Number(cost) : null,
				});
			}),
	);
	const seen = new Set<string>();
	const jobs = rows(schedule, "Jobs", [
		"job_id",
		"job_type",
		"customer_name",
		"scheduled_date",
	]).map(({ start, field: f }) =>
		at("Jobs", start, () => {
			const raw = f("required_parts");
			const parts = (raw || defaults(f("job_type")))
				.split(";")
				.filter((p) => p.trim())
				.map((p) => {
					const fields = p.split(":").map((s) => s.trim());
					if (fields.length < 2 || fields.length > 3)
						throw new Error("Use SKU:quantity[:urgency].");
					const [sku, count, urgency = "medium"] = fields;
					return { sku, need: countOf(count), urgency: urgency.toLowerCase() };
				});
			const job = validate(inputSchema.shape.jobs.element, {
				truck,
				tech: f("assigned_tech") || "Unassigned",
				id: f("job_id"),
				type: f("job_type"),
				site: f("customer_name"),
				date: f("scheduled_date"),
				origin: raw ? "Entered" : "Advisory",
				parts,
			});
			if (seen.has(job.id)) throw new Error("Duplicate job ID");
			seen.add(job.id);
			return job;
		}),
	);
	return validate(inputSchema, {
		schema: "truck-ready/input/3",
		fleet: [...new Set([truck, place].filter((x) => x !== "Shop"))],
		source: "CSV v1",
		depot: "Imported depot",
		jobs,
		stock,
	});
}
export async function readCSV(file: File) {
	if (file.size > 10000000) throw new Error("CSV exceeds 10 MB.");
	try {
		return new TextDecoder("utf-8", { fatal: true }).decode(
			await file.arrayBuffer(),
		);
	} catch {
		throw new Error("Use a readable UTF-8 CSV.");
	}
}
