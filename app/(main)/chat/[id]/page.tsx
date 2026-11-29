import { notFound } from 'next/navigation';
import { ChatWindow, type Message } from '@/components/chat/chat-window';
import { getCurrentUser } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';

export default async function ConversationPage({ params }: PageProps<'/chat/[id]'>) {
  const { id } = await params;
  const currentUser = await getCurrentUser();
  const supabase = await createClient();

  const { data: conversation } = await supabase
    .from('conversations')
    .select('id, title, mode')
    .eq('id', id)
    .eq('user_id', currentUser?.id ?? '')
    .maybeSingle();
  if (!conversation) notFound();

  const { data: messages } = await supabase
    .from('messages')
    .select('id, role, content')
    .eq('conversation_id', id)
    .order('created_at', { ascending: true });

  // key reinicia el estado del chat al cambiar de conversación.
  return (
    <ChatWindow
      key={conversation.id}
      conversationId={conversation.id}
      title={conversation.title}
      mode={conversation.mode}
      initialMessages={(messages ?? []) as Message[]}
    />
  );
}
