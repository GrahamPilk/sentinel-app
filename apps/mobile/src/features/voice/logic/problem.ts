/** Why one of Nyx's voices can't speak, in words you can act on. */
export class VoiceProblem extends Error {
  constructor(
    message: string,
    /** Asking again won't help until something changes. */
    readonly lasting: boolean,
  ) {
    super(message);
    this.name = 'VoiceProblem';
  }
}
