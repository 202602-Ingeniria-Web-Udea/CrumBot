import { cache } from 'react';
import { createClient } from '@/lib/supabase/server';

export type Role = 'ADMIN' | 'USER';

export type CurrentUser = {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  diet: string | null;
  allergies: string | null;
  skillLevel: string | null;
};

// Usuario con sesión iniciada y su perfil, o null. cache() evita repetir la consulta en la misma petición.
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, role, diet, allergies, skill_level')
    .eq('id', user.id)
    .single();
  if (!profile) return null;

  return {
    id: user.id,
    email: user.email ?? '',
    fullName: profile.full_name ?? user.email ?? 'Usuario',
    role: profile.role,
    diet: profile.diet,
    allergies: profile.allergies,
    skillLevel: profile.skill_level,
  };
});

// Para las API Routes de administración: devuelve el usuario solo si es ADMIN.
export async function getAdminUser(): Promise<CurrentUser | null> {
  const currentUser = await getCurrentUser();
  if (!currentUser || currentUser.role !== 'ADMIN') return null;
  return currentUser;
}
