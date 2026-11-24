import { validateEmail, validateRequired } from './validation';

export const USE_CASES = ['automation', 'assistant', 'integration', 'evaluation', 'other'] as const;
export const TEAM_SIZES = ['1-10', '11-50', '51-200', '200+'] as const;
export const STARTS = ['asap', 'month', 'quarter', 'exploring'] as const;

export interface PilotData {
  name: string;
  email: string;
  useCase: string;
  teamSize: string;
  start: string;
  note: string;
  /** Honeypot: hidden from humans, bots fill it. */
  website: string;
}

export interface PilotErrorMessages {
  nameRequired: string;
  emailRequired: string;
  emailInvalid: string;
  choiceRequired: string;
}

export function emptyPilot(): PilotData {
  return { name: '', email: '', useCase: '', teamSize: '', start: '', note: '', website: '' };
}

export function validatePilot(
  data: PilotData,
  msg: PilotErrorMessages
): Partial<Record<keyof PilotData, string>> {
  const errors: Partial<Record<keyof PilotData, string>> = {};
  if (!validateRequired(data.name)) errors.name = msg.nameRequired;
  if (!validateRequired(data.email)) errors.email = msg.emailRequired;
  else if (!validateEmail(data.email)) errors.email = msg.emailInvalid;
  if (!(USE_CASES as readonly string[]).includes(data.useCase)) errors.useCase = msg.choiceRequired;
  if (!(TEAM_SIZES as readonly string[]).includes(data.teamSize)) errors.teamSize = msg.choiceRequired;
  if (!(STARTS as readonly string[]).includes(data.start)) errors.start = msg.choiceRequired;
  return errors;
}

export function isHoneypotTripped(data: PilotData): boolean {
  return data.website.trim().length > 0;
}

export interface PilotLabels {
  heading: string;
  useCase: string;
  teamSize: string;
  start: string;
  note: string;
}

/** Human-readable body for the shared EmailJS `message` field. */
export function buildPilotMessage(
  productName: string,
  productId: string,
  data: PilotData,
  labels: PilotLabels
): string {
  const lines = [
    `${labels.heading}: ${productName} (${productId})`,
    `${labels.useCase}: ${data.useCase}`,
    `${labels.teamSize}: ${data.teamSize}`,
    `${labels.start}: ${data.start}`
  ];
  const note = data.note.trim();
  if (note) lines.push(`${labels.note}: ${note}`);
  return lines.join('\n');
}
