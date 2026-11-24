import { describe, it, expect } from 'vitest';
import { emptyPilot, validatePilot, isHoneypotTripped, buildPilotMessage } from './pilotRequest';

const msg = { nameRequired: 'n', emailRequired: 'e', emailInvalid: 'ei', choiceRequired: 'c' };
const valid = { ...emptyPilot(), name: 'A', email: 'a@b.pl', useCase: 'automation', teamSize: '1-10', start: 'asap' };

describe('pilotRequest', () => {
  it('requires all structured fields', () => {
    expect(Object.keys(validatePilot(emptyPilot(), msg)).sort()).toEqual(['email', 'name', 'start', 'teamSize', 'useCase']);
  });
  it('accepts valid data without a note', () => {
    expect(validatePilot(valid, msg)).toEqual({});
  });
  it('rejects invalid email and unknown option', () => {
    const e = validatePilot({ ...valid, email: 'x', teamSize: 'huge' }, msg);
    expect(e.email).toBe('ei');
    expect(e.teamSize).toBe('c');
  });
  it('detects honeypot', () => {
    expect(isHoneypotTripped(valid)).toBe(false);
    expect(isHoneypotTripped({ ...valid, website: 'http://spam' })).toBe(true);
  });
  it('builds message with product id and optional note', () => {
    const labels = { heading: 'Pilot', useCase: 'Use', teamSize: 'Team', start: 'Start', note: 'Note' };
    expect(buildPilotMessage('X', 'x-id', valid, labels)).toContain('Pilot: X (x-id)');
    expect(buildPilotMessage('X', 'x-id', valid, labels)).not.toContain('Note');
    expect(buildPilotMessage('X', 'x-id', { ...valid, note: 'hi' }, labels)).toContain('Note: hi');
  });
});
