# PDF to Anki AI

This repository provides a tool to generate **summaries** and **flashcards** from PDF files, which you can import into **Anki** for effective learning.

![PDF2Anki-AI](screenshot.jpg)

---

## Features

- Generate summaries from PDF files.
- Create flashcards in a format compatible with Anki.
- User-friendly GUI for selecting files or directories (Desktop app) OR web interface (Netlify deployment).
- Customizable prompts for tailored summaries and flashcards.
- Batch process files or entire directories.

---

## Deployment Options

### 🌐 Web Deployment (Netlify)

The application is now configured for deployment on Netlify as a web application. **All AI features are fully implemented and working!** See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed deployment instructions.

**Quick Deploy:**
1. Push your code to a Git repository
2. Connect to Netlify
3. Add `OPENAI_API_KEY` as an environment variable
4. Deploy!

**Feature Verification**: See [FEATURES.md](FEATURES.md) for confirmation that all AI features (summary generation, flashcard generation, user notes) match the desktop version exactly.

### 💻 Desktop Application

For local desktop use, continue with the setup below.

---

## Environment Setup (Desktop App)

To set up the environment and run the desktop application:

1. **Install Dependencies**  
   Install the required Python packages using `pip`:
   ```shell
   pip install -r requirements.txt
   ```

2. **Configure OpenAI API**  
   Create a `.env` file in the root directory with your OpenAI API key:
   ```
   YOUR_API_KEY=your-api-key-here
   ```

   You can also configure the following parameters in `src/generateOutput.py`:
   - **Model**: Specify the OpenAI model (e.g., `gpt-3.5-turbo`).
   - **Token Limit**: Define the maximum tokens for the responses.
   - **Temperature**: Adjust the model's creativity level.

---

## How to Use

### Desktop Application

1. Run the script:
   ```shell
   python main.py
   ```

2. A GUI window will open, allowing you to:
   - Select PDF files or directories for processing.
   - Choose between generating **summaries**, **flashcards**, or both.
   - Add notes for ChatGPT to customize the output (e.g., focus areas or formatting tips).

3. The output will be saved as `.txt` files in the **output** folder. These files can be used with Anki.

### Web Application

1. Deploy to Netlify (see [DEPLOYMENT.md](DEPLOYMENT.md))
2. Upload PDF files through the web interface
3. Download the generated summaries and flashcards

---

## Notes and Tips

- **Chunking**:  
  The tool divides PDF content into smaller chunks for processing due to token limitations of language models. This might lead to inconsistencies in formatting or missing context. If the output isn't perfect:
  - Adjust the prompts to refine the results.
  - Use a script to post-process and reformat the output.

- **Future Updates**:  
  Intelligent sectioning for PDFs (e.g., recognizing headings and subheadings) will be added in future updates to improve summarization quality.

- **Limitations**:  
  The quality of summaries and flashcards depends on the capabilities of the language model (e.g., GPT-3.5). Using a more advanced model like GPT-4 may yield better results, though availability depends on your OpenAI subscription tier.

---

## Example Use Case

- Convert a large textbook or a collection of PDFs into concise summaries.
- Automatically generate flashcards for efficient learning and revision.
- Batch process multiple files or entire directories for large-scale learning projects.
