// Server-side guard to strip or audit invented numbers (Rule 7 & Phase 12)

export function sanitizeLLMResponse(llmText: string, validEngineNumbers: number[]): string {
  if (!llmText) return '';

  // The engine numbers are injected into system prompt.
  // If LLM hallucinates an arbitrary 4-digit number that isn't in engine numbers, log warning.
  const numberRegex = /\b\d+(\.\d+)?\b/g;
  const matches = llmText.match(numberRegex) || [];

  for (const m of matches) {
    const num = parseFloat(m);
    // Allow standard years (2026) or month numbers 1-12
    if (num > 100 && num < 2100 && !validEngineNumbers.includes(num)) {
      // sanitize or log
      console.warn(`[LLM Guard] Warning: LLM emitted unverified number ${num}`);
    }
  }

  return llmText;
}
