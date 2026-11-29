import { NextRequest, NextResponse } from 'next/server';
import { getAdminUser } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

export async function PATCH(
  request: NextRequest,
  context: RouteContext<'/api/admin/users/[id]'>
): Promise<NextResponse> {
  const adminUser = await getAdminUser();
  if (!adminUser) {
    return NextResponse.json({ error: 'No tienes permisos para esta acción.' }, { status: 403 });
  }

  const { id } = await context.params;
  const { role } = await request.json();
  if (role !== 'ADMIN' && role !== 'USER') {
    return NextResponse.json({ error: 'El rol no es válido.' }, { status: 400 });
  }
  // Evita que el ADMIN se quite el rol y se quede sin acceso al panel.
  if (id === adminUser.id) {
    return NextResponse.json({ error: 'No puedes cambiar tu propio rol.' }, { status: 400 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase.from('profiles').update({ role }).eq('id', id).select('id');
  if (error) {
    return NextResponse.json({ error: 'No fue posible cambiar el rol.' }, { status: 500 });
  }
  if (data.length === 0) {
    return NextResponse.json({ error: 'El usuario no existe.' }, { status: 404 });
  }
  return NextResponse.json({ message: 'Rol actualizado' }, { status: 200 });
}

export async function DELETE(
  _request: NextRequest,
  context: RouteContext<'/api/admin/users/[id]'>
): Promise<NextResponse> {
  const adminUser = await getAdminUser();
  if (!adminUser) {
    return NextResponse.json({ error: 'No tienes permisos para esta acción.' }, { status: 403 });
  }

  const { id } = await context.params;
  if (id === adminUser.id) {
    return NextResponse.json({ error: 'No puedes eliminar tu propia cuenta.' }, { status: 400 });
  }

  // Borrar en Auth necesita la clave secreta; el perfil y sus chats se borran en cascada.
  const supabaseAdmin = createAdminClient();
  const { error } = await supabaseAdmin.auth.admin.deleteUser(id);
  if (error) {
    return NextResponse.json({ error: 'No fue posible eliminar el usuario.' }, { status: 500 });
  }
  return NextResponse.json({ message: 'Usuario eliminado' }, { status: 200 });
}
