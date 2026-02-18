import { GoogleGenAI, Type, Modality } from "@google/genai";
import { Flashcard, QuizQuestion, ExamType } from "../types";

const API_KEY = process.env.API_KEY || '';

export const getGeminiClient = () => {
  return new GoogleGenAI({ apiKey: API_KEY });
};

const getExamTypeInstruction = (examType: ExamType) => {
  switch (examType) {
    case ExamType.WRITTEN:
      return "Focus on key definitions, theoretical models, and formulas. Structure the summary for quick memorization and recall.";
    case ExamType.DISCUSSION:
      return "Focus on 'how' and 'why'. Prepare the user for an oral defense. Highlight counter-arguments, applications, and conceptual relationships.";
    case ExamType.REPORT:
      return "Focus on narrative structure, critical analysis, and the synthesis of different topics. Highlight trends and logical flows.";
    case ExamType.CASE_STUDY:
      return "Focus on practical application, problem-solving, and real-world implications. Highlight actionable insights and diagnostic steps.";
    default:
      return "Provide a general academic summary.";
  }
};

const RESEARCH_PRINCIPLES = `
RESEARCH-BASED STRUCTURAL PRINCIPLES:
1. Lead with the Core Message (Inverted Pyramid): The most essential information must appear at the top.
2. Chunk Information Hierarchically: Group related ideas under 3-5 clear top-level sections.
3. Use the "What -> So What -> Now What" Arc: Define the concept, explain relevance, and state implications.
4. Concrete Before Abstract: Use at least one concrete analogy or example before providing mathematical or abstract descriptions.
5. Signal Structure Explicitly: Use labeled blocks, numbered points, and clear transition headers.
`;

const DYNAMIC_PREAMBLE_STYLE = `
MANDATORY NARRATIVE OPENING (DYNAMICALLY GENERATED):
Every summary must begin with these two specific sections tailored to the input content:

1. # How the Pieces Connect
   - Provide a bulleted "Guiding Thread" that maps the logical flow of the entire module.
   - Each bullet should show a progression (e.g., "Start with X -> Add Y to solve Z -> Optimize via A").
   - End with a bold **Guiding thread** sentence explaining what practical question the sections answer.

2. ## Recap: [Topic Core Question]
   - A short "Why does this matter?" section using concrete examples or scenarios (e.g., "Consider the problem of X...").
   - Contrast the old/traditional way vs. the new concept.
   - End with a bold **Key idea** sentence summarizing the core shift or discovery.
`;

const OPTIMAL_TEMPLATE_STRUCTURE = `
THE OPTIMAL SUMMARY TEMPLATE (FOLLOWING THE RECAP):
- Line 1 — One-Liner: What is it, in one sentence? (The "elevator pitch")
- Block A — Core Mechanism: How does it work? (2–3 sentences with one concrete analogy)
- Block B — Key Properties: What are its defining characteristics? (3–5 points, priority ordered)
- Block C — Significance: Why does it matter? Where is it used? (The "So What")
- Block D — Boundaries: What are the limitations or trade-offs? (The honest caveat)
`;

const QUALITY_RULES = `
QUALITY CONSTRAINTS (STRICT ADHERENCE):
1. One-Liner: Strictly maximum 15 words.
2. Key Properties: List 3-5 points, strictly priority-ordered (most critical first).
3. Boundaries: Provide a minimum of 2–3 concrete, specific limitations or trade-offs.
4. Significance: Must directly answer "Warum sollte mich das kümmern?" (Why should I care?) with high stakes context.
5. Flow: Include a short transition sentence between each major block (A->B, B->C, C->D) to maintain a guiding thread.
`;

/**
 * Summarizes lecture slides using dynamic narrative framing and research-backed rules
 */
export async function generateLectureSummary(imageParts: { inlineData: { data: string, mimeType: string } }[], examType: ExamType) {
  const ai = getGeminiClient();
  const examInstruction = getExamTypeInstruction(examType);
  
  const prompt = `Analyze these lecture slides and provide a summary for a ${examType}. 

  STRUCTURAL FRAMEWORK:
  ${DYNAMIC_PREAMBLE_STYLE}
  
  SUMMARIZATION PRINCIPLES:
  ${RESEARCH_PRINCIPLES}

  DETAILED TEMPLATE (TO FOLLOW THE NARRATIVE OPENING):
  ${OPTIMAL_TEMPLATE_STRUCTURE}

  QUALITY STANDARDS:
  ${QUALITY_RULES}

  CRITICAL INSTRUCTIONS:
  1. Formulas: Use ONLY LaTeX format ($...$ and $$...$$).
  2. Visuals: Use [[SLIDE_X]] ONLY for slides with significant diagrams/graphics.
  3. Tone: Maintain a high-level academic and professional tone.
  4. Language: If the source material is in German or predominantly German-technical, provide the summary in German.
  
  Format as academic Markdown. Goal: ${examInstruction}`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: {
      parts: [
        ...imageParts,
        { text: prompt }
      ]
    }
  });

  return response.text || "Failed to generate summary.";
}

/**
 * Generates an ultra-dense cheat sheet optimized for a 1-page reference.
 */
export async function generateCheatSheet(imageParts: { inlineData: { data: string, mimeType: string } }[], examType: ExamType) {
  const ai = getGeminiClient();
  const prompt = `Create an ultra-dense, highly concise CHEAT SHEET for an exam of type: ${examType}.
  
  FORMATTING RULES:
  - Maximize density. Use shorthand where clear.
  - Prioritize FORMULAS (LaTeX), definitions, and process steps.
  - Use [COLUMN_BREAK] markers where logical to separate topics for a 3-column layout.
  - Use [[SLIDE_X]] ONLY for the most critical diagrams.
  - Organize into small, tight blocks with bold headers.
  
  Focus on high-yield information for the ${examType}. Use a professional, abbreviated style.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: {
      parts: [
        ...imageParts,
        { text: prompt }
      ]
    }
  });

  return response.text || "Failed to generate cheat sheet.";
}

export async function updateCheatSheet(existingCheatSheet: string, newImageParts: { inlineData: { data: string, mimeType: string } }[], examType: ExamType) {
  const ai = getGeminiClient();
  const prompt = `Update the following CHEAT SHEET by merging content from new slides.
  
  EXISTING CHEAT SHEET:
  ${existingCheatSheet}
  
  RULES:
  - Maintain ultra-dense layout.
  - Integrate new formulas and definitions into existing blocks or create new tight blocks.
  - Use [COLUMN_BREAK] for column flow.
  - Target Exam: ${examType}`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: {
      parts: [
        ...newImageParts,
        { text: prompt }
      ]
    }
  });

  return response.text || existingCheatSheet;
}

/**
 * Updates master summary using research-backed merging and dynamic narrative framing
 */
export async function updateLectureSummary(existingSummary: string, newImageParts: { inlineData: { data: string, mimeType: string } }[], totalPagesBefore: number, examType: ExamType) {
  const ai = getGeminiClient();
  const examInstruction = getExamTypeInstruction(examType);

  const prompt = `Update the cumulative master summary for a course concludes with a ${examType}.
  
  EXISTING SUMMARY:
  ${existingSummary}
  
  TASK:
  Integrate new information into the existing body.
  - Update the "How the Pieces Connect" guiding thread to reflect the expanded scope.
  - Refine the "Recap" if necessary.
  - Merge content into the template blocks (Line 1, Block A-D) while maintaining:
  ${RESEARCH_PRINCIPLES}
  ${QUALITY_RULES}
  
  - Focus on ${examInstruction}`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: {
      parts: [
        ...newImageParts,
        { text: prompt }
      ]
    }
  });

  return response.text || existingSummary;
}

/**
 * Generates flashcards targeted to the exam type
 */
export async function generateFlashcards(text: string, examType: ExamType): Promise<Flashcard[]> {
  const ai = getGeminiClient();
  const prompt = `Generate 6-8 flashcards for a ${examType}. 
  Content: ${text.substring(0, 10000)}`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            answer: { type: Type.STRING }
          },
          required: ['question', 'answer']
        }
      }
    }
  });

  try {
    const raw = response.text || "[]";
    const parsed = JSON.parse(raw);
    return parsed.map((c: any, i: number) => ({ ...c, id: `card-${Date.now()}-${i}` }));
  } catch (e) {
    return [];
  }
}

/**
 * Generates an exam-style questionnaire
 */
export async function generateQuestionnaire(text: string, examType: ExamType): Promise<QuizQuestion[]> {
  const ai = getGeminiClient();
  const prompt = `Create a 5-question practice test for a ${examType}.
  Content: ${text.substring(0, 12000)}`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            options: { type: Type.ARRAY, items: { type: Type.STRING } },
            correctAnswerIndex: { type: Type.INTEGER },
            explanation: { type: Type.STRING }
          },
          required: ['question', 'options', 'correctAnswerIndex', 'explanation']
        }
      }
    }
  });

  try {
    const raw = response.text || "[]";
    const parsed = JSON.parse(raw);
    return parsed.map((q: any, i: number) => ({ ...q, id: `q-${Date.now()}-${i}` }));
  } catch (e) {
    return [];
  }
}

/**
 * Assessment-aware Tutor
 */
export async function tutorChat(history: {role: 'user'|'model', content: string}[], context: string, userMessage: string, examType: ExamType) {
  const ai = getGeminiClient();
  const chat = ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction: `You are an expert tutor helping a student prepare for a ${examType}. 
      Frame explanations to help with this specific format.
      Focus: ${getExamTypeInstruction(examType)}
      Context: ${context.substring(0, 20000)}`
    }
  });

  const response = await chat.sendMessage({ message: userMessage });
  return response.text || "I'm sorry, I couldn't process that.";
}

/**
 * Text-to-speech
 */
export async function generateLectureAudio(text: string) {
  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `Summarize this content as a study audio guide: ${text.substring(0, 5000)}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  return base64Audio;
}
