import { PageHeader } from '@/components/page-header';
import { UsersTable, type UserRow } from '@/components/admin/users-table';
import { Card, CardContent } from '@/components/ui/card';
import { getCurrentUser } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';

export default async function UsersPage() {
  const currentUser = await getCurrentUser();
  const supabase = await createClient();

  // conversations(count) trae cuántas conversaciones tiene cada usuario.
  const { data } = await supabase
    .from('profiles')
    .select('id, full_name, email, role, created_at, conversations(count)')
    .order('created_at', { ascending: true });

  const users: UserRow[] = (data ?? []).map((profile) => ({
    id: profile.id,
    fullName: profile.full_name ?? profile.email,
    email: profile.email,
    role: profile.role,
    conversationCount: profile.conversations[0]?.count ?? 0,
    createdAt: profile.created_at,
  }));

  return (
    <div className='flex flex-col gap-6'>
      <PageHeader title='Usuarios' description='Personas registradas en Crumbot y su rol.' />
      <Card>
        <CardContent>
          <UsersTable users={users} currentUserId={currentUser?.id ?? ''} />
        </CardContent>
      </Card>
    </div>
  );
}
