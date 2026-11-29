import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function DELETE(
  _request: NextRequest,
  context: RouteContext<'/api/conversations/[id]'>
): Promise<NextResponse> {
  const { id } = await context.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
  }

  // Solo borra si la conversación es del usuario; los mensajes se borran en cascada.
  const { data, error } = await supabase
    .from('conversations')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)
    .select('id');
  if (error) {
    return NextResponse.json({ error: 'No fue posible eliminar la conversación.' }, { status: 500 });
  }
  if (data.length === 0) {
    return NextResponse.json({ error: 'La conversación no existe.' }, { status: 404 });
  }
  return NextResponse.json({ message: 'Conversación eliminada' }, { status: 200 });
}
