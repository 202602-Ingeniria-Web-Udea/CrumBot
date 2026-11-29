import { NextRequest, NextResponse } from 'next/server';
import { getAdminUser } from '@/lib/auth';
import { assistantModels } from '@/lib/assistant-models';
import { createClient } from '@/lib/supabase/server';

export async function PUT(request: NextRequest): Promise<NextResponse> {
  const adminUser = await getAdminUser();
  if (!adminUser) {
    return NextResponse.json({ error: 'No tienes permisos para esta acción.' }, { status: 403 });
  }

  const { systemPrompt, model, temperature, maxHistory } = await request.json();
  const prompt = typeof systemPrompt === 'string' ? systemPrompt.trim() : '';
  if (prompt.length < 50) {
    return NextResponse.json({ error: 'El System Prompt debe tener al menos 50 caracteres.' }, { status: 400 });
  }
  if (!assistantModels.some((option) => option.value === model)) {
    return NextResponse.json({ error: 'El modelo no es válido.' }, { status: 400 });
  }
  const temperatureValue = Number(temperature);
  if (Number.isNaN(temperatureValue) || temperatureValue < 0 || temperatureValue > 2) {
    return NextResponse.json({ error: 'La temperatura debe estar entre 0 y 2.' }, { status: 400 });
  }
  const historyValue = Number(maxHistory);
  if (!Number.isInteger(historyValue) || historyValue < 1 || historyValue > 50) {
    return NextResponse.json({ error: 'El historial debe ser un número entre 1 y 50.' }, { status: 400 });
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from('assistant_config')
    .update({
      system_prompt: prompt,
      model,
      temperature: temperatureValue,
      max_history: historyValue,
      updated_at: new Date().toISOString(),
      updated_by: adminUser.id,
    })
    .eq('id', 1);
  if (error) {
    return NextResponse.json({ error: 'No fue posible guardar la configuración.' }, { status: 500 });
  }
  return NextResponse.json({ message: 'Configuración guardada' }, { status: 200 });
}
