import {
	inputSchema,
	validate,
	type Item,
	type Job,
	type Truck,
	type Place,
	type Level,
} from "../domain/model.ts";

const north = "North depot",
	south = "South depot";
export const depots = [north, south];
export const demoFleet = ["Truck 01", "Truck 02", "Truck 03"] as const;
const [one, two, three] = demoFleet;
const [cap, filter, cont, whip, belt, motor, drain] = [
	"CAP-45-5",
	"FLT-20X25",
	"CNT-30A",
	"WHIP-6",
	"BLT-48",
	"MTR-1/2",
	"DRN-3/4",
];
const catalog: Record<string, [string, number]> = {
	[cap]: ["Dual run capacitor", 18.5],
	[filter]: ["20 × 25 air filter", 8],
	[cont]: ["30 A contactor", 24],
	[whip]: ["Disconnect whip", 22],
	[belt]: ["48″ blower belt", 12],
	[motor]: ["Condenser fan motor", 145],
	[drain]: ["Drain fitting", 3],
};
function bin(place: Place, sku: string, count: number): Item {
	const [name, cost] = catalog[sku];
	return { place, sku, count, name, cost, point: 1 };
}
function call(
	id: number,
	time: string,
	site: string,
	type: string,
	truck: Truck,
	urgency: Level,
	lines: [string, number][],
	date = "2026-07-28",
): Job {
	return {
		id: `WO-${id}`,
		date,
		time,
		site,
		type,
		truck,
		tech: truck === one ? "Alex R." : truck === two ? "Sam K." : "Jo M.",
		origin: "Entered",
		parts: lines.map(([sku, need]) => ({ sku, need, urgency })),
	};
}
export function demo(depot = north) {
	const local = depot === north;
	const jobs = local
		? [
				call(1042, "07:30", "Maple Court", "No cooling", one, "critical", [
					[cap, 3],
					[cont, 1],
					[filter, 2],
				]),
				call(1043, "08:00", "Summit Plaza", "Seasonal service", two, "medium", [
					[filter, 3],
					[drain, 1],
				]),
				call(1044, "09:15", "Cedar Works", "Fan replacement", three, "high", [
					[motor, 1],
					[whip, 1],
				]),
				call(1045, "10:30", "Harbor Point", "Airflow check", one, "medium", [
					[filter, 2],
					[belt, 1],
				]),
				call(
					1046,
					"12:00",
					"Birch Terrace",
					"Compressor service",
					two,
					"high",
					[
						[cont, 1],
						[cap, 1],
					],
				),
				call(1047, "13:45", "Parkside Annex", "Filter change", three, "low", [
					[filter, 4],
				]),
				call(1048, "15:15", "Willow Hall", "Belt replacement", one, "low", [
					[belt, 2],
				]),
				call(
					1050,
					"09:00",
					"Oak Junction",
					"Seasonal service",
					two,
					"medium",
					[[filter, 2]],
					"2026-07-29",
				),
			]
		: [
				call(2050, "08:00", "Quarry House", "Drain service", one, "high", [
					[drain, 2],
				]),
				call(2051, "09:45", "Rail Yard", "Filter change", two, "low", [
					[filter, 2],
				]),
			];
	const stock = local
		? [
				bin(one, cap, 1),
				bin(one, cont, 3),
				bin(one, filter, 6),
				bin(one, belt, 2),
				bin(two, filter, 6),
				bin(two, drain, 2),
				bin(two, cont, 2),
				bin(two, cap, 3),
				bin(three, filter, 4),
				bin(three, whip, 0),
				bin("Shop", cap, 2),
				bin("Shop", whip, 1),
				bin("Shop", belt, 3),
				bin("Shop", filter, 12),
			]
		: [bin(one, drain, 3), bin("Shop", filter, 1)];
	return validate(inputSchema, {
		schema: "truck-ready/input/3",
		fleet: [one, two, three],
		depot,
		source: "Fictional demo",
		jobs,
		stock,
	});
}
