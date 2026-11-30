'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { assistantModels } from '@/lib/assistant-models';

type AssistantFormProps = {
  initialValues: {
    systemPrompt: string;
    model: string;
    temperature: number;
    maxHistory: number;
  };
};

export function AssistantForm({ initialValues }: AssistantFormProps) {
  const router = useRouter();
  const [systemPrompt, setSystemPrompt] = useState(initialValues.systemPrompt);
  const [model, setModel] = useState(initialValues.model);
  const [temperature, setTemperature] = useState(String(initialValues.temperature));
  const [maxHistory, setMaxHistory] = useState(String(initialValues.maxHistory));
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    try {
      const response = await fetch('/api/admin/assistant', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ systemPrompt, model, temperature, maxHistory }),
      });
      const data = await response.json();
      if (!response.ok) {
        toast.error(data.error ?? 'No fue posible guardar la configuración.');
        return;
      }
      toast.success('Configuración guardada. Los próximos mensajes ya la usan.');
      router.refresh();
    } catch {
      toast.error('No fue posible conectar con el servidor.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <FieldGroup>
        <div className='grid gap-6 sm:grid-cols-3'>
          <Field>
            <FieldLabel htmlFor='assistant-model'>Modelo</FieldLabel>
            <Select items={assistantModels} value={model} onValueChange={(value) => value && setModel(value)}>
              <SelectTrigger id='assistant-model' className='w-full'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {assistantModels.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel htmlFor='assistant-temperature'>Temperatura</FieldLabel>
            <Input
              id='assistant-temperature'
              type='number'
              min={0}
              max={2}
              step={0.1}
              value={temperature}
              onChange={(event) => setTemperature(event.target.value)}
              required
            />
            <FieldDescription>0 = respuestas exactas, 2 = más creativas.</FieldDescription>
          </Field>
          <Field>
            <FieldLabel htmlFor='assistant-history'>Mensajes de contexto</FieldLabel>
            <Input
              id='assistant-history'
              type='number'
              min={1}
              max={50}
              value={maxHistory}
              onChange={(event) => setMaxHistory(event.target.value)}
              required
            />
            <FieldDescription>Cuántos mensajes anteriores recuerda la IA.</FieldDescription>
          </Field>
        </div>
        <Field>
          <FieldLabel htmlFor='assistant-prompt'>System Prompt</FieldLabel>
          <Textarea
            id='assistant-prompt'
            value={systemPrompt}
            onChange={(event) => setSystemPrompt(event.target.value)}
            className='min-h-80 font-mono text-xs leading-relaxed'
            required
          />
          <FieldDescription>
            Define la identidad, el dominio, el comportamiento, los límites y el formato de Crumbot. Las preferencias de
            cada usuario y el modo nevera se agregan automáticamente al final.
          </FieldDescription>
        </Field>
        <div>
          <Button type='submit' disabled={isLoading}>
            {isLoading && <Spinner />}
            Guardar configuración
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
