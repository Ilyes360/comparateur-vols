export function resolveForegroundAccess({ before, asked, askedFailed, after }) {
  if (before === 'granted') return { granted: true, justGranted: false };
  if (!askedFailed && asked === 'granted') return { granted: true, justGranted: true };
  return { granted: after === 'granted', justGranted: true };
}

export function shouldRetryPositionRead(justGranted) {
  return justGranted === true;
}

export function positionFailureMessage(message) {
  if (typeof message === 'string' && message.startsWith('La ')) return message;
  return 'La position est indisponible. Vous pouvez choisir l’aéroport à la main.';
}
