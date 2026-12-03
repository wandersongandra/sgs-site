import { z } from 'zod';

export const LEAD_ACTION = 'lead';
export const MAX_LEAD_BYTES = 12 * 1024;
const safeLine = (max: number) => z.string().trim().min(2).max(max).regex(/^[^\r\n\p{Cc}]+$/u);
export const leadSchema = z.strictObject({
  name: safeLine(100),
  email: z.email().max(200),
  company: safeLine(150),
  phone: z.string().trim().max(30).regex(/^(?:|[+\d][\d ().+-]{5,29})$/u),
  message: z.string().trim().max(1200),
  website: z.literal(''),
  privacyAcknowledged: z.literal(true),
  token: z.string().trim().min(1).max(2048),
});
