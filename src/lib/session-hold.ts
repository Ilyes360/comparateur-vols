import { AppState } from 'react-native';

import { externalPageTimedOut, trackExternalPage } from '../../shared/session-policy.mjs';

let depth = 0;

export function holdSession() {
  depth += 1;
}

export function releaseSessionHold() {
  depth = Math.max(0, depth - 1);
}

export function sessionHeld() {
  return depth > 0;
}

export function releaseSessionHoldWhenActive() {
  if (AppState.currentState === 'active') {
    releaseSessionHold();
    return;
  }
  const subscription = AppState.addEventListener('change', (next) => {
    if (next !== 'active') return;
    subscription.remove();
    releaseSessionHold();
  });
}

export function releaseSessionHoldAfterExternalPage() {
  let settled = false;
  let sawLeave = false;

  const finish = () => {
    if (settled) return;
    settled = true;
    subscription.remove();
    clearTimeout(giveUp);
    setTimeout(() => releaseSessionHold(), 800);
  };

  const follow = (state: string) => {
    const step = trackExternalPage(sawLeave, state);
    sawLeave = step.sawLeave;
    if (step.release) finish();
  };

  const subscription = AppState.addEventListener('change', follow);
  follow(AppState.currentState ?? 'active');

  const giveUp = setTimeout(() => {
    if (externalPageTimedOut(sawLeave, AppState.currentState ?? 'active')) finish();
  }, 2500);
}
