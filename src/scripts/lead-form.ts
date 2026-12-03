import { LEAD_ACTION, leadSchema } from '../lib/form-validation';

interface Widget {
  render(node: HTMLElement, options: {
    sitekey: string; action: string; size: 'flexible' | 'compact'; 'response-field': false;
    callback(token: string): void; 'expired-callback'(): void; 'error-callback'(): void;
  }): string;
  reset(id: string): void;
}
const challengeUrl = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

export function bootLeadForm() {
  const form = document.querySelector<HTMLFormElement>('form[data-lead-form]');
  const target = form?.querySelector<HTMLElement>('[data-turnstile-widget]');
  const status = form?.querySelector<HTMLElement>('[data-lead-status]');
  const button = form?.querySelector<HTMLButtonElement>('button[type=submit]');
  const sitekey = form?.dataset.turnstileSitekey;
  if (!form || !target || !status || !button || !sitekey) return;
  let token = '';
  let widgetId: string | undefined;
  let busy = false;
  let accepted = false;
  let tried = false;
  const api = () => (window as Window & { turnstile?: Widget }).turnstile;
  const inform = (message: string) => { status.textContent = message; };
  const disable = () => { button.disabled = !token || busy || accepted; };
  const available = (value: string) => { token = value; disable(); };
  const script = document.createElement('script');
  script.src = challengeUrl;
  script.async = true;
  const startup = window.setTimeout(() => inform('A verificação demorou. Tente recarregar ou use um canal alternativo.'), 12000);
  script.onerror = () => { window.clearTimeout(startup); inform('Não foi possível carregar a verificação. Use WhatsApp ou e-mail.'); };
  script.onload = () => {
    window.clearTimeout(startup);
    try {
      widgetId = api()?.render(target, {
        sitekey, action: LEAD_ACTION, size: target.clientWidth < 300 ? 'compact' : 'flexible', 'response-field': false,
        callback(value) { available(value); if (!busy && !accepted) inform(tried ? 'Verificação renovada. Você pode tentar enviar de novo.' : 'Verificação concluída.'); },
        'expired-callback'() { available(''); if (!busy && !accepted) inform('A verificação expirou. Aguarde a renovação ou use outro canal.'); },
        'error-callback'() { available(''); if (!busy && !accepted) inform('A verificação não está disponível. Use WhatsApp ou e-mail.'); },
      });
      if (!widgetId) inform('Não foi possível iniciar a verificação. Use WhatsApp ou e-mail.');
    } catch { inform('Não foi possível iniciar a verificação. Use WhatsApp ou e-mail.'); }
  };
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (busy || accepted || !token) return;
    const fields = new FormData(form);
    const parsed = leadSchema.safeParse({
      name: fields.get('name'), email: fields.get('email'), company: fields.get('company'),
      phone: fields.get('phone'), message: fields.get('message'), website: fields.get('website'),
      privacyAcknowledged: fields.get('privacyAcknowledged') === 'on', token,
    });
    if (!parsed.success) {
      const labels = { name: 'Nome', company: 'Empresa', email: 'E-mail', phone: 'Telefone', message: 'Mensagem' };
      const field = parsed.error.issues[0]?.path[0] as keyof typeof labels;
      inform(labels[field] ? `Revise o campo ${labels[field]}.` : 'Confira os dados do formulário.');
      if (labels[field]) form.querySelector<HTMLElement>(`[name="${field}"]`)?.focus();
      return;
    }
    busy = true;
    tried = true;
    disable();
    form.setAttribute('aria-busy', 'true');
    inform('Enviando seu pedido…');
    try {
      const response = await fetch('/api/lead', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data), signal: AbortSignal.timeout(18000),
      });
      const result = await response.json() as { ok?: boolean; code?: string };
      if (response.ok && result.ok === true && result.code === 'accepted') {
        accepted = true;
        form.reset();
        inform('Seu pedido foi aceito para encaminhamento. A equipe responderá pelo contato informado.');
      } else if (result.code === 'challenge') {
        inform('A verificação expirou ou não foi aceita. Tente de novo ou use outro canal.');
      } else inform('Não foi possível confirmar o envio. Tente novamente ou fale por WhatsApp ou e-mail.');
    } catch {
      inform('Não foi possível confirmar o envio. Tente novamente ou fale por WhatsApp ou e-mail.');
    } finally {
      busy = false;
      form.removeAttribute('aria-busy');
      available('');
      if (widgetId && !accepted) {
        try { api()?.reset(widgetId); } catch { /* canal alternativo permanece acessível */ }
      }
    }
  });
  document.head.append(script);
}
