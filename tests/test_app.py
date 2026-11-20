"""Verify the Streamlit entry point renders a usable demo."""

from pathlib import Path

from streamlit.testing.v1 import AppTest

APP = Path(__file__).resolve().parents[1] / "app.py"


def test_demo_renders_checklist_and_exports() -> None:
    app = AppTest.from_file(str(APP), default_timeout=15).run()

    assert not app.exception
    assert not app.error
    metrics = {metric.label: metric.value for metric in app.metric}
    assert metrics == {
        "Jobs Covered": "4",
        "Ready to Stage": "7",
        "Missing / Pick Up": "1",
        "Reorder Needed": "2",
    }
    assert {button.label for button in app.get("download_button")} == {
        "Download truck_ready_checklist.json",
        "Download truck_ready_checklist.pdf",
    }


def test_upload_mode_waits_for_both_files() -> None:
    app = AppTest.from_file(str(APP), default_timeout=15).run()
    app.radio[0].set_value("Upload CSVs").run()

    assert not app.exception
    assert [message.value for message in app.info] == [
        "Upload both files to generate a checklist."
    ]
    assert not app.metric
    assert not app.tabs
