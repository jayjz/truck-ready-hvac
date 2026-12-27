import { useEffect, useRef, useState, type ReactNode } from "react";
import { demoFleet } from "./fixtures/demo.ts";
import { X } from "lucide-react";
import { importCSV, readCSV } from "./csv.ts";
import {
	changeCount,
	changeJob,
	countOf,
	levels,
	type Input,
	type Item,
	type Job,
	type Level,
	type Place,
	type Truck,
} from "./domain/model.ts";

export function Modal({
	title,
	close,
	children,
}: {
	title: string;
	close: () => void;
	children: ReactNode;
}) {
	const ref = useRef<HTMLDialogElement>(null);
	useEffect(() => {
		const dialog = ref.current;
		dialog?.showModal();
		return () => dialog?.close();
	}, []);
	return (
		<dialog aria-labelledby="title" ref={ref} onCancel={close}>
			<div className="row">
				<h2 id="title">{title}</h2>
				<button
					type="button"
					className="icon"
					aria-label="Close"
					onClick={close}
				>
					<X />
				</button>
			</div>
			{children}
		</dialog>
	);
}
export type Editor =
	| { job: Job }
	| {
			item?: Pick<Item, "place" | "sku" | "name" | "count"> & {
				absent: boolean;
			};
	  };
export function Edit({
	editor,
	input,
	save,
}: {
	editor: Editor;
	input: Input;
	save: (i: Input) => void;
}) {
	const [error, fail] = useState("");
	const job = "job" in editor ? editor.job : undefined;
	const item = "item" in editor ? editor.item : undefined;
	return (
		<form
			onSubmit={(e) => {
				e.preventDefault();
				const data = new FormData(e.currentTarget);
				const value = (key: string) => String(data.get(key) ?? "").trim();
				try {
					if (job)
						save(
							changeJob(
								input,
								job.id,
								value("truck") as Truck,
								(value("level") as Level) || undefined,
								data.has("review"),
							),
						);
					else {
						const place = value("place") as Place;
						const sku = value("sku");
						if (
							!item &&
							input.stock.some(
								(i) => i.place === place && i.sku === sku.toUpperCase(),
							)
						)
							throw new Error("Already listed here. Edit the existing count.");
						save(
							changeCount(
								input,
								place,
								sku,
								value("name"),
								countOf(value("count")),
							),
						);
					}
				} catch (e) {
					fail((e as Error).message);
				}
			}}
		>
			<p>
				Try a change across this depot. The source counts stay intact. Applying
				a change clears checklist reviews.
			</p>
			{job ? (
				<>
					<label>
						Assigned truck
						<select name="truck" defaultValue={job.truck}>
							{options(input.fleet)}
						</select>
					</label>
					<label>
						Parts urgency
						<select name="level" defaultValue="">
							<option value="">Keep line priorities</option>
							{options(levels)}
						</select>
					</label>
					{job.origin === "Advisory" && (
						<label className="inline">
							<input type="checkbox" name="review" />I reviewed these generic
							quantities for planning. Equipment fit is unverified.
						</label>
					)}
				</>
			) : (
				<>
					<label>
						Location
						<select name="place" defaultValue={item?.place}>
							{options(item ? [item.place] : [...input.fleet, "Shop"])}
						</select>
					</label>
					<label>
						SKU
						<input
							name="sku"
							required
							readOnly={!!item}
							defaultValue={item?.sku}
						/>
					</label>
					<label>
						Part name
						<input
							name="name"
							required
							readOnly={!!item}
							defaultValue={item?.name}
						/>
					</label>
					<label>
						On hand
						<input
							name="count"
							required
							inputMode="numeric"
							placeholder={
								item?.absent ? "No listing — enter a count" : undefined
							}
							defaultValue={item?.absent ? undefined : item?.count}
						/>
					</label>
				</>
			)}
			{error && <p role="alert">{error}</p>}
			<button className="primary" type="submit">
				Apply scenario
			</button>
		</form>
	);
}
export const options = (items: readonly string[]) =>
	items.map((x) => <option key={x}>{x}</option>);
export function Upload({ save }: { save: (i: Input) => void }) {
	const defaults = demoFleet;
	const [error, fail] = useState("");
	const [busy, setBusy] = useState(false);
	const active = useRef(true);
	useEffect(() => {
		active.current = true;
		return () => {
			active.current = false;
		};
	}, []);
	return (
		<form
			onSubmit={async (e) => {
				e.preventDefault();
				const data = new FormData(e.currentTarget);
				setBusy(true);
				try {
					const inventory = await readCSV(data.get("inventory") as File);
					const jobs = await readCSV(data.get("jobs") as File);
					const input = importCSV(
						inventory,
						jobs,
						data.get("truck") as Truck,
						data.get("place") as Place,
					);
					if (active.current) save(input);
				} catch (e) {
					fail(
						`${(e as Error).message} Correct the files and retry. Nothing imported.`,
					);
					setBusy(false);
				}
			}}
		>
			<p>
				Use fictional CSV v1 files only. This replaces the entire plan in
				memory. Reload to discard. Use YYYY-MM-DD for scheduled_date. An empty
				inventory file declares zero stock. Blank parts lists require review.
			</p>
			<fieldset disabled={busy}>
				<label>
					Inventory CSV
					<input type="file" name="inventory" required accept=".csv" />
				</label>
				<label>
					Inventory location
					<select name="place" required defaultValue="">
						<option value="">Choose location</option>
						{options([...defaults, "Shop"])}
					</select>
				</label>
				<label>
					Jobs CSV
					<input type="file" name="jobs" required accept=".csv" />
				</label>
				<label>
					Jobs truck
					<select name="truck" required defaultValue="">
						<option value="">Choose truck</option>
						{options(defaults)}
					</select>
				</label>
				{error && <p role="alert">{error}</p>}
				<button className="primary" type="submit">
					Load files
				</button>
			</fieldset>
		</form>
	);
}
