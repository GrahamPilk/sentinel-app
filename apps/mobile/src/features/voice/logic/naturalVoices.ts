import { VoiceProblem } from './problem';

/** Kokoro's US English voices, which all come in one download. Heart is the desktop Nyx's. */
export const NATURAL_VOICES = [
  { value: 'af_heart', label: 'Heart', detail: 'Female' },
  { value: 'af_river', label: 'River', detail: 'Female' },
  { value: 'af_sarah', label: 'Sarah', detail: 'Female' },
  { value: 'am_adam', label: 'Adam', detail: 'Male' },
  { value: 'am_michael', label: 'Michael', detail: 'Male' },
  { value: 'am_santa', label: 'Santa', detail: 'Male' },
] as const;
export type NaturalVoice = (typeof NATURAL_VOICES)[number]['value'];
export const DEFAULT_NATURAL: NaturalVoice = 'af_heart';

export const DOWNLOAD_SIZE = '360 MB';
/** The download, plus what Core ML keeps to run it, with room to spare. */
export const SPACE_NEEDED = 1_000_000_000;

const SAYS = {
  build: 'The natural voice needs a newer build of Sentinel.',
  space: 'The natural voice needs 1 GB free while it sets up.',
  missing: 'The natural voice has to be downloaded again.',
  closed:
    'Sentinel closed while the natural voice was on. This iPhone may be short on memory for it.',
  start: 'This iPhone couldn’t start the natural voice.',
} as const;

export class NaturalProblem extends VoiceProblem {
  constructor(readonly why: keyof typeof SAYS) {
    super(SAYS[why], true);
    this.name = 'NaturalProblem';
  }
}
