import { PageHeader } from '@/components/page-header';
import { AssistantForm } from '@/components/admin/assistant-form';
import { Card, CardContent } from '@/components/ui/card';
import { createClient } from '@/lib/supabase/server';

export default async function AssistantPage() {
  const supabase = await createClient();
  const { data: config } = await supabase
    .from('assistant_config')
    .select('system_prompt, model, temperature, max_history, updated_at')
    .eq('id', 1)
    .single();

  return (
    <div className='flex flex-col gap-6'>
      <PageHeader title='Asistente' description='Configura cómo piensa y responde Crumbot.' />
      {config ? (
        <Card>
          <CardContent className='flex flex-col gap-4'>
            <p className='text-xs text-muted-foreground'>
              Última actualización: {new Date(config.updated_at).toLocaleString('es-CO')}
            </p>
            <AssistantForm
              initialValues={{
                systemPrompt: config.system_prompt,
                model: config.model,
                temperature: Number(config.temperature),
                maxHistory: config.max_history,
              }}
            />
          </CardContent>
        </Card>
      ) : (
        <p className='text-muted-foreground'>No se encontró la configuración. Ejecuta el archivo supabase/schema.sql.</p>
      )}
    </div>
  );
}
