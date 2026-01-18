# import required packages
import PyPDF2
from openai import OpenAI
import os
import time
from main import ROOT_DIR, SESSION_ID
from .utils import read_pdf, divide_text, getName



# Retrieve your api key from the environment variable
with open(".env") as f:
    for line in f:
        key, value = line.strip().split("=", 1)
        if key == "YOUR_API_KEY":
            api_key = value

client = OpenAI(
    api_key=api_key, 
)

SECTION_SIZE = 1000 #chops the pdfs up for sending to openAI

model="gpt-3.5-turbo" #open AI api parameters
temperature =0.3
max_tokens=2048

output_folder = os.path.join(ROOT_DIR, "output", SESSION_ID)
os.makedirs(output_folder, exist_ok=True)

def call_openai_api(prompt, model=model, temperature=temperature, max_tokens=max_tokens):
    try:
        response = client.chat.completions.create(
            model=model,
            messages=prompt,
            temperature=temperature,
            max_tokens=max_tokens
        )
        return response.choices[0].message.content
    except Exception as e:
        print(f"API call failed: {e}")
        return None



def createAnkiCards(pdf_text, user_notes):
    # Limit the number of prompts to avoid excessive API usage
    
    divided_sections = divide_text(read_pdf(pdf_text), SECTION_SIZE)
    # text = divided_sections[0]
    generated_flashcards = ' '
    print(divided_sections[:2])
    for i, text in enumerate(divided_sections):
    
        prompt = [
            {"role": "system", "content": "You are a helpful assistant."},
            {"role": "user", "content": f"Create anki flashcards with the provided text using a format: <question;answer> *next line* <question;answer> etc. Keep question and the corresponding answer on the same line. Consider these notes: '{user_notes}'. This is the provided text: {text}"}
            ]
        response = call_openai_api(prompt)
        if response:
            generated_flashcards += response
            print(f"Processed section {i + 1}/{len(divided_sections)}")
        else:
            print(f"Skipping section {i + 1} due to API failure.")

        #debuggin
        if i==0:
            break
    
    file_path = os.path.join(output_folder, f"Anki_{getName(pdf_text)}_{str(int(time.time()))}.txt")
    with open(file_path, "w") as f:
        f.write(generated_flashcards)

def createSummary(pdf_text, user_notes):
    divided_sections = divide_text(read_pdf(pdf_text), SECTION_SIZE)
    combined_summary = ""

    for i, text in enumerate(divided_sections):
        prompt = [
            {"role": "system", "content": "You are a helpful assistant."},
            {"role": "user", "content": f"Summarize the following text concisely. Consider these notes: '{user_notes}'. This is the provided text: {text}"}
        ]

        response = call_openai_api(prompt)
        if response:
            combined_summary += response + "\n\n"
            print(f"Processed section {i + 1}/{len(divided_sections)}")
        else:
            print(f"Skipping section {i + 1} due to API failure.")


    # Save the combined summary to the output folder
    file_path = os.path.join(output_folder, f"Summary_{getName(pdf_text)}_{str(int(time.time()))}.txt")
    with open(file_path, "w") as f:
        f.write(combined_summary)








