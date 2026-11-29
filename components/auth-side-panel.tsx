import { CrumbotLogo } from '@/components/crumbot-logo';

// Panel decorativo de la derecha en login y registro. Se oculta en el celular.
export function AuthSidePanel() {
  return (
    <div className='crumbs-pattern relative hidden flex-col items-center justify-center gap-3 p-8 text-center md:flex'>
      <CrumbotLogo className='size-28' />
      <span className='font-heading text-2xl font-semibold'>Crumbot</span>
      <span className='max-w-56 text-sm text-muted-foreground'>Tu asistente de cocina, siempre listo para ayudarte.</span>
    </div>
  );
}
