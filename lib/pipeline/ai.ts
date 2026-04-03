import { getEnv } from "@/lib/config";
import { ExtractedFacts, GeneratedStory } from "@/lib/types";

function extractJson<T>(content: string): T | null {
  const match = content.match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    return JSON.parse(match[0]) as T;
  } catch {
    return null;
  }
}

export async function embedText(text: string): Promise<number[]> {
  const env = getEnv();

  if (!env.geminiApiKey) {
    return deterministicVector(text);
  }

  const response = await fetch(
    `${env.geminiBaseUrl}/models/${env.geminiEmbeddingModel}:embedContent`,
    {
    method: "POST",
    headers: {
      "x-goog-api-key": env.geminiApiKey,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: `models/${env.geminiEmbeddingModel}`,
      content: {
        parts: [{ text }]
      },
      output_dimensionality: 768
    })
    }
  );

  if (!response.ok) {
    return deterministicVector(text);
  }

  const payload = (await response.json()) as {
    embedding?: { values?: number[] };
  };
  return payload.embedding?.values ?? deterministicVector(text);
}

export async function completeJson<T>(prompt: string): Promise<T | null> {
  const env = getEnv();

  if (!env.geminiApiKey) {
    return null;
  }

  const response = await fetch(
    `${env.geminiBaseUrl}/models/${env.geminiModel}:generateContent`,
    {
    method: "POST",
    headers: {
      "x-goog-api-key": env.geminiApiKey,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }]
        }
      ],
      generationConfig: {
        responseMimeType: "application/json"
      }
    })
    }
  );

  if (!response.ok) {
    return null;
  }

  const payload = (await response.json()) as {
    candidates?: Array<{
      content?: {
        parts?: Array<{ text?: string }>;
      };
    }>;
  };

  const content =
    payload.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? "")
      .join("\n") ?? "";

  return extractJson<T>(content);
}

export async function extractFactsWithFallback(
  prompt: string,
  rawBody: string,
  title: string
): Promise<ExtractedFacts> {
  const aiFacts = await completeJson<ExtractedFacts>(prompt);
  if (aiFacts) return aiFacts;

  const entities = [...title.matchAll(/\b[A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+){0,2}\b/g)].map(
    (match) => match[0]
  );
  const numbers = [...rawBody.matchAll(/\$?\d[\d,.]*(?:\s?(?:million|billion|%|users|employees))?/gi)].map(
    (match) => match[0]
  );
  const dates = [...rawBody.matchAll(/\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2}(?:,\s+\d{4})?/g)].map(
    (match) => match[0]
  );

  return {
    who: [...new Set(entities)].slice(0, 5),
    what: title,
    when: dates.slice(0, 3),
    numbers: [...new Set(numbers)].slice(0, 5),
    locations: [],
    context: rawBody
      .split(".")
      .map((sentence) => sentence.trim())
      .filter(Boolean)
      .slice(0, 3)
  };
}

export async function generateStoryWithFallback(
  prompt: string,
  defaults: { headline: string; deck: string; bodyMarkdown: string }
): Promise<GeneratedStory> {
  const generated = await completeJson<GeneratedStory>(prompt);
  if (generated?.headline && generated?.bodyMarkdown) return generated;
  return defaults;
}

function deterministicVector(text: string) {
  const output = new Array<number>(16).fill(0);
  for (let index = 0; index < text.length; index += 1) {
    output[index % output.length] += text.charCodeAt(index) / 255;
  }
  return output.map((value) => Number((value / text.length || 0).toFixed(6)));
}
