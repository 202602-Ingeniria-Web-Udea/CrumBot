import { IconFridge, IconMessageCircle, IconMessages, IconUsers } from '@tabler/icons-react';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { createClient } from '@/lib/supabase/server';

const DAYS_TO_SHOW = 7;

export default async function StatsPage() {
  const supabase = await createClient();
  const since = new Date();
  since.setDate(since.getDate() - (DAYS_TO_SHOW - 1));
  since.setHours(0, 0, 0, 0);

  // head: true solo cuenta las filas, sin traerlas.
  const [users, admins, conversations, fridgeConversations, questions, recentQuestions] = await Promise.all([
    supabase.from('profiles').select('*', { count: 'exact', head: true }),
    supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'ADMIN'),
    supabase.from('conversations').select('*', { count: 'exact', head: true }),
    supabase.from('conversations').select('*', { count: 'exact', head: true }).eq('mode', 'nevera'),
    supabase.from('messages').select('*', { count: 'exact', head: true }).eq('role', 'user'),
    supabase.from('messages').select('created_at').eq('role', 'user').gte('created_at', since.toISOString()),
  ]);

  const statCards = [
    { title: 'Usuarios', value: users.count ?? 0, detail: `${admins.count ?? 0} administradores`, icon: IconUsers },
    {
      title: 'Conversaciones',
      value: conversations.count ?? 0,
      detail: 'Creadas en total',
      icon: IconMessages,
    },
    {
      title: 'Modo nevera',
      value: fridgeConversations.count ?? 0,
      detail: 'Conversaciones con ingredientes',
      icon: IconFridge,
    },
    { title: 'Preguntas', value: questions.count ?? 0, detail: 'Enviadas a Crumbot', icon: IconMessageCircle },
  ];

  // Agrupa las preguntas de los últimos días por fecha.
  const questionsPerDay = Array.from({ length: DAYS_TO_SHOW }, (_, index) => {
    const day = new Date(since);
    day.setDate(since.getDate() + index);
    const total = (recentQuestions.data ?? []).filter(
      (message) => new Date(message.created_at).toDateString() === day.toDateString()
    ).length;
    return { label: day.toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric' }), total };
  });
  const maxPerDay = Math.max(1, ...questionsPerDay.map((day) => day.total));

  return (
    <div className='flex flex-col gap-6'>
      <PageHeader title='Estadísticas' description='Resumen general del uso de Crumbot.' />

      <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
        {statCards.map((stat) => (
          <Card key={stat.title}>
            <CardHeader>
              <CardDescription className='flex items-center gap-2'>
                <stat.icon className='size-4 text-primary' />
                {stat.title}
              </CardDescription>
              <CardTitle className='text-3xl'>{stat.value}</CardTitle>
            </CardHeader>
            <CardContent className='text-xs text-muted-foreground'>{stat.detail}</CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Preguntas de los últimos {DAYS_TO_SHOW} días</CardTitle>
          <CardDescription>Mensajes que los usuarios le enviaron al asistente cada día.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className='flex h-48 items-end gap-3'>
            {questionsPerDay.map((day) => (
              <div key={day.label} className='flex h-full flex-1 flex-col items-center justify-end gap-2'>
                <span className='text-xs font-semibold'>{day.total}</span>
                <div
                  className='w-full max-w-12 rounded-t-md bg-primary/80'
                  style={{ height: `${(day.total / maxPerDay) * 100}%`, minHeight: '4px' }}
                />
                <span className='text-xs text-muted-foreground capitalize'>{day.label}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
