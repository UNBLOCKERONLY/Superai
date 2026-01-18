// Handle input type toggle
document.querySelectorAll('input[name="input-type"]').forEach(radio => {
    radio.addEventListener('change', function() {
        const fileSection = document.getElementById('file-section');
        const folderSection = document.getElementById('folder-section');
        
        if (this.value === 'files') {
            fileSection.style.display = 'block';
            folderSection.style.display = 'none';
        } else {
            fileSection.style.display = 'none';
            folderSection.style.display = 'block';
        }
    });
});

// Drag and drop functionality
function setupDragAndDrop(uploadArea, fileInput) {
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('drag-over');
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('drag-over');
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('drag-over');
        
        const files = Array.from(e.dataTransfer.files);
        if (fileInput.id === 'file-input') {
            const pdfFiles = files.filter(f => f.name.toLowerCase().endsWith('.pdf'));
            if (pdfFiles.length > 0) {
                const dataTransfer = new DataTransfer();
                pdfFiles.forEach(file => dataTransfer.items.add(file));
                fileInput.files = dataTransfer.files;
                fileInput.dispatchEvent(new Event('change', { bubbles: true }));
            }
        } else if (fileInput.id === 'folder-input') {
            // Folder drop handling (if needed)
            console.log('Folder drop:', files);
        }
    });
}

// Setup drag and drop for file inputs
const fileUploadArea = document.querySelector('#file-section .file-upload-label');
const folderUploadArea = document.querySelector('#folder-section .file-upload-label');
const fileInput = document.getElementById('file-input');
const folderInput = document.getElementById('folder-input');

if (fileUploadArea && fileInput) {
    setupDragAndDrop(fileUploadArea, fileInput);
}
if (folderUploadArea && folderInput) {
    setupDragAndDrop(folderUploadArea, folderInput);
}

// Handle file selection
const fileInput = document.getElementById('file-input');
const folderInput = document.getElementById('folder-input');
const fileList = document.getElementById('file-list');
const folderList = document.getElementById('folder-list');

fileInput.addEventListener('change', function() {
    displayFiles(Array.from(this.files), fileList);
});

folderInput.addEventListener('change', function() {
    const pdfFiles = Array.from(this.files).filter(file => file.name.toLowerCase().endsWith('.pdf'));
    displayFiles(pdfFiles, folderList);
});

function displayFiles(files, container) {
    container.innerHTML = '';
    if (files.length === 0) {
        container.innerHTML = '<div class="file-item">No files selected</div>';
        return;
    }
    files.forEach(file => {
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        fileItem.textContent = `${file.name} (${(file.size / 1024).toFixed(2)} KB)`;
        container.appendChild(fileItem);
    });
}

// Handle form submission
const form = document.getElementById('upload-form');
const startButton = document.getElementById('start-button');
const progressSection = document.getElementById('progress-section');
const progressFill = document.getElementById('progress-fill');
const progressText = document.getElementById('progress-text');
const resultsSection = document.getElementById('results-section');
const resultsContent = document.getElementById('results-content');

form.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    // Get form values
    const inputType = document.querySelector('input[name="input-type"]:checked').value;
    const summaryChecked = document.getElementById('summary-checkbox').checked;
    const flashcardChecked = document.getElementById('flashcard-checkbox').checked;
    const userNotes = document.getElementById('notes-input').value;
    
    if (!summaryChecked && !flashcardChecked) {
        alert('Please select at least one action (Summary or Flashcards)');
        return;
    }
    
    // Determine action
    let action = 'both';
    if (summaryChecked && !flashcardChecked) action = 'summary';
    if (!summaryChecked && flashcardChecked) action = 'flashcards';
    
    // Get files
    let files = [];
    if (inputType === 'files') {
        files = Array.from(fileInput.files);
    } else {
        files = Array.from(folderInput.files).filter(f => f.name.toLowerCase().endsWith('.pdf'));
    }
    
    if (files.length === 0) {
        alert('Please select at least one PDF file');
        return;
    }
    
    // Show progress
    startButton.disabled = true;
    progressSection.style.display = 'block';
    resultsSection.style.display = 'none';
    resultsContent.innerHTML = '';
    
    // Initialize progress
    progressFill.style.width = '0%';
    const progressPercent = document.getElementById('progress-percent');
    if (progressPercent) {
        progressPercent.textContent = '0%';
    }
    
    // Process files
    const results = [];
    
    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const percent = ((i + 1) / files.length) * 100;
        progressText.textContent = `Processing ${i + 1} of ${files.length}: ${file.name}`;
        progressFill.style.width = `${percent}%`;
        
        // Update progress percentage
        if (progressPercent) {
            progressPercent.textContent = `${Math.round(percent)}%`;
        }
        
        try {
            // Progress callback for detailed progress updates
            const progressUpdate = (message) => {
                progressText.textContent = `${file.name}: ${message}`;
            };
            
            const result = await processPDF(file, action, userNotes, progressUpdate);
            results.push({ filename: file.name, ...result });
        } catch (error) {
            results.push({ filename: file.name, error: error.message });
        }
    }
    
    // Show results
    displayResults(results);
    progressSection.style.display = 'none';
    startButton.disabled = false;
});

// Extract text from PDF using pdf.js (client-side)
async function extractTextFromPDF(file) {
    return new Promise((resolve, reject) => {
        // Check if PDF.js is loaded
        if (typeof pdfjsLib === 'undefined') {
            reject(new Error('PDF.js library not loaded. Please refresh the page.'));
            return;
        }
        
        const reader = new FileReader();
        
        reader.onload = async function(e) {
            try {
                const arrayBuffer = e.target.result;
                
                // Set worker source for pdf.js (if not already set)
                if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
                    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
                }
                
                // Load PDF with error handling
                let pdf;
                try {
                    pdf = await pdfjsLib.getDocument({ 
                        data: arrayBuffer,
                        useSystemFonts: true
                    }).promise;
                } catch (error) {
                    throw new Error(`Failed to load PDF: ${error.message}`);
                }
                
                const numPages = pdf.numPages;
                
                if (numPages === 0) {
                    throw new Error('PDF has no pages');
                }
                
                // Extract text from all pages
                let fullText = '';
                for (let pageNum = 1; pageNum <= numPages; pageNum++) {
                    try {
                        const page = await pdf.getPage(pageNum);
                        const textContent = await page.getTextContent();
                        const pageText = textContent.items
                            .map(item => item.str || '')
                            .join(' ')
                            .trim();
                        
                        if (pageText) {
                            fullText += pageText + ' ';
                        }
                    } catch (error) {
                        console.warn(`Error extracting text from page ${pageNum}:`, error);
                        // Continue with other pages even if one fails
                    }
                }
                
                if (!fullText.trim()) {
                    throw new Error('No text content found in PDF. The PDF may contain only images or scanned pages.');
                }
                
                resolve(fullText.trim());
            } catch (error) {
                reject(error);
            }
        };
        
        reader.onerror = function() {
            reject(new Error('Failed to read file'));
        };
        
        try {
            reader.readAsArrayBuffer(file);
        } catch (error) {
            reject(new Error(`Error reading file: ${error.message}`));
        }
    });
}

// Divide text into sections (matches original divide_text function)
function divideText(text, sectionSize = 1000) {
    const sections = [];
    let start = 0;
    while (start < text.length) {
        const end = start + sectionSize;
        sections.push(text.substring(start, end));
        start = end;
    }
    return sections;
}

// Process PDF by extracting text client-side and sending sections one by one
async function processPDF(file, action, userNotes, progressCallback) {
    try {
        // Step 1: Extract text from PDF (client-side)
        if (progressCallback) progressCallback('Extracting text from PDF...');
        const pdfText = await extractTextFromPDF(file);
        
        if (!pdfText || pdfText.trim().length === 0) {
            throw new Error('No text could be extracted from the PDF');
        }
        
        // Step 2: Divide text into sections
        const sections = divideText(pdfText, 1000);
        if (progressCallback) {
            progressCallback(`Processing ${sections.length} section(s)...`);
        }
        
        // Step 3: Process each section (one API call per section to avoid timeout)
        const results = {
            summary: '',
            flashcards: ''
        };
        
        for (let i = 0; i < sections.length; i++) {
            if (progressCallback) {
                progressCallback(`Processing section ${i + 1} of ${sections.length}...`);
            }
            
            try {
                // Call Netlify function for each section
                const response = await fetch('/.netlify/functions/process-pdf', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        text_section: sections[i],
                        action: action,
                        user_notes: userNotes,
                        section_index: i,
                        total_sections: sections.length
                    })
                });
                
                const data = await response.json();
                
                if (!response.ok) {
                    throw new Error(data.error || `Processing failed for section ${i + 1}`);
                }
                
                // Combine results
                if (data.results.summary) {
                    results.summary += data.results.summary + '\n\n';
                }
                if (data.results.flashcards) {
                    results.flashcards += data.results.flashcards + '\n';
                }
                
                // Small delay between requests to avoid rate limiting and give UI time to update
                if (i < sections.length - 1) {
                    await new Promise(resolve => setTimeout(resolve, 300));
                }
            } catch (error) {
                console.error(`Error processing section ${i + 1}:`, error);
                // Continue with other sections even if one fails
                if (action === 'summary' || action === 'both') {
                    results.summary += `\n\n[Error processing section ${i + 1}: ${error.message}]`;
                }
                if (action === 'flashcards' || action === 'both') {
                    results.flashcards += `\n[Error processing section ${i + 1}: ${error.message}]`;
                }
            }
        }
        
        // Clean up results
        if (results.summary) results.summary = results.summary.trim();
        if (results.flashcards) results.flashcards = results.flashcards.trim();
        
        return results;
    } catch (error) {
        throw error;
    }
}

// Store results data for download buttons
const resultsDataStore = new Map();
let resultCounter = 0;

function displayResults(results) {
    resultsContent.innerHTML = '';
    resultsDataStore.clear();
    resultCounter = 0;
    
    results.forEach((result, index) => {
        const resultItem = document.createElement('div');
        resultItem.className = 'result-item';
        
        let html = `<h3>${result.filename}</h3>`;
        
        if (result.error) {
            html += `<div class="error">Error: ${result.error}</div>`;
        } else {
            if (result.summary) {
                const summaryFilename = result.filename.replace('.pdf', '_summary.txt');
                const dataId = `data-${resultCounter++}`;
                resultsDataStore.set(dataId, { filename: summaryFilename, content: result.summary });
                html += `
                    <h4>Summary</h4>
                    <div class="result-content">${escapeHtml(result.summary)}</div>
                    <button class="download-btn" data-id="${dataId}">Download Summary</button>
                `;
            }
            
            if (result.flashcards) {
                const flashcardFilename = result.filename.replace('.pdf', '_flashcards.txt');
                const dataId = `data-${resultCounter++}`;
                resultsDataStore.set(dataId, { filename: flashcardFilename, content: result.flashcards });
                html += `
                    <h4>Flashcards</h4>
                    <div class="result-content">${escapeHtml(result.flashcards)}</div>
                    <button class="download-btn" data-id="${dataId}">Download Flashcards</button>
                `;
            }
        }
        
        resultItem.innerHTML = html;
        resultsContent.appendChild(resultItem);
        
        // Add event listeners to download buttons
        resultItem.querySelectorAll('.download-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const dataId = this.getAttribute('data-id');
                const data = resultsDataStore.get(dataId);
                if (data) {
                    downloadText(data.filename, data.content);
                }
            });
        });
    });
    
    resultsSection.style.display = 'block';
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function downloadText(filename, text) {
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Download all results
document.getElementById('download-all').addEventListener('click', function() {
    const resultItems = resultsContent.querySelectorAll('.result-item');
    resultItems.forEach(item => {
        const filename = item.querySelector('h3').textContent;
        const summaries = item.querySelectorAll('.result-content');
        summaries.forEach((content, index) => {
            const type = index === 0 && content.previousElementSibling.textContent.includes('Summary') ? 'summary' : 'flashcards';
            const suffix = type === 'summary' ? '_summary' : '_flashcards';
            downloadText(filename.replace('.pdf', suffix + '.txt'), content.textContent);
        });
    });
});
