"""Build deterministic synthetic intake files and negative controls. No external I/O."""

import csv
import re
import sys
from datetime import UTC, datetime
from io import BytesIO
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

sys.path.insert(0, str(Path(".venv/fixture-libs").resolve()))
from docx import Document
from fpdf import FPDF
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill

SAMPLES = Path("web/public/customer-zero")
NEGATIVE = Path("web/tests/controls")
STAMP = datetime(2026, 12, 28, 11, 0, tzinfo=UTC)
STOCK = [
    "Part number",
    "Description",
    "On hand",
    "Location",
    "Unit cost",
    "Reorder point",
]
JOBS = [
    "Work order",
    "Site",
    "Service",
    "Service date",
    "Start time",
    "Assigned truck",
    "Tech",
    "SKU",
    "Qty",
    "Priority",
]


def office(path, document):
    raw = BytesIO()
    document.save(raw)
    with ZipFile(raw) as source, ZipFile(path, "w") as target:
        for name in sorted(source.namelist()):
            data = source.read(name)
            if name == "docProps/core.xml":
                data = re.sub(
                    rb"\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ", b"2026-12-28T11:00:00Z", data
                )
            info = ZipInfo(name)
            info.create_system = 3
            target.writestr(info, data, compress_type=ZIP_DEFLATED)


def create(path, matrix, title="Northwind Air | Inventory count"):
    if path.suffix == ".xlsx":
        book = Workbook()
        sheet = book.active
        sheet.title = "Van counts"
        sheet.freeze_panes = "A2"
        for row in matrix:
            sheet.append(row)
        for cell in sheet[1]:
            cell.font = Font(color="FFFFFF", bold=True)
            cell.fill = PatternFill("solid", fgColor="19262F")
            sheet.column_dimensions[cell.column_letter].width = 25
        office(path, book)
    elif path.suffix == ".docx":
        doc = Document()
        doc.add_heading(title, 1)
        table = doc.add_table(rows=0, cols=len(matrix[0]))
        table.style = "Light Shading Accent 1"
        for row in matrix:
            for cell, value in zip(table.add_row().cells, row, strict=True):
                cell.text = str(value)
        office(path, doc)
    elif path.suffix == ".pdf":
        pdf = FPDF(orientation="L")
        pdf.set_creation_date(STAMP)
        pdf.add_page()
        pdf.set_fill_color(25, 38, 47)
        pdf.set_text_color(255, 255, 255)
        pdf.set_font("Helvetica", "B", 16)
        pdf.cell(270, 16, title, fill=True)
        pdf.set_text_color(25, 38, 47)
        for i, row in enumerate(matrix):
            pdf.set_font("Helvetica", "B" if i == 0 else "", 10)
            for j, value in enumerate(row):
                pdf.text(12 + j * 43, 38 + i * 10, str(value))
        path.write_bytes(bytes(pdf.output()))
    else:
        with path.open("w", encoding="utf-8-sig", newline="") as stream:
            csv.writer(stream, lineterminator="\n").writerows(matrix)


def tickets():
    pdf = FPDF()
    pdf.set_creation_date(STAMP)
    for n, site, qty in [(7, "Canal Hall", 2), (8, "Birch Arcade", 3)]:
        pdf.add_page()
        pdf.set_fill_color(25, 38, 47)
        pdf.set_text_color(255, 255, 255)
        pdf.set_font("Helvetica", "B", 16)
        pdf.cell(185, 18, "Northwind Air   /   Dispatch ticket", fill=True)
        pdf.set_text_color(25, 38, 47)
        pdf.set_font("Helvetica", "", 13)
        values = [
            f"NW-10{n}",
            site,
            "Filter replacement",
            "2026-12-28",
            f"1{n - 3}:00",
            f"Van {n:02}",
            f"Crew {n}",
            "FLT-20",
            qty,
            "High",
        ]
        for i, (key, value) in enumerate(zip(JOBS, values, strict=True)):
            pdf.text(14, 44 + i * 10, f"{key}: {value}")
    (SAMPLES / "dispatch-tickets.pdf").write_bytes(bytes(pdf.output()))


def main():
    SAMPLES.mkdir(parents=True, exist_ok=True)
    NEGATIVE.mkdir(parents=True, exist_ok=True)
    sites = [
        "Café West",
        "Oak Studio",
        "Prairie Bay",
        "Elm Court",
        "Union Works",
        "Lake Point",
    ]
    jobs = [JOBS]
    for n, site in enumerate(sites, 1):
        jobs.append(
            [
                f"NW-10{n}",
                site,
                "Filter replacement",
                "2026-12-28",
                f"{n + 6:02}:30",
                f"Van {n:02}",
                f"Crew {n}",
                "FLT-20",
                2,
                "Medium",
            ]
        )
    jobs.append(
        [
            "NW-101",
            "Café West",
            "Filter replacement",
            "2026-12-28",
            "07:30",
            "Van 01",
            "Crew 1",
            "DRN-4",
            1,
            "High",
        ]
    )
    jobs.append(
        [
            "NW-109",
            "Union Works",
            "Coil service",
            "2026-12-29",
            "07:00",
            "Van 02",
            "Crew 2",
            "FLT-20",
            2,
            "Critical",
        ]
    )
    create(SAMPLES / "service-schedule.csv", jobs)
    counts = [STOCK]
    for n, qty in enumerate([2, 2, 2, 2, 2, 1, 1, 0], 1):
        counts.append(["FLT-20", "20 inch air filter", qty, f"Van {n:02}", 8.5, 1])
    counts.append(["DRN-4", "Drain fitting", 1, "Van 01", 2.5, 0])
    create(SAMPLES / "van-counts.xlsx", counts)
    create(
        SAMPLES / "shop-count.docx",
        [STOCK[:4], ["FLT-20", "20 inch air filter", 3, "Shop"]],
        "Northwind Air | Shop count",
    )
    tickets()
    for ext in ["csv", "xlsx", "pdf", "docx"]:
        create(
            NEGATIVE / f"ambiguous.{ext}",
            [["SKU", "On hand", "Qty", "Location"], ["F", "2", "3", "Shop"]],
        )
        create(NEGATIVE / f"incomplete.{ext}", [STOCK[:4], ["F", "Filter", "", "Shop"]])
        (NEGATIVE / f"malformed.{ext}").write_bytes(
            b'SKU,Name,Quantity\nF,"unterminated,3'
        )
    create(NEGATIVE / "formula.xlsx", [STOCK[:4], ["F", "Filter", "=1+2", "Shop"]])
    create(NEGATIVE / "aligned.pdf", [STOCK[:4], ["F", "Filter", 2, "Shop"]])


if __name__ == "__main__":
    main()
