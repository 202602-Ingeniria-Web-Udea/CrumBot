'use client';

import { IconSend } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';

type MessageInputProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
};

export function MessageInput({ value, onChange, onSubmit, isLoading }: MessageInputProps) {
  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    // Enter envía y Shift + Enter hace un salto de línea.
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      onSubmit();
    }
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      className='flex items-end gap-2 rounded-lg border bg-card p-2 shadow-xs'
    >
      <Textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder='Pregúntale a Crumbot por una receta, técnica o ingrediente...'
        maxLength={2000}
        rows={1}
        disabled={isLoading}
        className='max-h-40 min-h-10 resize-none border-0 shadow-none focus-visible:ring-0'
      />
      <Button type='submit' size='icon' disabled={isLoading || !value.trim()} aria-label='Enviar pregunta'>
        {isLoading ? <Spinner /> : <IconSend />}
      </Button>
    </form>
  );
}
