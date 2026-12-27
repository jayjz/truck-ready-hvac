import {
	Uint8ArrayReader,
	ZipReader,
} from "@zip.js/zip.js/lib/zip-core-native.js";
import { labelled, stop, table, type Row } from "./review.ts";

type XMLNode = Document | Element;
function all(node: XMLNode, tag: string) {
	return Array.from(node.getElementsByTagNameNS("*", tag));
}
function first(node: XMLNode, tag: string) {
	return node.getElementsByTagNameNS("*", tag)[0];
}
function has(node: XMLNode, ...tags: string[]) {
	return tags.some((t) => !!first(node, t));
}
function text(node: XMLNode) {
	return all(node, "t")
		.map((e) => e.textContent)
		.join("");
}
const invalid =
	"Invalid Office document. Save a fresh XLSX or DOCX without encryption, links or macros.";
async function archive(bytes: Uint8Array) {
	const reader = new ZipReader(new Uint8ArrayReader(bytes), {
		useWebWorkers: false,
		useCompressionStream: true,
		checkCrc32: true,
		checkOverlappingEntry: true,
	});
	const files = new Map<string, Document>();
	try {
		let size = 0,
			count = 0;
		for await (const entry of reader.getEntriesGenerator({
			strictness: "strict",
			checkAmbiguity: true,
		})) {
			const name = entry.filename;
			size += entry.uncompressedSize;
			if (
				++count > 256 ||
				size > 16000000 ||
				entry.uncompressedSize > 6000000 ||
				entry.encrypted ||
				/vba|externalLinks|embeddings|activeX|\.bin$/i.test(name)
			)
				stop(invalid);
			if (entry.directory || !/\.(xml|rels)$/i.test(name)) continue;
			let used = 0;
			const buffer = new Uint8Array(entry.uncompressedSize);
			await entry.getData(
				new WritableStream<Uint8Array>({
					write(chunk) {
						if (used + chunk.length > buffer.length) stop(invalid);
						buffer.set(chunk, used);
						used += chunk.length;
					},
				}),
			);
			if (used !== buffer.length) stop(invalid);
			const raw = new TextDecoder("utf-8", { fatal: true }).decode(buffer);
			if (/<!DOCTYPE|<!ENTITY|<\?xml-stylesheet|macroEnabled/i.test(raw))
				stop(invalid);
			const doc = new DOMParser().parseFromString(raw, "application/xml");
			if (
				has(doc, "parsererror") ||
				all(doc, "Relationship").some(
					(e) => e.getAttribute("TargetMode")?.toLowerCase() === "external",
				)
			)
				stop(invalid);
			if (files.has(name)) stop(invalid);
			files.set(name, doc);
		}
		if (!files.has("[Content_Types].xml") || !files.has("_rels/.rels"))
			stop(invalid);
		return (name: string) => files.get(name);
	} catch {
		throw new Error(invalid);
	} finally {
		await reader.close();
	}
}
function word(doc: Document, source: string) {
	if (doc.documentElement.localName !== "document") stop(invalid);
	const tables = all(doc, "tbl");
	if (
		has(
			doc,
			"del",
			"ins",
			"fldSimple",
			"instrText",
			"altChunk",
			"drawing",
			"gridSpan",
			"vMerge",
			"vanish",
			"object",
			"pict",
			"sdt",
		)
	)
		stop(
			"Complex Word layout. Use a plain document with an unmerged table or labelled work order.",
		);
	const paragraphs = all(doc, "p")
		.filter((p) => {
			for (let parent = p.parentElement; parent; parent = parent.parentElement)
				if (parent.localName === "tc") return false;
			return true;
		})
		.map(text)
		.filter((v) => v.trim());
	if (!tables.length) return labelled(paragraphs, source);
	if (paragraphs.some((p) => p.includes(":")) || paragraphs.length > 1)
		stop(
			"Ambiguous Word document. Both paragraphs and tables contain information.",
		);
	return tables.flatMap((t, i) =>
		table(
			all(t, "tr").map((tr, n) => ({
				line: n + 1,
				cells: all(tr, "tc").map((cell) => {
					const lines = all(cell, "p").map(text).filter(Boolean);
					if (lines.length > 1 || has(cell, "br", "tab", "tbl"))
						stop("Multiple values in one Word cell. Choose a simple table.");
					return lines[0] ?? "";
				}),
			})),
			`${source} · table ${i + 1}`,
		),
	);
}
function workbook(get: (name: string) => Document | undefined, source: string) {
	const book = get("xl/workbook.xml"),
		rels = get("xl/_rels/workbook.xml.rels");
	if (!book || !rels || !first(book, "sheet")) stop(invalid);
	if (
		/^(true|1)$/.test(first(book, "workbookPr")?.getAttribute("date1904") ?? "")
	)
		stop("1904 date workbooks are unsupported.");
	const strings = get("xl/sharedStrings.xml"),
		styles = get("xl/styles.xml");
	const shared = strings ? all(strings, "si").map(text) : [];
	const formats = styles && first(styles, "cellXfs");
	const refs = all(rels, "Relationship");
	const used = new Set<string>();
	const names = new Set<string>();
	const output: Row[] = [];
	for (const sheet of all(book, "sheet")) {
		const label = sheet.getAttribute("name")?.trim().toUpperCase();
		if (!label || names.has(label)) stop(invalid);
		names.add(label);
		if ((sheet.getAttribute("state") ?? "visible") !== "visible")
			stop(
				"Hidden worksheets are ambiguous. Choose a visible values-only workbook.",
			);
		const id = sheet.getAttribute("r:id");
		const path = refs
			.find((r) => r.getAttribute("Id") === id)
			?.getAttribute("Target");
		if (!path) stop(invalid);
		const name = path.startsWith("/") ? path.slice(1) : `xl/${path}`;
		const xml = get(name);
		if (!xml || used.has(name) || !first(xml, "sheetData")) stop(invalid);
		used.add(name);
		if (
			has(xml, "f", "mergeCell", "drawing", "oleObjects", "hyperlink") ||
			xml.querySelector('[hidden="1"],[hidden="true"]')
		)
			stop(
				"Formulas, links, hidden or merged cells are ambiguous. Choose a visible values-only worksheet.",
			);
		const seen = new Set<number>();
		const rows = all(xml, "row").map((r) => {
			const line = Number(r.getAttribute("r"));
			if (!Number.isSafeInteger(line) || line < 1 || seen.has(line))
				stop(invalid);
			seen.add(line);
			const values = new Map<number, string>();
			let width = 0;
			for (const cell of all(r, "c")) {
				const ref = /^([A-Z]+)(\d+)$/.exec(cell.getAttribute("r") ?? "");
				if (!ref || Number(ref[2]) !== line) stop(invalid);
				const index =
					Array.from(ref[1]).reduce(
						(n, ch) => n * 26 + ch.charCodeAt(0) - 64,
						0,
					) - 1;
				if (index >= 80 || values.has(index))
					stop("Too many columns or repeated Excel cells.");
				const type = cell.getAttribute("t") ?? "n";
				let value = first(cell, "v")?.textContent ?? "";
				if (type === "s") {
					if (!/^\d+$/.test(value) || shared[Number(value)] === undefined)
						stop(invalid);
					value = shared[Number(value)];
				} else if (type === "inlineStr") value = text(cell);
				else if (!["n", "str", "d"].includes(type))
					stop("Unsupported Excel cell type. Check errors and boolean cells.");
				if (type === "n" && value) {
					const format =
						formats?.children[Number(cell.getAttribute("s"))]?.getAttribute(
							"numFmtId",
						);
					if (format && ["14", "15", "16", "17"].includes(format)) {
						const serial = Number(value);
						if (!Number.isInteger(serial) || serial <= 60 || serial > 2958465)
							stop("Unclear Excel date. Use a full calendar date.");
						value = new Date((serial - 25569) * 86400000)
							.toISOString()
							.slice(0, 10);
					} else if (
						format &&
						!["0", "1", "2", "3", "4", "49"].includes(format)
					)
						stop(
							"Custom number format. Use plain text, numbers or standard short dates.",
						);
				}
				if (value) width = Math.max(width, index + 1);
				values.set(index, value);
			}
			return {
				line,
				cells: Array.from({ length: width }, (_, i) => values.get(i) ?? ""),
			};
		});
		if (rows.some((r) => r.cells.length))
			output.push(...table(rows, `${source} · ${sheet.getAttribute("name")}`));
	}
	return output;
}
export async function office(
	bytes: Uint8Array,
	format: string,
	source: string,
) {
	const get = await archive(bytes);
	if (get("word/document.xml") && get("xl/workbook.xml")) stop(invalid);
	if (format === "xlsx") return workbook(get, source);
	return word(get("word/document.xml") ?? stop(invalid), source);
}
