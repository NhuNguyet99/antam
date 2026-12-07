#!/usr/bin/env python3
"""Bản An Tâm cho Google Apps Script.
python3 build.py [FOLDER_ID]  →  out/Code.gs (dán vào Apps Script) + out/an-tam-page.html (tải lên thư mục Drive An Tâm)"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
rd = lambda *p: open(os.path.join(HERE, *p), encoding="utf-8").read()
os.makedirs(os.path.join(HERE, "out"), exist_ok=True)
folder = sys.argv[1] if len(sys.argv) > 1 else "__FOLDER_ID__"
code = rd("server.gs").replace("__FOLDER_ID__", folder) + "\n// trang đăng nhập + kết nối dữ liệu (tạo từ loader.html)\nconst LOADER_HTML = " + json.dumps(rd("loader.html"), ensure_ascii=False) + ";\n"
open(os.path.join(HERE, "out", "Code.gs"), "w", encoding="utf-8").write(code)
page = rd("..", "kho-noi-bo", "online", "an-tam.html")
open(os.path.join(HERE, "out", "an-tam-page.html"), "w", encoding="utf-8").write(page)
print("out/Code.gs %d KB · out/an-tam-page.html %d KB" % (len(code.encode()) // 1024, len(page.encode()) // 1024))
