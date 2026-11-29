import { redirect } from 'next/navigation';
import { PageHeader } from '@/components/page-header';
import { ProfileForm } from '@/components/profile-form';
import { Card, CardContent } from '@/components/ui/card';
import { getCurrentUser } from '@/lib/auth';

export default async function ProfilePage() {
  const currentUser = await getCurrentUser();
  if (!currentUser) redirect('/login');

  return (
    <div className='flex flex-col gap-6'>
      <PageHeader
        title='Mi perfil'
        description='Cuéntale a Crumbot cómo comes y cuánto sabes de cocina para que adapte sus respuestas.'
      />
      <Card className='max-w-3xl'>
        <CardContent>
          <ProfileForm
            email={currentUser.email}
            initialValues={{
              fullName: currentUser.fullName,
              diet: currentUser.diet ?? 'ninguna',
              allergies: currentUser.allergies ?? '',
              skillLevel: currentUser.skillLevel ?? 'principiante',
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
