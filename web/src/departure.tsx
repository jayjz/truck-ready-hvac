import { useRef } from "react";
import { Download, Printer, FileDown } from "lucide-react";
import { packet } from "./packet.ts";
import type { Input } from "./domain/model.ts";
import type { Scope } from "./domain/engine.ts";
import type { Plan } from "./board.tsx";

function download(content: string, type: string, ext: string) {
	const url = URL.createObjectURL(new Blob([content], { type }));
	const a = document.createElement("a");
	a.href = url;
	a.download = `truck-ready.${ext}`;
	a.click();
	setTimeout(() => URL.revokeObjectURL(url), 5000);
}
export function Departure({
	plan,
	input,
	scope,
	scenario,
	reviewed,
	toggle,
	stamp,
}: {
	plan: Plan;
	input: Input;
	scope: Scope;
	scenario: boolean;
	reviewed: string[];
	toggle: (k: string) => void;
	stamp: string;
}) {
	const ref = useRef<HTMLElement>(null);
	const s = plan.summary;
	if (!s.jobs || s.unresolved)
		return (
			<div className="sheet empty" role="alert">
				{!s.jobs
					? "No jobs selected. Choose a scheduled truck."
					: "Review generic parts in Dispatch → Edit job before export."}
			</div>
		);
	const report = packet(input, scope, scenario, reviewed, stamp);
	function saveOffline() {
		const content = ref.current?.cloneNode(true) as HTMLElement;
		content.querySelectorAll("input").forEach((box) => {
			box.replaceWith(box.checked ? "[x] " : "[ ] ");
		});
		download(
			`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'"><title>Truck Ready</title><style>body{font:14px/1.5 system-ui;max-width:52rem;margin:auto;padding:1rem;overflow-wrap:anywhere}label,small{display:block}label{padding:.4rem 0;border-bottom:1px solid #bbb;break-inside:avoid}small{margin-left:1.5rem}h3{break-after:avoid}span{margin-right:1rem}</style><body>${content.outerHTML}</body></html>`,
			"text/html;charset=utf-8",
			"html",
		);
	}
	return (
		<div className="packet">
			<div className="buttons">
				<button
					type="button"
					onClick={() =>
						download(
							JSON.stringify(report, null, 2),
							"application/json",
							"json",
						)
					}
				>
					<Download />
					Save JSON
				</button>
				<button type="button" onClick={saveOffline}>
					<FileDown />
					Offline copy
				</button>
				<button
					className="primary"
					type="button"
					onClick={() => window.print()}
				>
					<Printer />
					Print
				</button>
			</div>
			<article ref={ref} className="sheet">
				<h2>Truck Ready · {scope.truck}</h2>
				<p>
					{input.depot} · {scope.date} · {input.source}{" "}
					{scenario ? "· What-if scenario" : ""} · {stamp}
				</p>
				<b>
					{s.ready} of {s.jobs} jobs ready · {s.stage} to stage · {s.shop} at
					shop · {s.short} to source
				</b>
				{s.short > 0 && (
					<p>
						{s.estimatedUSD === null
							? "No prices entered for short units."
							: `Estimated $${s.estimatedUSD.toFixed(2)} for ${s.pricedUnits} of ${s.short} short units with entered prices (USD).`}
					</p>
				)}
				<p>
					{reviewed.length} of {s.actions.length} lines reviewed.{" "}
					{report.notice} {report.allocation}
				</p>
				{(["STAGE", "PICK_UP", "SOURCE", "REORDER"] as const).map((kind) => {
					const lines = s.actions.filter((a) => a.kind === kind);
					if (!lines.length) return null;
					return (
						<section key={kind}>
							<h3>
								{kind === "STAGE"
									? "Stage on truck"
									: kind === "PICK_UP"
										? "Pick up at shop"
										: kind === "SOURCE"
											? "Source externally · supply unresolved"
											: "Reorder suggestions"}
							</h3>
							{lines.map((a) => (
								<label className="check" key={a.key}>
									<input
										type="checkbox"
										checked={reviewed.includes(a.key)}
										onChange={() => toggle(a.key)}
									/>
									<span>
										<b>
											{a.quantity !== null && `${a.quantity} × `}
											{a.name}
										</b>{" "}
										· {a.sku} · {a.urgency}
										<small>
											{a.truck} · {a.tech} · {a.job} · {a.reason}
										</small>
									</span>
								</label>
							))}
						</section>
					);
				})}
				<h3>Work orders</h3>
				{plan.jobs.map((j) => (
					<p key={j.id}>
						{j.time} {j.id} · {j.site} · {j.type} · {j.truck} · {j.origin} list
						· {j.state}
					</p>
				))}
			</article>
		</div>
	);
}
