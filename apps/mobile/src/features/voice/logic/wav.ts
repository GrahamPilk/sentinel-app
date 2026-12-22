/** Wraps speech samples (-1 to 1, one channel) in a 16-bit WAV file the iPhone can play. */
export function toWav(parts: readonly Float32Array[], sampleRate: number): Uint8Array {
  const count = parts.reduce((n, p) => n + p.length, 0);
  const wav = new DataView(new ArrayBuffer(44 + count * 2));
  const tag = (at: number, text: string) =>
    [...text].forEach((c, i) => wav.setUint8(at + i, c.charCodeAt(0)));
  tag(0, 'RIFF');
  wav.setUint32(4, 36 + count * 2, true);
  tag(8, 'WAVEfmt ');
  wav.setUint32(16, 16, true); // the length of this section
  wav.setUint16(20, 1, true); // plain samples
  wav.setUint16(22, 1, true); // one channel
  wav.setUint32(24, sampleRate, true);
  wav.setUint32(28, sampleRate * 2, true); // bytes a second
  wav.setUint16(32, 2, true); // bytes a sample
  wav.setUint16(34, 16, true); // bits a sample
  tag(36, 'data');
  wav.setUint32(40, count * 2, true);
  let at = 44;
  for (const part of parts) {
    for (const sample of part) {
      wav.setInt16(at, Math.round(Math.max(-1, Math.min(1, sample)) * 32767), true);
      at += 2;
    }
  }
  return new Uint8Array(wav.buffer);
}
