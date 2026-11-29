'use client';

import * as React from 'react';
import Link from 'next/link';
import { IconChartBar, IconMessageCircle, IconSettings, IconUser, IconUsers } from '@tabler/icons-react';
import { CrumbotLogo } from '@/components/crumbot-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from '@/components/ui/sidebar';
import type { Role } from '@/lib/auth';

type SidebarUser = {
  name: string;
  email: string;
  role: Role;
};

const userLinks = [
  { title: 'Chat', url: '/chat', icon: <IconMessageCircle /> },
  { title: 'Mi perfil', url: '/perfil', icon: <IconUser /> },
];

const adminLinks = [
  { title: 'Estadísticas', url: '/admin/estadisticas', icon: <IconChartBar /> },
  { title: 'Usuarios', url: '/admin/usuarios', icon: <IconUsers /> },
  { title: 'Asistente', url: '/admin/asistente', icon: <IconSettings /> },
];

export function AppSidebar({ user, ...props }: React.ComponentProps<typeof Sidebar> & { user: SidebarUser }) {
  return (
    <Sidebar collapsible='icon' {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size='lg' render={<Link href='/chat' />}>
              <CrumbotLogo className='size-9' />
              <div className='grid flex-1 text-left text-sm leading-tight'>
                <span className='truncate font-semibold'>Crumbot</span>
                <span className='truncate text-xs opacity-70'>Asistente de cocina</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain label='Cocina' items={userLinks} />
        {/* Solo se muestra al ADMIN; las páginas también lo validan en el servidor. */}
        {user.role === 'ADMIN' && <NavMain label='Administración' items={adminLinks} />}
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
