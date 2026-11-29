'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { IconAlertCircle, IconArrowLeft } from '@tabler/icons-react';
import { MessageInput } from '@/components/chat/message-input';
import { CrumbotLogo } from '@/components/crumbot-logo';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';

export type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
};

type ChatWindowProps = {
  conversationId: string;
  title: string;
  initialMessages: Message[];
};

export function ChatWindow({ conversationId, title, initialMessages }: ChatWindowProps) {
  const router = useRouter();
  const [messages, setMessages] = React.useState(initialMessages);
  const [draft, setDraft] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState('');
  const bottomRef = React.useRef<HTMLDivElement>(null);

  // Baja al último mensaje cuando llega uno nuevo.
  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isLoading]);

  async function handleSend() {
    const question = draft.trim();
    if (!question || isLoading) return;

    const userMessage: Message = { id: crypto.randomUUID(), role: 'user', content: question };
    setMessages((current) => [...current, userMessage]);
    setDraft('');
    setErrorMessage('');
    setIsLoading(true);
    try {
      const response = await fetch(`/api/conversations/${conversationId}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content: question }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error ?? 'Crumbot no pudo responder.');
      }
      setMessages((current) => [...current, { id: crypto.randomUUID(), role: 'assistant', content: data.answer }]);
      // Actualiza el título y el orden del historial.
      router.refresh();
    } catch (error) {
      // Si falla se quita la pregunta y vuelve al campo para reintentar.
      setMessages((current) => current.filter((message) => message.id !== userMessage.id));
      setDraft(question);
      setErrorMessage(error instanceof Error ? error.message : 'No fue posible conectar con el servidor.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className='flex min-h-0 min-w-0 flex-col gap-3'>
      <div className='flex items-center gap-2 border-b pb-3'>
        <Button
          variant='ghost'
          size='icon-sm'
          className='md:hidden'
          aria-label='Volver al historial'
          nativeButton={false}
          render={<Link href='/chat' />}
        >
          <IconArrowLeft />
        </Button>
        <h1 className='truncate text-lg font-semibold'>{title}</h1>
      </div>

      <div className='crumbs-pattern flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto rounded-lg border p-4'>
        {messages.length === 0 && !isLoading && (
          <div className='m-auto flex max-w-sm flex-col items-center gap-2 text-center'>
            <CrumbotLogo className='size-16' />
            <p className='font-semibold'>¿Qué cocinamos hoy?</p>
            <p className='text-sm text-muted-foreground'>
              Pídeme una receta, pregúntame una técnica o dime qué ingrediente quieres reemplazar.
            </p>
          </div>
        )}

        {messages.map((message) => (
          <div
            key={message.id}
            className={cn('flex items-end gap-2', message.role === 'user' ? 'justify-end' : 'justify-start')}
          >
            {message.role === 'assistant' && <CrumbotLogo className='size-8' />}
            <div
              className={cn(
                'max-w-[85%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap shadow-xs',
                message.role === 'user'
                  ? 'rounded-br-sm bg-primary text-primary-foreground'
                  : 'rounded-bl-sm border bg-card'
              )}
            >
              {message.content}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className='flex items-end gap-2'>
            <CrumbotLogo className='size-8' />
            <div className='flex items-center gap-2 rounded-2xl rounded-bl-sm border bg-card px-4 py-2.5 text-sm text-muted-foreground'>
              <Spinner />
              Crumbot está pensando la respuesta...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {errorMessage && (
        <p className='flex items-center gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive'>
          <IconAlertCircle className='size-4 shrink-0' />
          {errorMessage}
        </p>
      )}

      <MessageInput value={draft} onChange={setDraft} onSubmit={handleSend} isLoading={isLoading} />
    </section>
  );
}
