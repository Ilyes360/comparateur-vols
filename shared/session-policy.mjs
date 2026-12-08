export const IDLE_MS = 3 * 60 * 1000;

export function shouldEndSessionOnLeave(state, held) {
  if (held) return false;
  return state === 'background';
}
