export function welcomeMessage(name) {
  const trimmed = String(name ?? '').trim();
  if (!trimmed) return 'Bienvenue';
  return `Bienvenue, ${trimmed}`;
}
