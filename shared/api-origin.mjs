export function ipv4FromUri(value) {
  const match = String(value ?? '').match(/(\d{1,3}(?:\.\d{1,3}){3})/);
  return match?.[1] ?? null;
}

export function resolveApiOrigin({ configured, platform, host }) {
  const cleaned = configured?.replace(/\/$/, '');
  const configuredIsLocal = cleaned != null && /\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(cleaned);
  if (cleaned && !(platform !== 'web' && configuredIsLocal)) return cleaned;
  if (platform === 'web') return 'http://localhost:8787';
  return host ? `http://${host}:8787` : 'http://localhost:8787';
}
