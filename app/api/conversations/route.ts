import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(): Promise<NextResponse> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
  }

  // Se filtra por user_id porque el ADMIN puede leer las de todos.
  const { data, error } = await supabase
    .from('conversations')
    .select('id, title, mode, updated_at')
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false });
  if (error) {
    return NextResponse.json({ error: 'No fue posible cargar las conversaciones.' }, { status: 500 });
  }
  return NextResponse.json({ conversations: data }, { status: 200 });
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const { mode } = await request.json();
  if (mode !== 'chat' && mode !== 'nevera') {
    return NextResponse.json({ error: 'El modo de conversación no es válido.' }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
  }

  const { data, error } = await supabase
    .from('conversations')
    .insert({ user_id: user.id, mode })
    .select('id, title, mode, updated_at')
    .single();
  if (error) {
    return NextResponse.json({ error: 'No fue posible crear la conversación.' }, { status: 500 });
  }
  return NextResponse.json({ conversation: data }, { status: 201 });
}
