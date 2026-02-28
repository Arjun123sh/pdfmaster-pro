import sys
import os

from pdf2docx import Converter
from docx2pdf import convert


def pdf_to_docx(input_file, output_file):
    cv = Converter(input_file)
    cv.convert(output_file, start=0, end=None)
    cv.close()


def docx_to_pdf(input_file, output_file):
    convert(input_file, output_file)


def pdf_to_excel(input_file, output_file):
    import pdfplumber
    import pandas as pd

    with pdfplumber.open(input_file) as pdf:
        tables_found = False

        with pd.ExcelWriter(output_file, engine="openpyxl") as writer:
            sheet_index = 1

            for page_number, page in enumerate(pdf.pages, start=1):
                tables = page.extract_tables()

                if tables:
                    tables_found = True

                    for table in tables:
                        df = pd.DataFrame(table)
                        sheet_name = f"Page{page_number}_T{sheet_index}"
                        df.to_excel(writer, sheet_name=sheet_name[:31], index=False)
                        sheet_index += 1

        if not tables_found:
            raise Exception("No tables found in PDF")


if __name__ == "__main__":
    if len(sys.argv) < 4:
        print("Usage:")
        print("PDF to DOCX: python converter.py pdf2docx input.pdf output.docx")
        print("DOCX to PDF: python converter.py docx2pdf input.docx output.pdf")
        print("PDF to Excel: python converter.py pdf2excel input.pdf output.xlsx")
        sys.exit(1)

    mode = sys.argv[1]
    input_file = sys.argv[2]
    output_file = sys.argv[3]

    try:
        if not os.path.exists(input_file):
            raise Exception("Input file does not exist")

        if mode == "pdf2docx":
            pdf_to_docx(input_file, output_file)

        elif mode == "docx2pdf":
            docx_to_pdf(input_file, output_file)

        elif mode == "pdf2excel":
            pdf_to_excel(input_file, output_file)

        else:
            raise Exception("Invalid conversion mode")

        print("SUCCESS")
        sys.exit(0)

    except Exception as e:
        print("ERROR:", str(e))
        sys.exit(1)