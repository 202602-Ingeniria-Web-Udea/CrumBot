import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest): Promise<NextResponse> {
  const { email, password } = await request.json();
  if (!email || !password) {
    return NextResponse.json({ error: 'El correo y la contraseña son obligatorios.' }, { status: 400 });
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    return NextResponse.json({ error: 'Correo o contraseña incorrectos.' }, { status: 401 });
  }
  return NextResponse.json({ message: 'Sesión iniciada' }, { status: 200 });
}
