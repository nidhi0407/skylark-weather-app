"""
Exports a stored weather request into JSON, CSV, Markdown, XML, or PDF.
Each function returns raw bytes plus a suggested filename/media type,
so main.py can just stream the response.
"""
import csv
import io
import json
import xml.etree.ElementTree as ET

from fpdf import FPDF


def export_json(record: dict) -> bytes:
    return json.dumps(record, indent=2).encode("utf-8")


def export_csv(record: dict) -> bytes:
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(["date", "temp_max_c", "temp_min_c", "precipitation_probability", "weather_description", "source"])
    for day in record["temperature_data"]:
        writer.writerow([
            day.get("date"),
            day.get("temp_max_c"),
            day.get("temp_min_c"),
            day.get("precipitation_probability"),
            day.get("weather_description"),
            day.get("source"),
        ])
    return buf.getvalue().encode("utf-8")


def export_markdown(record: dict) -> bytes:
    lines = [
        f"# Weather Report: {record['resolved_name']}",
        "",
        f"- **Requested location:** {record['location_query']}",
        f"- **Resolved to:** {record['resolved_name']}, {record.get('admin1') or ''} {record.get('country') or ''}".rstrip(),
        f"- **Coordinates:** {record['latitude']}, {record['longitude']}",
        f"- **Date range:** {record['start_date']} to {record['end_date']}",
        f"- **Notes:** {record.get('notes') or '-'}",
        "",
        "| Date | High (°C) | Low (°C) | Precip. % | Conditions | Source |",
        "|------|-----------|----------|-----------|------------|--------|",
    ]
    for day in record["temperature_data"]:
        lines.append(
            f"| {day.get('date')} | {day.get('temp_max_c')} | {day.get('temp_min_c')} | "
            f"{day.get('precipitation_probability')} | {day.get('weather_description')} | {day.get('source')} |"
        )
    return "\n".join(lines).encode("utf-8")


def export_xml(record: dict) -> bytes:
    root = ET.Element("weather_request")
    for key in ["id", "location_query", "resolved_name", "country", "admin1",
                "latitude", "longitude", "start_date", "end_date", "notes"]:
        el = ET.SubElement(root, key)
        el.text = str(record.get(key, ""))

    days_el = ET.SubElement(root, "temperature_data")
    for day in record["temperature_data"]:
        day_el = ET.SubElement(days_el, "day")
        for k, v in day.items():
            child = ET.SubElement(day_el, k)
            child.text = str(v)

    return ET.tostring(root, encoding="utf-8", xml_declaration=True)


def export_pdf(record: dict) -> bytes:
    pdf = FPDF()
    pdf.add_page()
    pdf.set_font("Helvetica", "B", 16)
    pdf.cell(0, 10, f"Weather Report: {record['resolved_name']}", ln=True)

    pdf.set_font("Helvetica", "", 11)
    pdf.cell(0, 8, f"Requested: {record['location_query']}", ln=True)
    pdf.cell(0, 8, f"Date range: {record['start_date']} to {record['end_date']}", ln=True)
    if record.get("notes"):
        pdf.cell(0, 8, f"Notes: {record['notes']}", ln=True)
    pdf.ln(4)

    pdf.set_font("Helvetica", "B", 10)
    col_widths = [30, 25, 25, 25, 60]
    headers = ["Date", "High C", "Low C", "Precip %", "Conditions"]
    for w, h in zip(col_widths, headers):
        pdf.cell(w, 8, h, border=1)
    pdf.ln()

    pdf.set_font("Helvetica", "", 10)
    for day in record["temperature_data"]:
        row = [
            str(day.get("date", "")),
            str(day.get("temp_max_c", "")),
            str(day.get("temp_min_c", "")),
            str(day.get("precipitation_probability", "")),
            str(day.get("weather_description", "")),
        ]
        for w, val in zip(col_widths, row):
            pdf.cell(w, 8, val.encode("latin-1", "replace").decode("latin-1"), border=1)
        pdf.ln()

    return bytes(pdf.output())


EXPORTERS = {
    "json": (export_json, "application/json", "json"),
    "csv": (export_csv, "text/csv", "csv"),
    "md": (export_markdown, "text/markdown", "md"),
    "xml": (export_xml, "application/xml", "xml"),
    "pdf": (export_pdf, "application/pdf", "pdf"),
}
