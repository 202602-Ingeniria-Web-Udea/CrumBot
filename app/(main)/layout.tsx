import { redirect } from 'next/navigation';
import { AppSidebar } from '@/components/app-sidebar';
import { Separator } from '@/components/ui/separator';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { Toaster } from '@/components/ui/sonner';
import { getCurrentUser } from '@/lib/auth';

export default async function MainLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    redirect('/login');
  }

  const sidebarUser = {
    name: currentUser.fullName,
    email: currentUser.email,
    role: currentUser.role,
  };

  return (
    <SidebarProvider>
      <AppSidebar user={sidebarUser} />
      <SidebarInset className='min-w-0'>
        <header className='flex h-14 shrink-0 items-center gap-2 border-b px-4'>
          <SidebarTrigger className='-ml-1' />
          <Separator orientation='vertical' className='mr-2 data-[orientation=vertical]:h-4' />
          <span className='text-sm text-muted-foreground'>Crumbot · Asistente de cocina</span>
        </header>
        <div className='flex min-w-0 flex-1 flex-col gap-4 p-4'>
          {children}
          <Toaster richColors position='top-right' />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
