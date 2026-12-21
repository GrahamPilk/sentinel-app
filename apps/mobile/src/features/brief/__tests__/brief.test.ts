import { briefPrompt, DEFAULT_BRIEF_PROMPT, shiftTime } from '../logic/brief';

describe('morning brief', () => {
  it('moves the time in steps and wraps round midnight', () => {
    expect(shiftTime(7, 30, 15)).toEqual({ hour: 7, minute: 45 });
    expect(shiftTime(23, 50, 15)).toEqual({ hour: 0, minute: 5 });
    expect(shiftTime(0, 0, -15)).toEqual({ hour: 23, minute: 45 });
  });

  it('asks your own prompt, or the standard brief when blank', () => {
    expect(briefPrompt({ prompt: '  Just my calendar  ' })).toBe('Just my calendar');
    expect(briefPrompt({ prompt: '   ' })).toBe(DEFAULT_BRIEF_PROMPT);
  });

  it('caps a very long prompt', () => {
    expect(briefPrompt({ prompt: 'x'.repeat(5000) })).toHaveLength(600);
  });
});
