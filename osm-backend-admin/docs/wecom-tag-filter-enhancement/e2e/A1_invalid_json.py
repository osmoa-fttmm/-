"""S-A1 · URL tag_filter=not-json → Toast "筛选条件无效，已清除" + URL cleaned."""
from playwright.sync_api import sync_playwright
from _common import HOST, login, goto_external, shot, get_url_query

def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        ctx = browser.new_context(viewport={"width": 1440, "height": 900})
        page = ctx.new_page()

        login(page)
        # Navigate with malformed tag_filter
        goto_external(page, "tag_filter=not-json")

        # el-message renders on body; text must contain expected phrase
        msg = page.locator(".el-message .el-message__content").first
        msg.wait_for(state="visible", timeout=3000)
        text = msg.inner_text()
        shot(page, "A1a-toast.png")
        assert "筛选条件无效" in text and "已清除" in text, f"Toast text mismatch: {text!r}"

        # URL should no longer contain tag_filter
        page.wait_for_timeout(500)
        q = get_url_query(page)
        shot(page, "A1b-url-cleaned.png")
        assert "tag_filter" not in q, f"tag_filter still present: {q!r}"

        print("S-A1 PASS — Toast shown, URL cleaned")
        browser.close()

if __name__ == "__main__":
    run()
