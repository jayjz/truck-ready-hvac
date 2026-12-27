import {
	countOf,
	inputSchema,
	validate,
	vehicle,
	type Input,
} from "../domain/model.ts";

export const fields = {
	sku: "SKU",
	name: "Part name",
	count: "Quantity",
	place: "Location",
	cost: "Unit cost",
	point: "Reorder point",
	id: "Work order",
	site: "Site",
	type: "Service",
	date: "Date",
	time: "Time",
	tech: "Technician",
	urgency: "Priority",
	parts: "Parts list",
};
export type Field = keyof typeof fields;
const aliases: Record<Field, string[]> = {
	sku: [
		"part number",
		"item code",
		"product code",
		"part no",
		"part #",
		"item number",
		"material code",
		"item sku",
		"part id",
	],
	name: [
		"description",
		"item",
		"name",
		"item name",
		"part description",
		"product name",
	],
	count: [
		"qty",
		"count",
		"on hand",
		"qty on hand",
		"quantity on hand",
		"on hand qty",
		"qty required",
		"required qty",
		"units",
		"stock qty",
		"quantity needed",
		"quantity required",
		"in stock",
	],
	place: [
		"truck",
		"truck id",
		"van",
		"vehicle",
		"vehicle id",
		"assigned truck",
		"stock location",
		"bin location",
		"truck #",
		"truck number",
		"warehouse",
		"van id",
	],
	cost: ["unit price", "cost", "price each"],
	point: ["min stock", "reorder level"],
	id: [
		"job id",
		"job number",
		"work order number",
		"work order #",
		"work order id",
		"wo",
		"wo #",
		"wo number",
		"ticket",
		"job #",
		"order id",
	],
	site: [
		"customer",
		"customer name",
		"site name",
		"service address",
		"account",
		"client",
		"property",
	],
	type: ["job type", "service type", "work type", "task", "call type"],
	date: [
		"scheduled date",
		"service date",
		"job date",
		"departure date",
		"appointment date",
		"scheduled",
	],
	time: ["start time", "appointment time", "scheduled time"],
	tech: ["assigned tech", "tech", "assigned technician", "assigned to"],
	urgency: ["urgency", "priority level"],
	parts: ["required parts", "parts required", "bom", "parts", "materials"],
};
const clean = (v: string) =>
	v
		.trim()
		.toLowerCase()
		.replace(/[_\s-]+/g, " ")
		.replace(/\.$/, "");
const dictionary = new Map<string, Field>();
for (const key of Object.keys(fields) as Field[])
	for (const name of [fields[key], ...aliases[key]])
		dictionary.set(clean(name), key);
export type Row = {
	kind: "Stock" | "Job";
	ref: string;
	values: Partial<Record<Field, string>>;
};
export type GridRow = { cells: string[]; line: number };
export function stop(message: string): never {
	throw new Error(message);
}
export const unknownLayout =
	"No clear stock or job table. Use headings such as Part number and On hand, or Work order and Service date.";
export function table(rows: GridRow[], source: string): Row[] {
	const data = rows.filter((r) => r.cells.some((v) => v.trim()));
	if (!data.length) stop("No readable rows. Choose a populated document.");
	// Allow one report title above a table. Never scan past data rows.
	if (
		data[0].cells.filter((v) => v.trim()).length === 1 &&
		data.length > 1 &&
		!dictionary.has(clean(data[0].cells.find((v) => v.trim()) ?? ""))
	)
		data.shift();
	const [header, ...body] = data;
	const keys = header.cells.map((v) => dictionary.get(clean(v)));
	const known = keys.filter(Boolean);
	if (
		known.length < 2 ||
		(!keys.includes("sku") && !keys.includes("id") && !keys.includes("parts"))
	)
		stop(unknownLayout);
	if (
		new Set(known).size !== known.length ||
		new Set(header.cells.map(clean)).size !== keys.length
	)
		stop(
			"Ambiguous columns. Keep one heading for each field, including quantity.",
		);
	if (
		keys.includes("parts") &&
		(keys.includes("sku") || keys.includes("count"))
	)
		stop("Ambiguous demand. Use a parts list or one SKU per line.");
	if (!body.length) stop("The table has headers but no data rows.");
	const job = keys.some(
		(k) =>
			k &&
			[
				"id",
				"date",
				"site",
				"type",
				"parts",
				"tech",
				"time",
				"urgency",
			].includes(k),
	);
	const quantity = clean(header.cells[keys.indexOf("count")] ?? "");
	if (
		(job && /on hand|stock/.test(quantity)) ||
		(!job && /required|needed/.test(quantity)) ||
		header.cells.some(
			(v, i) =>
				!keys[i] &&
				/\b(qty|quantity|available|on order|allocated|on hand)\b/.test(
					clean(v),
				),
		)
	)
		stop("Ambiguous quantity. Separate required parts from stock on hand.");
	if (job && keys.some((k) => k === "point" || k === "cost"))
		stop("Mixed stock and job fields. Choose separate tables.");
	if (!job && !keys.includes("count"))
		stop("Missing quantity heading. Select a count report.");
	if (header.cells.some((v) => !v.trim()))
		stop("Blank header. Choose a table with named columns.");
	return body.map(({ cells, line }) => {
		const ref = `${source} · row ${line}`;
		if (
			cells.length > keys.length ||
			cells.every((v, i) => !keys[i] || !v.trim())
		)
			stop(`${ref} — cannot match row to headings.`);
		const values: Row["values"] = {};
		keys.forEach((key, i) => {
			if (!key) return;
			const value = (cells[i] ?? "").trim();
			if (
				value.length > 2000 ||
				/[\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(value)
			)
				stop(`${ref} — unsupported text or length.`);
			values[key] = value;
		});
		if (values.place?.toLowerCase() === "shop") values.place = "Shop";
		if (values.urgency) values.urgency = values.urgency.toLowerCase();
		if (values.date)
			values.date = values.date.replace(
				/^(\d{4})\/(\d\d)\/(\d\d)$/,
				"$1-$2-$3",
			);
		if (values.time) values.time = values.time.replace(/^(\d):/, "0$1:");
		return { kind: job ? "Job" : "Stock", ref, values };
	});
}
export function labelled(lines: string[], source: string): Row[] {
	const labels: string[] = [],
		values: string[] = [];
	for (const [i, line] of lines.entries()) {
		const match = /^([^:]{1,48}):\s*(.*)$/.exec(line.trim());
		if (!match) {
			if (i === 0 && lines.length > 2) continue;
			stop("Ambiguous layout. Use a single labelled record or a table.");
		}
		if (!dictionary.has(clean(match[1])))
			stop("Unrecognized label. Use one clearly labelled record or a table.");
		labels.push(match[1]);
		values.push(match[2]);
	}
	return table(
		[
			{ cells: labels, line: 1 },
			{ cells: values, line: 1 },
		],
		source,
	);
}
export function columns(row: Row): Field[] {
	if (row.kind === "Stock")
		return ["sku", "count", "name", "place", "cost", "point"];
	return [
		"id",
		"site",
		"type",
		"date",
		"time",
		"place",
		"tech",
		...("parts" in row.values
			? ["parts" as const]
			: ["sku" as const, "count" as const]),
		"urgency",
	];
}
export function validateFleet(fleet: string[]) {
	if (!fleet.length) stop("Add at least one truck.");
	for (const t of fleet) validate(vehicle, t);
	if (new Set(fleet.map((t) => t.trim().toUpperCase())).size !== fleet.length)
		stop("Duplicate truck name. Use a unique name for each vehicle.");
}
function required(v: string | undefined, label: string) {
	return v?.trim() || stop(`Enter ${label}.`);
}
function amount(v: string | undefined, positive = false) {
	const n = countOf(required(v, "quantity"));
	if (positive && !n) stop("Required quantity must be at least one.");
	return n;
}
function demand(v: Row["values"]) {
	if (!("parts" in v))
		return [
			{
				sku: required(v.sku, "SKU"),
				need: amount(v.count, true),
				urgency: v.urgency || "medium",
			},
		];
	return required(v.parts, "a parts list")
		.split(";")
		.map((entry) => {
			const parts = entry.split(":").map((x) => x.trim());
			if (parts.length < 2 || parts.length > 3)
				stop("Enter each part as SKU:quantity with an optional :priority.");
			return {
				sku: required(parts[0], "SKU"),
				need: amount(parts[1], true),
				urgency: parts[2]?.toLowerCase() ?? (v.urgency || "medium"),
			};
		});
}
export function review(
	rows: Row[],
	fleet: string[],
	depot: string,
	empty = false,
) {
	const jobs = new Map<string, Input["jobs"][number]>();
	const bins = new Map<string, Input["stock"][number]>();
	const issues = new Map<number, string>();
	const roster = fleet.map((t) => t.trim());
	for (const [index, row] of rows.entries()) {
		const v = row.values;
		try {
			const place = required(
				v.place,
				row.kind === "Job" ? "an assigned truck" : "a stock location",
			);
			if (
				!roster.includes(place) &&
				!(place === "Shop" && row.kind === "Stock")
			)
				stop("Choose a location from your fleet.");
			if (row.kind === "Stock") {
				const cost = v.cost?.trim();
				if (cost && !/^\d+(\.\d{1,2})?$/.test(cost))
					stop("Enter a decimal unit cost, or clear the price.");
				const item = validate(inputSchema.shape.stock.element, {
					place,
					sku: required(v.sku, "SKU"),
					name: required(v.name, "part name"),
					count: amount(v.count),
					cost: cost ? Number(cost) : null,
					point: v.point?.trim() ? countOf(v.point) : undefined,
				});
				const key = `${place}|${item.sku}`;
				if (bins.has(key))
					stop(
						"Duplicate stock listing. Check the location and SKU or remove the duplicate.",
					);
				bins.set(key, item);
			} else {
				if (!v.date || !/^\d{4}-\d{2}-\d{2}$/.test(v.date))
					stop("Confirm the service date as YYYY-MM-DD.");
				const job = validate(inputSchema.shape.jobs.element, {
					id: required(v.id, "work order ID"),
					site: required(v.site, "site"),
					truck: place,
					tech: v.tech?.trim() || "Unassigned",
					date: v.date,
					time: v.time?.trim() || undefined,
					type: required(v.type, "service"),
					origin: "Entered",
					parts: demand(v),
				});
				const previous = jobs.get(job.id);
				if (
					previous &&
					(["date", "site", "type", "time", "tech", "truck"] as const).some(
						(k) => previous[k] !== job[k],
					)
				)
					stop(
						"Conflicting details for this work order. Verify its ID and assignment.",
					);
				const parts = [...(previous?.parts ?? []), ...job.parts];
				if (new Set(parts.map((p) => p.sku)).size !== parts.length)
					stop("Repeated SKU on one work order. Resolve the duplicate demand.");
				jobs.set(job.id, { ...job, parts });
			}
		} catch (e) {
			issues.set(index, (e as Error).message);
		}
	}
	try {
		validateFleet(roster);
		if (issues.size) stop("Resolve all highlighted rows before continuing.");
		if (!jobs.size) stop("Add a schedule or work order with parts.");
		if (!bins.size && !empty)
			stop("Add inventory or explicitly confirm no stock.");
		const input = validate(inputSchema, {
			schema: "truck-ready/input/3",
			source: "Reviewed documents",
			depot: required(depot, "depot name"),
			fleet: roster,
			stock: [...bins.values()],
			jobs: [...jobs.values()],
		});
		return { input, issues, message: "" };
	} catch (e) {
		return { input: undefined, issues, message: (e as Error).message };
	}
}
