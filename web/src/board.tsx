import { useState } from "react";
import {
	Check,
	CircleDashed,
	ChevronRight,
	CircleAlert,
	CircleCheck,
	CircleHelp,
	ClipboardList,
	Clock3,
	PackageOpen,
	Pencil,
	Search,
	Truck as Van,
	Warehouse,
	Plus,
} from "lucide-react";
import { options, type Editor } from "./forms.tsx";
import { levels, states, places, type Input } from "./domain/model.ts";
import type { Result, scoped } from "./domain/engine.ts";
export type Plan = ReturnType<typeof scoped>;
type Open = (e: Editor) => void;
export function Overview({ summary: s }: { summary: Plan["summary"] }) {
	return (
		<div className="overview">
			<div>
				<span className="metric">
					<CircleCheck />
					Jobs ready
				</span>
				<strong data-testid="ready">
					{s.jobs ? (
						<>
							{s.ready}
							<small> / {s.jobs}</small>
						</>
					) : (
						"—"
					)}
				</strong>
				<div className="track">
					{Array.from({ length: Math.min(s.jobs, 24) }, (_, i) => i + 1).map(
						(n) => (
							<i
								key={n}
								className={
									n <= (s.ready / s.jobs) * Math.min(s.jobs, 24) ? "filled" : ""
								}
							/>
						),
					)}
				</div>
			</div>
			<div>
				<span className="metric">
					<Van />
					On truck
				</span>
				<strong>{s.stage}</strong> {s.stage === 1 ? "unit" : "units"} to stage
			</div>
			<div>
				<span className="metric">
					<Warehouse />
					Shop pickup
				</span>
				<strong>{s.shop}</strong> {s.shop === 1 ? "unit" : "units"} reserved
			</div>
			<div>
				<span className="metric">
					<PackageOpen />
					To source
				</span>
				<strong>{s.short}</strong> {s.short === 1 ? "unit" : "units"} short
			</div>
		</div>
	);
}
function Badge({ state }: { state: Result["state"] }) {
	const Icon =
		state === "Ready"
			? CircleCheck
			: state === "Partial"
				? CircleDashed
				: state === "Unresolved"
					? CircleHelp
					: CircleAlert;
	return (
		<span className={`badge ${state.split(" ")[0]}`}>
			<Icon />
			{state}
		</span>
	);
}
function Detail({ job, plan, edit }: { job: Result; plan: Plan; edit: Open }) {
	return (
		<section className="detail sheet">
			<div className="fleet">
				<div className="row">
					<span>
						<Van />
						{job.truck}
					</span>
					<span>{job.tech}</span>
				</div>
				<img src="./van.svg" alt="" />
			</div>
			<div className="detailBody">
				<div className="row">
					<h2>{job.site}</h2>
					<button className="quiet" type="button" onClick={() => edit({ job })}>
						<Pencil />
						Edit job
					</button>
				</div>
				<p>
					{job.id} · {job.type} ·{" "}
					<b className={`level ${job.priority}`}>{job.priority}</b>
				</p>
				<div className="row partHead">
					<h3>Load plan</h3>
					<span>
						{job.origin === "Advisory"
							? "Review required"
							: `${job.stage} of ${job.need} on truck`}
					</span>
				</div>
				{job.origin === "Advisory" ? (
					<>
						<p>
							Generic list only. Check applicability and quantities in Edit job
							before allocating.
						</p>
						{job.parts.map((p) => (
							<div key={p.sku}>
								{p.need} × {p.sku} · {p.urgency}
							</div>
						))}
					</>
				) : (
					job.lines.map((l) => {
						const bin = plan.bins.find(
							(b) => b.sku === l.sku && b.place === job.truck,
						);
						return (
							<div key={l.index} className="part">
								<div className="row">
									<b>{l.name}</b>
									<button
										type="button"
										className="icon"
										aria-label={`Edit count ${l.sku}`}
										title="Edit truck count"
										onClick={() => edit({ item: bin })}
									>
										<Pencil />
									</button>
								</div>
								<small>
									{l.sku} · Need {l.need} · {l.urgency}
								</small>
								<div className="actions">
									{l.stage > 0 && (
										<span>
											<Check />
											Stage {l.stage}
										</span>
									)}
									{l.shop > 0 && (
										<span className="amber">
											<Warehouse />
											Pick up {l.shop}
										</span>
									)}
									{l.short > 0 && (
										<span className="red">
											<CircleAlert />
											Source {l.short}
										</span>
									)}
								</div>
								{l.pickup > 0 && (
									<small>
										{l.reason}. {l.shop > 0 && `${l.shop} reserved at shop.`}{" "}
										{l.short > 0 && "Shop cannot cover the balance."}
									</small>
								)}
							</div>
						);
					})
				)}
				<small className="foot">
					{job.origin} parts list · Equipment fit unverified
				</small>
			</div>
		</section>
	);
}
export function Board({ plan, edit }: { plan: Plan; edit: Open }) {
	const [tech, setTech] = useState(""),
		[urgency, setUrgency] = useState(""),
		[state, setState] = useState(""),
		[id, select] = useState("");
	const visible = plan.jobs.filter(
		(j) =>
			(!tech || tech === j.tech) &&
			(!urgency || j.priority === urgency) &&
			(!state || state === j.state),
	);
	const selected = visible.find((j) => j.id === id) ?? visible[0];
	return (
		<div className="board">
			<div className="left">
				<Overview summary={plan.summary} />
				<section className="queue sheet">
					<div className="tools">
						<h2>
							Schedule <small>{visible.length}</small>
						</h2>
						<div className="filters">
							<select
								aria-label="Technician"
								value={tech}
								onChange={(e) => setTech(e.target.value)}
							>
								<option value="">All techs</option>
								{options([...new Set(plan.jobs.map((j) => j.tech))])}
							</select>
							<select
								aria-label="Urgency"
								value={urgency}
								onChange={(e) => setUrgency(e.target.value)}
							>
								<option value="">Urgency</option>
								{options(levels)}
							</select>
							<select
								aria-label="State"
								value={state}
								onChange={(e) => setState(e.target.value)}
							>
								<option value="">Status</option>
								{options(states)}
							</select>
						</div>
					</div>
					<div className="job columns">
						<span>
							<Clock3 /> Time
						</span>
						<span>Work order</span>
						<span>Assignment</span>
						<span>On truck</span>
						<span>Status</span>
					</div>
					{visible.map((j) => (
						<button
							className="job"
							key={j.id}
							type="button"
							aria-pressed={selected === j}
							onClick={() => {
								select(j.id);
								if (window.matchMedia("(max-width:1020px)").matches) {
									const jump =
										document.querySelector<HTMLSelectElement>(".jump");
									jump?.focus();
									jump?.scrollIntoView({ block: "start" });
								}
							}}
						>
							<span className="time">
								{j.time ?? "—"}
								<small className={`level ${j.priority}`}>{j.priority}</small>
							</span>
							<span>
								<b>{j.site}</b>
								<small>
									{j.id} · {j.type}
								</small>
							</span>
							<span>
								{j.truck}
								<small>{j.tech}</small>
							</span>
							<span>
								{j.state === "Unresolved" ? "—" : `${j.stage} / ${j.need}`}
							</span>
							<span>
								<Badge state={j.state} />
							</span>
							<ChevronRight />
						</button>
					))}
					{!selected && (
						<p className="empty">
							{!plan.jobs.length
								? "No jobs here. Change truck or import a schedule."
								: "No matches. Clear a filter to see more jobs."}
						</p>
					)}
				</section>
				<p className="note">
					<ClipboardList />
					Readiness counts jobs with every unit on the assigned truck. Priority
					follows urgency, date, job ID and line. Filters only change the list.{" "}
					{plan.summary.unresolved > 0 &&
						"Advisory jobs excluded from unit totals."}
				</p>
			</div>
			{selected && (
				<div className="right">
					<select
						className="jump"
						aria-label="Selected work order"
						value={selected.id}
						onChange={(e) => select(e.target.value)}
					>
						{visible.map((j) => (
							<option key={j.id} value={j.id}>
								{j.time} {j.site} · {j.state}
							</option>
						))}
					</select>
					<Detail job={selected} plan={plan} edit={edit} />
				</div>
			)}
		</div>
	);
}
export function Stock({
	plan,
	edit,
	input,
}: {
	plan: Plan;
	edit: Open;
	input: Input;
}) {
	const [query, search] = useState(""),
		[place, filter] = useState("");
	const rows = plan.bins.filter(
		(b) =>
			(!place || place === b.place) &&
			`${b.name} ${b.sku}`.toLowerCase().includes(query.toLowerCase()),
	);
	return (
		<section className="sheet stock">
			<div className="tools">
				<label className="search">
					<Search />
					<input
						aria-label="Search stock"
						placeholder="Search part or SKU"
						value={query}
						onChange={(e) => search(e.target.value)}
					/>
				</label>
				<select
					aria-label="Location"
					value={place}
					onChange={(e) => filter(e.target.value)}
				>
					<option value="">All locations</option>
					{options(places)}
				</select>
				<button className="primary" type="button" onClick={() => edit({})}>
					<Plus />
					Add part
				</button>
			</div>
			<p>
				{input.depot} · All dates and trucks. Truck gaps flow to shop demand.
				Only unmet shop units need sourcing. Absent rows have no listed supply.
			</p>
			<div className="bin columns">
				<span>Part</span>
				<span>Location</span>
				<span>On hand</span>
				<span>Allocated</span>
				<span>Free</span>
				<span>Unmet</span>
			</div>
			{rows.map((b) => (
				<div className="bin" key={b.place + b.sku}>
					<span>
						<b>{b.name}</b>
						<small>{b.sku}</small>
					</span>
					<span>{b.place}</span>
					<span>
						<small>On hand</small>
						{b.absent ? "Absent" : b.count}
					</span>
					<span>
						<small>Allocated</small>
						{b.allocated}
					</span>
					<span>
						<small>Free</small>
						{b.free}
					</span>
					<span className={b.unmet ? "red" : ""}>
						<small>Unmet</small>
						{b.unmet}
					</span>
					<button
						type="button"
						className="quiet"
						aria-label={`Edit ${b.place} ${b.sku}`}
						onClick={() => edit({ item: b })}
					>
						<Pencil />
						Edit
					</button>
				</div>
			))}
			{!rows.length && (
				<p className="empty">No stock matches. Clear filters or add a part.</p>
			)}
		</section>
	);
}
