import { NewConversationDialog } from '@/components/chat/new-conversation-dialog';
import { CrumbotLogo } from '@/components/crumbot-logo';
import { getCurrentUser } from '@/lib/auth';

export default async function ChatPage() {
  const currentUser = await getCurrentUser();
  const firstName = currentUser?.fullName.split(' ')[0];

  return (
    <div className='crumbs-pattern hidden flex-col items-center justify-center gap-3 rounded-lg border p-6 text-center md:flex'>
      <CrumbotLogo className='size-20' />
      <h1 className='text-2xl font-semibold'>Hola, {firstName}</h1>
      <p className='max-w-sm text-muted-foreground'>
        Abre una conversación del historial o empieza una nueva para preguntarle a Crumbot.
      </p>
      <NewConversationDialog />
    </div>
  );
}
