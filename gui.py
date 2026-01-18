def start_gui():
    from PyQt5.QtWidgets import QApplication, QWidget, QVBoxLayout, QPushButton, QFileDialog, QMessageBox, QCheckBox, QLineEdit, QLabel, QTextEdit, QRadioButton, QButtonGroup, QHBoxLayout
    #from PyQt5.QtWidgets import *
    from .utils import validate_selection, allPDFsInFolder2List, process_actions, mergePDFs
    import os


    app = QApplication([])
    window = QWidget()
    window.setWindowTitle("AI Summarizer")
    layout = QVBoxLayout()


    # File selection
    selected_files = []
    selected_folders = []



    def on_start():
        summarize = summary_checkbox.isChecked()
        flashcards = flashcard_checkbox.isChecked()
        user_notes = notes_input.toPlainText()

        summarize_folders = summarize_folders_button.isChecked()
        summarize_files = summarize_files_button.isChecked()
        summarize_files_separately = summarizeFilesSeperateCheckbox.isChecked()

        if summarize_folders and not validate_selection(selected_folders, summarize, flashcards, "folder"):
            return
        if summarize_files and not validate_selection(selected_files, summarize, flashcards, "file"):
            return

        # Process Folders
        if summarize_folders:
            for folder in selected_folders:
                try:
                    merged_pdf = mergePDFs(allPDFsInFolder2List(folder))
                    process_actions(merged_pdf, summarize, flashcards, user_notes)
                    os.remove(merged_pdf)
                except Exception as e:
                    QMessageBox.critical(None, "Error", f"Failed to process folder {folder}.\nError: {str(e)}")

        # Process Files
        if summarize_files:
            if summarize_files_separately or len(selected_files) == 1:
                for pdf_path in selected_files:
                    process_actions(pdf_path, summarize, flashcards, user_notes)
            else:
                try:
                    merged_pdf = mergePDFs(selected_files)
                    process_actions(merged_pdf, summarize, flashcards, user_notes)
                except Exception as e:
                    QMessageBox.critical(None, "Error", f"Failed to process files.\nError: {str(e)}")





    # Add radio buttons
    summarize_folders_button = QRadioButton("Summarize Entire Folders")
    summarize_files_button = QRadioButton("Summarize Selected Files")
    summarize_files_button.setChecked(True)  # Default selection

    summarizeFilesSeperateCheckbox = QCheckBox("Summarize files separately?")

    summarizeFilesSeperateHbox = QHBoxLayout()
    summarizeFilesSeperateHbox.addSpacing(20)  # Add 20px left padding
    summarizeFilesSeperateHbox.addWidget(summarizeFilesSeperateCheckbox)



    def select_folders():
        folder = QFileDialog.getExistingDirectory(None, "Select Folder", "")
        if folder:
            selected_folders.append(folder)
            folder_label.setText(f"{len(selected_folders)} folder(s) selected.")

    folder_button = QPushButton("Select Folders")
    folder_button.clicked.connect(select_folders)

    folder_label = QLabel("No folders selected.")



    def select_files():
        nonlocal selected_files
        selected_files, _ = QFileDialog.getOpenFileNames(None, "Select Files", "", "All Files (*)")
        file_label.setText(f"{len(selected_files)} file(s) selected.")

    file_button = QPushButton("Select Files")
    file_button.clicked.connect(select_files)


    file_label = QLabel("No files selected.")

    # Group the buttons so only one can be selected
    toggle_group = QButtonGroup()
    toggle_group.addButton(summarize_folders_button)
    toggle_group.addButton(summarize_files_button)

    def toggle_inputs():
        if summarize_folders_button.isChecked():
            file_button.setVisible(False)
            file_label.setVisible(False)
            folder_button.setVisible(True)
            folder_label.setVisible(True)
            summarizeFilesSeperateCheckbox.setVisible(False)
        elif summarize_files_button.isChecked():
            folder_button.setVisible(False)
            folder_label.setVisible(False)
            file_button.setVisible(True)
            file_label.setVisible(True)
            summarizeFilesSeperateCheckbox.setVisible(True)


    toggle_inputs()

    summarize_folders_button.toggled.connect(toggle_inputs)
    summarize_files_button.toggled.connect(toggle_inputs)




    # Checkboxes for options
    summary_checkbox = QCheckBox("Generate Summary")
    flashcard_checkbox = QCheckBox("Generate Flash Cards")


    # Textbox for user notes
    notes_input = QTextEdit()
    notes_input.setPlaceholderText("Enter specific notes for ChatGPT here...")
    notes_input.setFixedHeight(100) 

    # Start button
    start_button = QPushButton("Start")
    start_button.clicked.connect(on_start)

    layout.addWidget(summarize_folders_button)
    layout.addWidget(summarize_files_button)
    layout.addLayout(summarizeFilesSeperateHbox)
    layout.addWidget(folder_button)
    layout.addWidget(folder_label)
    layout.addWidget(file_button)
    layout.addWidget(file_label)
    layout.addSpacing(20)
    layout.addWidget(summary_checkbox)
    layout.addWidget(flashcard_checkbox)
    layout.addWidget(notes_input)
    layout.addWidget(start_button)
    window.setLayout(layout)

    window.show()
    app.exec_()
