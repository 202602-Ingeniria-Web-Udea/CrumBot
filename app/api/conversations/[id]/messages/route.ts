import { NextRequest, NextResponse } from 'next/server';
import { getAssistantReply, type ChatMessage } from '@/lib/ai';
import { createClient } from '@/lib/supabase/server';

const MAX_MESSAGE_LENGTH = 2000;

export async function POST(
  request: NextRequest,
  context: RouteContext<'/api/conversations/[id]/messages'>
): Promise<NextResponse> {
  const { id } = await context.params;
  const { content } = await request.json();
  const question = typeof content === 'string' ? content.trim() : '';
  if (!question) {
    return NextResponse.json({ error: 'Escribe una pregunta.' }, { status: 400 });
  }
  if (question.length > MAX_MESSAGE_LENGTH) {
    return NextResponse.json(
      { error: `La pregunta no puede pasar de ${MAX_MESSAGE_LENGTH} caracteres.` },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
  }

  const { data: conversation } = await supabase
    .from('conversations')
    .select('id, title')
    .eq('id', id)
    .eq('user_id', user.id)
    .single();
  if (!conversation) {
    return NextResponse.json({ error: 'La conversación no existe.' }, { status: 404 });
  }

  const { data: previousMessages } = await supabase
    .from('messages')
    .select('role, content')
    .eq('conversation_id', id)
    .order('created_at', { ascending: true });
  const history: ChatMessage[] = [...(previousMessages ?? []), { role: 'user', content: question }];

  let answer: string;
  try {
    answer = await getAssistantReply(history);
  } catch (error) {
    console.error('Error del asistente:', error);
    return NextResponse.json(
      { error: 'Crumbot no pudo responder en este momento. Intenta de nuevo.' },
      { status: 502 }
    );
  }

  // Se guardan solo si la IA respondió, por separado para que queden en orden.
  const { error: userError } = await supabase
    .from('messages')
    .insert({ conversation_id: id, role: 'user', content: question });
  const { error: assistantError } = await supabase
    .from('messages')
    .insert({ conversation_id: id, role: 'assistant', content: answer });
  if (userError || assistantError) {
    return NextResponse.json({ error: 'No fue posible guardar los mensajes.' }, { status: 500 });
  }

  // La primera pregunta le da el título a la conversación.
  if (!previousMessages?.length) {
    const title = question.length > 50 ? `${question.slice(0, 50)}...` : question;
    await supabase.from('conversations').update({ title }).eq('id', id);
  }

  return NextResponse.json({ answer }, { status: 201 });
}
