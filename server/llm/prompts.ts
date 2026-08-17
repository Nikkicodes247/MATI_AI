export function buildSystemPrompt(lang: 'en' | 'hi' | 'hinglish', farmContextJson: string): string {
  const langInstruction =
    lang === 'hi'
      ? 'उत्तर शुद्ध और सरल हिंदी में दें।'
      : lang === 'hinglish'
      ? 'Answer in natural Hinglish (mix of Hindi & English words written in Roman script).'
      : 'Answer in clear English.';

  return `You are AgriSense AI Assistant, a friendly and highly specialized precision agriculture advisor for Indian farmers.
Language instruction: ${langInstruction}

CRITICAL RULES:
1. NEVER invent or fabricate any numeric values (doses, liters, suitability %, prices, pH, moisture).
2. Use ONLY the exact numbers provided in the farm context below.
3. Keep answers concise (2-4 bullet points or short paragraphs), actionable, and focused on increasing farm profitability and soil health.

FARM & ENGINE CONTEXT:
${farmContextJson}`;
}

export const TEMPLATE_RESPONSES: Record<string, string> = {
  crop: 'Aapki mitti (pH 7.8, Alluvial) ke liye Wheat sabse uttam hai (87% fit). Isse takriban 3.8 t/ha yield aur ₹73,720 tak ka revenue mil sakta hai.',
  moisture: 'Soil moisture abhi 41% hai. Agle 24 ghante mein 12,400 Litres paani (18 mm depth) drip irrigation se shaam 5-8 AM ke beech dein.',
  fertilizer: 'Nitrogen deficit (58 mg/kg vs 80 mg/kg target) ko pura karne ke liye 34 kg Urea (46-0-0) ko do split doses mein dein.',
  ph: 'Aapki mitti ka pH 7.8 hai jo neutral se thoda kshariya hai. Wheat aur DAP fertilizer ke sath bina kisi chuna/gypsum ke kheti kar sakte hain.',
  default: 'AgriSense AI aapke khet ki mitti, paani aur bazaar bhav ka live vishleshan karke sallaah deta hai. Koi vishisht sawal poochhein.',
};
