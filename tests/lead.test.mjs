import test from 'node:test';
import assert from 'node:assert/strict';
import { onRequest } from '../functions/api/lead.ts';
import { MAX_LEAD_BYTES } from '../src/lib/form-validation.ts';

const origin = 'https://sgsseguranca.com.br';
const env = { LEAD_ALLOWED_ORIGINS: origin, TURNSTILE_SECRET_KEY: 'test-turnstile', RESEND_API_KEY: 'test-resend', LEAD_FROM_EMAIL: 'from@example.test', LEAD_TO_EMAIL: 'to@example.test' };
const lead = { name: 'Pessoa de teste', email: 'lead@example.test', company: 'Empresa de teste', phone: '', message: 'Fluxo de exemplo', website: '', privacyAcknowledged: true, token: 'test-token' };
const make = (options = {}) => {
  const { method = 'POST', claimed = origin, data = lead, type = 'application/json', target = origin } = options;
  return new Request(target+'/api/lead', {
    method, headers: { ...(claimed === null ? {} : { Origin: claimed }), 'Content-Type': type },
    ...(!['GET','OPTIONS'].includes(method) ? { body: typeof data === 'string' ? data : JSON.stringify(data) } : {}),
  });
};
const check = async (request, expected, bindings = env) => {
  const response = await onRequest({request, env:bindings});
  assert.equal(response.status,expected);
  assert.equal(response.headers.get('cache-control'),'no-store');
  assert.match(response.headers.get('x-robots-tag'),/noindex/);
  assert.equal(response.headers.get('Access-Control-Allow-Origin'),null);
  return response.json();
};
test('pedido válido verifica a origem do widget e encaminha texto simples',async t => {
  const calls = [];
  t.mock.method(globalThis,'fetch',async (url,init) => {
    calls.push([url,init]);
    return url.includes('siteverify')
      ? Response.json({success:true,action:'lead',hostname:'sgsseguranca.com.br'})
      : Response.json({id:'mock-email-id'});
  });
  assert.deepEqual(await check(make(),200),{ok:true,code:'accepted'});
  assert.equal(calls.length,2);
  assert.equal(calls[0][0],'https://challenges.cloudflare.com/turnstile/v0/siteverify');
  assert.equal(calls[0][1].body.get('response'),lead.token);
  assert.equal(calls[1][0],'https://api.resend.com/emails');
  const mail = JSON.parse(calls[1][1].body);
  assert.deepEqual(mail.to,['to@example.test']);
  assert.equal(mail.reply_to,lead.email);
  assert.equal('html' in mail,false);
  assert.equal(JSON.stringify(mail).includes(lead.token),false);
});
test('política de método, origem, tamanho, formato e consentimento não aciona serviços externos',async t => {
  const calls = t.mock.method(globalThis,'fetch',async () => { throw new Error('envio não autorizado neste teste'); });
  await check(make({method:'GET'}),405);
  await check(make({method:'OPTIONS'}),405);
  await check(make({claimed:null}),403);
  await check(make({claimed:'https://outro.example.test'}),403);
  await check(make({target:'https://preview.example.test'}),403);
  await check(make({type:'text/plain'}),415);
  await check(make({data:'a'.repeat(MAX_LEAD_BYTES+1)}),413);
  await check(make({data:'não é json'}),400);
  await check(make({data:{...lead,extra:true}}),400);
  await check(make({data:{...lead,website:'preenchido'}}),400);
  await check(make({data:{...lead,privacyAcknowledged:false}}),400);
  await check(make({data:{...lead,email:'incorreto'}}),400);
  await check(make({data:{...lead,message:'a'.repeat(1201)}}),400);
  await check(make({data:{...lead,token:''}}),400);
  await check(make(),503,{...env,RESEND_API_KEY:undefined});
  assert.equal(calls.mock.callCount(),0);
});
test('falhas na verificação não são tratadas como lead recebido',async t => {
  for (const verification of [
    {success:false,hostname:'sgsseguranca.com.br',action:'lead'},
    {success:true,hostname:'outro.example.test',action:'lead'},
    {success:true,hostname:'sgsseguranca.com.br',action:'outra'},
    null,
  ]) {
    const fn = t.mock.method(globalThis,'fetch',async () => Response.json(verification));
    assert.equal((await check(make(),422)).code,'challenge');
    assert.equal(fn.mock.callCount(),1);
    fn.mock.restore();
  }
});
test('erros e respostas ambíguas do Resend não viram sucesso',async t => {
  for (const delivery of [Response.json({error:'interno'},{status:502}),Response.json({})]) {
    let n = 0;
    const fn=t.mock.method(globalThis,'fetch',async () => ++n === 1 ? Response.json({success:true,action:'lead',hostname:'sgsseguranca.com.br'}) : delivery);
    assert.equal((await check(make(),502)).code,'delivery');
    fn.mock.restore();
  }
  t.mock.method(globalThis,'fetch',async () => { throw new Error('timeout simulado'); });
  assert.equal((await check(make(),503)).code,'unavailable');
});
