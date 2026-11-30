import { ConversationList, type ConversationItem } from '@/components/chat/conversation-list';
import { getCurrentUser } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';

export default async function ChatLayout({ children }: LayoutProps<'/chat'>) {
  const currentUser = await getCurrentUser();
  const supabase = await createClient();
  const { data } = await supabase
    .from('conversations')
    .select('id, title, mode, updated_at')
    .eq('user_id', currentUser?.id ?? '')
    .order('updated_at', { ascending: false });

  return (
    // Alto fijo para que solo se desplacen los mensajes y el historial.
    <div className='grid h-[calc(100svh-5.5rem)] min-h-0 gap-4 md:grid-cols-[16rem_1fr]'>
      <ConversationList conversations={(data ?? []) as ConversationItem[]} />
      {children}
    </div>
  );
}
