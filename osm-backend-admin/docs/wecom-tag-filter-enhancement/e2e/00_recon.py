"""S-ENV · Recon — probe whether /wecom/external/index requires login.

Runs without credentials. Output:
  - 00-recon-landing.png: full-page screenshot of wherever we land
  - prints URL, visible text, cookies, first 30 outbound requests
"""
from playwright.sync_api import sync_playwright
from _common import HOST, SCREENSHOT_DIR, shot

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    ctx = browser.new_context(viewport={"width": 1440, "height": 900})
    page = ctx.new_page()

    console_logs, reqs = [], []
    page.on("console", lambda m: console_logs.append(f"[{m.type}] {m.text}"))
    page.on("request", lambda r: reqs.append(f"{r.method} {r.url}"))

    page.goto(f"{HOST}/#/wecom/external/index", wait_until="domcontentloaded", timeout=20000)
    try:
        page.wait_for_load_state("networkidle", timeout=10000)
    except Exception as e:
        print(f"networkidle timeout: {e}")

    shot(page, "00-recon-landing.png")
    print("URL after navigate:", page.url)
    print("Title:", page.title())
    print("Password inputs:", page.locator("input[type=password]").count())
    print("Body text (first 300):", (page.evaluate("document.body.innerText") or "")[:300])
    print("Cookies:", [c["name"] for c in ctx.cookies()])
    print("First 20 requests:")
    for r in reqs[:20]:
        print(" ", r)
    browser.close()
