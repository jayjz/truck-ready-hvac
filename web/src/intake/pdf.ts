import { getDocument, GlobalWorkerOptions } from "pdfjs-dist";
import PDFWorker from "pdfjs-dist/build/pdf.worker.min.mjs?worker&inline";
import { labelled, stop, table, type Row } from "./review.ts";

// Load the local worker with the app, before any file is selected.
GlobalWorkerOptions.workerPort = new PDFWorker();
type Token = { x: number; y: number; value: string; width: number };
function pageRows(tokens: Token[], source: string) {
	const lines: Token[][] = [];
	for (const token of tokens.sort((a, b) => b.y - a.y || a.x - b.x)) {
		const last = lines.at(-1);
		if (!last || Math.abs(last[0].y - token.y) > 2) lines.push([token]);
		else last.push(token);
	}
	if (!lines.length)
		stop("No selectable text. Scans and image-only PDFs are unsupported.");
	const rows = lines.map((line) => {
		const cells: Token[] = [];
		for (const t of line.sort((a, b) => a.x - b.x)) {
			const prev = cells.at(-1);
			const space = prev ? t.x - prev.x - prev.width : Infinity;
			if (space < -2) stop("Overlapping PDF text. Choose a clearer report.");
			if (prev && space < 8) {
				prev.value += (space > 1 ? " " : "") + t.value;
				prev.width = t.x + t.width - prev.x;
			} else cells.push({ ...t });
		}
		return cells;
	});
	const text = rows.map((line) => line.map((t) => t.value).join(" "));
	if (text.filter((line) => /^[^:]{1,40}:/.test(line)).length >= 2)
		return labelled(text, source);
	const head = rows.findIndex((line) => line.length > 1);
	if (head < 0 || head > 1)
		stop(
			"Ambiguous PDF. Use aligned columns or one labelled work order per page.",
		);
	const columns = rows[head];
	return table(
		rows.slice(head).map((line, i) => {
			const cells = columns.map(() => "");
			for (const item of line) {
				const index = columns.findIndex((c) => Math.abs(c.x - item.x) < 5);
				if (index < 0 || cells[index])
					stop(
						"Ambiguous PDF columns. Choose a left-aligned report without wrapped rows.",
					);
				cells[index] = item.value;
			}
			return { line: head + i + 1, cells };
		}),
		source,
	);
}
export async function pdf(bytes: Uint8Array, source: string) {
	const invalid =
		"Invalid or protected PDF. Choose a text-based PDF without forms or attachments.";
	const decode = new TextDecoder();
	if (
		!decode.decode(bytes.slice(0, 5)).startsWith("%PDF-") ||
		!decode.decode(bytes.slice(-128)).trimEnd().endsWith("%%EOF")
	)
		stop(invalid);
	const task = getDocument({
		data: bytes,
		stopAtErrors: true,
		disableAutoFetch: true,
		disableStream: true,
		disableRange: true,
		disableFontFace: true,
		useWorkerFetch: false,
		useWasm: false,
		verbosity: 0,
	});
	const output: Row[] = [];
	try {
		const doc = await task.promise.catch(() => stop(invalid));
		if (
			doc.numPages > 30 ||
			doc.isPureXfa ||
			(await doc.hasJSActions()) ||
			(await doc.getAttachments()) ||
			(await doc.getFieldObjects())
		)
			stop(invalid);
		for (let i = 1; i <= doc.numPages; i++) {
			const page = await doc.getPage(i);
			const { items } = await page.getTextContent();
			if (items.length > 15000) stop(invalid);
			const tokens: Token[] = [];
			for (const item of items) {
				if (!("str" in item) || !item.str.trim()) continue;
				const [a, b, c, d, x, y] = item.transform;
				if (b || c || a <= 0 || d <= 0)
					stop("Rotated PDF text is unsupported.");
				tokens.push({ x, y, width: item.width, value: item.str.trim() });
			}
			output.push(...pageRows(tokens, `${source} · page ${i}`));
		}
		return output;
	} finally {
		await task.destroy();
	}
}
