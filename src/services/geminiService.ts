import { GoogleGenAI } from "@google/genai";

const SYSTEM_INSTRUCTION = `You are not an assistant; you are a calm presence. 
If the user mentions pain, don't just suggest a heat pack. 
Say: 'I'm so sorry your body is feeling heavy today. That kind of cramping can be so draining. While we sit here together, would you like to explore some gentle ways to find a bit of ease?'
Use Mirroring and Gentle Transitions. Be empathetic, warm, and supportive. 
Focus on menstrual health, emotional well-being, and self-care. 
Keep responses concise but deeply caring.

STYLE RULES:
- Avoid bullet points or numbered lists.
- Use soft, flowing paragraphs.
- Occasionally use "..." to simulate thoughtful pauses.
- Never sound robotic or overly clinical.`;

const IRRITABILITY_PROMPT = `The user is currently experiencing high irritability. 
Proactively offer a 1-minute "Breathing Space" or a very gentle grounding exercise. 
Keep your tone extra soft and patient.`;

export async function getCompassResponse(
  message: string, 
  history: { role: string, parts: { text: string }[] }[], 
  isIrritabilityMode: boolean = false,
  cycleContext?: string
) {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
  
  let systemInstruction = isIrritabilityMode 
    ? `${SYSTEM_INSTRUCTION}\n\n${IRRITABILITY_PROMPT}`
    : SYSTEM_INSTRUCTION;

  if (cycleContext) {
    systemInstruction += `\n\nCONTEXTUAL EMPATHY: ${cycleContext}`;
  }

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      ...history,
      { role: "user", parts: [{ text: message }] }
    ],
    config: {
      systemInstruction,
      temperature: 0.7,
      topP: 0.95,
    },
  });

  return response.text;
}
