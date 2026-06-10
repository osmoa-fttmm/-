"""Common helpers for OSM2 tag filter E2E scripts.

Env vars (see README.md):
  TEST_HOST, TEST_USER, TEST_PASS, SCREENSHOT_DIR
"""
import os
import pathlib
from playwright.sync_api import Page, BrowserContext

HOST = os.environ.get("TEST_HOST", "http://localhost:9601")
USER = os.environ.get("TEST_USER", "")
PASS = os.environ.get("TEST_PASS", "")
SCREENSHOT_DIR = os.environ.get("SCREENSHOT_DIR", "/tmp/osm2-tag-filter-screenshots")
pathlib.Path(SCREENSHOT_DIR).mkdir(parents=True, exist_ok=True)


def shot(page: Page, name: str) -> str:
    """Take full-page screenshot under SCREENSHOT_DIR and return its path."""
    path = os.path.join(SCREENSHOT_DIR, name)
    page.screenshot(path=path, full_page=True)
    return path


def login(page: Page) -> None:
    """Login via Mrzz user/login. Must be called after page.goto('/').

    The login page has two inputs: account + password, and a submit button.
    This helper is deliberately conservative: if selectors drift, it will
    raise a PlaywrightTimeoutError and the caller will see the exact point
    of failure.
    """
    if not USER or not PASS:
        raise RuntimeError("TEST_USER / TEST_PASS env vars are required for login.")
    page.goto(f"{HOST}/#/login", wait_until="networkidle", timeout=20000)
    page.locator("input").nth(0).fill(USER)
    page.locator("input[type=password]").fill(PASS)
    # Submit button labeled 立即登录 per recon snapshot
    page.get_by_role("button", name="立即登录").click()
    # Wait for redirect to an app route (not /login)
    page.wait_for_url(lambda url: "/login" not in url, timeout=15000)
    page.wait_for_load_state("networkidle", timeout=15000)


def goto_external(page: Page, query: str = "") -> None:
    """Navigate to /wecom/external/index with optional query string (e.g. '?tag_id=X')."""
    suffix = ("?" + query) if query and not query.startswith("?") else (query or "")
    page.goto(f"{HOST}/#/wecom/external/index{suffix}", wait_until="domcontentloaded", timeout=20000)
    page.wait_for_load_state("networkidle", timeout=20000)


def get_url_query(page: Page) -> dict:
    """Return hash-fragment query as dict (vue-router hash mode)."""
    hash_part = page.url.split("#", 1)[1] if "#" in page.url else ""
    qs = hash_part.split("?", 1)[1] if "?" in hash_part else ""
    out = {}
    for pair in qs.split("&"):
        if "=" not in pair:
            continue
        k, v = pair.split("=", 1)
        out[k] = v
    return out
