import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';

// Protege todas las páginas de /admin; las API Routes lo validan por su cuenta.
export default async function AdminLayout({ children }: LayoutProps<'/admin'>) {
  const currentUser = await getCurrentUser();
  if (!currentUser) redirect('/login');
  if (currentUser.role !== 'ADMIN') redirect('/chat');

  return children;
}
