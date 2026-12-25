import { describe, it, expect } from 'vitest';
import { emptyPartner, validatePartner, isHoneypotTripped, buildPartnerMessage } from './partnerInquiry';

const msg = { nameRequired: 'n', emailRequired: 'e', emailInvalid: 'ei', required: 'r', choiceRequired: 'c' };
const valid = {
  ...emptyPartner(), name: 'A', email: 'a@b.pl', company: 'Studio', model: 'referral',
  clientTypes: 'retail', projectExample: 'support bot'
};

describe('partnerInquiry', () => {
  it('requires every visible field', () => {
    expect(Object.keys(validatePartner(emptyPartner(), msg)).sort())
      .toEqual(['clientTypes', 'company', 'email', 'model', 'name', 'projectExample']);
  });
  it('accepts valid data and rejects bad email or unknown model', () => {
    expect(validatePartner(valid, msg)).toEqual({});
    const e = validatePartner({ ...valid, email: 'x', model: 'other' }, msg);
    expect(e.email).toBe('ei');
    expect(e.model).toBe('c');
  });
  it('detects honeypot', () => {
    expect(isHoneypotTripped(valid)).toBe(false);
    expect(isHoneypotTripped({ ...valid, website: 'spam' })).toBe(true);
  });
  it('builds the message from all partner fields', () => {
    const labels = { heading: 'Partner', company: 'Co', model: 'Model', clientTypes: 'Clients', projectExample: 'Example' };
    expect(buildPartnerMessage(valid, labels)).toBe('Partner\nCo: Studio\nModel: referral\nClients: retail\nExample: support bot');
  });
});
