import mark from "../mark.svg";
import { useRef, useState } from "react";
import {
	ArrowLeft,
	ArrowRight,
	Check,
	FileText,
	LockKeyhole,
	Plus,
	Trash2,
	UploadCloud,
	X,
} from "lucide-react";
import type { Input } from "../domain/model.ts";
import { levels } from "../domain/model.ts";
import { options } from "../forms.tsx";
import { extract } from "./read.ts";
import {
	columns,
	fields,
	review,
	validateFleet,
	type Field,
	type Row,
} from "./review.ts";
import "./setup.css";

type Source = { name: string; rows: Row[]; error?: string };
const steps = ["Documents", "Fleet", "Review"];
const missing = "Choose a truck";
const help: Partial<Record<Field, string>> = {
	date: "YYYY-MM-DD",
	time: "HH:MM",
	parts: "CAP:2:high;FILTER:1",
	point: "Default 5",
	cost: "Unknown",
	tech: "Unassigned",
};
export function Setup({
	save,
	close,
	legacy,
}: {
	save: (i: Input) => void;
	close: () => void;
	legacy: () => void;
}) {
	const [step, setStep] = useState(0);
	const [sources, setSources] = useState<Source[]>([]);
	const [busy, wait] = useState(false);
	const [error, fail] = useState("");
	const [depot, nameDepot] = useState("");
	const [fleet, setFleet] = useState<string[]>([]);
	const [rows, setRows] = useState<Row[]>([]);
	const [index, select] = useState(0);
	const [empty, noStock] = useState(false);
	const [approved, accept] = useState(false);
	const [removed, omit] = useState<string[]>([]);
	const heading = useRef<HTMLHeadingElement>(null);
	const assigned = fleet.map((t) => t.trim());
	const { input, issues, message } = review(rows, assigned, depot, empty);
	const stock = rows.filter((r) => r.kind === "Stock");
	const jobCount = rows.length - stock.length;
	const row = rows[index];
	const original = sources
		.flatMap((s) => s.rows)
		.find((r) => r.ref === row?.ref);
	const filesValid =
		sources.length > 0 && sources.every((s) => !s.error) && !busy;
	// Keep assignments independent of editable (possibly temporarily duplicate) labels.
	const links = useRef(new Map<string, number>());
	function go(n: number) {
		if (n === 1 && step === 2)
			links.current = new Map(
				rows.map((r) => [r.ref, assigned.indexOf(r.values.place ?? "")]),
			);
		fail("");
		accept(false);
		setStep(n);
		window.scrollTo(0, 0);
		heading.current?.focus();
	}
	function update(next: Row[]) {
		setRows(next);
		accept(false);
		fail("");
	}
	function choose(i: number) {
		select(i);
		if (window.matchMedia("(max-width:760px)").matches)
			document.querySelector(".rowEditor")?.scrollIntoView({ block: "start" });
	}
	function loadSources(next: Source[]) {
		setSources(next);
		const parsed = next.flatMap((s) => s.rows);
		update(parsed);
		select(0);
		omit([]);
		noStock(false);
		const detected = [
			...new Set(
				parsed
					.map((r) => r.values.place ?? "")
					.filter((t) => t && t !== "Shop"),
			),
		];
		setFleet(detected);
		links.current = new Map(
			parsed.map((r) => [r.ref, detected.indexOf(r.values.place ?? "")]),
		);
	}
	async function add(files: File[]) {
		if (!files.length || busy) return;
		if (files.length + sources.length > 20) {
			fail("Choose at most 20 documents.");
			return;
		}
		wait(true);
		fail("");
		const next = [...sources];
		for (const file of files) {
			try {
				if (next.some((s) => s.name === file.name))
					throw new Error("Duplicate file name. Remove one copy.");
				const records = await extract(file);
				if (next.reduce((n, s) => n + s.rows.length, 0) + records.length > 5000)
					throw new Error("Limit of 5,000 rows across all files.");
				next.push({ name: file.name, rows: records });
			} catch (e) {
				next.push({ name: file.name, rows: [], error: (e as Error).message });
			}
		}
		loadSources(next);
		wait(false);
	}
	function configure() {
		try {
			if (!depot.trim()) throw new Error("Name the depot for this plan.");
			validateFleet(assigned);
			select(Math.max(0, issues.keys().next().value ?? 0));
			go(2);
		} catch (e) {
			fail((e as Error).message);
		}
	}
	function assign(kind: string, place: string) {
		for (const r of rows)
			if (r.kind === kind && !r.values.place)
				links.current.set(r.ref, assigned.indexOf(place));
		update(
			rows.map((r) =>
				r.kind === kind && !r.values.place
					? { ...r, values: { ...r.values, place } }
					: r,
			),
		);
	}
	function changeTruck(i: number, value: string) {
		setFleet(fleet.map((t, n) => (i === n ? value : t)));
		update(
			rows.map((r) =>
				links.current.get(r.ref) === i
					? { ...r, values: { ...r.values, place: value.trim() } }
					: r,
			),
		);
	}
	const hint =
		step === 0
			? "Bring in inventory counts and scheduled work. Review every value before creating a plan."
			: step === 1
				? "Check detected trucks and assign missing locations. Shop stock is shared across the fleet."
				: "Check each source against the original. Correct missing fields here. Edits stay in this tab.";
	return (
		<div className="setup">
			<header>
				<div className="wrap">
					<div className="brand">
						<img src={mark} alt="" />
						<span>
							TRUCK READY<small>by JaySystems</small>
						</span>
					</div>
					<span className="private">
						<LockKeyhole />
						Local processing
					</span>
					<button type="button" onClick={close}>
						<X />
						Cancel
					</button>
				</div>
			</header>
			<main className="workspace" spellCheck={false}>
				<ol>
					{steps.map((name, i) => (
						<li
							key={name}
							aria-current={step === i ? "step" : undefined}
							className={step >= i ? "active" : ""}
						>
							<span>{step > i ? <Check /> : i + 1}</span>
							{name}
						</li>
					))}
				</ol>
				<h1 ref={heading} tabIndex={-1}>
					{
						[
							"Build a departure plan",
							"Set up your fleet",
							"Review extracted rows",
						][step]
					}
				</h1>
				<p className="intro">{hint}</p>
				{step === 0 && (
					<>
						<div className="documents">
							<section className="sheet">
								<label
									className="drop"
									onDragOver={(e) => e.preventDefault()}
									onDrop={(e) => {
										e.preventDefault();
										void add(Array.from(e.dataTransfer.files));
									}}
								>
									<UploadCloud />
									<strong>
										{busy
											? "Reading locally…"
											: "Choose files or drop them here"}
									</strong>
									<span>CSV, XLSX, text PDF or DOCX · 5 MB each</span>
									<span className="primary">Choose documents</span>
									<input
										aria-label="Business documents"
										type="file"
										accept=".csv,.xlsx,.docx,.pdf"
										multiple
										disabled={busy}
										onChange={(e) => {
											void add(Array.from(e.target.files ?? []));
											e.target.value = "";
										}}
									/>
								</label>
								{sources.map((s, i) => (
									<div
										className="fileLine"
										key={`${s.name}-${s.error ?? "ok"}`}
									>
										<FileText />
										<div>
											<b>{s.name}</b>
											{s.error ? (
												<p role="alert">{s.error}</p>
											) : (
												<small>
													{s.rows.length} {s.rows.length === 1 ? "row" : "rows"}{" "}
													· {s.rows.filter((r) => r.kind === "Stock").length}{" "}
													stock ·{" "}
													{s.rows.filter((r) => r.kind === "Job").length} job
													lines
												</small>
											)}
										</div>
										<button
											type="button"
											className="icon"
											aria-label={`Remove file ${s.name}`}
											disabled={busy}
											onClick={() =>
												loadSources(sources.filter((_, n) => i !== n))
											}
										>
											<X />
										</button>
									</div>
								))}
								{sources.length > 0 && (
									<small>
										Adding or removing files reloads all rows and resets review
										edits.
									</small>
								)}
							</section>
							<aside className="sheet">
								<h2>What works here</h2>
								<h3>Inventory</h3>
								<p>
									Use a count sheet with part number, name and quantity. Include
									a truck or Shop, or assign it next.
								</p>
								<h3>Work orders</h3>
								<p>
									Include job ID, date, site, service and parts with quantities.
									Use one line per part or a parts list. You can fill in gaps
									during review.
								</p>
								<h3>Readable layouts</h3>
								<p>
									Use tables with named columns or one labelled work order per
									PDF page or Word file. Scans and formulas are unsupported.
								</p>
								<button type="button" className="quiet" onClick={legacy}>
									Use the original CSV v1 pair <ArrowRight />
								</button>
							</aside>
						</div>
						<p className="local">
							<LockKeyhole />
							Files stay on this device. Nothing is uploaded or saved by the
							app. Reloading clears the session. Use a private device and
							protect downloaded packets.
						</p>
					</>
				)}
				{step === 1 && (
					<div className="documents">
						<section className="sheet">
							<label>
								Depot name
								<input
									autoComplete="off"
									placeholder="Name your shop"
									value={depot}
									maxLength={180}
									onChange={(e) => nameDepot(e.target.value)}
								/>
							</label>
							<div className="row">
								<h2>Trucks · {fleet.length}</h2>
								<button type="button" onClick={() => setFleet([...fleet, ""])}>
									<Plus />
									Add truck
								</button>
							</div>
							{!fleet.length && <p>Add a truck to assign your work orders.</p>}
							<div className="fleetList">
								{fleet.map((t, i) => (
									<div className="row" key={`vehicle-${String(i + 1)}`}>
										<input
											aria-label={`Truck name ${i + 1}`}
											placeholder="Vehicle name"
											autoComplete="off"
											maxLength={40}
											value={t}
											onChange={(e) => changeTruck(i, e.target.value)}
										/>
										<button
											type="button"
											aria-label={`Remove truck ${i + 1}`}
											className="icon"
											onClick={() => {
												changeTruck(i, "");
												for (const [ref, n] of links.current)
													if (n >= i)
														links.current.set(ref, n === i ? -1 : n - 1);
												setFleet(fleet.filter((_, n) => n !== i));
											}}
										>
											<Trash2 />
										</button>
									</div>
								))}
							</div>
						</section>
						<aside className="sheet">
							<h2>Assignments</h2>
							<p>
								{stock.length} stock rows · {jobCount} job lines
							</p>
							{(["Stock", "Job"] as const).map((kind) => {
								const blank = rows.filter(
									(r) => r.kind === kind && !r.values.place,
								).length;
								return blank ? (
									<label key={kind}>
										{kind} · {blank} without a location
										<select
											value=""
											onChange={(e) => assign(kind, e.target.value)}
										>
											<option value="">Assign all or review separately</option>
											{options([
												...new Set([
													...assigned.filter(Boolean),
													...(kind === "Stock" ? ["Shop"] : []),
												]),
											])}
										</select>
									</label>
								) : (
									<p className="ok" key={kind}>
										<Check />
										{kind} locations assigned
									</p>
								);
							})}
							<p>
								Renaming a truck updates its rows. Removing one clears its
								assignments. You can assign individual rows in Review.
							</p>
							<p>
								Each departure day uses the same starting counts independently.
								Recount before using another day.
							</p>
						</aside>
					</div>
				)}
				{step === 2 && (
					<>
						<div className="reviewGrid">
							<section className="sheet register">
								<div className="row">
									<h2>{rows.length} lines</h2>
									{issues.size > 0 && (
										<button
											className="quiet red"
											type="button"
											onClick={() => choose(issues.keys().next().value ?? 0)}
										>
											{issues.size} to fix
										</button>
									)}
								</div>
								<div className="rowList">
									{rows.map((r, i) => (
										<button
											type="button"
											key={r.ref}
											onClick={() => choose(i)}
											aria-pressed={index === i}
										>
											<span>
												<b>
													{r.kind === "Job"
														? r.values.id || "Missing ID"
														: r.values.sku || "Missing SKU"}
												</b>
												<small>
													{r.values.place || "Unassigned"} ·{" "}
													{r.kind === "Job" ? r.values.site : r.values.name}
												</small>
											</span>
											<span className={issues.has(i) ? "red" : "ok"}>
												{issues.has(i) ? "Fix" : r.kind}
											</span>
										</button>
									))}
								</div>
							</section>
							{row && (
								<section className="sheet rowEditor">
									<div className="row">
										<h2>
											{row.kind} · {index + 1} of {rows.length}
										</h2>
										<div className="row">
											<button
												type="button"
												aria-label="Previous row"
												disabled={!index}
												onClick={() => choose(index - 1)}
											>
												<ArrowLeft />
											</button>
											<button
												type="button"
												aria-label="Next row"
												disabled={index >= rows.length - 1}
												onClick={() => choose(index + 1)}
											>
												<ArrowRight />
											</button>
										</div>
									</div>
									<p>{row.ref}</p>
									{issues.has(index) && <p role="alert">{issues.get(index)}</p>}
									<div className="fieldGrid">
										{columns(row).map((key) => {
											const value = row.values[key] ?? "";
											function set(k: Field, v: string) {
												update(
													rows.map((r, n) =>
														n === index
															? { ...r, values: { ...r.values, [k]: v } }
															: r,
													),
												);
											}
											return (
												<label key={key} htmlFor={key}>
													{key === "place" && row.kind === "Job"
														? "Assigned truck"
														: fields[key]}
													{key === "place" || key === "urgency" ? (
														<select
															id={key}
															value={value}
															onChange={(e) => set(key, e.target.value)}
														>
															<option value="">
																{key === "urgency" ? "Default medium" : missing}
															</option>
															{key === "urgency" &&
																value &&
																!levels.some((level) => level === value) && (
																	<option disabled value={value}>
																		Check priority · {value}
																	</option>
																)}
															{options(
																key === "urgency"
																	? levels
																	: row.kind === "Stock"
																		? [...assigned, "Shop"]
																		: assigned,
															)}
														</select>
													) : (
														<input
															id={key}
															autoComplete="off"
															placeholder={help[key] ?? "Required"}
															value={value}
															onChange={(e) => set(key, e.target.value)}
														/>
													)}
													{original &&
														value !== (original.values[key] ?? "") && (
															<small>
																Original · {original.values[key] || "blank"}
															</small>
														)}
												</label>
											);
										})}
									</div>
									<small>
										Use YYYY-MM-DD and 24-hour HH:MM. Parts lists use
										SKU:quantity separated by semicolons. No equipment fit is
										inferred.
									</small>
									<button
										type="button"
										className="quiet"
										disabled={rows.length === 1}
										onClick={() => {
											omit([...removed, row.ref]);
											update(rows.filter((_, i) => i !== index));
											select(Math.max(0, index - 1));
										}}
									>
										<Trash2 />
										Exclude this line
									</button>
								</section>
							)}
						</div>
						<section className="sheet confirmation">
							{removed.length > 0 && (
								<details>
									<summary>{removed.length} excluded lines</summary>
									{removed.map((ref) => (
										<p key={ref}>{ref}</p>
									))}
								</details>
							)}
							{!stock.length && (
								<label className="inline">
									<input
										type="checkbox"
										checked={empty}
										onChange={(e) => {
											noStock(e.target.checked);
											accept(false);
										}}
									/>
									I confirm no stock is available for this plan.
								</label>
							)}
							{input ? (
								<>
									<b>
										{input.depot} · {assigned.length} trucks ·{" "}
										{input.jobs.length} jobs · {stock.length} stock rows
									</b>
									<label className="inline">
										<input
											type="checkbox"
											checked={approved}
											onChange={(e) => accept(e.target.checked)}
										/>
										I checked the counts, dates, assignments and exclusions.
										Replace the current plan.
									</label>
								</>
							) : (
								<p role="alert">{message}</p>
							)}
						</section>
					</>
				)}
				{error && <p role="alert">{error}</p>}
				<div className="wizardNav">
					{step > 0 && (
						<button type="button" onClick={() => go(step - 1)}>
							<ArrowLeft />
							Back
						</button>
					)}
					<button
						type="button"
						className="primary"
						disabled={
							step === 0 ? !filesValid : step === 2 && (!approved || !input)
						}
						onClick={() => {
							if (step === 0) go(1);
							else if (step === 1) configure();
							else if (input && approved) save(input);
						}}
					>
						{["Set up fleet", "Review rows", "Create plan"][step]}
						<ArrowRight />
					</button>
				</div>
			</main>
		</div>
	);
}
