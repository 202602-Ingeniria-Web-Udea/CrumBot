'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { IconMessageCircle, IconPlus, IconTrash } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';

export type ConversationItem = {
  id: string;
  title: string;
  mode: 'chat' | 'nevera';
  updated_at: string;
};

export function NewConversationButton({ className }: { className?: string }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = React.useState(false);

  async function handleCreate() {
    setIsLoading(true);
    try {
      const response = await fetch('/api/conversations', { method: 'POST' });
      const data = await response.json();
      if (!response.ok) {
        toast.error(data.error ?? 'No fue posible crear la conversación.');
        return;
      }
      router.push(`/chat/${data.conversation.id}`);
      router.refresh();
    } catch {
      toast.error('No fue posible conectar con el servidor.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Button type='button' onClick={handleCreate} disabled={isLoading} className={className}>
      {isLoading ? <Spinner /> : <IconPlus />}
      Nueva conversación
    </Button>
  );
}

export function ConversationList({ conversations }: { conversations: ConversationItem[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const [conversationToDelete, setConversationToDelete] = React.useState<ConversationItem | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const activeId = pathname.startsWith('/chat/') ? pathname.split('/')[2] : null;

  async function handleDelete() {
    if (!conversationToDelete) return;
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/conversations/${conversationToDelete.id}`, { method: 'DELETE' });
      const data = await response.json();
      if (!response.ok) {
        toast.error(data.error ?? 'No fue posible eliminar la conversación.');
        return;
      }
      toast.success('Conversación eliminada.');
      if (conversationToDelete.id === activeId) router.push('/chat');
      setConversationToDelete(null);
      router.refresh();
    } catch {
      toast.error('No fue posible conectar con el servidor.');
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    // En celular la lista se oculta cuando hay una conversación abierta.
    <aside className={cn('min-h-0 flex-col gap-3 md:flex', activeId ? 'hidden' : 'flex')}>
      <NewConversationButton className='w-full' />
      <p className='px-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground'>Historial</p>
      {conversations.length === 0 ? (
        <p className='px-1 text-sm text-muted-foreground'>Aún no tienes conversaciones.</p>
      ) : (
        <ul className='flex min-h-0 flex-col gap-1 overflow-y-auto'>
          {conversations.map((conversation) => (
            <li key={conversation.id} className='group relative'>
              <Link
                href={`/chat/${conversation.id}`}
                className={cn(
                  'flex items-center gap-2 rounded-md py-2 pr-9 pl-2 text-sm hover:bg-secondary',
                  conversation.id === activeId && 'bg-secondary font-medium text-secondary-foreground'
                )}
              >
                <IconMessageCircle className='size-4 shrink-0 text-muted-foreground' />
                <span className='truncate'>{conversation.title}</span>
              </Link>
              <Button
                type='button'
                variant='ghost'
                size='icon-sm'
                aria-label='Eliminar conversación'
                onClick={() => setConversationToDelete(conversation)}
                className='absolute top-1/2 right-1 -translate-y-1/2 text-muted-foreground opacity-100 hover:text-destructive md:opacity-0 md:group-hover:opacity-100'
              >
                <IconTrash />
              </Button>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={conversationToDelete !== null} onOpenChange={(isOpen) => !isOpen && setConversationToDelete(null)}>
        <DialogContent className='sm:max-w-sm'>
          <DialogHeader>
            <DialogTitle>Eliminar conversación</DialogTitle>
            <DialogDescription>
              Se borrará &quot;{conversationToDelete?.title}&quot; con todos sus mensajes. No se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button type='button' variant='outline' />}>Cancelar</DialogClose>
            <Button type='button' variant='destructive' onClick={handleDelete} disabled={isDeleting}>
              {isDeleting && <Spinner />}
              Eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </aside>
  );
}
