"""
ocr_pipeline.py
---------------
OCR Extraction Pipeline for Bank Statement Annotation Project
=============================================================

WHAT THIS DOES:
  1. Reads every PascalVOC XML annotation in dataset/annotations/
  2. Loads the corresponding PNG image from dataset/images/
  3. Crops each annotated bounding box region
  4. Runs Tesseract OCR on each cropped region
  5. Maps extracted text → field label
  6. Saves a structured JSON file per image to dataset/output/

USAGE (run from project root):
  python dataset/ocr_pipeline.py

REQUIREMENTS:
  pip install pytesseract Pillow
  Tesseract must be installed: https://github.com/UB-Mannheim/tesseract/wiki
"""

import os
import json
import xml.etree.ElementTree as ET
from PIL import Image
import pytesseract

# ── CONFIGURATION ─────────────────────────────────────────────────────────────

# Auto-detect Tesseract installation on Windows
import subprocess, shutil

def find_tesseract():
    """Auto-detect Tesseract binary path."""
    # 1. Check if it is already on PATH
    if shutil.which("tesseract"):
        return shutil.which("tesseract")
    # 2. Check common Windows install locations
    common_paths = [
        r"C:\Program Files\Tesseract-OCR\tesseract.exe",
        r"C:\Program Files (x86)\Tesseract-OCR\tesseract.exe",
        r"C:\Users\{}\AppData\Local\Programs\Tesseract-OCR\tesseract.exe".format(
            os.environ.get("USERNAME", "")),
    ]
    for p in common_paths:
        if os.path.isfile(p):
            return p
    return None

_tess_path = find_tesseract()
if _tess_path:
    pytesseract.pytesseract.tesseract_cmd = _tess_path
    print(f"[Tesseract]  Found at: {_tess_path}")
else:
    print("[ERROR] Tesseract not found!")
    print("  Please install from: https://github.com/UB-Mannheim/tesseract/wiki")
    print("  Then re-run this script.")
    import sys; sys.exit(1)

ANNOTATIONS_DIR = "dataset/annotations"
IMAGES_DIR      = "dataset/images"
OUTPUT_DIR      = "dataset/output"

# Tesseract config: --psm 6 = treat block as single uniform block of text
#                   --psm 7 = treat as single text line (best for short fields)
TESSERACT_CONFIG = "--psm 7 --oem 3"

# Padding (pixels) added around each bounding box before OCR
# Helps Tesseract see slightly more context and avoids clipping
BOX_PADDING = 5

# ── HELPER: Parse a single PascalVOC XML ──────────────────────────────────────

def parse_xml(xml_path):
    """
    Parses a LabelImg PascalVOC XML file.

    Returns:
        image_filename (str): e.g. 'union_1_page1.png'
        fields (list of dicts): each dict has 'label', 'xmin', 'ymin', 'xmax', 'ymax'

    Example XML structure:
        <annotation>
          <filename>union_1_page1.png</filename>
          <object>
            <name>account_number</name>
            <bndbox>
              <xmin>781</xmin><ymin>1010</ymin>
              <xmax>1030</xmax><ymax>1052</ymax>
            </bndbox>
          </object>
        </annotation>
    """
    tree = ET.parse(xml_path)
    root = tree.getroot()

    image_filename = root.findtext("filename")

    fields = []
    for obj in root.findall("object"):
        label  = obj.findtext("name")
        bndbox = obj.find("bndbox")
        xmin   = int(bndbox.findtext("xmin"))
        ymin   = int(bndbox.findtext("ymin"))
        xmax   = int(bndbox.findtext("xmax"))
        ymax   = int(bndbox.findtext("ymax"))
        fields.append({
            "label": label,
            "xmin": xmin, "ymin": ymin,
            "xmax": xmax, "ymax": ymax
        })

    return image_filename, fields


# ── HELPER: Crop a region from a PIL image ────────────────────────────────────

def crop_region(image, xmin, ymin, xmax, ymax, padding=BOX_PADDING):
    """
    Crops a rectangular region from the image with optional padding.
    Clamps coordinates to stay within image bounds.
    """
    w, h = image.size
    x1 = max(0, xmin - padding)
    y1 = max(0, ymin - padding)
    x2 = min(w, xmax + padding)
    y2 = min(h, ymax + padding)
    return image.crop((x1, y1, x2, y2))


# ── HELPER: Apply Tesseract OCR to a cropped PIL image ───────────────────────

def run_ocr(cropped_image, config=TESSERACT_CONFIG):
    """
    Runs Tesseract OCR on a PIL image crop.

    Steps inside this function:
      1. Upscale small crops (helps Tesseract read small text better)
      2. Convert to greyscale (Tesseract works best on B&W)
      3. Run pytesseract.image_to_string()
      4. Strip extra whitespace

    Returns:
        str: Extracted text, cleaned up
    """
    # Upscale if the crop is very small (under 60px tall)
    w, h = cropped_image.size
    if h < 60:
        scale = max(2, 60 // h)
        cropped_image = cropped_image.resize((w * scale, h * scale), Image.LANCZOS)

    # Convert to greyscale for better OCR accuracy
    grey = cropped_image.convert("L")

    # Run OCR
    raw_text = pytesseract.image_to_string(grey, config=config)

    # Clean: strip whitespace and remove blank lines
    cleaned = raw_text.strip().replace("\n", " ").strip()
    return cleaned


# ── HELPER: Handle duplicate labels (same field annotated twice) ──────────────

def merge_field_values(result_dict, label, text):
    """
    If the same label appears more than once in an image
    (e.g., account_number annotated in two places),
    combine values as a list.
    """
    if label not in result_dict:
        result_dict[label] = text
    else:
        existing = result_dict[label]
        if isinstance(existing, list):
            existing.append(text)
        else:
            result_dict[label] = [existing, text]


# ── MAIN PIPELINE ─────────────────────────────────────────────────────────────

def process_all():
    os.makedirs(OUTPUT_DIR, exist_ok=True)

    xml_files = [f for f in os.listdir(ANNOTATIONS_DIR) if f.endswith(".xml")]

    if not xml_files:
        print("[WARNING] No XML annotation files found in", ANNOTATIONS_DIR)
        return

    print(f"\n{'='*60}")
    print(f"  OCR Extraction Pipeline  |  {len(xml_files)} annotation(s) found")
    print(f"{'='*60}\n")

    all_results = {}  # master dict: filename → extracted fields

    for xml_file in sorted(xml_files):
        xml_path   = os.path.join(ANNOTATIONS_DIR, xml_file)
        print(f"[Processing]  {xml_file}")

        # ── Step 1: Parse XML ──────────────────────────────────────────────
        image_filename, fields = parse_xml(xml_path)

        # ── Step 2: Load image ─────────────────────────────────────────────
        image_path = os.path.join(IMAGES_DIR, image_filename)
        if not os.path.exists(image_path):
            print(f"  ✘  Image not found: {image_path}")
            continue
        image = Image.open(image_path)

        # ── Step 3 & 4: Crop each annotated region → run OCR → map to label
        extracted = {}  # { field_label: extracted_text }

        for field in fields:
            label = field["label"]
            crop  = crop_region(
                image,
                field["xmin"], field["ymin"],
                field["xmax"], field["ymax"]
            )
            text = run_ocr(crop)
            merge_field_values(extracted, label, text)
            print(f"    ✔  [{label}]  →  '{text}'")

            # (Optional) Save cropped images for debugging
            debug_dir = os.path.join(OUTPUT_DIR, "crops",
                                     os.path.splitext(xml_file)[0])
            os.makedirs(debug_dir, exist_ok=True)
            crop.save(os.path.join(debug_dir, f"{label}.png"))

        # ── Step 5: Build final structured JSON for this image ─────────────
        result = {
            "source_image": image_filename,
            "source_xml":   xml_file,
            "fields":       extracted
        }

        # Save individual JSON
        json_name = os.path.splitext(xml_file)[0] + ".json"
        json_path = os.path.join(OUTPUT_DIR, json_name)
        with open(json_path, "w", encoding="utf-8") as f:
            json.dump(result, f, indent=4, ensure_ascii=False)

        print(f"  → Saved: {json_path}\n")
        all_results[image_filename] = result

    # ── Step 6: Save one combined master JSON ──────────────────────────────
    master_path = os.path.join(OUTPUT_DIR, "all_statements.json")
    with open(master_path, "w", encoding="utf-8") as f:
        json.dump(all_results, f, indent=4, ensure_ascii=False)

    print(f"{'='*60}")
    print(f"  Pipeline Complete!")
    print(f"  Individual JSONs : {OUTPUT_DIR}/<name>.json")
    print(f"  Master JSON      : {master_path}")
    print(f"{'='*60}\n")


# ── ENTRY POINT ───────────────────────────────────────────────────────────────

if __name__ == "__main__":
    process_all()
