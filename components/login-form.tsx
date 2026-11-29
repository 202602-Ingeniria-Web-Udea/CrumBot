'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthSidePanel } from '@/components/auth-side-panel';
import { CrumbotLogo } from '@/components/crumbot-logo';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage('');
    setIsLoading(true);
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (!response.ok) {
        setErrorMessage(data.error ?? 'No fue posible iniciar sesión.');
        return;
      }
      router.push('/chat');
      router.refresh();
    } catch {
      setErrorMessage('No fue posible conectar con el servidor.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className='overflow-hidden p-0'>
      <CardContent className='grid p-0 md:grid-cols-2'>
        <form className='p-6 md:p-9' onSubmit={handleSubmit}>
          <FieldGroup>
            <div className='mb-2 flex flex-col items-center gap-3 text-center'>
              <CrumbotLogo className='md:hidden' />
              <h1 className='text-2xl font-semibold'>Bienvenido de nuevo</h1>
              <p className='text-balance text-muted-foreground'>Inicia sesión para seguir cocinando con Crumbot</p>
            </div>
            <Field>
              <FieldLabel htmlFor='email'>Correo electrónico</FieldLabel>
              <Input
                id='email'
                type='email'
                placeholder='nombre@correo.com'
                autoComplete='email'
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor='password'>Contraseña</FieldLabel>
              <Input
                id='password'
                type='password'
                autoComplete='current-password'
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </Field>
            {errorMessage && <FieldError>{errorMessage}</FieldError>}
            <Field>
              <Button type='submit' disabled={isLoading}>
                {isLoading && <Spinner />}
                {isLoading ? 'Ingresando...' : 'Iniciar sesión'}
              </Button>
              <FieldDescription className='text-center'>
                ¿No tienes cuenta? <Link href='/registro'>Regístrate</Link>
              </FieldDescription>
            </Field>
          </FieldGroup>
        </form>
        <AuthSidePanel />
      </CardContent>
    </Card>
  );
}
