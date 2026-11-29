export const dietOptions = [
  { value: 'ninguna', label: 'Sin restricciones' },
  { value: 'vegetariana', label: 'Vegetariana' },
  { value: 'vegana', label: 'Vegana' },
  { value: 'pescetariana', label: 'Pescetariana' },
  { value: 'sin gluten', label: 'Sin gluten' },
  { value: 'sin lactosa', label: 'Sin lactosa' },
];

export const skillLevelOptions = [
  { value: 'principiante', label: 'Principiante' },
  { value: 'intermedio', label: 'Intermedio' },
  { value: 'avanzado', label: 'Avanzado' },
];

type Preferences = {
  fullName: string;
  diet: string | null;
  allergies: string | null;
  skillLevel: string | null;
};

// Texto que se agrega al System Prompt para personalizar las respuestas.
export function buildPreferencesPrompt({ fullName, diet, allergies, skillLevel }: Preferences): string {
  const lines = [
    '# PERFIL DEL USUARIO',
    `- Nombre: ${fullName.split(' ')[0]}`,
    `- Nivel en la cocina: ${skillLevel ?? 'principiante'}`,
  ];
  if (diet && diet !== 'ninguna') {
    lines.push(`- Dieta: ${diet}. No propongas ingredientes que no cumplan esta dieta.`);
  }
  if (allergies) {
    lines.push(`- Alergias: ${allergies}. Nunca uses estos ingredientes y avisa si una receta suele llevarlos.`);
  }
  return lines.join('\n');
}
