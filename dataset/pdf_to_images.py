"""
pdf_to_images.py
----------------
Converts all bank statement PDFs in dataset/raw_pdfs/ to high-resolution PNG
images saved in dataset/images/.

Run from the PROJECT ROOT:
    python dataset/pdf_to_images.py

Requirements:
    pip install pypdfium2 Pillow
"""

import pypdfium2 as pdfium
import os
import sys

# ── Paths (relative to project root) ──────────────────────────────────────────
PDF_DIR = "dataset/raw_pdfs"
IMG_DIR = "dataset/images"
DPI     = 300          # Higher = clearer image for annotation.  300 is ideal.
SCALE   = DPI / 72    # pdfium uses 72 DPI as base; scale factor converts to target DPI

# ── Sanity checks ──────────────────────────────────────────────────────────────
if not os.path.exists(PDF_DIR):
    print(f"[ERROR] PDF folder not found: '{PDF_DIR}'")
    print("        Make sure you run this script from the PROJECT ROOT, e.g.:")
    print("            python dataset/pdf_to_images.py")
    sys.exit(1)

os.makedirs(IMG_DIR, exist_ok=True)

# ── Conversion ─────────────────────────────────────────────────────────────────
pdf_files = [f for f in os.listdir(PDF_DIR) if f.lower().endswith(".pdf")]

if not pdf_files:
    print(f"[WARNING] No PDF files found in '{PDF_DIR}'")
    sys.exit(0)

total_pages   = 0
total_pdfs    = 0
failed_files  = []

print(f"\n{'='*55}")
print(f"  PDF → Image Converter  |  DPI: {DPI}")
print(f"  Source : {PDF_DIR}")
print(f"  Output : {IMG_DIR}")
print(f"  Found  : {len(pdf_files)} PDF(s)")
print(f"{'='*55}\n")

for pdf_file in sorted(pdf_files):
    pdf_path = os.path.join(PDF_DIR, pdf_file)
    print(f"[Converting]  {pdf_file}")

    try:
        pdf      = pdfium.PdfDocument(pdf_path)
        num_pages = len(pdf)

        for page_index in range(num_pages):
            page   = pdf[page_index]
            bitmap = page.render(scale=SCALE)   # Render at target DPI
            image  = bitmap.to_pil()

            # Output filename:  e.g.  sbi_1_page1.png
            base_name  = os.path.splitext(pdf_file)[0]
            image_name = f"{base_name}_page{page_index + 1}.png"
            image_path = os.path.join(IMG_DIR, image_name)

            image.save(image_path)
            print(f"    ✔  Saved: {image_name}  "
                  f"({image.width}x{image.height} px)")
            total_pages += 1

        total_pdfs += 1

    except Exception as e:
        print(f"    ✘  FAILED: {e}")
        failed_files.append(pdf_file)

# ── Summary ────────────────────────────────────────────────────────────────────
print(f"\n{'='*55}")
print(f"  Conversion Complete!")
print(f"  PDFs converted : {total_pdfs}/{len(pdf_files)}")
print(f"  Total images   : {total_pages}")
print(f"  Saved to       : {os.path.abspath(IMG_DIR)}")
if failed_files:
    print(f"\n  [!] Failed files:")
    for f in failed_files:
        print(f"      - {f}")
print(f"{'='*55}\n")
print("Next step: Run LabelImg to annotate the images.")
print("    labelImg dataset/images dataset/classes.txt dataset/annotations")