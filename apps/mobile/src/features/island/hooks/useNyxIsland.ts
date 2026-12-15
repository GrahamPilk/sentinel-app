import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';

import { colors } from '@/design-system';
import { usePreferences } from '@/features/preferences';

import { endIsland, frameUri, startIsland, updateIsland } from '../api/islandApi';
import { frameRate, islandLine, statusWord, type IslandState } from '../logic/island';

function islandProps(state: IslandState, line: string, frame: number) {
  return {
    status: statusWord(state),
    line: islandLine(line),
    planet: frameUri(frame),
    fg: colors.fg,
    accent: colors.nyx,
  };
}

/**
 * Keeps Nyx's Live Activity in step with talk mode: starts it when talk mode opens, steps the
 * planet through its frames (faster while she thinks), updates the status and her last line,
 * and ends it when you leave. While the app is in the background the planet holds still.
 */
export function useNyxIsland(state: IslandState, line: string, active: boolean) {
  const enabled = usePreferences((s) => s.liveActivity);
  const on = enabled && active;
  const started = useRef(false);
  const frame = useRef(0);

  useEffect(() => {
    if (!on) return;
    let cancelled = false;
    void startIsland(islandProps('idle', '', frame.current)).then((ok) => {
      if (!cancelled) started.current = ok;
    });
    return () => {
      cancelled = true;
      started.current = false;
      void endIsland();
    };
  }, [on]);

  // Push the status and line now, then keep turning the planet while the app is in front.
  useEffect(() => {
    if (!on) return;
    if (started.current) void updateIsland(islandProps(state, line, frame.current));
    const timer = setInterval(
      () => {
        if (!started.current || AppState.currentState !== 'active') return;
        frame.current += 1;
        void updateIsland(islandProps(state, line, frame.current));
      },
      1000 / frameRate(state),
    );
    return () => clearInterval(timer);
  }, [on, state, line]);
}
