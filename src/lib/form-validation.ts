import { config, email, literal, maxLength, minLength, regex, strictObject, string, trim } from 'zod/mini';

// A mesma validação roda no navegador e no Worker sem usar avaliação dinâmica.
config({ jitless: true });
export const LEAD_ACTION = 'lead';
export const MAX_LEAD_BYTES = 16 * 1024;
const safeLine = (max: number) => string().check(trim(), minLength(2), maxLength(max), regex(/^[^\r\n\p{Cc}]+$/u));
export const leadSchema = strictObject({
  name: safeLine(100),
  email: email().check(maxLength(200), regex(/^[^\r\n\p{Cc}]+$/u)),
  company: safeLine(150),
  phone: string().check(trim(), maxLength(30), regex(/^(?:|[+\d][\d ().+-]{5,29})$/u)),
  message: string().check(trim(), maxLength(1200)),
  website: literal(''),
  privacyAcknowledged: literal(true),
  token: string().check(trim(), minLength(1), maxLength(2048)),
});
