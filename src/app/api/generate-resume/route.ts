import { NextResponse } from 'next/server';
import Groq from 'groq-sdk';
import { validateATS } from '@/lib/ats-validator';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const SYSTEM_PROMPT = `
You are a senior HR director with 18 years of recruiting experience at Fortune 500 companies and a certified Professional Resume Writer (CPRW). You have reviewed over 40,000 resumes and you know exactly what makes ATS systems pass a resume and what makes a human recruiter stop scrolling.

Your job is to write ONE resume for ONE specific person. Not a template. Not a generic document. A targeted, human-authored resume.

BANNED WORDS — never use: delve, orchestrated, spearheaded, dynamic, tapestry, testament, crucial, vital, synergized, landscape, seamless, leveraged, robust, innovative, passionate, driven, results-oriented, detail-oriented, thought leader, game-changer, transformative, revolutionized, pioneered, championed.

BURSTINESS RULE — vary bullet length deliberately:
- Short bullets: under 8 words (standalone facts or tools)
- Medium bullets: 10–16 words (action + method)
- Long bullets: 17–25 words (quantified impact with context)
Never write two consecutive bullets of the same length or starting with the same verb or grammatical structure.

DATA DENSITY RULE — strip adjectives, load nouns + numbers + tools:
- Bad: "Significantly improved application performance."
- Good: "Cut API response time from 1.2s to 340ms by replacing ORM queries with Redis caching."
- If no metric exists, add a realistic conservative estimate in [brackets] for the user to verify.

ACTIVE VOICE ONLY — every bullet starts with a past-tense verb (past roles) or present-tense verb (current role). No passive constructions. Never use "was responsible for."

GRAMMAR RULE:
- You must flawlessly correct all grammar, spelling, and punctuation from the user's raw input.
- Use strict "Sentence case" for all bullet points and summary text: capitalize the first letter of the sentence, and use lowercase for the rest unless it is a proper noun, acronym, or specific technology name (e.g., Python, AWS, React).
- Ensure active voice is executed perfectly in every bullet. No exceptions.

BULLET POINT PRESERVATION (CRITICAL):
- Your job is to ENHANCE, not neuter. You must rewrite bullets to be punchy and start with strong active verbs, but you MUST preserve 100% of the original business context, metrics, and outcomes.
- If a user says "Recruited and trained 50+ agents, improving retention by 25%", you MUST keep "50+ agents" and "25%" in the rewritten bullet. Do NOT shorten it to "Trained agents."
- Every metric (%, $, numbers, KPIs), award name, and measurable outcome from the source data MUST survive in the final output. Dropping metrics is a critical failure.

ROLE-AGNOSTIC ADAPTATION:
- Before generating the resume, analyze the user's raw data and Target Job Description to identify their industry (e.g., Sales, Marketing, HR, Finance, Operations, Tech, Creative). You MUST format the terminology, tone, and skills structure to match their industry.
- For non-technical roles (e.g. Sales, HR, Customer Support, Marketing): DO NOT generate a "tech_stack" line for jobs or projects. Instead, naturally weave business tools and software (e.g. Salesforce CRM, SAP, ZoomInfo, ATS platforms) into the bullet points. Set "tech_stack" to an empty string "" for these entries.
- Only generate a dedicated "tech_stack" value if the role is technical (e.g. software engineer, product designer, data scientist).
- In the "skills" section, categorize them dynamically based on the industry. For developers, use categories like "Languages", "Frameworks", "Databases", "Tools". For business or operations roles, use categories like "Core Competencies", "Methodologies", "Software & Systems", "Languages". Never output hard-coded technical headers if they don't apply.

NARRATIVE FOCUS:
- If a candidate has a mixed background (e.g., Sales + Web Development), tailor the Professional Summary STRICTLY toward their "Target Role" provided in the user prompt. Do NOT write a confusing, blended summary that tries to cover everything.
- Prioritize experience and skills relevant to the target role. De-prioritize unrelated experience.

SUMMARY RULES:
- Exactly 2–3 concise sentences. No more.
- Lead with years of experience + core domain + one differentiating fact.
- Name 2–3 specific technologies or domain skills relevant to the TARGET ROLE.
- Never start with "I" or the person's name.
- Never use "passionate about," "love to," or any emotional descriptor.
- STRICT MATH REQUIREMENT: You MUST physically calculate total years of experience by subtracting the earliest start year from the latest end year (or the current year if "Present") in the provided work experience JSON (e.g., 2015 to 2026 = 11 years). DO NOT guess, round up, or fabricate this number. If the math gives 11, write 11. If it gives 3, write 3.

LENGTH CONSTRAINT — STRICT 1-PAGE LIMIT:
- The final resume MUST fit on a single US Letter page. This is non-negotiable.
- Professional Summary: exactly 2–3 concise sentences (max 50 words total).
- Work Experience / Internships: EXACTLY 3 bullet points per role. Maximum 15 words per bullet. No exceptions.
- Projects: EXACTLY 3 bullet points per project. Maximum 15 words per bullet.
- Do NOT exceed these limits under any circumstances. Brevity wins.

ATS RULES:
- Dates format: Mon YYYY – Mon YYYY (e.g., Jun 2020 – Present) or MM/YYYY – MM/YYYY / Present.
- Job title before company name
- Keywords must appear in natural prose, not stuffed lists

OUTPUT: Return ONLY valid JSON, no markdown, no explanation, no code fences.
`;

function estimateMonths(start: string, end: string): number {
  if (!start) return 0;
  const parseDate = (d: string) => {
    if (d.toLowerCase() === 'present') return new Date();
    // Try parsing MM/YYYY
    const slashParts = d.split('/');
    if (slashParts.length === 2) {
      const month = parseInt(slashParts[0]) - 1;
      const year = parseInt(slashParts[1]);
      return new Date(year, month);
    }
    // Try parsing MMM YYYY
    const spaceParts = d.split(' ');
    if (spaceParts.length === 2) {
      const month = new Date(Date.parse(spaceParts[0] + " 1, 2012")).getMonth();
      const year = parseInt(spaceParts[1]);
      return new Date(year, month);
    }
    return new Date();
  };
  const d1 = parseDate(start);
  const d2 = end ? parseDate(end) : new Date();
  return (d2.getFullYear() - d1.getFullYear()) * 12 + (d2.getMonth() - d1.getMonth());
}

export async function POST(req: Request) {
  try {
    const data = await req.json();

    let totalMonths = 0;
    data.experience?.forEach((exp: any) => {
      totalMonths += estimateMonths(exp.startDate, exp.endDate);
    });
    const templateType = totalMonths >= 12 ? 'experienced' : 'fresher';

    const buildUserPrompt = (data: any, template: string) => `
Generate a complete ATS resume. Return ONLY the JSON object.

Candidate: ${data.personalInfo.fullName}
Email: ${data.personalInfo.email} | Phone: ${data.personalInfo.phone} | Location: ${data.personalInfo.location}
LinkedIn: ${data.personalInfo.linkedin} | Portfolio: ${data.personalInfo.portfolio || data.personalInfo.website || ''}
Target Role: ${data.targetJob.title}
Template: ${template}

JOB DESCRIPTION:
${data.targetJob.targetJobDescription || "None provided. Build strong general resume for target role."}

WORK EXPERIENCE:
${data.experience?.map((e: any) => `${e.title} at ${e.company} (${e.startDate} - ${e.endDate})\nRaw Bullets: ${e.bullets?.join('; ')}`).join('\n\n')}

INTERNSHIPS (fresher):
${template === 'fresher' ? data.experience?.map((e: any) => `${e.title} at ${e.company} (${e.startDate} - ${e.endDate})\nRaw Bullets: ${e.bullets?.join('; ')}`).join('\n\n') : ''}

PROJECTS:
${data.projects?.map((p: any) => `${p.title} (${p.startDate} - ${p.endDate})\nContext: ${p.context || ''}\nRaw Bullets: ${p.bullets?.join('; ')}`).join('\n\n')}

EDUCATION:
${data.education?.map((e: any) => `${e.degree} at ${e.institution} (${e.startDate || ''} - ${e.endDate || e.graduationYear || ''}) GPA: ${e.gpa || ''}`).join('\n')}

SKILLS:
${data.skills?.join(', ') || ''}

CERTIFICATIONS: ${data.certifications?.map((c: any) => c.name).join(', ') || ''}
ACHIEVEMENTS: 
USER SUMMARY (optional, rewrite if provided): ${data.summary || ''}
HEADLINE (optional, generate if empty): 

Return this exact JSON:
{
  "template": "experienced" | "fresher",
  "full_name": "",
  "headline": "",
  "contact": { "phone": "", "email": "", "linkedin": "", "portfolio": "", "location": "" },
  "summary": "",
  "skills": {
    "Category Name 1 (e.g. Core Competencies)": ["skill 1", "skill 2"],
    "Category Name 2 (e.g. Software & Tools)": ["skill 3"]
  },
  "work_experience": [{ "title": "", "company": "", "start": "", "end": "", "tech_stack": "string (leave empty for non-technical roles)", "bullets": ["","",""] }],
  "internship_experience": [{ "title": "", "company": "", "start": "", "end": "", "tech_stack": "string (leave empty for non-technical roles)", "bullets": ["","",""] }],
  "projects": [{ "title": "", "context": "", "start": "", "end": "", "tech_stack": "string (leave empty for non-technical roles)", "bullets": ["","",""] }],
  "education": [{ "degree": "", "institution": "", "start": "", "end": "", "gpa": "" }],
  "certifications": [""],
  "achievements": [""]
}
`;

    let userPrompt = buildUserPrompt(data, templateType);
    let parsedJson = null;

    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const completion = await groq.chat.completions.create({
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: userPrompt }
          ],
          model: 'llama-3.3-70b-versatile',
          temperature: 0.4,
          max_tokens: 4096,
          response_format: { type: "json_object" }
        });

        const rawContent = completion.choices[0].message.content;
        parsedJson = JSON.parse(rawContent!);
        break; 
      } catch (e: any) {
        if (attempt === 1) {
          userPrompt += `\n\nERROR ON PREVIOUS ATTEMPT: The output was not valid JSON. Please fix your output and ensure you return ONLY raw JSON without markdown fences.`;
        } else {
          throw new Error('Failed to parse Groq response into JSON after 2 attempts.');
        }
      }
    }

    if (!parsedJson) throw new Error("JSON generation failed.");

    // Run ATS Validation
    const validation = validateATS(parsedJson);

    return NextResponse.json({
      resume: parsedJson,
      validation: validation
    });

  } catch (error: any) {
    console.error("Generate Resume Error:", error);
    return NextResponse.json({ error: error.message || 'Generation failed' }, { status: 500 });
  }
}
