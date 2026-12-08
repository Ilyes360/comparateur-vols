export function welcomeMessage(name: string) {
  const trimmed = name.trim();
  if (!trimmed) return 'Bienvenue';
  return `Bienvenue, ${trimmed}`;
}
