'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { IconFridge, IconMessageCircle, IconPlus } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';

type ChatMode = 'chat' | 'nevera';

const modeOptions = [
  {
    mode: 'chat',
    title: 'Chat libre',
    description: 'Recetas, técnicas, sustituciones y dudas de cocina.',
    icon: IconMessageCircle,
  },
  {
    mode: 'nevera',
    title: '¿Qué hay en mi nevera?',
    description: 'Dime qué ingredientes tienes y te propongo qué cocinar.',
    icon: IconFridge,
  },
] as const;

export function NewConversationDialog({ className }: { className?: string }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [loadingMode, setLoadingMode] = React.useState<ChatMode | null>(null);

  async function handleCreate(mode: ChatMode) {
    setLoadingMode(mode);
    try {
      const response = await fetch('/api/conversations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ mode }),
      });
      const data = await response.json();
      if (!response.ok) {
        toast.error(data.error ?? 'No fue posible crear la conversación.');
        return;
      }
      setOpen(false);
      router.push(`/chat/${data.conversation.id}`);
      router.refresh();
    } catch {
      toast.error('No fue posible conectar con el servidor.');
    } finally {
      setLoadingMode(null);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button type='button' className={className}>
            <IconPlus />
            Nueva conversación
          </Button>
        }
      />
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle>Nueva conversación</DialogTitle>
          <DialogDescription>Elige cómo quieres que te ayude Crumbot.</DialogDescription>
        </DialogHeader>
        <div className='grid gap-3'>
          {modeOptions.map((option) => (
            <button
              key={option.mode}
              type='button'
              onClick={() => handleCreate(option.mode)}
              disabled={loadingMode !== null}
              className='flex items-center gap-3 rounded-lg border bg-card p-4 text-left transition-colors hover:border-primary hover:bg-secondary disabled:opacity-60'
            >
              <span className='flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-primary'>
                {loadingMode === option.mode ? <Spinner /> : <option.icon className='size-5' />}
              </span>
              <span className='flex flex-col'>
                <span className='font-semibold'>{option.title}</span>
                <span className='text-sm text-muted-foreground'>{option.description}</span>
              </span>
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
