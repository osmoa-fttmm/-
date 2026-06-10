"""S-06 · The 6th "+添加条件组" button must be disabled with tooltip "最多 5 个条件组".

Offline-verifiable (only needs login to reach the page; no real tag data).
Prereqs: logged-in session, builder dialog components loaded.

Asserts:
  1. After clicking "添加条件组" 4 times, total groups == 5
  2. The button is disabled (element has [disabled] attr)
  3. Hovering the wrapper reveals tooltip text containing "最多 5"
"""
from playwright.sync_api import sync_playwright, expect
from _common import HOST, SCREENSHOT_DIR, login, goto_external, shot

EXPECTED_MAX = 5

def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        ctx = browser.new_context(viewport={"width": 1440, "height": 900})
        page = ctx.new_page()

        login(page)
        goto_external(page)

        # Open builder
        page.get_by_role("button", name="高级筛选").click()
        page.wait_for_selector(".tag-filter-builder-dialog", timeout=5000)
        shot(page, "06a-builder-open.png")

        add_btn = page.locator(".tfb-add-row button")
        for i in range(EXPECTED_MAX - 1):
            add_btn.click()
            page.wait_for_timeout(150)

        groups = page.locator(".tfb-group")
        actual = groups.count()
        assert actual == EXPECTED_MAX, f"Expected {EXPECTED_MAX} groups, got {actual}"

        # Assert disabled
        disabled = add_btn.get_attribute("disabled")
        assert disabled is not None, "Add-group button should be disabled after MAX_GROUPS"

        # Hover tooltip (el-tooltip appears in body)
        add_btn.hover()
        page.wait_for_timeout(400)
        tooltip = page.locator(".el-tooltip__popper:visible")
        text = tooltip.inner_text() if tooltip.count() else ""
        shot(page, "06b-max-groups-tooltip.png")
        assert "最多" in text and "5" in text, f"Tooltip text mismatch: {text!r}"

        print("S-06 PASS — groups=5, add-btn disabled, tooltip=", text)
        browser.close()

if __name__ == "__main__":
    run()
