import {
	inputSchema,
	levels,
	type states,
	validate,
	type Input,
	type Item,
	type Job,
	type Place,
	type Truck,
} from "./model.ts";
const compare = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
const key = (place: Place, sku: string) => `${place}|${sku}`;
type Bin = Item & {
	allocated: number;
	free: number;
	unmet: number;
	absent: boolean;
};
type Line = Job["parts"][number] & {
	name: string;
	stage: number;
	shop: number;
	short: number;
	pickup: number;
	reason: string;
	reorder: string | null;
	cost: number | null;
	index: number;
};
export type Result = Job & {
	lines: Line[];
	state: (typeof states)[number];
	priority: Line["urgency"];
	stage: number;
	need: number;
	pickup: number;
};
export function allocate(raw: Input) {
	const input = validate(inputSchema, raw);
	const bins = new Map<string, Bin>();
	const names = new Map<string, string>();
	for (const row of input.stock) {
		const k = key(row.place, row.sku);
		const old = bins.get(k);
		if (old) {
			old.count += row.count;
			old.free += row.count;
		} else
			bins.set(k, {
				...row,
				allocated: 0,
				free: row.count,
				unmet: 0,
				absent: false,
			});
		if (!names.has(row.sku)) names.set(row.sku, row.name);
	}
	function get(place: Place, sku: string) {
		const k = key(place, sku);
		const bin = bins.get(k) ?? {
			place,
			sku,
			name: names.get(sku) ?? sku,
			cost: null,
			count: 0,
			point: 5,
			allocated: 0,
			free: 0,
			unmet: 0,
			absent: true,
		};
		bins.set(k, bin);
		return bin;
	}
	function take(bin: Bin, need: number) {
		const amount = Math.min(need, bin.free);
		bin.allocated += amount;
		bin.free -= amount;
		return amount;
	}
	const jobs: Result[] = input.jobs.map((job) => ({
		...job,
		lines: [],
		state: "Unresolved",
		stage: 0,
		need: 0,
		pickup: 0,
		priority:
			levels.find((u) => job.parts.some((p) => p.urgency === u)) ?? "low",
	}));
	const demand = jobs.flatMap((job) =>
		job.parts.map((part, index) => ({ job, part, index })),
	);
	demand.sort(
		(a, b) =>
			levels.indexOf(a.part.urgency) - levels.indexOf(b.part.urgency) ||
			compare(a.job.date, b.job.date) ||
			compare(a.job.id, b.job.id) ||
			a.index - b.index,
	);
	for (const { job, part, index } of demand) {
		if (job.origin === "Advisory") continue;
		const { sku, need } = part;
		const truck = get(job.truck, sku);
		const stage = take(truck, need);
		const pickup = need - stage;
		const depot = pickup ? get("Shop", sku) : undefined;
		const shop = depot ? take(depot, pickup) : 0;
		const short = pickup - shop;
		truck.unmet += pickup;
		if (depot) depot.unmet += short;
		const reason = !pickup
			? "Covered on truck"
			: truck.absent
				? "No truck listing"
				: truck.count === 0
					? "Truck count is zero"
					: truck.allocated > stage
						? "Earlier reservations reduced stock"
						: "Truck count below demand";
		const reorder = truck.absent
			? "Add to truck stock list"
			: truck.count <= truck.point
				? "At or below truck reorder point"
				: null;
		job.lines.push({
			...part,
			index,
			name: truck.name,
			stage,
			pickup,
			shop,
			short,
			reason,
			reorder,
			cost: truck.cost ?? depot?.cost ?? null,
		});
		job.need += need;
		job.stage += stage;
		job.pickup += pickup;
		job.state =
			job.pickup === 0 ? "Ready" : job.stage ? "Partial" : "Not ready";
	}
	jobs.sort(
		(a, b) =>
			compare(a.date, b.date) ||
			compare(a.time ?? "", b.time ?? "") ||
			compare(a.id, b.id),
	);
	return {
		jobs,
		bins: [...bins.values()].sort(
			(a, b) => compare(a.sku, b.sku) || compare(a.place, b.place),
		),
	};
}
export function summarize(jobs: Result[]) {
	const actions = jobs.flatMap((job) =>
		job.lines.flatMap((l) => {
			const base = {
				job: job.id,
				truck: job.truck,
				tech: job.tech,
				sku: l.sku,
				name: l.name,
				urgency: l.urgency,
			};
			function action(
				kind: "STAGE" | "PICK_UP" | "REORDER",
				quantity: number | null,
				reason: string,
			) {
				return {
					...base,
					key: [job.id, l.index, kind].join("|"),
					kind,
					quantity,
					reason,
				};
			}
			return [
				...(l.stage ? [action("STAGE", l.stage, "Reserved on truck")] : []),
				...(l.pickup
					? [
							action(
								"PICK_UP",
								l.pickup,
								l.reason +
									" · " +
									l.shop +
									" from shop, " +
									l.short +
									" to source",
							),
						]
					: []),
				...(l.reorder ? [action("REORDER", null, l.reorder)] : []),
			];
		}),
	);
	const lines = jobs.flatMap((j) => j.lines);
	const total = (field: "shop" | "short" | "stage" | "pickup") =>
		lines.reduce((n, l) => n + l[field], 0);
	const priced = lines.filter((l) => l.short && l.cost !== null);
	return {
		ready: jobs.filter((j) => j.state === "Ready").length,
		jobs: jobs.length,
		unresolved: jobs.filter((j) => j.state === "Unresolved").length,
		stage: total("stage"),
		pickup: total("pickup"),
		shop: total("shop"),
		short: total("short"),
		pricedUnits: priced.reduce((n, l) => n + l.short, 0),
		estimatedUSD: priced.length
			? priced.reduce(
					(n, l) => n + Math.round((l.cost ?? 0) * 100) * l.short,
					0,
				) / 100
			: null,
		actions,
	};
}
export type Scope = { date: string; truck: Truck | "All trucks" };
export function scoped(input: Input, scope: Scope) {
	const plan = allocate(input);
	const jobs = plan.jobs.filter(
		(j) =>
			j.date === scope.date &&
			(scope.truck === "All trucks" || j.truck === scope.truck),
	);
	return {
		...plan,
		jobs,
		summary: summarize(jobs),
		fleet: summarize(plan.jobs),
	};
}
