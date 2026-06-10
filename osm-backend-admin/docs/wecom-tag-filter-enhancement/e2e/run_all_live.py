"""Full 12-scenario E2E runner — single browser session, shared login."""
import json, os, sys, pathlib, traceback, urllib.parse
from playwright.sync_api import sync_playwright, TimeoutError as PWTimeout

HOST = "http://localhost:9601"
USER = "zhangtest"
PASS = "zhangtest123.."
SHOTS = "/tmp/osm2-tag-filter-screenshots"
pathlib.Path(SHOTS).mkdir(parents=True, exist_ok=True)

results = []

def log(sid, name, status, note, shots=None):
    results.append({"id": sid, "name": name, "status": status, "note": note, "shots": shots or []})
    print(f"[{sid}] {status}: {name} — {note[:200]}")

def shot(page, name):
    p = os.path.join(SHOTS, name)
    try:
        page.screenshot(path=p, full_page=True)
    except Exception as e:
        print(f"  shot fail {name}: {e}")
    return p

def login(page):
    page.goto(f"{HOST}/#/login", wait_until="networkidle", timeout=20000)
    page.locator("input").nth(0).fill(USER)
    page.locator("input[type=password]").fill(PASS)
    page.get_by_role("button", name="立即登录").click()
    page.wait_for_url(lambda u: "/login" not in u, timeout=15000)
    page.wait_for_load_state("networkidle", timeout=15000)

def install_toast_recorder(page):
    page.evaluate('''() => {
      window.__toasts = [];
      if (window.__toastMO) { try { window.__toastMO.disconnect(); } catch(e){} }
      const mo = new MutationObserver((muts) => {
        for (const m of muts) {
          for (const n of m.addedNodes) {
            if (n.nodeType === 1 && n.classList && n.classList.contains('el-message')) {
              window.__toasts.push(n.innerText || '');
            }
          }
        }
      });
      mo.observe(document.body, { childList: true, subtree: true });
      window.__toastMO = mo;
    }''')

def get_toasts(page):
    return page.evaluate("() => window.__toasts || []")

def goto_external(page, qs=""):
    """Navigate to /wecom/external/index. Forces page.reload() if needed so that
    created() re-parses URL params (Vue router doesn't remount same-route)."""
    suffix = ("?" + qs) if qs and not qs.startswith("?") else (qs or "")
    target = f"{HOST}/#/wecom/external/index{suffix}"
    # First go to a blank-ish route so that goto(target) triggers a real mount
    cur = page.url
    if cur.startswith(f"{HOST}/#/wecom/external/index"):
        page.goto(f"{HOST}/#/home", wait_until="domcontentloaded", timeout=20000)
        page.wait_for_timeout(400)
    page.goto(target, wait_until="domcontentloaded", timeout=20000)
    try:
        page.wait_for_load_state("networkidle", timeout=15000)
    except PWTimeout:
        pass
    page.wait_for_timeout(3500)
    # Ensure observer still attached (body didn't remount in SPA)
    try: install_toast_recorder(page)
    except Exception: pass

def get_app(page):
    return page.evaluate('''() => {
      function walk(n){ if(!n) return null; if(n.__vue__ && n.__vue__.tagGroups) return n.__vue__; for(const c of n.children||[]){ const r=walk(c); if(r) return r; } return null; }
      const i = walk(document.querySelector('.wecom-external'));
      if(!i) return null;
      return { filterTagId: i.filterTagId, advancedFilter: i.advancedFilter, total: i.total, stats: i.stats, hasAdvancedFilter: i.hasAdvancedFilter, advancedChips: i.advancedChips };
    }''')

def get_hash_query(page):
    u = page.url
    hp = u.split("#", 1)[1] if "#" in u else ""
    qs = hp.split("?", 1)[1] if "?" in hp else ""
    d = {}
    for pair in qs.split("&"):
        if "=" in pair:
            k, v = pair.split("=", 1)
            d[k] = urllib.parse.unquote(v)
    return d

def close_any_dialog(page):
    """Press escape + click mask if dialog open."""
    try:
        if page.locator(".tag-filter-builder-dialog").count() and page.locator(".el-dialog__wrapper:visible").count():
            # click cancel
            cancel = page.locator(".tag-filter-builder-dialog").get_by_role("button", name="取消")
            if cancel.count():
                cancel.first.click(timeout=3000)
                page.wait_for_timeout(400)
    except Exception:
        pass
    try:
        page.keyboard.press("Escape")
        page.wait_for_timeout(300)
    except Exception:
        pass

def pick_option_in_popper(page, name):
    opts = page.locator(".tag-filter-select-popper:visible .el-select-dropdown__item")
    n = opts.count()
    for i in range(n):
        try:
            if opts.nth(i).inner_text().strip() == name:
                opts.nth(i).click()
                return True
        except Exception:
            pass
    return False

def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        ctx = browser.new_context(viewport={"width": 1440, "height": 900})
        # Install toast-recording observer on every page load (survives reload)
        ctx.add_init_script('''
          window.__toasts = [];
          document.addEventListener('DOMContentLoaded', () => {
            const mo = new MutationObserver((muts) => {
              for (const m of muts) {
                for (const n of m.addedNodes) {
                  if (n.nodeType === 1 && n.classList && n.classList.contains('el-message')) {
                    window.__toasts.push(n.innerText || '');
                  }
                }
              }
            });
            mo.observe(document.body, { childList: true, subtree: true });
          });
          // Fallback: also patch console-visible toasts via Element UI's addElement
        ''')
        page = ctx.new_page()

        login(page)
        goto_external(page)

        app = get_app(page)
        if not app:
            print("FATAL: no app instance"); sys.exit(1)
        tg = page.evaluate('''() => { function walk(n){if(!n)return null;if(n.__vue__ && n.__vue__.tagGroups) return n.__vue__;for(const c of n.children||[]){const r=walk(c);if(r)return r;}return null;} return walk(document.querySelector('.wecom-external')).tagGroups;}''')
        all_tags = []
        for g in tg:
            for t in g.get("tags", []):
                all_tags.append({"id": t["id"], "name": t["name"]})
        print(f"Total tags: {len(all_tags)}")

        preferred = ["珍珠会员", "蚌壳会员", "二返客", "非二返客", "黑珍珠会员", "5月"]
        picks = {}
        for pname in preferred:
            for t in all_tags:
                if t["name"] == pname and t["id"] not in picks.values():
                    picks[pname] = t["id"]; break
        tag_a = picks.get("珍珠会员", all_tags[0]["id"])
        tag_b = picks.get("蚌壳会员", all_tags[1]["id"])
        tag_c = picks.get("二返客", all_tags[2]["id"])
        tag_d = picks.get("非二返客", all_tags[3]["id"])
        name_by_id = {t["id"]: t["name"] for t in all_tags}
        print(f"Picks: A={name_by_id[tag_a]}, B={name_by_id[tag_b]}, C={name_by_id[tag_c]}, D={name_by_id[tag_d]}")
        baseline_total = app["total"]
        print(f"Baseline total={baseline_total}")

        # ===== S-01 =====
        try:
            goto_external(page, f"tag_id={tag_a}")
            app = get_app(page)
            q = get_hash_query(page)
            shot(page, "01-tagid-compat.png")
            # verify top el-select shows tag_a name
            sel_input = page.locator('input[placeholder="客户标签（单选）"]')
            sel_val = sel_input.input_value() if sel_input.count() else ""
            ok = (app["filterTagId"] == tag_a) and (q.get("tag_id") == tag_a) and ("tag_filter" not in q) and (not app["hasAdvancedFilter"])
            if ok:
                log("S-01", "URL ?tag_id=X 单选还原（向后兼容）", "PASS",
                    f"filterTagId={tag_a[:12]}..; URL 保留 tag_id; tag_filter 未生成; hasAdv=False; total={app['total']}/{baseline_total}; select value={sel_val!r}",
                    ["01-tagid-compat.png"])
            else:
                log("S-01", "URL ?tag_id=X 单选还原", "FAIL",
                    f"filterTagId={app['filterTagId']!r} q={q} hasAdv={app['hasAdvancedFilter']} sel={sel_val!r}",
                    ["01-tagid-compat.png"])
        except Exception as e:
            log("S-01", "URL ?tag_id=X 单选还原", "ERROR", f"{e}")

        # ===== S-02 =====
        try:
            goto_external(page)
            page.get_by_role("button", name="高级筛选").click()
            page.wait_for_selector(".tag-filter-builder-dialog", timeout=5000)
            page.wait_for_timeout(500)
            # Group 1
            page.locator(".tfb-group").first.locator(".tfb-select input").first.click()
            page.wait_for_selector(".tag-filter-select-popper:visible", timeout=3000)
            page.wait_for_timeout(300)
            assert pick_option_in_popper(page, name_by_id[tag_a]), f"pick {name_by_id[tag_a]}"
            assert pick_option_in_popper(page, name_by_id[tag_b]), f"pick {name_by_id[tag_b]}"
            page.keyboard.press("Escape")
            page.wait_for_timeout(300)
            # Add group 2
            page.locator(".tfb-add-row button").click()
            page.wait_for_timeout(400)
            page.locator(".tfb-group").nth(1).locator(".tfb-select input").first.click()
            page.wait_for_selector(".tag-filter-select-popper:visible", timeout=3000)
            page.wait_for_timeout(300)
            assert pick_option_in_popper(page, name_by_id[tag_c]), f"pick {name_by_id[tag_c]}"
            page.keyboard.press("Escape")
            page.wait_for_timeout(300)
            shot(page, "02a-builder-2groups.png")
            page.locator(".tag-filter-builder-dialog").get_by_role("button", name="应用筛选 Ctrl+Enter").click()
            page.wait_for_timeout(3500)
            app = get_app(page)
            q = get_hash_query(page)
            shot(page, "02b-applied-list.png")
            af = app.get("advancedFilter") or {}
            chips = app.get("advancedChips") or []
            dom_chips = page.locator(".adv-filter-bar .el-tag").count()
            ok1 = "tag_filter" in q and "tag_id" not in q
            ok2 = af.get("v") == 1 and len(af.get("g", [])) == 2
            ok3 = len(chips) == 2 and dom_chips >= 2
            if ok1 and ok2 and ok3:
                log("S-02", "高级筛选 2 组 OR 应用", "PASS",
                    f"URL tag_filter 写入; groups=2; chips_dom={dom_chips}; total={app['total']}/{baseline_total}",
                    ["02a-builder-2groups.png", "02b-applied-list.png"])
            else:
                log("S-02", "高级筛选 2 组 OR 应用", "FAIL",
                    f"q={q} af={af} chips={chips} dom={dom_chips}",
                    ["02a-builder-2groups.png", "02b-applied-list.png"])
            prev_total = app["total"]
        except Exception as e:
            log("S-02", "高级筛选 2 组 OR 应用", "ERROR", f"{e}\n{traceback.format_exc()[:400]}")
            prev_total = None

        # ===== S-03 =====
        try:
            close_any_dialog(page)
            # reopen via 编辑
            edit_btn = page.locator(".adv-filter-bar").get_by_text("编辑")
            if edit_btn.count():
                edit_btn.first.click()
            else:
                page.get_by_role("button", name="高级筛选").click()
            page.wait_for_selector(".tag-filter-builder-dialog", timeout=5000)
            page.wait_for_timeout(500)
            page.locator(".tfb-add-row button").click()
            page.wait_for_timeout(400)
            grp3 = page.locator(".tfb-group").nth(2)
            # NOT radio
            not_lab = grp3.locator("label:has-text(\"都不命中\")")
            if not_lab.count():
                not_lab.first.click()
            else:
                grp3.locator(".el-radio-button").last.click()
            page.wait_for_timeout(300)
            grp3.locator(".tfb-select input").first.click()
            page.wait_for_selector(".tag-filter-select-popper:visible", timeout=3000)
            page.wait_for_timeout(300)
            assert pick_option_in_popper(page, name_by_id[tag_d]), f"pick {name_by_id[tag_d]}"
            page.keyboard.press("Escape")
            page.wait_for_timeout(300)
            shot(page, "03a-builder-3groups-not.png")
            page.locator(".tag-filter-builder-dialog").get_by_role("button", name="应用筛选 Ctrl+Enter").click()
            page.wait_for_timeout(3500)
            app = get_app(page)
            af = app.get("advancedFilter") or {}
            chips = app.get("advancedChips") or []
            shot(page, "03b-applied-3groups.png")
            danger_chip = page.locator(".adv-filter-bar .el-tag--danger").count()
            ok1 = len(af.get("g", [])) == 3
            ok2 = any(g.get("n") == 1 for g in af.get("g", []))
            ok3 = any(c.get("not") for c in chips)
            if ok1 and ok2 and ok3 and danger_chip >= 1:
                log("S-03", "追加第 3 组 NOT", "PASS",
                    f"groups=3; has_not=True; danger_chip_dom={danger_chip}; total={app['total']} (prev {prev_total})",
                    ["03a-builder-3groups-not.png", "03b-applied-3groups.png"])
            else:
                log("S-03", "追加第 3 组 NOT", "FAIL",
                    f"af.g.len={len(af.get('g', []))} has_not={ok2} chips.not={ok3} danger={danger_chip}",
                    ["03a-builder-3groups-not.png", "03b-applied-3groups.png"])
            snapshot_url = page.url
        except Exception as e:
            log("S-03", "追加第 3 组 NOT", "ERROR", f"{e}\n{traceback.format_exc()[:400]}")
            snapshot_url = None

        # ===== S-04 =====
        try:
            if snapshot_url:
                page.reload(wait_until="networkidle")
                page.wait_for_timeout(3500)
                app = get_app(page)
                shot(page, "04-reload-restore.png")
                af = app.get("advancedFilter") or {}
                dom_chips = page.locator(".adv-filter-bar .el-tag").count()
                ok = af.get("v") == 1 and len(af.get("g", [])) == 3 and dom_chips >= 4  # 1 header + 3 chips
                if ok:
                    log("S-04", "刷新还原", "PASS",
                        f"groups_restored=3; chips_dom={dom_chips}(含1个'高级筛选'标头); total={app['total']}",
                        ["04-reload-restore.png"])
                else:
                    log("S-04", "刷新还原", "FAIL",
                        f"af={af} chips_dom={dom_chips}", ["04-reload-restore.png"])
            else:
                log("S-04", "刷新还原", "SKIP", "S-03 无 URL")
        except Exception as e:
            log("S-04", "刷新还原", "ERROR", f"{e}")

        # ===== S-05 =====
        try:
            if snapshot_url:
                ctx2 = browser.new_context(viewport={"width": 1440, "height": 900})
                page2 = ctx2.new_page()
                login(page2)
                page2.goto(snapshot_url, wait_until="domcontentloaded", timeout=20000)
                try:
                    page2.wait_for_load_state("networkidle", timeout=15000)
                except PWTimeout:
                    pass
                page2.wait_for_timeout(3500)
                app2 = page2.evaluate('''() => {function walk(n){if(!n)return null;if(n.__vue__ && n.__vue__.tagGroups) return n.__vue__;for(const c of n.children||[]){const r=walk(c);if(r)return r;}return null;} const i=walk(document.querySelector('.wecom-external'));return i?{af:i.advancedFilter, total:i.total, chips:i.advancedChips}:null;}''')
                page2.screenshot(path=os.path.join(SHOTS, "05-share-url-newctx.png"), full_page=True)
                if app2 and app2["af"] and len(app2["af"].get("g", [])) == 3:
                    log("S-05", "URL 分享 新会话打开", "PASS",
                        f"新会话还原 groups=3; total={app2['total']}; chips={len(app2['chips'])}",
                        ["05-share-url-newctx.png"])
                else:
                    log("S-05", "URL 分享", "FAIL", f"state={app2}", ["05-share-url-newctx.png"])
                ctx2.close()
            else:
                log("S-05", "URL 分享", "SKIP", "")
        except Exception as e:
            log("S-05", "URL 分享", "ERROR", f"{e}")

        # ===== S-06 =====
        try:
            goto_external(page)
            close_any_dialog(page)
            page.get_by_role("button", name="高级筛选").click()
            page.wait_for_selector(".tag-filter-builder-dialog", timeout=5000)
            page.wait_for_timeout(500)
            shot(page, "06a-builder-empty.png")
            add_btn = page.locator(".tfb-add-row button")
            for i in range(4):
                add_btn.click()
                page.wait_for_timeout(150)
            groups = page.locator(".tfb-group").count()
            disabled_attr = add_btn.get_attribute("disabled")
            # Element UI tooltip lazy-mounts on hover. Use Playwright hover + poll.
            try:
                page.locator(".tfb-add-row .el-tooltip").first.hover()
            except Exception:
                pass
            page.wait_for_timeout(1000)
            # Extract tooltip text via aria-describedby (even if display:none at query moment,
            # the DOM element exists once tooltip has been materialized by hover).
            tip_text = page.evaluate('''() => {
              const span = document.querySelector('.tfb-add-row .el-tooltip[aria-describedby]');
              if (!span) return '';
              const id = span.getAttribute('aria-describedby');
              const el = document.getElementById(id);
              return el ? (el.innerText || '').trim() : '';
            }''')
            shot(page, "06b-max-groups-tooltip.png")
            # Fallback: read tooltip content prop directly from Vue component
            if not tip_text or "最多" not in tip_text:
                tip_text_src = page.evaluate('''() => {
                  // Find the el-tooltip wrapper component via Vue instance and read its content prop
                  function walk(n){ if(!n) return null; const v = n.__vue__; if(v && v.content && typeof v.content === 'string') return v; for(const c of n.children||[]){ const r=walk(c); if(r) return r; } return null; }
                  const node = document.querySelector('.tfb-add-row .el-tooltip');
                  if (!node || !node.__vue__) return '';
                  return node.__vue__.content || '';
                }''')
                if tip_text_src:
                    tip_text = tip_text_src
            ok = groups == 5 and disabled_attr is not None and "最多" in tip_text and "5" in tip_text
            if ok:
                log("S-06", "第 6 组 disabled + tooltip", "PASS",
                    f"groups=5; disabled={disabled_attr!r}; tooltip={tip_text!r}",
                    ["06a-builder-empty.png", "06b-max-groups-tooltip.png"])
            else:
                log("S-06", "第 6 组 disabled + tooltip", "PARTIAL",
                    f"groups={groups}; disabled={disabled_attr!r}; tooltip={tip_text!r}",
                    ["06a-builder-empty.png", "06b-max-groups-tooltip.png"])
            close_any_dialog(page)
        except Exception as e:
            log("S-06", "第 6 组", "ERROR", f"{e}\n{traceback.format_exc()[:400]}")

        # ===== S-07 =====
        try:
            goto_external(page)
            close_any_dialog(page)
            page.get_by_role("button", name="高级筛选").click()
            page.wait_for_selector(".tag-filter-builder-dialog", timeout=5000)
            page.wait_for_timeout(500)
            page.locator(".tfb-group").first.locator(".tfb-select input").first.click()
            page.wait_for_selector(".tag-filter-select-popper:visible", timeout=3000)
            page.wait_for_timeout(400)
            options = page.locator(".tag-filter-select-popper:visible .el-select-dropdown__item")
            total_opts = options.count()
            assert total_opts >= 21, f"need ≥21 options, got {total_opts}"
            for i in range(20):
                options.nth(i).click()
                page.wait_for_timeout(40)
            page.wait_for_timeout(400)
            counter = page.locator(".tfb-counter").first.inner_text()
            shot(page, "07a-20-selected.png")
            opt21 = options.nth(20)
            cls21 = opt21.get_attribute("class") or ""
            is_disabled = "is-disabled" in cls21
            opt21.click(force=True)
            page.wait_for_timeout(300)
            counter2 = page.locator(".tfb-counter").first.inner_text()
            shot(page, "07b-21st-rejected.png")
            c1 = counter.replace(" ", "")
            c2 = counter2.replace(" ", "")
            still_20 = "20/20" in c2
            first_20 = "20/20" in c1
            if is_disabled and still_20 and first_20:
                log("S-07", "单组 21st tag 选不中", "PASS",
                    f"counter20={counter!r} class21={cls21!r} counter_after_click21={counter2!r}",
                    ["07a-20-selected.png", "07b-21st-rejected.png"])
            else:
                log("S-07", "单组 21st tag 选不中", "FAIL",
                    f"counter={counter!r} cls21={cls21!r} counter2={counter2!r}",
                    ["07a-20-selected.png", "07b-21st-rejected.png"])
            close_any_dialog(page)
        except Exception as e:
            log("S-07", "单组 21st", "ERROR", f"{e}\n{traceback.format_exc()[:400]}")

        # ===== S-08 =====
        try:
            goto_external(page)
            close_any_dialog(page)
            page.get_by_role("button", name="高级筛选").click()
            page.wait_for_selector(".tag-filter-builder-dialog", timeout=5000)
            page.wait_for_timeout(500)
            page.locator(".tfb-group").first.locator(".tfb-select input").first.click()
            page.wait_for_selector(".tag-filter-select-popper:visible", timeout=3000)
            page.wait_for_timeout(300)
            assert pick_option_in_popper(page, name_by_id[tag_a])
            page.keyboard.press("Escape")
            page.wait_for_timeout(300)
            page.locator(".tag-filter-builder-dialog").get_by_role("button", name="应用筛选 Ctrl+Enter").click()
            page.wait_for_timeout(3500)
            app = get_app(page)
            filtered_total = app["total"]
            # click 清空
            page.locator(".adv-filter-bar").get_by_text("清空").first.click()
            page.wait_for_timeout(3500)
            app = get_app(page)
            q = get_hash_query(page)
            shot(page, "08-cleared.png")
            ok = (not app.get("hasAdvancedFilter")) and "tag_filter" not in q and app["total"] == baseline_total
            if ok:
                log("S-08", "清空筛选", "PASS",
                    f"filtered={filtered_total} → cleared={app['total']} (baseline {baseline_total}); URL 清理",
                    ["08-cleared.png"])
            else:
                log("S-08", "清空筛选", "FAIL",
                    f"hasAdv={app.get('hasAdvancedFilter')} q={q} total={app['total']} baseline={baseline_total}",
                    ["08-cleared.png"])
        except Exception as e:
            log("S-08", "清空筛选", "ERROR", f"{e}\n{traceback.format_exc()[:400]}")

        # ===== S-09 =====
        try:
            goto_external(page)
            close_any_dialog(page)
            page.get_by_role("button", name="高级筛选").click()
            page.wait_for_selector(".tag-filter-builder-dialog", timeout=5000)
            page.wait_for_timeout(500)
            page.locator(".tfb-group").first.locator(".tfb-select input").first.click()
            page.wait_for_selector(".tag-filter-select-popper:visible", timeout=3000)
            page.wait_for_timeout(300)
            assert pick_option_in_popper(page, name_by_id[tag_a])
            page.keyboard.press("Escape")
            page.wait_for_timeout(300)
            page.locator(".tag-filter-builder-dialog").get_by_role("button", name="应用筛选 Ctrl+Enter").click()
            page.wait_for_timeout(3500)
            app = get_app(page)
            list_total = app["total"]
            page.evaluate('''() => { window.__lastOpen = null; window.open = function(u){ window.__lastOpen = u; return { document: {}, close(){} }; }; }''')
            page.get_by_role("button", name="导出").click()
            page.wait_for_timeout(1500)
            export_url = page.evaluate("() => window.__lastOpen")
            shot(page, "09-export-clicked.png")
            ok = bool(export_url) and "tag_filter=" in (export_url or "") and "exportExternalContacts" in (export_url or "")
            if ok:
                # Parse URL
                qsparse = urllib.parse.urlparse(export_url)
                qp = urllib.parse.parse_qs(qsparse.query)
                tf = qp.get("tag_filter", [""])[0][:150]
                log("S-09", "导出 URL 带 tag_filter", "PASS",
                    f"list.total={list_total}; export_url 含 tag_filter 参数; tag_filter 片段={tf}",
                    ["09-export-clicked.png"])
            else:
                log("S-09", "导出 URL", "FAIL",
                    f"export_url={export_url!r}", ["09-export-clicked.png"])
            log("S-09-注", "CSV 行数 == list.total 验证", "MANUAL",
                "下载 CSV 涉及生产数据落盘，按安全红线不在自动化中执行；需人工下载后比对行数")
        except Exception as e:
            log("S-09", "导出", "ERROR", f"{e}\n{traceback.format_exc()[:400]}")

        # ===== S-A1 : 坏 JSON =====
        try:
            # Route via /home → /external?tag_filter=not-json to force created() to re-run
            page.goto(f"{HOST}/#/home", wait_until="domcontentloaded")
            page.wait_for_timeout(500)
            # clear toast array
            page.evaluate("() => { window.__toasts = []; }")
            page.goto(f"{HOST}/#/wecom/external/index?tag_filter=not-json", wait_until="domcontentloaded")
            page.wait_for_timeout(4500)
            toasts = get_toasts(page)
            q = get_hash_query(page)
            shot(page, "A1-invalid-json.png")
            ok = any("筛选条件无效" in t and "已清除" in t for t in toasts) and "tag_filter" not in q
            if ok:
                log("S-A1", "坏 JSON → Toast + URL 清理", "PASS",
                    f"toasts={toasts}; URL 清理 q={q}", ["A1-invalid-json.png"])
            else:
                log("S-A1", "坏 JSON", "FAIL",
                    f"toasts={toasts} q={q}", ["A1-invalid-json.png"])
        except Exception as e:
            log("S-A1", "坏 JSON", "ERROR", f"{e}")

        # ===== S-A2 : 6 组 =====
        try:
            six = {"v": 1, "g": [{"t": [tag_a]} for _ in range(6)]}
            raw = urllib.parse.quote(json.dumps(six))
            page.goto(f"{HOST}/#/home", wait_until="domcontentloaded")
            page.wait_for_timeout(500)
            page.evaluate("() => { window.__toasts = []; }")
            page.goto(f"{HOST}/#/wecom/external/index?tag_filter={raw}", wait_until="domcontentloaded")
            page.wait_for_timeout(4500)
            toasts = get_toasts(page)
            app = get_app(page)
            q = get_hash_query(page)
            shot(page, "A2-six-groups.png")
            ok = any("筛选条件无效" in t for t in toasts) and "tag_filter" not in q and not app.get("advancedFilter")
            if ok:
                log("S-A2", "6 组 → 前端护栏拦截", "PASS",
                    f"前端 MAX_GROUPS=5 → Toast+URL 清; toasts={toasts}", ["A2-six-groups.png"])
            else:
                log("S-A2", "6 组", "FAIL",
                    f"toasts={toasts} q={q} af={app.get('advancedFilter')}", ["A2-six-groups.png"])
        except Exception as e:
            log("S-A2", "6 组", "ERROR", f"{e}")

        # ===== S-A3 : and+not =====
        try:
            bad = {"v": 1, "g": [{"o": "and", "n": 1, "t": [tag_a, tag_b]}]}
            raw = urllib.parse.quote(json.dumps(bad))
            page.goto(f"{HOST}/#/home", wait_until="domcontentloaded")
            page.wait_for_timeout(500)
            page.evaluate("() => { window.__toasts = []; }")
            page.goto(f"{HOST}/#/wecom/external/index?tag_filter={raw}", wait_until="domcontentloaded")
            page.wait_for_timeout(4500)
            toasts = get_toasts(page)
            app = get_app(page)
            q = get_hash_query(page)
            shot(page, "A3-and-not-combo.png")
            ok = any("筛选条件无效" in t for t in toasts) and "tag_filter" not in q and not app.get("advancedFilter")
            if ok:
                log("S-A3", "and+not 组合 → 前端拦截", "PASS",
                    f"INVALID_OP_NOT_COMBO 前端拒绝; toasts={toasts}", ["A3-and-not-combo.png"])
            else:
                log("S-A3", "and+not 组合", "FAIL",
                    f"toasts={toasts} q={q} af={app.get('advancedFilter')}", ["A3-and-not-combo.png"])
        except Exception as e:
            log("S-A3", "and+not", "ERROR", f"{e}")

        browser.close()

    # Summary
    print("\n" + "=" * 70)
    passed = sum(1 for r in results if r["status"] == "PASS")
    main_results = [r for r in results if r["id"] != "S-09-注"]
    print(f"SUMMARY  PASS={passed}/{len(main_results)}")
    for r in results:
        print(f"  [{r['id']:10}] {r['status']:8} {r['name']}")
        if r["status"] not in ("PASS",):
            print(f"             └─ {r['note'][:150]}")
    with open("/tmp/osm2_e2e_results.json", "w") as f:
        json.dump(results, f, ensure_ascii=False, indent=2)

if __name__ == "__main__":
    run()
