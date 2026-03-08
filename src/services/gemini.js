import { GoogleGenerativeAI } from '@google/generative-ai';

// --- Provider State ---
let provider = 'gemini'; // 'gemini' or 'groq'
let genAI = null;
let geminiModel = null;
let groqApiKey = '';

// --- Init ---
export const initGemini = (apiKey) => {
    if (!apiKey) return false;
    try {
        genAI = new GoogleGenerativeAI(apiKey);
        geminiModel = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
        provider = 'gemini';
        return true;
    } catch (e) {
        console.error('Failed to initialize Gemini:', e);
        return false;
    }
};

export const initGroq = (apiKey) => {
    if (!apiKey) return false;
    groqApiKey = apiKey;
    provider = 'groq';
    return true;
};

export const setProvider = (p) => { provider = p; };
export const getProvider = () => provider;
export const isGeminiReady = () => (provider === 'gemini' && !!geminiModel) || (provider === 'groq' && !!groqApiKey);

// --- Groq API Call ---
const groqGenerate = async (prompt) => {
    if (!groqApiKey) throw new Error('Groq API key not set. Please configure it in Settings.');
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${groqApiKey}`,
        },
        body: JSON.stringify({
            model: 'llama-3.3-70b-versatile',
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.7,
            max_tokens: 4096,
        }),
    });
    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error?.message || `Groq API error: ${res.status}`);
    }
    const data = await res.json();
    return data.choices[0].message.content;
};

// --- Gemini API Call ---
const geminiGenerate = async (prompt) => {
    if (!geminiModel) throw new Error('Gemini API not initialized. Please set your API key in Settings.');
    const result = await geminiModel.generateContent(prompt);
    return result.response.text();
};

// --- Unified Generate ---
const generate = async (prompt) => {
    if (provider === 'groq') return groqGenerate(prompt);
    return geminiGenerate(prompt);
};

// --- Feature Functions (unchanged prompts) ---

export const summarizeNotes = async (text) => {
    const prompt = `You are an expert study assistant. Analyze the following study notes and provide a comprehensive summary in JSON format.

Return ONLY valid JSON with this exact structure:
{
  "shortSummary": "A concise 2-3 sentence summary",
  "keyPoints": ["point 1", "point 2", ...],
  "importantFormulas": ["formula 1", "formula 2", ...],
  "examTips": ["tip 1", "tip 2", ...]
}

If there are no formulas, return an empty array for importantFormulas.

Study Notes:
${text}`;
    const response = await generate(prompt);
    try {
        const cleaned = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        return JSON.parse(cleaned);
    } catch {
        return { shortSummary: response, keyPoints: [], importantFormulas: [], examTips: [] };
    }
};

export const generateFlashcards = async (text, count = 10) => {
    const prompt = `You are an expert study assistant. Create ${count} flashcards from the following study notes.

Return ONLY valid JSON with this exact structure:
{
  "flashcards": [
    { "front": "Question or term", "back": "Answer or explanation" },
    ...
  ]
}

Study Notes:
${text}`;
    const response = await generate(prompt);
    try {
        const cleaned = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        return JSON.parse(cleaned);
    } catch {
        return { flashcards: [] };
    }
};

export const generateQuiz = async (text, count = 5) => {
    const prompt = `You are an expert exam creator. Create ${count} multiple-choice questions from the following study notes.

Return ONLY valid JSON with this exact structure:
{
  "questions": [
    {
      "question": "The question text",
      "options": ["A) option1", "B) option2", "C) option3", "D) option4"],
      "correctAnswer": 0,
      "explanation": "Brief explanation of the correct answer"
    },
    ...
  ]
}

correctAnswer is the 0-based index of the correct option.

Study Notes:
${text}`;
    const response = await generate(prompt);
    try {
        const cleaned = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        return JSON.parse(cleaned);
    } catch {
        return { questions: [] };
    }
};

export const generateRevisionPlan = async (text, days = 7) => {
    const prompt = `You are an expert study planner. Create a ${days}-day revision plan from the following study notes.

Return ONLY valid JSON with this exact structure:
{
  "plan": [
    {
      "day": 1,
      "title": "Day title",
      "activities": ["Activity 1", "Activity 2"],
      "focus": "Main focus area",
      "duration": "Estimated study time"
    },
    ...
  ]
}

Study Notes:
${text}`;
    const response = await generate(prompt);
    try {
        const cleaned = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        return JSON.parse(cleaned);
    } catch {
        return { plan: [] };
    }
};

export const generateExamQuestions = async (text, count = 10, timeMinutes = 30) => {
    const prompt = `You are an expert exam creator. Create a realistic exam with ${count} challenging questions from the following study notes. These should be exam-level difficulty.

Return ONLY valid JSON with this exact structure:
{
  "examTitle": "Exam title based on the topic",
  "totalMarks": ${count * 2},
  "timeMinutes": ${timeMinutes},
  "questions": [
    {
      "question": "The question text",
      "options": ["A) option1", "B) option2", "C) option3", "D) option4"],
      "correctAnswer": 0,
      "marks": 2,
      "explanation": "Detailed explanation"
    },
    ...
  ]
}

correctAnswer is the 0-based index of the correct option.

Study Notes:
${text}`;
    const response = await generate(prompt);
    try {
        const cleaned = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        return JSON.parse(cleaned);
    } catch {
        return { examTitle: 'Exam', totalMarks: 0, timeMinutes, questions: [] };
    }
};

export const extractTextFromImage = async (imageBase64, mimeType = 'image/png') => {
    if (provider === 'groq') {
        // Groq vision: use llama-3.2-90b-vision-preview
        const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${groqApiKey}`,
            },
            body: JSON.stringify({
                model: 'llama-3.2-90b-vision-preview',
                messages: [{
                    role: 'user',
                    content: [
                        { type: 'text', text: 'Extract all text from this image. If it contains handwritten notes, transcribe them accurately. Return only the extracted text, nothing else.' },
                        { type: 'image_url', image_url: { url: `data:${mimeType};base64,${imageBase64}` } },
                    ],
                }],
                temperature: 0.3,
                max_tokens: 4096,
            }),
        });
        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.error?.message || `Groq Vision error: ${res.status}`);
        }
        const data = await res.json();
        return data.choices[0].message.content;
    }

    // Gemini vision
    if (!geminiModel) throw new Error('Gemini API not initialized');
    const imagePart = { inlineData: { data: imageBase64, mimeType } };
    const result = await geminiModel.generateContent([
        'Extract all text from this image. If it contains handwritten notes, transcribe them accurately. Return only the extracted text, nothing else.',
        imagePart,
    ]);
    return result.response.text();
};
