"""
setup_labelimg.py
-----------------
Checks that everything is ready for LabelImg annotation and prints the
exact command to launch it.

Run from the PROJECT ROOT:
    python dataset/setup_labelimg.py
"""

import os
import subprocess
import sys

IMG_DIR   = "dataset/images"
ANN_DIR   = "dataset/annotations"
CLASS_FILE = "dataset/classes.txt"

print("\n── Pre-flight Check for LabelImg ──────────────────────────")

# 1. Check images folder
png_files = [f for f in os.listdir(IMG_DIR) if f.endswith(".png")] if os.path.exists(IMG_DIR) else []
status_img = "✔" if png_files else "✘"
print(f"  {status_img}  Images folder  : {len(png_files)} PNG file(s) in '{IMG_DIR}'")

# 2. Check annotations folder
os.makedirs(ANN_DIR, exist_ok=True)
print(f"  ✔  Annotations folder is ready : '{ANN_DIR}'")

# 3. Check classes.txt
if os.path.exists(CLASS_FILE):
    with open(CLASS_FILE) as f:
        labels = [l.strip() for l in f if l.strip()]
    print(f"  ✔  classes.txt : {len(labels)} labels loaded")
    for label in labels:
        print(f"       - {label}")
else:
    print(f"  ✘  classes.txt NOT FOUND at '{CLASS_FILE}'")

# 4. Check LabelImg is installed
try:
    result = subprocess.run(["labelImg", "--version"], capture_output=True, text=True)
    print(f"  ✔  LabelImg is installed")
except FileNotFoundError:
    print("  ✘  LabelImg not found. Install it:  pip install labelImg")

print("\n── To launch LabelImg, run this command from PROJECT ROOT: ──")
img_abs  = os.path.abspath(IMG_DIR)
ann_abs  = os.path.abspath(ANN_DIR)
cls_abs  = os.path.abspath(CLASS_FILE)
print(f"\n    labelImg \"{img_abs}\" \"{cls_abs}\" \"{ann_abs}\"\n")
print("── Reminder: set format to YOLO inside LabelImg (left panel) ──\n")
