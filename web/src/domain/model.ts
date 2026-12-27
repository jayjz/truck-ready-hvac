import { z } from "zod";

export const levels = ["critical", "high", "medium", "low"] as const;
export const states = ["Ready", "Partial", "Not ready", "Unresolved"] as const;
export type Truck = string;
export type Place = string;
export type Level = (typeof levels)[number];
const label = z.string().trim().min(1).max(180);
export const code = label
	.toUpperCase()
	.regex(
		/^[\p{L}\p{N}][\p{L}\p{N}_. /-]*$/u,
		"Use letters, digits, spaces, slash, dot, dash or underscore",
	);
export const vehicle = label
	.max(40)
	.regex(
		/^[\p{L}\p{N}][\p{L}\p{N} ._/-]*$/u,
		"Use a truck name with letters or numbers",
	)
	.refine(
		(v) => !/^(shop|all trucks|all locations)$/i.test(v),
		"This name is reserved",
	);
const units = z.int().min(0).max(999999);
const item = z.strictObject({
	sku: code,
	name: label,
	place: z.union([vehicle, z.literal("Shop")]),
	count: units,
	point: units.default(5),
	cost: z.number().min(0).max(999999).nullable().default(null),
});
const part = z.strictObject({
	sku: code,
	need: units.min(1),
	urgency: z.enum(levels),
});
const job = z.strictObject({
	id: code,
	truck: vehicle,
	tech: label,
	site: label,
	type: label,
	date: z.iso.date().refine((d) => !d.startsWith("0000")),
	time: z.iso.time({ precision: -1 }).optional(),
	origin: z.enum(["Entered", "Advisory", "Confirmed generic"]),
	parts: z.array(part).min(1).max(100),
});
export const inputSchema = z
	.strictObject({
		schema: z.literal("truck-ready/input/3"),
		source: z.enum(["Fictional demo", "CSV v1", "Reviewed documents"]),
		depot: label,
		fleet: z.array(vehicle).min(1),
		jobs: z.array(job).max(500),
		stock: z.array(item).max(5000),
	})
	.superRefine((input, ctx) => {
		const fleet = new Set(input.fleet);
		if (
			new Set(input.fleet.map((t) => t.toUpperCase())).size !==
			input.fleet.length
		)
			ctx.addIssue({ code: "custom", message: "Duplicate truck name" });
		if (
			input.jobs.some((j) => !fleet.has(j.truck)) ||
			input.stock.some((i) => i.place !== "Shop" && !fleet.has(i.place))
		)
			ctx.addIssue({
				code: "custom",
				message: "Unknown truck. Assign each row to the configured fleet.",
			});
		const ids = new Set<string>();
		input.jobs.forEach((j, i) => {
			if (ids.has(j.id))
				ctx.addIssue({
					code: "custom",
					path: ["jobs", i, "id"],
					message: "Duplicate job ID",
				});
			ids.add(j.id);
		});
	});
export type Input = z.infer<typeof inputSchema>;
export type Job = Input["jobs"][number];
export type Item = Input["stock"][number];

export function validate<T>(schema: z.ZodType<T>, data: unknown): T {
	const result = schema.safeParse(data);
	if (!result.success) {
		const issue = result.error.issues[0];
		throw new Error(`${issue.path.join(".")} — ${issue.message}`);
	}
	return result.data;
}
export function countOf(raw: string) {
	if (!/^\d+$/.test(raw.trim()))
		throw new Error("Enter a whole quantity from 0 to 999999.");
	return validate(units, Number(raw));
}
export function changeCount(
	input: Input,
	place: Place,
	sku: string,
	name: string,
	count: number,
) {
	const key = validate(code, sku);
	const match = (row: Item) => row.place === place && row.sku === key;
	const existing = input.stock.find(match);
	const stock = input.stock.filter((row) => !match(row));
	stock.push(validate(item, { ...existing, place, sku: key, name, count }));
	return validate(inputSchema, { ...input, stock });
}
export function changeJob(
	input: Input,
	id: string,
	truck: Truck,
	urgency?: Level,
	confirm = false,
) {
	const jobs = input.jobs.map((j) =>
		j.id !== id
			? j
			: {
					...j,
					truck,
					origin:
						confirm && j.origin === "Advisory" ? "Confirmed generic" : j.origin,
					parts: j.parts.map((p) => ({ ...p, urgency: urgency ?? p.urgency })),
				},
	);
	return validate(inputSchema, { ...input, jobs });
}
