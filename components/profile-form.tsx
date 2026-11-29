'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { dietOptions, skillLevelOptions } from '@/lib/preferences';

type ProfileFormProps = {
  email: string;
  initialValues: {
    fullName: string;
    diet: string;
    allergies: string;
    skillLevel: string;
  };
};

export function ProfileForm({ email, initialValues }: ProfileFormProps) {
  const router = useRouter();
  const [fullName, setFullName] = useState(initialValues.fullName);
  const [diet, setDiet] = useState(initialValues.diet);
  const [allergies, setAllergies] = useState(initialValues.allergies);
  const [skillLevel, setSkillLevel] = useState(initialValues.skillLevel);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    try {
      const response = await fetch('/api/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ fullName, diet, allergies, skillLevel }),
      });
      const data = await response.json();
      if (!response.ok) {
        toast.error(data.error ?? 'No fue posible guardar el perfil.');
        return;
      }
      toast.success('Tus preferencias se guardaron. Crumbot ya las tiene en cuenta.');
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
        <div className='grid gap-6 sm:grid-cols-2'>
          <Field>
            <FieldLabel htmlFor='profile-name'>Nombre</FieldLabel>
            <Input id='profile-name' value={fullName} onChange={(event) => setFullName(event.target.value)} required />
          </Field>
          <Field>
            <FieldLabel htmlFor='profile-email'>Correo electrónico</FieldLabel>
            <Input id='profile-email' value={email} disabled />
          </Field>
          <Field>
            <FieldLabel htmlFor='profile-diet'>Dieta</FieldLabel>
            <Select items={dietOptions} value={diet} onValueChange={(value) => value && setDiet(value)}>
              <SelectTrigger id='profile-diet' className='w-full'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {dietOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel htmlFor='profile-skill'>Nivel en la cocina</FieldLabel>
            <Select
              items={skillLevelOptions}
              value={skillLevel}
              onValueChange={(value) => value && setSkillLevel(value)}
            >
              <SelectTrigger id='profile-skill' className='w-full'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {skillLevelOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
        </div>
        <Field>
          <FieldLabel htmlFor='profile-allergies'>Alergias o ingredientes que no comes</FieldLabel>
          <Input
            id='profile-allergies'
            value={allergies}
            onChange={(event) => setAllergies(event.target.value)}
            placeholder='Ej: maní, mariscos, cilantro'
            maxLength={200}
          />
          <FieldDescription>Sepáralos con comas. Crumbot los evitará en sus recetas.</FieldDescription>
        </Field>
        <div>
          <Button type='submit' disabled={isLoading}>
            {isLoading && <Spinner />}
            Guardar preferencias
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
