export const PERMISSION_POLLS = 4;
export const POSITION_READS = 3;

export function permissionAfterPrompt({ asked, askedFailed, after, poll }) {
  if (!askedFailed && asked === 'granted') {
    return { granted: true, justGranted: true, pollAgain: false };
  }
  if (after === 'granted') return { granted: true, justGranted: true, pollAgain: false };
  return { granted: false, justGranted: true, pollAgain: poll < PERMISSION_POLLS };
}

export function shouldRetryPositionRead(failedAttempts) {
  return failedAttempts < POSITION_READS;
}

export function positionFailureMessage(message) {
  if (typeof message === 'string' && message.startsWith('La ')) return message;
  return 'La position est indisponible. Vous pouvez choisir l’aéroport à la main.';
}
