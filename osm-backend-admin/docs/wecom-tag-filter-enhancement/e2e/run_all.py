"""Batch runner — executes all *.py test scripts in this directory (except itself
and _common.py), collects pass/fail, prints a summary table.

Exit code 0 iff every script exits 0.
"""
import os
import subprocess
import sys
import glob
from pathlib import Path

HERE = Path(__file__).parent
SCRIPTS = sorted(
    p for p in HERE.glob("*.py")
    if p.name not in {"run_all.py", "_common.py", "__init__.py"}
    and not p.name.startswith("00_recon")  # recon is informational, not pass/fail
)

def run_one(path: Path) -> tuple[str, int, str]:
    try:
        r = subprocess.run(
            [sys.executable, str(path)],
            capture_output=True, text=True, timeout=180, cwd=str(HERE),
        )
        return (path.name, r.returncode, (r.stdout + "\n" + r.stderr).strip()[-800:])
    except subprocess.TimeoutExpired:
        return (path.name, 124, "TIMEOUT after 180s")

def main():
    results = [run_one(p) for p in SCRIPTS]
    total = len(results)
    passed = sum(1 for _, c, _ in results if c == 0)
    print("\n" + "=" * 60)
    print(f"Summary: {passed}/{total} scripts passed")
    print("=" * 60)
    for name, code, out in results:
        status = "PASS" if code == 0 else f"FAIL({code})"
        print(f"  {status:10} {name}")
        if code != 0:
            for line in out.splitlines()[-6:]:
                print(f"           | {line}")
    sys.exit(0 if passed == total else 1)

if __name__ == "__main__":
    main()
