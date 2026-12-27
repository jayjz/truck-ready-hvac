# Document intake and CSV v1

## Customer Zero guided review

Choose **New plan**. The [sample documents](../web/public/customer-zero/) exercise all four formats together. Every recognized row is editable before use. Missing fields require correction or deliberate exclusion. You can assign missing locations in bulk. Shop is shared and cannot receive jobs. Supply at least one unique truck and one job, plus inventory or an explicit declaration of no stock. Review once more after adding or removing files, which reloads all rows.

| Source | Supported input |
|---|---|
| Inventory | One record per location and SKU. Part number, description, whole quantity on hand, location. Optional decimal USD unit cost and whole reorder point. |
| Work | Work order, site, service, service date, truck and one SKU with positive quantity per line. Repeat the same ID and matching details for distinct SKUs or use a single parts list like `A:2:high;B:1`. Optional technician, start time and priority. Missing priority defaults to medium. |
| CSV | UTF-8, comma separated, quoted fields, up to 5,002 records including title, header and blanks. |
| XLSX | Visible values-only worksheets with named columns, up to 80 columns. Standard short Excel dates with the 1900 calendar or text dates. No formulas, hidden rows, merged cells or custom numeric formats. |
| DOCX | Simple unmerged tables or one record with one labelled field per paragraph. No tracked insertions, drawings or fields. |
| PDF | Up to 30 pages. Selectable horizontal text with left-aligned columns or one labelled record per page. Scans, forms, attachments, overlapping or wrapped columns are unsupported. |

Choose separate tables for counts and work. A table may have one title above the headers. Plain labelled fields use a heading followed by a colon and value. The [heading list](../web/src/intake/review.ts) recognizes common aliases. Extra unmapped table columns generally drop out. Check all fields against the original. Ambiguous headings and conflicting quantity roles block intake. Use YYYY-MM-DD and optional HH:MM. Review does not infer counts or job parts. Duplicate location and SKU pairs, repeated job parts and conflicting work order details require resolution. No automatic equipment fit checks.

Limit 20 files with distinct names, 5,000,000 bytes per file, 5,000 total data rows, 500 jobs and 100 parts per job. Office archives are bounded to 256 entries, 16 MB expanded and 6 MB per entry. Links to external files, macros and encrypted files are unsupported. Keep approved documents local. Counts, privacy and fit remain the dispatcher's responsibility.

## V2 adapter for the original pair

Choose **New plan** then **Use the original CSV v1 pair**. Select both files, one inventory location (a truck or Shop) and one truck for all jobs. Import replaces the depot snapshot in memory. Errors leave the import dialog open with export unavailable. Correct the files or dismiss the dialog to return to the unchanged prior plan. No file names are retained in packets.

V2 reads the v1 column names, BOM syntax, UTF-8 BOM, quoted fields and optional columns described below. The following differences are explicit for this demo.

- Resolve free-form dates to real YYYY-MM-DD calendar dates before import. V1 continues to allow arbitrary nonblank dates. V2 ignores notes, category and extra named columns, and shows missing technicians as Unassigned. No schedule time is inferred.
- Each file is limited to 10,000,000 bytes and 5,001 records including the header. Up to 500 jobs, 100 parts per job and 5,000 stock rows. No duplicate or blank headers. IDs and SKUs start with a letter or digit and accept letters, digits, spaces, slash, dot, underscore and dash. Text labels are trimmed and limited to 180 characters. Job IDs must be unique after uppercase normalization. Duplicate stock rows at the same location are summed.
- Counts and reorder points use unsigned decimal integers through 999999. Required quantities start at 1. Reorder point defaults to 5. A missing unit price stays unknown. Enter nonnegative decimal USD through 999999. The browser reports the first failing row or file condition.
- A supplied empty inventory declares no stock. Empty jobs prevent export. Blank BOMs display v1 job-type suggestions without reservations. Review the generic quantities through Edit job to include them in a scenario. An entered list is never proof of equipment fit.
- [Shared inventory](../web/tests/shared/inventory.csv) and [jobs](../web/tests/shared/jobs.csv) exercise competition. Select Truck 01 for both. The original sample pair below also imports, with three lists requiring review.

## V1 reference

The app reads two UTF-8 CSV files, with or without a byte-order mark. Use one header row per file. Header names are case-insensitive, surrounding spaces are trimmed, and spaces in header names are treated as underscores. Named extra columns are ignored. Each upload accepts up to 10 MB.

## inventory.csv

| Column          | Required | Type    | Notes                                      |
|-----------------|----------|---------|--------------------------------------------|
| sku             | yes      | string  | Unique part identifier (normalized upper)  |
| name            | yes      | string  | Human-readable description                 |
| quantity        | yes      | int ≥ 0 | Current on-hand count                      |
| reorder_point   | no       | int ≥ 0 | Default 5                                  |
| unit_cost       | no       | float ≥ 0 | Default 0.0                             |
| category        | no       | string  | Default "general"                          |

Example:

```csv
sku,name,quantity,reorder_point,unit_cost,category
CAP-45-5,Dual Run Capacitor 45/5 MFD,6,4,12.50,electrical
CONT-30A,Contactor 30A 1-Pole,5,3,18.00,electrical
FILTER-20x25,Air Filter 20x25x1 MERV 8,18,10,4.25,filtration
LINESET-50,Line Set 50 ft,0,1,185.00,install
```

## jobs.csv

| Column          | Required | Type   | Notes                                              |
|-----------------|----------|--------|----------------------------------------------------|
| job_id          | yes      | string | Unique job identifier                              |
| job_type        | yes      | string | Used for default parts when no explicit BOM given  |
| customer_name   | yes      | string |                                                    |
| scheduled_date  | yes      | string | Nonblank date string, free-form                  |
| assigned_tech   | no       | string |                                                    |
| notes           | no       | string |                                                    |
| required_parts  | no       | string | Optional simple BOM (see below)                    |

### required_parts format (optional)

If the column is present and non-empty, each part is written as:

```
SKU:qty[:urgency]
```

Multiple parts separated by `;`.

Examples:

```
CAP-45-5:1:high;CONT-30A:1
LINESET-50:1:critical;PAD-CONC:1:high
```

Urgency values: `critical`, `high`, `medium`, `low` (default `medium`).

If `required_parts` is blank or missing, the loader uses generic parts for the job type. Review those parts against the actual job before staging.

Example jobs.csv:

```csv
job_id,job_type,customer_name,scheduled_date,assigned_tech,notes,required_parts
JOB-1001,Emergency_Repair,Martinez Residence,2026-07-28,TCH-01,No-cool call,
JOB-1003,Heat_Pump_Install,Patel Residence,2026-07-28,TCH-01,3-ton change-out,LINESET-50:1:critical;PAD-CONC:1:high;WHIP-6/3:1:high
```

## Error behavior

- Invalid file structure, duplicate headers, missing required columns, or unreadable encoding produce a file error. Malformed quoting includes the physical line number when available.
- Invalid records report the first failing field and the 1-based source line where the record starts. Python loaders return `(records, warnings)` for row-level errors. Streamlit asks users to fix every flagged row before generating a checklist.
- An empty or header-only inventory is a valid zero-stock snapshot. The app reports 0% readiness when jobs require parts, creates pickup and reorder lines for those SKUs, and permits exports.
- An empty or header-only jobs file needs at least one job before the app generates a checklist.

See [sample files](../data/samples/) for complete examples.
