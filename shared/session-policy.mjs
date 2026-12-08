export const IDLE_MS = 3 * 60 * 1000;

export function shouldEndSessionOnLeave(state, held) {
  if (held) return false;
  return state === 'background';
}

export function shouldEndSessionForIdle(held) {
  return !held;
}

export function trackExternalPage(sawLeave, state) {
  const left = sawLeave || state === 'background' || state === 'inactive';
  return { sawLeave: left, release: left && state === 'active' };
}

export function externalPageTimedOut(sawLeave, state) {
  return !sawLeave && state === 'active';
}
