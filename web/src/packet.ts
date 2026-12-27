import { z } from "zod";
import { scoped, type Scope } from "./domain/engine.ts";
import { vehicle, validate, type Input } from "./domain/model.ts";

const header = z.object({
	schema: z.literal("truck-ready/departure/3"),
	generatedAt: z.iso.datetime(),
	scope: z.strictObject({
		date: z.iso.date(),
		truck: z.union([vehicle, z.literal("All trucks")]),
	}),
	reviewed: z.array(z.string()),
});
export function packet(
	input: Input,
	scope: Scope,
	scenario: boolean,
	reviewed: string[],
	generatedAt: string,
) {
	const { jobs, summary } = scoped(input, scope);
	if (!jobs.length || summary.unresolved)
		throw new Error("Resolve all selected jobs before export.");
	const meta = validate(header, {
		schema: "truck-ready/departure/3",
		generatedAt,
		scope,
		reviewed,
	});
	const keys = new Set(summary.actions.map((a) => a.key));
	if (
		new Set(reviewed).size !== reviewed.length ||
		reviewed.some((k) => !keys.has(k))
	)
		throw new Error("Invalid review list");
	return {
		...meta,
		allocation: "Selected day only. Recheck stock before another departure.",
		depot: input.depot,
		source: input.source,
		scenario,
		jobs,
		summary,
		notice:
			"Review only. No stock movement, compatibility check or order. Reorder flags add no units.",
	};
}
// Verify a saved packet against its source snapshot. Never restore stock from a report.
export function verifyPacket(json: string, input: Input, scenario: boolean) {
	const parsed: unknown = JSON.parse(json);
	const { scope, generatedAt, reviewed } = validate(header, parsed);
	const expected = packet(input, scope, scenario, reviewed, generatedAt);
	if (JSON.stringify(parsed) !== JSON.stringify(expected))
		throw new Error("Packet does not match source");
	return expected;
}
