"""Assemble the self-contained release and optional lab build using Python 3.9+."""
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
VERSION = "1.0.0"
SCRIPTS = "maps waves towers monsters partners blessings chapters progress audio battle art lineup skills guide menu".split()

def read(name):
    return (SRC / name).read_text(encoding="utf-8")

def build(lab=False):
    js = "const LAB=" + ("true" if lab else "false") + ";\n"
    for name in SCRIPTS:
        js += "// ---- " + name + " ----\n" + read(name + ".js") + "\n"
    assert js.count("/*LAB*/") == js.count("/*END*/")
    js = re.sub(r"/\*LAB\*/(.*?)/\*END\*/", r"\1" if lab else "", js, flags=re.S)
    label = "全 解 锁 测 试 版" if lab else "第一章 · 森林家园"
    title = "全解锁测试版" if lab else "正式版"
    page = read("page.html").replace("{{css}}", read("style.css")).replace("{{js}}", js)
    page = page.replace("{{title}}", title + " v" + VERSION).replace("{{label}}", label + "　v" + VERSION)
    page = page.replace("{{pets}}", "测试出战不限" if lab else "已收集伙伴可出战")
    if not lab:
        for term in ["99999 圣水", "技能速测", "自由选关", "切换全解锁", "全解锁测试版"]:
            assert term not in page, term
    return page.encode("utf-8")

if __name__ == "__main__":
    (ROOT / "index.html").write_bytes(build())
    if "--lab" in sys.argv:
        (ROOT / "lab").mkdir(exist_ok=True)
        (ROOT / "lab" / "index.html").write_bytes(build(True))

