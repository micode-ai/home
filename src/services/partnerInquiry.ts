import { validateEmail, validateRequired } from './validation';

export const PARTNER_MODELS = ['referral', 'whiteLabel', 'subcontract'] as const;
export const MODEL_CHOICES = [...PARTNER_MODELS, 'unsure'] as const;

export interface PartnerData {
  name: string;
  email: string;
  company: string;
  model: string;
  clientTypes: string;
  projectExample: string;
  /** Honeypot: hidden from humans, bots fill it. */
  website: string;
}

export interface PartnerErrorMessages {
  nameRequired: string;
  emailRequired: string;
  emailInvalid: string;
  required: string;
  choiceRequired: string;
}

export function emptyPartner(): PartnerData {
  return { name: '', email: '', company: '', model: '', clientTypes: '', projectExample: '', website: '' };
}

export function validatePartner(
  data: PartnerData,
  msg: PartnerErrorMessages
): Partial<Record<keyof PartnerData, string>> {
  const errors: Partial<Record<keyof PartnerData, string>> = {};
  if (!validateRequired(data.name)) errors.name = msg.nameRequired;
  if (!validateRequired(data.email)) errors.email = msg.emailRequired;
  else if (!validateEmail(data.email)) errors.email = msg.emailInvalid;
  if (!validateRequired(data.company)) errors.company = msg.required;
  if (!(MODEL_CHOICES as readonly string[]).includes(data.model)) errors.model = msg.choiceRequired;
  if (!validateRequired(data.clientTypes)) errors.clientTypes = msg.required;
  if (!validateRequired(data.projectExample)) errors.projectExample = msg.required;
  return errors;
}

export function isHoneypotTripped(data: PartnerData): boolean {
  return data.website.trim().length > 0;
}

export interface PartnerLabels {
  heading: string;
  company: string;
  model: string;
  clientTypes: string;
  projectExample: string;
}

/** Human-readable body for the shared EmailJS `message` field. */
export function buildPartnerMessage(data: PartnerData, labels: PartnerLabels): string {
  return [
    labels.heading,
    `${labels.company}: ${data.company.trim()}`,
    `${labels.model}: ${data.model}`,
    `${labels.clientTypes}: ${data.clientTypes.trim()}`,
    `${labels.projectExample}: ${data.projectExample.trim()}`
  ].join('\n');
}
