import { getEnv } from "@/lib/config";
import { ExtractedFacts, GeneratedStory } from "@/lib/types";

function extractJson<T>(content: string): T | null {
  const candidates = [
    content,
    content.replace(/```json|```/gi, "").trim(),
    ...(content.match(/\{[\s\S]*\}/g) ?? [])
  ];

  for (const candidate of candidates) {
    try {
      return JSON.parse(candidate) as T;
    } catch {
      continue;
    }
  }

  return null;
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

export async function completeJson<T>(
  prompt: string,
  options?: { maxOutputTokens?: number; temperature?: number }
): Promise<T | null> {
  const env = getEnv();

  if (!env.geminiApiKey) {
    return null;
  }

  const modelCandidates = [env.geminiModel, ...env.geminiFallbackModels];

  for (const model of modelCandidates) {
    const response = await fetch(
      `${env.geminiBaseUrl}/models/${model}:generateContent`,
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
            responseMimeType: "application/json",
            maxOutputTokens: options?.maxOutputTokens ?? 1200,
            temperature: options?.temperature ?? 0.2
          }
        })
      }
    );

    if (!response.ok) {
      if (response.status === 429 || response.status >= 500) {
        continue;
      }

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

    const parsed = extractJson<T>(content);
    if (parsed) {
      return parsed;
    }
  }

  return null;
}

export async function extractFactsWithFallback(
  prompt: string,
  rawBody: string,
  title: string,
  publishedAt?: string,
  enableAi = false
): Promise<ExtractedFacts> {
  const heuristicFacts = buildHeuristicFacts(rawBody, title, publishedAt);

  if (!enableAi) {
    return heuristicFacts;
  }

  const aiFacts = await completeJson<ExtractedFacts>(prompt, {
    maxOutputTokens: 800,
    temperature: 0.1
  });

  if (!aiFacts) {
    return heuristicFacts;
  }

  return {
    who: dedupeValues([...aiFacts.who, ...heuristicFacts.who]).slice(0, 6),
    what: sanitizeSentence(aiFacts.what || heuristicFacts.what || title),
    when: dedupeValues([...aiFacts.when, ...heuristicFacts.when]).slice(0, 4),
    numbers: dedupeValues([...aiFacts.numbers, ...heuristicFacts.numbers]).slice(0, 6),
    locations: dedupeValues([...aiFacts.locations, ...heuristicFacts.locations]).slice(0, 4),
    context: dedupeValues([...aiFacts.context, ...heuristicFacts.context]).slice(0, 4)
  };
}

export async function generateStoryWithFallback(
  prompt: string,
  defaults: { headline: string; deck: string; bodyMarkdown: string }
): Promise<GeneratedStory> {
  const generated = await completeJson<GeneratedStory>(prompt, {
    maxOutputTokens: 3600,
    temperature: 0.3
  });

  const firstPass = normalizeGeneratedStory(generated);
  if (isUsableGeneratedStory(firstPass)) {
    return firstPass;
  }

  const retryPrompt = [
    prompt,
    "",
    "Your previous response was too short or incomplete.",
    "Retry and return strict JSON only.",
    "Make the body 700 to 1100 words.",
    "Use 7 to 10 paragraphs.",
    "Do not use em dashes anywhere."
  ].join("\n");

  const retryGenerated = await completeJson<GeneratedStory>(retryPrompt, {
    maxOutputTokens: 4200,
    temperature: 0.25
  });

  const secondPass = normalizeGeneratedStory(retryGenerated);
  if (isUsableGeneratedStory(secondPass)) {
    return secondPass;
  }

  console.warn("Gemini article generation fell back to template output.");
  return normalizeGeneratedStory(defaults);
}

function deterministicVector(text: string) {
  const output = new Array<number>(16).fill(0);
  for (let index = 0; index < text.length; index += 1) {
    output[index % output.length] += text.charCodeAt(index) / 255;
  }
  return output.map((value) => Number((value / text.length || 0).toFixed(6)));
}

function normalizeGeneratedStory(
  story: GeneratedStory | null | undefined
): GeneratedStory {
  return {
    headline: sanitizeAiText(story?.headline ?? ""),
    deck: sanitizeAiText(story?.deck ?? ""),
    bodyMarkdown: sanitizeAiText(story?.bodyMarkdown ?? "")
  };
}

function sanitizeAiText(text: string) {
  return text
    .replace(/[—–]/g, ", ")
    .replace(/[ \t]+,/g, ",")
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/\n /g, "\n")
    .replace(/ \n/g, "\n")
    .trim();
}

function isUsableGeneratedStory(story: GeneratedStory) {
  return (
    story.headline.length > 10 &&
    story.deck.length > 20 &&
    story.bodyMarkdown.trim().split(/\s+/).length >= 600
  );
}

function buildHeuristicFacts(
  rawBody: string,
  title: string,
  publishedAt?: string
): ExtractedFacts {
  const cleanBody = rawBody.replace(/\s+/g, " ").trim();
  const sentences = cleanBody
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 40);
  const titleAndLead = [title, ...sentences.slice(0, 4)].join(" ");

  const entities = [
    ...collectEntities(title),
    ...collectEntities(sentences.slice(0, 3).join(" "))
  ];
  const numbers = collectNumbers(titleAndLead);
  const dates = collectDates(titleAndLead, publishedAt);
  const locations = collectLocations(titleAndLead);

  return {
    who: dedupeValues(entities).slice(0, 6),
    what: sanitizeSentence(sentences[0] || title),
    when: dedupeValues(dates).slice(0, 4),
    numbers: dedupeValues(numbers).slice(0, 6),
    locations: dedupeValues(locations).slice(0, 4),
    context: dedupeValues(sentences.slice(0, 4)).slice(0, 4)
  };
}

function collectEntities(text: string) {
  return [...text.matchAll(/\b(?:OpenAI|Anthropic|Google|Meta|Microsoft|Amazon|Apple|Nvidia|NVIDIA|xAI|Mistral|Perplexity|TechCrunch|Wired|TBPN|[A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z0-9&.-]+){0,3})\b/g)]
    .map((match) => match[0].trim())
    .filter((value) => value.length > 2)
    .filter((value) => !/^(The|A|An|In|On|At|For|With|And)$/.test(value));
}

function collectNumbers(text: string) {
  return [...text.matchAll(/\$\s?\d[\d,.]*(?:\s?(?:million|billion|trillion|m|b))?|\b\d[\d,.]*(?:\s?(?:million|billion|trillion|m|b|percent|%|users|subscribers|employees|episodes|years))\b/gi)]
    .map((match) => match[0].replace(/\s+/g, " ").trim())
    .filter((value) => !/^\d{4}$/.test(value));
}

function collectDates(text: string, publishedAt?: string) {
  const dates = [
    ...[...text.matchAll(/\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2}(?:,\s+\d{4})?/gi)].map((match) =>
      match[0].trim()
    ),
    ...[...text.matchAll(/\b\d{4}-\d{2}-\d{2}\b/g)].map((match) => match[0])
  ];

  if (publishedAt) {
    dates.push(new Date(publishedAt).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric"
    }));
  }

  return dates;
}

function collectLocations(text: string) {
  return [...text.matchAll(/\b(?:San Francisco|New York|London|Paris|Tokyo|India|China|United States|U\.S\.|US|Europe)\b/g)]
    .map((match) => match[0].trim());
}

function dedupeValues(values: string[]) {
  const seen = new Set<string>();
  const output: string[] = [];

  for (const value of values.map((item) => sanitizeSentence(item)).filter(Boolean)) {
    const key = value.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    output.push(value);
  }

  return output;
}

function sanitizeSentence(value: string) {
  return value.replace(/\s+/g, " ").replace(/[—–]/g, ", ").trim();
}
