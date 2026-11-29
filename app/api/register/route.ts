import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest): Promise<NextResponse> {
  const { fullName, email, password } = await request.json();
  if (!fullName?.trim() || !email || !password) {
    return NextResponse.json({ error: 'Todos los campos son obligatorios.' }, { status: 400 });
  }
  if (password.length < 6) {
    return NextResponse.json({ error: 'La contraseña debe tener al menos 6 caracteres.' }, { status: 400 });
  }

  const supabase = await createClient();
  // full_name viaja en los metadatos y el trigger handle_new_user lo copia al perfil.
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName.trim() } },
  });
  if (error) {
    const message = error.code === 'user_already_exists' ? 'Ya existe una cuenta con ese correo.' : error.message;
    return NextResponse.json({ error: message }, { status: 400 });
  }
  // Sin sesión significa que Supabase pide confirmar el correo.
  if (!data.session) {
    return NextResponse.json({ error: 'Revisa tu correo para confirmar la cuenta.' }, { status: 400 });
  }
  return NextResponse.json({ message: 'Cuenta creada' }, { status: 201 });
}
