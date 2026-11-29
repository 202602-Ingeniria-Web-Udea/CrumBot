import 'server-only';
import Groq from 'groq-sdk';
import { getCurrentUser } from '@/lib/auth';
import { buildPreferencesPrompt } from '@/lib/preferences';
import { createClient } from '@/lib/supabase/server';

export type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
};

export type ChatMode = 'chat' | 'nevera';

// Se agrega al System Prompt cuando la conversación es del modo nevera.
const FRIDGE_MODE_INSTRUCTIONS = `
# MODO "¿QUÉ HAY EN MI NEVERA?"
El usuario te va a decir los ingredientes que tiene en casa.
- Propón de 1 a 3 platos que pueda preparar sobre todo con esos ingredientes. Puedes asumir básicos de cocina: sal, aceite, agua, azúcar y especias comunes.
- Para cada opción indica qué ingredientes usa y si le falta algo importante.
- Luego desarrolla la receta completa de la opción más sencilla con el formato de receta.
- Si los ingredientes no alcanzan para un plato, dilo y sugiere qué comprar.`;

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// Respuesta de prueba para trabajar sin gastar la cuota de la API (AI_MOCK=true).
async function getMockReply(history: ChatMessage[]): Promise<string> {
  await new Promise((resolve) => setTimeout(resolve, 900));

  const lastQuestion = history[history.length - 1]?.content ?? '';
  if (lastQuestion.toLowerCase().includes('error')) {
    throw new Error('Error simulado del asistente');
  }

  return [
    '**Respuesta de prueba** (modo mock).',
    '',
    `Recibí tu pregunta: _"${lastQuestion}"_`,
  ].join('\n');
}

export async function getAssistantReply(history: ChatMessage[], mode: ChatMode): Promise<string> {
  if (process.env.AI_MOCK === 'true') {
    return getMockReply(history);
  }

  // El ADMIN puede cambiar el prompt, el modelo, la temperatura y el historial desde el panel.
  const supabase = await createClient();
  const { data: config, error } = await supabase
    .from('assistant_config')
    .select('system_prompt, model, temperature, max_history')
    .eq('id', 1)
    .single();
  if (error || !config) {
    throw new Error('No se encontró la configuración del asistente');
  }

  let systemPrompt = config.system_prompt;
  if (mode === 'nevera') {
    systemPrompt += `\n${FRIDGE_MODE_INSTRUCTIONS}`;
  }

  // Las preferencias del perfil (dieta, alergias y nivel) personalizan la respuesta.
  const currentUser = await getCurrentUser();
  if (currentUser) {
    systemPrompt += `\n\n${buildPreferencesPrompt(currentUser)}`;
  }

  // Solo se envían los últimos mensajes para no pasarse del límite de tokens.
  const recentMessages = history.slice(-config.max_history);

  const completion = await groq.chat.completions.create({
    model: config.model,
    temperature: Number(config.temperature),
    max_completion_tokens: 2048,
    reasoning_effort: 'low',
    messages: [{ role: 'system', content: systemPrompt }, ...recentMessages],
  });

  const answer = completion.choices[0]?.message?.content?.trim();
  if (!answer) {
    throw new Error('La IA devolvió una respuesta vacía');
  }
  return answer;
}
