import Link from 'next/link';
import { IconBook2, IconFridge, IconSalad } from '@tabler/icons-react';
import { CrumbotLogo } from '@/components/crumbot-logo';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

const features = [
  {
    icon: <IconBook2 />,
    title: 'Recetas y técnicas',
    description: 'Pídele una receta paso a paso o pregúntale cómo hacer un buen sofrito, un caramelo o un arroz suelto.',
  },
  {
    icon: <IconFridge />,
    title: '¿Qué hay en mi nevera?',
    description: 'Escribe los ingredientes que tienes y Crumbot te propone qué cocinar con ellos.',
  },
  {
    icon: <IconSalad />,
    title: 'Hecho a tu medida',
    description: 'Guarda tu dieta, alergias y nivel de cocina para que las respuestas se adapten a ti.',
  },
];

export default function Home() {
  return (
    <main className='flex min-h-svh flex-1 flex-col'>
      <header className='mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-10'>
        <div className='flex items-center gap-2'>
          <CrumbotLogo className='size-11' />
          <span className='font-heading text-xl font-semibold'>Crumbot</span>
        </div>
        <Button variant='ghost' nativeButton={false} render={<Link href='/login' />}>
          Iniciar sesión
        </Button>
      </header>

      <section className='mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-5 py-10 sm:px-10 lg:grid-cols-2'>
        <div className='flex flex-col items-start gap-5'>
          <p className='rounded-full bg-secondary px-3 py-1 text-xs font-semibold uppercase tracking-widest text-secondary-foreground'>
            Asistente de cocina con IA
          </p>
          <h1 className='font-heading text-5xl font-semibold leading-tight tracking-tight sm:text-6xl'>
            Cocina rico, <span className='text-primary'>sin complicarte.</span>
          </h1>
          <p className='max-w-md text-pretty text-lg leading-8 text-muted-foreground'>
            Crumbot resuelve tus dudas de cocina: recetas, técnicas, sustituciones y qué preparar con lo que tienes a
            mano.
          </p>
          <div className='flex flex-wrap gap-3'>
            <Button size='lg' className='px-7' nativeButton={false} render={<Link href='/registro' />}>
              Crear cuenta gratis
            </Button>
            <Button size='lg' variant='outline' className='px-7' nativeButton={false} render={<Link href='/login' />}>
              Ya tengo cuenta
            </Button>
          </div>
        </div>

        <div className='crumbs-pattern rounded-3xl border p-6 sm:p-8'>
          <div className='flex flex-col gap-3'>
            <div className='ml-auto max-w-[80%] rounded-2xl rounded-br-sm bg-primary px-4 py-3 text-sm text-primary-foreground'>
              Tengo arroz, huevos, cebolla y un tomate. ¿Qué hago?
            </div>
            <div className='flex max-w-[90%] gap-2'>
              <CrumbotLogo className='size-8' />
              <div className='rounded-2xl rounded-bl-sm border bg-card px-4 py-3 text-sm leading-6'>
                <p className='font-semibold'>Arroz con huevo criollo</p>
                <p className='text-muted-foreground'>
                  Sofríe la cebolla y el tomate, agrega el arroz cocido y termina con los huevos revueltos. Listo en 15
                  minutos.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className='mx-auto grid w-full max-w-6xl gap-4 px-5 pb-12 sm:px-10 md:grid-cols-3'>
        {features.map((feature) => (
          <Card key={feature.title}>
            <CardContent className='flex flex-col gap-2'>
              <div className='flex size-10 items-center justify-center rounded-lg bg-secondary text-primary [&_svg]:size-5'>
                {feature.icon}
              </div>
              <h2 className='text-lg font-semibold'>{feature.title}</h2>
              <p className='text-sm leading-6 text-muted-foreground'>{feature.description}</p>
            </CardContent>
          </Card>
        ))}
      </section>

      <footer className='border-t py-5 text-center text-xs text-muted-foreground'>
        © 2026 Crumbot · Proyecto integrador de Ingeniería Web, Universidad de Antioquia
      </footer>
    </main>
  );
}
