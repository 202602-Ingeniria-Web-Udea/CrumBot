import { NextRequest, NextResponse } from 'next/server';
import { dietOptions, skillLevelOptions } from '@/lib/preferences';
import { createClient } from '@/lib/supabase/server';

export async function PATCH(request: NextRequest): Promise<NextResponse> {
  const { fullName, diet, allergies, skillLevel } = await request.json();

  const name = typeof fullName === 'string' ? fullName.trim() : '';
  if (!name) {
    return NextResponse.json({ error: 'El nombre es obligatorio.' }, { status: 400 });
  }
  if (!dietOptions.some((option) => option.value === diet)) {
    return NextResponse.json({ error: 'La dieta no es válida.' }, { status: 400 });
  }
  if (!skillLevelOptions.some((option) => option.value === skillLevel)) {
    return NextResponse.json({ error: 'El nivel no es válido.' }, { status: 400 });
  }
  const allergiesText = typeof allergies === 'string' ? allergies.trim().slice(0, 200) : '';

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
  }

  // El rol no se envía aquí; además un trigger impide que un USER lo cambie.
  const { error } = await supabase
    .from('profiles')
    .update({
      full_name: name,
      diet,
      allergies: allergiesText || null,
      skill_level: skillLevel,
    })
    .eq('id', user.id);
  if (error) {
    return NextResponse.json({ error: 'No fue posible guardar el perfil.' }, { status: 500 });
  }
  return NextResponse.json({ message: 'Perfil actualizado' }, { status: 200 });
}
