# CSV v1 and V2 browser import

## V2 adapter

Use **Import CSV** with fictional data only. Select both files, one inventory location (a truck or Shop) and one truck for all jobs. Import replaces the depot snapshot in memory. Errors leave the import dialog open with export unavailable. Correct the files or dismiss the dialog to return to the unchanged prior plan. No file names are retained in packets.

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
