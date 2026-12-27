import { parse } from "csv-parse/browser/esm/sync";
import { readCSV } from "../csv.ts";
import { office } from "./office.ts";
import { pdf } from "./pdf.ts";
import { stop, table, type Row } from "./review.ts";

export async function extract(file: File): Promise<Row[]> {
	const format = file.name.split(".").at(-1)?.toLowerCase();
	if (!file.size || file.size > 5000000)
		stop("Use a nonempty file up to 5 MB.");
	const source = file.name;
	let rows: Row[];
	if (format === "csv") {
		const input = (await readCSV(file)).replace(/\r\n?/g, "\n");
		let records: string[][];
		try {
			records = parse(input, {
				bom: true,
				relax_column_count: true,
				to: 5003,
				max_record_size: 32000,
			});
		} catch {
			stop("Malformed CSV. Check commas, quotes and long rows.");
		}
		// A title and header may precede 5,000 lines. Never accept a truncated prefix.
		if (records.length >= 5003)
			stop("CSV exceeds 5,002 records including headings and blank lines.");
		let n = 1;
		rows = table(
			records.map((cells) => {
				const line = n;
				n += 1 + cells.reduce((sum, v) => sum + v.split("\n").length - 1, 0);
				return { cells, line };
			}),
			source,
		);
	} else if (format === "xlsx" || format === "docx")
		rows = await office(
			new Uint8Array(await file.arrayBuffer()),
			format,
			source,
		);
	else if (format === "pdf")
		rows = await pdf(new Uint8Array(await file.arrayBuffer()), source);
	else stop("Unsupported format. Choose CSV, XLSX, text PDF or DOCX.");
	if (!rows.length || rows.length > 5000)
		stop("Choose a source with 1 to 5,000 rows.");
	return rows;
}
