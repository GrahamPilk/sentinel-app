import { requireOptionalNativeModule } from 'expo';
import { useEffect, useRef, useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { Button, colors, radii, spacing, Text } from '@/design-system';

import { readVoiceCode, type VoiceCode } from '../logic/voiceCode';

type CameraPackage = typeof import('expo-camera');

/** Builds made before this feature lack the camera module; requiring it there would crash. */
function loadCamera(): CameraPackage | null {
  if (!requireOptionalNativeModule('ExpoCamera')) return null;
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require('expo-camera') as CameraPackage;
}

type Access = 'asking' | 'ready' | 'denied' | 'needs_build';

const TEXT: Record<Exclude<Access, 'asking' | 'ready'>, string> = {
  denied: 'Sentinel needs the camera to read the code. Turn it on in Settings.',
  needs_build: 'Scanning needs a newer build of the app. You can type the key instead.',
};

type Props = { onCode: (code: VoiceCode) => void; onCancel: () => void };

/** The camera, looking only for the voice code Sentinel Code shows. */
export function CodeScanner({ onCode, onCancel }: Props) {
  const [camera] = useState(loadCamera);
  const [access, setAccess] = useState<Access>(camera ? 'asking' : 'needs_build');
  const [problem, setProblem] = useState<string | null>(null);
  // The camera reports the same code many times a second.
  const last = useRef('');

  useEffect(() => {
    if (!camera) return;
    let open = true;
    void camera.Camera.requestCameraPermissionsAsync().then(
      (p) => open && setAccess(p.granted ? 'ready' : 'denied'),
      () => open && setAccess('denied'),
    );
    return () => {
      open = false;
    };
  }, [camera]);

  const scanned = ({ data }: { data: string }) => {
    if (data === last.current) return;
    last.current = data;
    const read = readVoiceCode(data);
    if (read.ok) onCode(read.code);
    else setProblem(read.reason);
  };

  return (
    <View style={styles.wrap}>
      {camera && access === 'ready' ? (
        <View style={styles.frame} accessibilityLabel="Camera, looking for the code">
          <camera.CameraView
            style={StyleSheet.absoluteFill}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={scanned}
          />
        </View>
      ) : null}
      {access === 'denied' || access === 'needs_build' ? (
        <Text tone="secondary">{TEXT[access]}</Text>
      ) : (
        <Text tone="secondary">
          On your computer, open Sentinel Code, then Settings, then Nyx. Under Your ElevenLabs voice
          press Use on my phone, and point the camera at the code.
        </Text>
      )}
      {problem ? <Text tone="danger">{problem}</Text> : null}
      {access === 'denied' ? (
        <Button
          label="Open Settings"
          variant="secondary"
          onPress={() => void Linking.openSettings()}
        />
      ) : null}
      <Button label="Cancel" variant="ghost" onPress={onCancel} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md },
  frame: {
    aspectRatio: 1,
    overflow: 'hidden',
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panel,
  },
});
