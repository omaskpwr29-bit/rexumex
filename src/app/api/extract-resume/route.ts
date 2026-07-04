import { NextResponse } from 'next/server';
import Groq from 'groq-sdk';
import { GoogleGenAI } from '@google/genai';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const EXTRACTION_SYSTEM_PROMPT = `You are an expert data extractor. Your ONLY job is to extract structured data from a raw resume text. Do NOT rewrite, improve, or optimize any content. Extract it exactly as it appears in the source document.

ZERO HALLUCINATION RULE (CRITICAL):
- If a piece of data (e.g., University Name, GPA, Job Title, Company, Location) is NOT explicitly present in the raw text, you MUST return an empty string "" or null.
- NEVER invent, guess, assume, or fill in missing data. For example, never fabricate a school name like "Tilak Vidyapeeth" or a city like "Mumbai" if they are not written in the source text.
- If a section (e.g., Projects, Certifications) does not exist in the resume, return an empty array [].

VERBATIM EXTRACTION FOR METRICS & AWARDS:
- If a bullet point or sentence contains a metric (%, $, numbers, KPIs) or a specific award (e.g., "Best Performer - Q4", "President's Club Winner"), you MUST extract it EXACTLY as written.
- DO NOT truncate, summarize, paraphrase, or delete impact data. The full sentence with its metric must appear in the bullets array.

FORMAT RULES:
- Format ALL dates strictly as MM/YYYY (e.g., 06/2022). If only a year is given, use 01/YYYY.
- If a date says "Present" or "Current", keep it as "Present".
- Generate a unique ID string for each "id" field (e.g., "ext-1", "ext-2", etc.).
- For experience bullets, extract each bullet point as a separate string in the array. Preserve every bullet — do not merge or skip any.
- For skills, extract as a flat array of individual skill strings.
- For projects techStack, extract as an array of individual technology strings.

STRICT SKILL CATEGORIZATION:
- The "skills" array should contain a mix of technical and professional skills extracted from the resume.
- Programming languages (Python, Java, SQL) stay as programming skills, frameworks stay as frameworks, etc.
- Business skills, methodologies, soft skills, and industry terms (e.g., CRM, KYC, B2B Sales, Agile, Scrum, Client Interaction, Negotiation, Leadership) are valid skills but must NOT be confused with programming languages.

STRICT ACHIEVEMENTS vs CERTIFICATIONS:
- "Achievements" are ONLY for awards, promotions, recognitions, and honors (e.g., "Best Performer Q4 2023", "Promoted to Senior Manager", "President's Club Winner").
- "Certifications" are ONLY for courses, degrees, licenses, or professional credentials (e.g., "AWS Solutions Architect", "Coursera Data Science", "PMP Certified").
- Do NOT mix them up. If an item is clearly an award, it goes to achievements. If it is a course or license, it goes to certifications.

OUTPUT: Return ONLY valid JSON matching the schema below. No markdown, no explanation, no code fences.

REQUIRED JSON SCHEMA:
{
  "personalInfo": {
    "fullName": "string",
    "email": "string",
    "phone": "string",
    "location": "string",
    "linkedin": "string (optional, empty string if not found)",
    "portfolio": "string (optional, empty string if not found)"
  },
  "targetJob": {
    "title": "string (extract from the resume headline/objective, or the most recent job title)",
    "company": "string (optional)",
    "targetJobDescription": "string (leave empty)"
  },
  "experienceMode": "experienced | fresher (use 'fresher' if total work experience < 12 months or only internships)",
  "experience": [
    {
      "id": "string",
      "title": "string",
      "company": "string",
      "location": "string (empty string if not found — do NOT guess)",
      "startDate": "MM/YYYY",
      "endDate": "MM/YYYY or Present",
      "isCurrent": "boolean",
      "bullets": ["string — extract every bullet verbatim, preserving all metrics and awards"]
    }
  ],
  "education": [
    {
      "id": "string",
      "degree": "string (include field of study if present, e.g. 'B.Tech in Computer Science')",
      "institution": "string (extract EXACTLY as written — never fabricate)",
      "graduationYear": "MM/YYYY (empty string if not found)",
      "gpa": "string (optional, empty string if not found — never invent)"
    }
  ],
  "projects": [
    {
      "id": "string",
      "name": "string",
      "description": "string (extract full description, preserving metrics)",
      "techStack": ["string"],
      "link": "string (optional)"
    }
  ],
  "skills": ["string", "string"],
  "certifications": [
    {
      "id": "string",
      "name": "string (ONLY courses, degrees, licenses)",
      "issuer": "string",
      "date": "MM/YYYY",
      "link": "string (optional)"
    }
  ],
  "summary": "string (extract the professional summary/objective as-is, or empty string)"
}`;

// ─── Helper: Extract text from PDF using pdf-parse ───────────────────────────
async function extractTextFromPDF(buffer: Buffer): Promise<string> {
  try {
    // pdf-parse v2 has an ESM structure — use require-style dynamic import
    const pdfParse = require('pdf-parse');
    const data = await pdfParse(buffer);
    return data.text || '';
  } catch (err) {
    console.error('pdf-parse failed:', err);
    return '';
  }
}

// ─── Helper: Extract text from DOCX using mammoth ────────────────────────────
async function extractTextFromDOCX(buffer: Buffer): Promise<string> {
  try {
    const mammoth = await import('mammoth');
    const result = await mammoth.extractRawText({ buffer });
    return result.value || '';
  } catch (err) {
    console.error('mammoth failed:', err);
    return '';
  }
}

// ─── Helper: Gemini Vision fallback for image-based PDFs (Canva, scanned) ────
async function extractTextWithGeminiVision(buffer: Buffer, mimeType: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not set. Cannot process image-based PDFs.');
  }

  const genai = new GoogleGenAI({ apiKey });

  const base64Data = buffer.toString('base64');

  const response = await genai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: [
      {
        role: 'user',
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Data,
            },
          },
          {
            text: 'Extract all the readable text from this resume document. Return only the raw text content, preserving the structure (headings, bullet points, dates). Do not add any commentary.',
          },
        ],
      },
    ],
  });

  return response.text || '';
}

// ─── Main POST Handler ──────────────────────────────────────────────────────
export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const jobDescription = formData.get('jobDescription') as string | null;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const fileName = file.name.toLowerCase();
    let rawText = '';

    // Step 1: Try standard text extraction
    if (fileName.endsWith('.pdf')) {
      rawText = await extractTextFromPDF(buffer);
    } else if (fileName.endsWith('.docx') || fileName.endsWith('.doc')) {
      rawText = await extractTextFromDOCX(buffer);
    } else {
      rawText = buffer.toString('utf-8');
    }

    // Step 2: Gemini Vision fallback for image-based PDFs
    if (rawText.trim().length < 50) {
      console.log(`Standard extraction yielded ${rawText.trim().length} chars. Falling back to Gemini Vision...`);
      try {
        const mimeType = fileName.endsWith('.pdf') ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
        rawText = await extractTextWithGeminiVision(buffer, mimeType);
      } catch (geminiErr: any) {
        console.error('Gemini Vision fallback failed:', geminiErr);
        return NextResponse.json({ 
          error: `Could not extract text from the file. The document may be image-based. ${geminiErr.message || ''}` 
        }, { status: 400 });
      }
    }

    // Final check
    if (!rawText || rawText.trim().length < 30) {
      return NextResponse.json({ 
        error: 'Could not extract meaningful text from the file. Please try a different format or a text-based PDF.' 
      }, { status: 400 });
    }

    // Step 3: Send to Groq for structured JSON extraction
    const userPrompt = `Extract all data from this resume text and return the JSON object matching the schema.\n\nRESUME TEXT:\n---\n${rawText}\n---`;

    let parsedJson = null;

    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const completion = await groq.chat.completions.create({
          messages: [
            { role: 'system', content: EXTRACTION_SYSTEM_PROMPT },
            { role: 'user', content: attempt === 1 ? userPrompt : userPrompt + '\n\nPREVIOUS ATTEMPT FAILED JSON PARSING. Return ONLY raw valid JSON, no markdown fences.' }
          ],
          model: 'llama-3.3-70b-versatile',
          temperature: 0.1,
          max_tokens: 4096,
          response_format: { type: "json_object" }
        });

        const rawContent = completion.choices[0].message.content;
        parsedJson = JSON.parse(rawContent!);
        break;
      } catch (e: any) {
        if (attempt === 2) {
          throw new Error('Failed to parse extraction response after 2 attempts.');
        }
      }
    }

    if (!parsedJson) throw new Error("Extraction failed.");

    // Inject the job description if provided
    if (jobDescription && jobDescription.trim()) {
      if (!parsedJson.targetJob) parsedJson.targetJob = {};
      parsedJson.targetJob.targetJobDescription = jobDescription.trim();
    }

    return NextResponse.json({ extracted: parsedJson });

  } catch (error: any) {
    console.error("Extract Resume Error:", error);
    return NextResponse.json({ error: error.message || 'Extraction failed' }, { status: 500 });
  }
}
