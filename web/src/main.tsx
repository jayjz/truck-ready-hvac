import mark from "./mark.svg";
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
	CalendarDays,
	ChevronDown,
	ClipboardCheck,
	LayoutList,
	Package,
	RotateCcw,
	Truck,
	Upload as UploadIcon,
	Warehouse,
} from "lucide-react";
import "@fontsource-variable/public-sans";
import "@fontsource/barlow-condensed/700.css";
import "./style.css";
import { Setup } from "./intake/Setup.tsx";
import { Board, Stock } from "./board.tsx";
import { Departure } from "./departure.tsx";
import { Edit, Modal, options, Upload, type Editor } from "./forms.tsx";
import { demo, depots } from "./fixtures/demo.ts";
import type { Input } from "./domain/model.ts";
import { scoped, type Scope } from "./domain/engine.ts";
const routes = ["dispatch", "stock", "packet"] as const;
const page = () => routes.find((r) => location.hash === `#${r}`) ?? "dispatch";
const today = (input: Input) =>
	[...new Set(input.jobs.map((j) => j.date))].sort();
const now = () => new Date().toISOString();
function App() {
	const [setup, start] = useState(false);
	const [view, show] = useState(page);
	const [base, replace] = useState(() => demo());
	const [scenario, simulate] = useState<Input>();
	const [scope, filter] = useState<Scope>({
		date: today(base)[0],
		truck: "All trucks",
	});
	const [revision, bump] = useState(0);
	const [editor, open] = useState<Editor | "upload">();
	const [reviewed, review] = useState<string[]>([]);
	const [stamp, update] = useState(now);
	const input = scenario ?? base;
	const plan = scoped(input, scope);
	const old = scoped(base, scope);
	const s = plan.summary;
	useEffect(() => {
		function navigate() {
			show(page());
			window.scrollTo(0, 0);
			document.querySelector("h1")?.focus();
		}
		window.addEventListener("hashchange", navigate);
		return () => window.removeEventListener("hashchange", navigate);
	}, []);
	function clear() {
		review([]);
		update(now());
		open(undefined);
	}
	function apply(value: Input) {
		simulate(value);
		clear();
		window.scrollTo(0, 0);
	}
	function reset(data: Input) {
		window.scrollTo(0, 0);
		bump((n) => n + 1);
		start(false);
		replace(data);
		simulate(undefined);
		filter({ date: today(data)[0] ?? "", truck: "All trucks" });
		clear();
		location.hash = "dispatch";
	}
	if (setup)
		return (
			<Setup
				save={reset}
				close={() => start(false)}
				legacy={() => {
					start(false);
					open("upload");
				}}
			/>
		);
	const sample = base.source === "Fictional demo";
	return (
		<>
			<header>
				<div className="wrap">
					<a className="brand" href="#dispatch">
						<img src={mark} alt="" />
						<span>
							TRUCK READY
							<small>
								by JaySystems<span> · {sample ? "Demo" : "Local"}</span>
							</small>
						</span>
					</a>
					<nav>
						{routes.map((r, i) => {
							const Icon = [LayoutList, Package, ClipboardCheck][i];
							return (
								<a
									key={r}
									href={`#${r}`}
									aria-current={r === view ? "page" : undefined}
								>
									<Icon />
									{["Dispatch", "Stock & demand", "Packet"][i]}
								</a>
							);
						})}
					</nav>
					<div className="utilities">
						<span>{base.source}</span>
						<button
							type="button"
							aria-label="Reset demo"
							title="Reset demo"
							onClick={() => reset(demo())}
						>
							<RotateCcw />
							<span>Reset</span>
						</button>
						<button
							type="button"
							className="startPlan"
							onClick={() => {
								start(true);
								window.scrollTo(0, 0);
							}}
						>
							<UploadIcon />
							New plan
						</button>
					</div>
				</div>
			</header>
			<main className="wrap">
				<div className="title">
					<h1 tabIndex={-1}>
						{view === "dispatch"
							? "Dispatch board"
							: view === "stock"
								? "Stock & demand"
								: "Departure packet"}
					</h1>
					<div className="scopes">
						{
							<label>
								<CalendarDays />
								<select
									aria-label="Scheduled day"
									value={scope.date}
									onChange={(e) => {
										filter({ ...scope, date: e.target.value });
										clear();
									}}
								>
									{!scope.date && <option value="">No jobs</option>}
									{today(input).map((d) => (
										<option key={d} value={d}>
											{new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", {
												weekday: "short",
												month: "short",
												day: "numeric",
												year: "numeric",
												timeZone: "UTC",
											})}
										</option>
									))}
								</select>
								<ChevronDown />
							</label>
						}
						<label>
							<Warehouse />
							<select
								aria-label="Depot"
								disabled={!sample}
								value={input.depot}
								onChange={(e) => reset(demo(e.target.value))}
							>
								{options(sample ? depots : [base.depot])}
							</select>
							<ChevronDown />
						</label>
						{view !== "stock" && (
							<label>
								<Truck />
								<select
									aria-label="Truck scope"
									value={scope.truck}
									onChange={(e) => {
										filter({
											...scope,
											truck: e.target.value as Scope["truck"],
										});
										clear();
									}}
								>
									{options(["All trucks", ...input.fleet])}
								</select>
								<ChevronDown />
							</label>
						)}
					</div>
					{view !== "packet" && (
						<a className="primary" href="#packet">
							<ClipboardCheck />
							Departure packet
						</a>
					)}
				</div>
				<div aria-live="polite">
					{scenario && (
						<div className="scenario">
							<span>
								<b>What-if scenario</b> · {scope.truck} · {scope.date} · Jobs
								ready {old.summary.ready}/{old.summary.jobs} → {s.ready}/
								{s.jobs} · Pickup {old.summary.pickup} → {s.pickup} · To source{" "}
								{old.summary.short} → {s.short}
								<small>
									Whole depot, selected day · Ready {old.fleet.ready}/
									{old.fleet.jobs} → {plan.fleet.ready}/{plan.fleet.jobs} ·
									Pickup {old.fleet.pickup} → {plan.fleet.pickup} · To source{" "}
									{old.fleet.short} → {plan.fleet.short}
								</small>
							</span>
							<button
								type="button"
								onClick={() => {
									simulate(undefined);
									clear();
								}}
							>
								<RotateCcw />
								Reset scenario
							</button>
						</div>
					)}
				</div>
				{view === "dispatch" ? (
					<Board
						key={JSON.stringify([scope, revision])}
						plan={plan}
						edit={open}
					/>
				) : view === "stock" ? (
					<Stock plan={plan} input={input} edit={open} />
				) : (
					<Departure
						plan={plan}
						scope={scope}
						input={input}
						scenario={!!scenario}
						stamp={stamp}
						reviewed={reviewed}
						toggle={(key) => {
							review(
								reviewed.includes(key)
									? reviewed.filter((k) => k !== key)
									: [...reviewed, key],
							);
							update(now());
						}}
					/>
				)}
				<footer>
					Truck Ready by JaySystems · {input.source} · Each day uses the same
					starting counts independently. Recount before another departure.
					Session only. Reload or change depot to discard edits.
				</footer>
			</main>
			{editor && (
				<Modal
					title={
						editor === "upload"
							? "Import CSV pair"
							: "job" in editor
								? `Edit job · ${editor.job.id}`
								: editor.item
									? "Edit stock count"
									: "Add part"
					}
					close={() => open(undefined)}
				>
					{editor === "upload" ? (
						<Upload save={reset} />
					) : (
						<Edit editor={editor} input={input} save={apply} />
					)}
				</Modal>
			)}
		</>
	);
}
const root = document.getElementById("root");
if (root) createRoot(root).render(<App />);
