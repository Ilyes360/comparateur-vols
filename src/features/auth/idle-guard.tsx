import { useEffect, useRef, type ReactNode } from 'react';
import { AppState, Platform, View } from 'react-native';

import { useAuth } from '@/features/auth/auth-context';
import { sessionHeld } from '@/lib/session-hold';
import { IDLE_MS, shouldEndSessionForIdle, shouldEndSessionOnLeave } from '../../../shared/session-policy.mjs';

export function IdleGuard({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const signedIn = auth.status === 'authenticated' || auth.status === 'unreachable';
  const logoutRef = useRef(auth.logout);
  logoutRef.current = auth.logout;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ending = useRef(false);

  function clearTimer() {
    if (!timer.current) return;
    clearTimeout(timer.current);
    timer.current = null;
  }

  function endSession() {
    if (ending.current || !shouldEndSessionForIdle(sessionHeld())) return;
    ending.current = true;
    clearTimer();
    void logoutRef.current();
  }

  function arm() {
    clearTimer();
    if (!signedIn || ending.current) return;
    timer.current = setTimeout(() => {
      if (!shouldEndSessionForIdle(sessionHeld())) {
        arm();
        return;
      }
      endSession();
    }, IDLE_MS);
  }

  useEffect(() => {
    if (!signedIn) {
      ending.current = false;
      clearTimer();
      return;
    }
    arm();
    const subscription = AppState.addEventListener('change', (next) => {
      if (shouldEndSessionOnLeave(next, sessionHeld())) {
        endSession();
        return;
      }
      if (next === 'active') arm();
    });
    const cleanups: Array<() => void> = [];
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const bump = () => arm();
      window.addEventListener('pointerdown', bump);
      window.addEventListener('keydown', bump);
      window.addEventListener('scroll', bump, true);
      cleanups.push(() => {
        window.removeEventListener('pointerdown', bump);
        window.removeEventListener('keydown', bump);
        window.removeEventListener('scroll', bump, true);
      });
    }
    return () => {
      subscription.remove();
      clearTimer();
      cleanups.forEach((cleanup) => cleanup());
    };
  }, [signedIn]);

  return (
    <View
      style={{ flex: 1 }}
      onStartShouldSetResponderCapture={() => {
        if (signedIn) arm();
        return false;
      }}>
      {children}
    </View>
  );
}
