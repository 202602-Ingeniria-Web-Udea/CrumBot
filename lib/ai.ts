import 'server-only';

export type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
};

// Respuesta de prueba mientras se conecta el proveedor de IA.
export async function getAssistantReply(history: ChatMessage[]): Promise<string> {
  await new Promise((resolve) => setTimeout(resolve, 900));

  const lastQuestion = history[history.length - 1]?.content ?? '';
  if (lastQuestion.toLowerCase().includes('error')) {
    throw new Error('Error simulado del asistente');
  }

  return [
    '**Respuesta de prueba** (modo mock).',
    '',
    `Recibí tu pregunta: _"${lastQuestion}"_`,
    '',
    'Cuando se conecte la IA aquí aparecerá la receta o el consejo de Crumbot.',
  ].join('\n');
}
