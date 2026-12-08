import { AppState } from 'react-native';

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
  let sawLeave = AppState.currentState === 'background' || AppState.currentState === 'inactive';

  const finish = () => {
    if (settled) return;
    settled = true;
    subscription.remove();
    clearTimeout(giveUp);
    setTimeout(() => releaseSessionHold(), 800);
  };

  const subscription = AppState.addEventListener('change', (next) => {
    if (next === 'background' || next === 'inactive') sawLeave = true;
    if (sawLeave && next === 'active') finish();
  });

  const giveUp = setTimeout(() => {
    if (!sawLeave && AppState.currentState === 'active') finish();
  }, 2500);
}
