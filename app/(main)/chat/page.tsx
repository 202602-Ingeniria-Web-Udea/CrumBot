import { CrumbotLogo } from '@/components/crumbot-logo';
import { getCurrentUser } from '@/lib/auth';

// Temporal: el chat se construye en la siguiente etapa.
export default async function ChatPage() {
  const currentUser = await getCurrentUser();

  return (
    <div className='flex flex-1 flex-col items-center justify-center gap-3 text-center'>
      <CrumbotLogo className='size-14' />
      <h1 className='text-2xl font-semibold'>Hola, {currentUser?.fullName.split(' ')[0]}</h1>
      <p className='text-muted-foreground'>Pronto podrás conversar con Crumbot aquí.</p>
    </div>
  );
}
