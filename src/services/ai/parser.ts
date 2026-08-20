import { GenerationResponse, ParagraphBlock, SubParagraph } from '../../types/mfr';

/**
 * Extracts and cleans JSON string from LLM responses, handling code fences,
 * leading/trailing banter, and JSON formatting quirks.
 */
export function extractJsonFromResponse(rawText: string): any {
  if (!rawText || !rawText.trim()) {
    throw new Error('Received empty response from AI model.');
  }

  let cleaned = rawText.trim();

  // Remove markdown code blocks if present (```json ... ``` or ``` ...)
  const codeBlockMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (codeBlockMatch && codeBlockMatch[1]) {
    cleaned = codeBlockMatch[1].trim();
  } else {
    // If not in code fence, find first '{' and last '}'
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      cleaned = cleaned.substring(firstBrace, lastBrace + 1);
    }
  }

  try {
    return JSON.parse(cleaned);
  } catch (err: any) {
    throw new Error(`Failed to parse AI output as JSON: ${err?.message || err}. Raw text was:\n${rawText.slice(0, 300)}...`);
  }
}

/**
 * Validates and normalizes parsed JSON into the strict GenerationResponse schema.
 */
export function normalizeGenerationResponse(data: any): GenerationResponse {
  if (!data || typeof data !== 'object') {
    throw new Error('AI output is not a valid JSON object.');
  }

  const fromOffice = typeof data.fromOffice === 'string' ? data.fromOffice.trim() : 'HQ USAF/A1';
  const subject = typeof data.subject === 'string' ? data.subject.trim() : 'Memorandum For Record';
  
  let references: string[] = [];
  if (Array.isArray(data.references)) {
    references = data.references.map((r: any) => String(r).trim()).filter(Boolean);
  } else if (typeof data.references === 'string' && data.references.trim()) {
    references = [data.references.trim()];
  }

  let rawParagraphs = Array.isArray(data.paragraphs) ? data.paragraphs : [];
  const paragraphs: ParagraphBlock[] = rawParagraphs.map((p: any, idx: number) => {
    const pId = p.id ? String(p.id).trim() : `${idx + 1}.`;
    const pTitle = p.title ? String(p.title).trim() : '';
    const pText = p.text ? String(p.text).trim() : (typeof p === 'string' ? p : '');

    let subparagraphs: SubParagraph[] = [];
    if (Array.isArray(p.subparagraphs)) {
      subparagraphs = p.subparagraphs.map((sub: any, subIdx: number) => {
        const subId = sub.id ? String(sub.id).trim() : `${String.fromCharCode(97 + subIdx)}.`;
        const subTitle = sub.title ? String(sub.title).trim() : '';
        const subText = sub.text ? String(sub.text).trim() : (typeof sub === 'string' ? sub : '');
        return {
          id: subId,
          title: subTitle,
          text: subText
        };
      });
    }

    return {
      id: pId,
      title: pTitle,
      text: pText,
      subparagraphs
    };
  });

  return {
    fromOffice,
    subject,
    references,
    paragraphs,
  };
}
