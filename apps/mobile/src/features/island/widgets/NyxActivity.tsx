import { HStack, Image, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import {
  font,
  foregroundStyle,
  frame,
  lineLimit,
  padding,
  resizable,
} from '@expo/ui/swift-ui/modifiers';
import { createLiveActivity } from 'expo-widgets';

import type { IslandProps } from '../logic/island';

/**
 * Nyx on the Lock Screen and in the Dynamic Island while you talk to her: the planet turns
 * (the app steps it through frames), with what she's doing and her last line.
 *
 * Runs as SwiftUI in the widget extension: no hooks, no values from outside this function.
 * Colours and the planet frame come in as props.
 */
export const NyxActivity = createLiveActivity<IslandProps>('NyxActivity', (props) => {
  'widget';
  const planet = (size: number) => (
    <Image
      uiImage={props.planet}
      modifiers={[resizable(), frame({ width: size * 1.6, height: size })]}
    />
  );
  const status = (
    <Text modifiers={[font({ size: 13, weight: 'medium' }), foregroundStyle(props.accent)]}>
      {props.status}
    </Text>
  );
  const line = (
    <Text modifiers={[font({ size: 14 }), foregroundStyle(props.fg), lineLimit(2)]}>
      {props.line}
    </Text>
  );
  return {
    banner: (
      <HStack spacing={12} modifiers={[padding({ all: 14 })]}>
        {planet(40)}
        <VStack alignment="leading" spacing={2}>
          <HStack>
            <Text modifiers={[font({ size: 15, weight: 'semibold' }), foregroundStyle(props.fg)]}>
              Nyx
            </Text>
            <Spacer />
            {status}
          </HStack>
          {line}
        </VStack>
      </HStack>
    ),
    compactLeading: planet(18),
    compactTrailing: status,
    minimal: planet(16),
    expandedLeading: planet(34),
    expandedTrailing: status,
    expandedBottom: line,
  };
});
