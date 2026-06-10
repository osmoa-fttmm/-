"""S-07 · In a single group, clicking a 21st tag must fail.

Strategy: Element UI's el-select with multiple-limit=20 will disable
remaining options once 20 are selected. This test picks the first 20
tags in the first group, then verifies the 21st option has [aria-disabled]
or similar disabled indicator.

Prereq: logged-in; tag dictionary returns ≥ 21 tags total.
"""
from playwright.sync_api import sync_playwright
from _common import HOST, login, goto_external, shot

def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        ctx = browser.new_context(viewport={"width": 1440, "height": 900})
        page = ctx.new_page()

        login(page)
        goto_external(page)
        page.get_by_role("button", name="高级筛选").click()
        page.wait_for_selector(".tag-filter-builder-dialog", timeout=5000)

        # Open first group's tag select
        page.locator(".tfb-select input").first.click()
        page.wait_for_selector(".tag-filter-select-popper", timeout=3000)

        options = page.locator(".tag-filter-select-popper .el-select-dropdown__item")
        total = options.count()
        assert total >= 21, f"Need at least 21 options in dictionary, got {total}"

        # Click first 20
        for i in range(20):
            options.nth(i).click()
            page.wait_for_timeout(60)

        counter = page.locator(".tfb-counter").first.inner_text()
        shot(page, "07a-20-selected.png")
        assert "20 / 20" in counter, f"Counter mismatch: {counter!r}"

        # The 21st option should now have "is-disabled" class (Element UI behavior)
        opt21 = options.nth(20)
        cls = opt21.get_attribute("class") or ""
        assert "is-disabled" in cls, f"21st option not disabled; class={cls!r}"

        # Click it anyway and verify still 20
        opt21.click(force=True)
        page.wait_for_timeout(150)
        counter2 = page.locator(".tfb-counter").first.inner_text()
        shot(page, "07b-21st-rejected.png")
        assert "20 / 20" in counter2, f"21st click unexpectedly accepted: {counter2!r}"

        print("S-07 PASS — 20 max, 21st is-disabled and rejected")
        browser.close()

if __name__ == "__main__":
    run()
