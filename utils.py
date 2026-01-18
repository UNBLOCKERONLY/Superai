import os
import uuid
from PyPDF2 import PdfMerger, PdfReader
from main import ROOT_DIR


def validate_selection(selection, summarize, flashcards, selection_type):
    from PyQt5.QtWidgets import QMessageBox
    if not selection:
        QMessageBox.warning(None, f"No {selection_type.capitalize()}s Selected", f"Please select at least one {selection_type}.")
        return False
    if not (summarize or flashcards):
        QMessageBox.warning(None, "No Action selected", "Please select at least one action (Summary or Flashcards).")
        return False
    return True


def process_actions(file, summarize, flashcards, notes):
    from .generateOutput import createAnkiCards, createSummary
    if summarize:
        createSummary(file, notes)
    if flashcards:
        createAnkiCards(file, notes)

def read_pdf(file_path):

    with open(file_path, 'rb') as file:
        reader = PdfReader(file)
        text = " ".join([page.extract_text() for page in reader.pages])
    return text


def divide_text(text, section_size):
    sections = []
    start = 0
    end = section_size
    while start < len(text):
        section = text[start:end]
        sections.append(section)
        start = end
        end += section_size
    return sections

def getName(path):
    return os.path.splitext(os.path.basename(path))[0]

def allPDFsInFolder2List(folder_path):
    # Ensure the folder exists
    if not os.path.exists(folder_path):
        raise FileNotFoundError(f"The folder {folder_path} does not exist.")

    # Get all PDF files in the folder
    pdf_files_list = [os.path.join(folder_path, f) for f in os.listdir(folder_path) if f.lower().endswith('.pdf')]

    if not pdf_files_list:
        raise ValueError("No PDF files found in the folder.")

    return pdf_files_list

def mergePDFs(pdf_files):
    # Initialize PdfMerger
    merger = PdfMerger()

    # Add each PDF file to the merger
    for pdf_file_path in pdf_files:
        merger.append(pdf_file_path)

    #folder_name = os.path.basename(os.path.normpath(folder_path))
    merged_pdf_name = f"tempfile.pdf"
    merged_pdf_path = os.path.join(ROOT_DIR, merged_pdf_name)

    # Write the merged PDF to the file
    merger.write(merged_pdf_path)
    merger.close()

    return merged_pdf_path

