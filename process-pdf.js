const { OpenAI } = require('openai');

// Configuration - matches original Python code
const SECTION_SIZE = 1000; // chops the pdfs up for sending to openAI
const MODEL = 'gpt-3.5-turbo'; // open AI api parameters
const TEMPERATURE = 0.3;
const MAX_TOKENS = 2048;

// Note: PDF text extraction is now done client-side to avoid payload size limits
// This function only processes text sections sent from the client

// Note: Text division is now done client-side

// Helper function to call OpenAI API (matches original call_openai_api function)
async function callOpenAIApi(openai, prompt) {
  try {
    const response = await openai.chat.completions.create({
      model: MODEL,
      messages: prompt,
      temperature: TEMPERATURE,
      max_tokens: MAX_TOKENS
    });
    return response.choices[0].message.content;
  } catch (error) {
    console.error('API call failed:', error);
    return null;
  }
}

// Process single text section (client handles chunking and multiple requests)
async function processSection(openai, text, action, userNotes, sectionIndex, totalSections) {
  const results = {
    summary: '',
    flashcards: ''
  };

  // Generate summary if requested
  if (action === 'summary' || action === 'both') {
    const prompt = [
      { role: 'system', content: 'You are a helpful assistant.' },
      { role: 'user', content: `Summarize the following text concisely. Consider these notes: '${userNotes || ''}'. This is the provided text: ${text}` }
    ];
    
    const response = await callOpenAIApi(openai, prompt);
    if (response) {
      results.summary = response;
      console.log(`Processed summary section ${sectionIndex + 1}/${totalSections}`);
    } else {
      console.log(`Skipping summary section ${sectionIndex + 1} due to API failure.`);
    }
  }

  // Generate flashcards if requested
  if (action === 'flashcards' || action === 'both') {
    const prompt = [
      { role: 'system', content: 'You are a helpful assistant.' },
      { role: 'user', content: `Create anki flashcards with the provided text using a format: <question;answer> *next line* <question;answer> etc. Keep question and the corresponding answer on the same line. Consider these notes: '${userNotes || ''}'. This is the provided text: ${text}` }
    ];
    
    const response = await callOpenAIApi(openai, prompt);
    if (response) {
      results.flashcards = response;
      console.log(`Processed flashcard section ${sectionIndex + 1}/${totalSections}`);
    } else {
      console.log(`Skipping flashcard section ${sectionIndex + 1} due to API failure.`);
    }
  }

  return results;
}

exports.handler = async (event, context) => {
  // Handle CORS preflight
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS'
      },
      body: ''
    };
  }

  // Only allow POST
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  try {
    const body = JSON.parse(event.body);
    const { text_section, action, user_notes, section_index, total_sections } = body;

    if (!text_section || text_section.trim().length === 0) {
      return {
        statusCode: 400,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ error: 'No text section provided' })
      };
    }

    // Get OpenAI API key from environment
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return {
        statusCode: 500,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ error: 'OpenAI API key not configured' })
      };
    }

    const openai = new OpenAI({
      apiKey: apiKey
    });

    // Process single section (client handles chunking and multiple requests)
    const results = await processSection(
      openai, 
      text_section, 
      action, 
      user_notes || '', 
      section_index || 0, 
      total_sections || 1
    );

    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        success: true,
        results: results,
        section_index: section_index || 0
      })
    };
  } catch (error) {
    console.error('Error processing section:', error);
    return {
      statusCode: 500,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        error: error.message || 'An error occurred processing the text section'
      })
    };
  }
};
